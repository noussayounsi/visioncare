import { AfterViewInit, Component, ElementRef, OnDestroy, computed, inject, signal, viewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp } from '../../shared/visual';
import { choroidTexture, ciliaryTexture, irisTexture, nerveTexture, retinaTexture, scleraTexture } from './eye-textures';

export interface EyePart { id: string; name: string; color: string; role: string; fact: string; quiz?: string | null; }

/** Offline fallback; GET /api/eye-parts replaces it with the database content. */
const PARTS: EyePart[] = [
  { id: 'cornea', name: 'Cornée', color: '#BFE3F2', role: 'Fenêtre transparente à l\'avant de l\'œil. Elle assure environ les deux tiers du pouvoir de focalisation.', fact: 'Elle ne contient aucun vaisseau sanguin : elle se nourrit par les larmes et l\'humeur aqueuse.', quiz: 'Quelle structure est la plus puissante pour focaliser la lumière ?' },
  { id: 'iris', name: 'Iris', color: '#3F7F7A', role: 'Disque coloré qui règle la quantité de lumière entrant dans l\'œil.', fact: 'Sa couleur dépend de la quantité de mélanine ; sa texture est propre à chaque personne.', quiz: 'Quel élément donne sa couleur à l\'œil ?' },
  { id: 'pupil', name: 'Pupille', color: '#111111', role: 'Ouverture au centre de l\'iris. Elle se contracte en pleine lumière et se dilate dans la pénombre.', fact: 'Son diamètre varie aussi avec l\'attention et l\'émotion.', quiz: 'Que fait la pupille quand la lumière augmente ?' },
  { id: 'lens', name: 'Cristallin', color: '#F2DC8A', role: 'Lentille souple derrière l\'iris. Elle change de forme pour faire la mise au point sur des objets proches ou lointains.', fact: 'Avec l\'âge, il perd sa souplesse : c\'est la presbytie, qui apparaît souvent vers 45 ans.', quiz: 'Quelle structure permet de passer de la vision de loin à la vision de près ?' },
  { id: 'ciliary', name: 'Corps ciliaire', color: '#B3382E', role: 'Anneau musculaire autour du cristallin. Il déforme le cristallin pour la mise au point et produit l\'humeur aqueuse.', fact: 'Quand vous lisez de près, ses muscles se contractent : c\'est une source de fatigue visuelle en fin de journée devant l\'écran.', quiz: 'Quel élément modifie la forme du cristallin ?' },
  { id: 'vitreous', name: 'Humeur vitrée', color: '#DDE4E8', role: 'Gel transparent qui remplit le centre de l\'œil, maintient sa forme et laisse passer la lumière jusqu\'à la rétine.', fact: 'Il est composé d\'environ 99 % d\'eau.', quiz: 'Quel gel transparent remplit l\'intérieur de l\'œil ?' },
  { id: 'retina', name: 'Rétine', color: '#D96B5B', role: 'Tissu sensible à la lumière au fond de l\'œil. Ses cellules (cônes et bâtonnets) transforment la lumière en signaux nerveux.', fact: 'Elle contient environ 120 millions de bâtonnets (vision de nuit) et 6 millions de cônes (couleurs).', quiz: 'Où l\'image est-elle convertie en signal nerveux ?' },
  { id: 'choroid', name: 'Choroïde', color: '#7A1F2D', role: 'Couche riche en vaisseaux sanguins entre la sclère et la rétine. Elle apporte l\'oxygène et les nutriments à la rétine.', fact: 'C\'est l\'un des tissus les mieux irrigués du corps.', quiz: 'Quelle couche nourrit la rétine en sang ?' },
  { id: 'sclera', name: 'Sclère', color: '#F4F1EA', role: 'Coque blanche et résistante qui protège l\'œil et maintient sa forme.', fact: 'C\'est le « blanc de l\'œil » ; les muscles qui orientent le regard s\'y attachent.', quiz: 'Comment appelle-t-on le blanc de l\'œil ?' },
  { id: 'optic_nerve', name: 'Nerf optique', color: '#E8D9A8', role: 'Câble de plus d\'un million de fibres qui transmet les signaux de la rétine vers le cerveau.', fact: 'Au point où il quitte l\'œil, il n\'y a pas de cellules sensibles : c\'est la tache aveugle.', quiz: 'Quelle structure relie l\'œil au cerveau ?' },
];


/**
 * One layer of the 3D model. The optical axis is X, the front of the eye at -X.
 * x0 = position when assembled, k = extra X offset when fully exploded.
 * mat = physical material settings (textures are painted at runtime, see eye-textures.ts).
 * envelope = see-through layer (cornea, vitreous): a click goes to what lies behind it.
 */
interface Layer { id: string; x0: number; k: number; envelope?: boolean; make: () => THREE.BufferGeometry; mat: () => THREE.MeshPhysicalMaterialParameters; }
// Shells (sclera, choroid, retina) start at thetaStart (front opening) and leave a quarter open toward the
// camera (phi from PI to 2.5PI) so the inner structures stay visible.
const shell = (r: number, thetaStart: number) =>
  new THREE.SphereGeometry(r, 96, 64, Math.PI, 1.5 * Math.PI, thetaStart, Math.PI - thetaStart).rotateZ(Math.PI / 2);
/** Bends a flat ring lying in the YZ plane into a shallow cone: the inner edge moves toward the front (-X). */
const dome = (g: THREE.BufferGeometry, depth: number): THREE.BufferGeometry => {
  const pos = g.attributes['position'] as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), z = pos.getZ(i), r = Math.min(1, Math.hypot(y, z) / 0.46);
    pos.setX(i, pos.getX(i) - depth * (1 - r));
  }
  pos.needsUpdate = true; g.computeVertexNormals();
  return g;
};
const wet = { clearcoat: 1, clearcoatRoughness: 0.08 }; // thin tear film / moist tissue
const LAYERS: Layer[] = [
  { id: 'cornea', x0: -0.47, k: -2.4, envelope: true, make: () => new THREE.SphereGeometry(0.62, 64, 32, 0, 2 * Math.PI, 0, 0.95).rotateZ(Math.PI / 2),
    mat: () => ({ color: 0xeaf6fb, opacity: 0.18, roughness: 0, metalness: 0, ior: 1.376, specularIntensity: 1, ...wet, clearcoatRoughness: 0 }) },
  { id: 'iris', x0: -0.78, k: -1.7, make: () => dome(new THREE.RingGeometry(0.1, 0.46, 96).rotateY(Math.PI / 2), 0.05), mat: () => ({ map: irisTexture(), roughness: 0.55, sheen: 0.4, sheenColor: 0x88aaaa }) },
  { id: 'pupil', x0: -0.822, k: -1.7, make: () => new THREE.CircleGeometry(1, 64).rotateY(Math.PI / 2), mat: () => ({ color: 0x050505, roughness: 0.2, ...wet }) },
  { id: 'lens', x0: -0.6, k: -1.0, make: () => new THREE.SphereGeometry(0.4, 64, 48).scale(0.42, 1, 1),
    mat: () => ({ color: 0xf6e3a8, opacity: 0.72, roughness: 0.08, ior: 1.42, specularIntensity: 1, ...wet }) },
  { id: 'ciliary', x0: -0.6, k: -0.4, make: () => new THREE.TorusGeometry(0.47, 0.07, 24, 128).rotateY(Math.PI / 2), mat: () => ({ map: ciliaryTexture(), roughness: 0.6, ...wet, clearcoat: 0.4 }) },
  { id: 'vitreous', x0: 0.18, k: 0.3, envelope: true, make: () => new THREE.SphereGeometry(0.86, 64, 48).scale(0.85, 1, 1),
    mat: () => ({ color: 0xdfeef2, opacity: 0.14, roughness: 0.05, specularIntensity: 0.8 }) },
  { id: 'retina', x0: 0, k: 1.0, make: () => shell(0.93, 0.85), mat: () => ({ map: retinaTexture(), roughness: 0.45, ...wet, clearcoat: 0.6 }) },
  { id: 'choroid', x0: 0, k: 1.6, make: () => shell(0.965, 0.7), mat: () => ({ map: choroidTexture(), roughness: 0.5, ...wet, clearcoat: 0.5 }) },
  { id: 'sclera', x0: 0, k: 2.2, make: () => shell(1, 0.45), mat: () => ({ map: scleraTexture(), roughness: 0.35, ...wet }) },
  { id: 'optic_nerve', x0: 1.35, k: 2.9, make: () => new THREE.CylinderGeometry(0.15, 0.18, 0.9, 48).rotateZ(Math.PI / 2), mat: () => ({ map: nerveTexture(), roughness: 0.6, ...wet, clearcoat: 0.3 }) },
];
const TRAIL = ['cornea', 'pupil', 'lens', 'vitreous', 'retina', 'optic_nerve'];
const NAMES = new Map(PARTS.map(p => [p.id, p.name]));
const COLORS = new Map(PARTS.map(p => [p.id, p.color]));
const HOME = new THREE.Vector3(-2.45, 1.25, 2.45); // camera start: front-left, slightly above, sees the iris and the cut-away
const NEAR = HOME.length(), FAR = 8.2; // camera distance when assembled / fully exploded
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Real 3D eye (Three.js): rotate (drag / arrows), zoom (wheel / + -), explode/assemble the layers,
 * select a structure (click or list), follow the light, pupil reacting to light.
 */
@Component({
  selector: 'app-eye3d',
  template: `
  <div class="wrap page"><div class="page-head"><p class="eyebrow">Anatomie interactive</p><h1 style="font-size:2.8rem">L’œil, couche par couche.</h1><p>Faites tourner l’œil en 3D (glisser ou flèches), zoomez (molette ou + / −), éclatez le modèle, cliquez une couche ou suivez le trajet de la lumière. Double-clic pour recentrer.</p></div>
  <div class="eye-layout"><div><div class="xstage"><div class="xwrap" #xw tabindex="0" role="img" aria-label="Modèle 3D de l’œil : cornée, iris, pupille, cristallin, corps ciliaire, humeur vitrée, rétine, choroïde, sclère et nerf optique. Flèches pour tourner, plus et moins pour zoomer." (keydown)="onKey($event)" (dblclick)="resetView()">
      @if (noWebgl()) { <p class="muted" style="padding:24px">Votre navigateur ne prend pas en charge WebGL : le modèle 3D ne peut pas s’afficher. La liste des structures reste disponible.</p> }
    </div>
    <p class="eye-hint">Glisser pour tourner · molette pour zoomer · double-clic pour recentrer</p></div>
    <div class="eye-tools"><button class="btn" type="button" style="min-width:9.5em" (click)="toggleExplode()">{{ exploded() ? 'Assembler' : 'Éclater' }}</button>
      <label>Éclatement <input type="range" min="0" max="100" [value]="explode()" aria-label="Degré d’éclatement des couches" (input)="onExplode($event)"></label>
      <label>Lumière <input type="range" min="0" max="100" value="30" aria-label="Intensité de la lumière : la pupille se contracte" (input)="setPupil(+$any($event.target).value / 100)"></label>
      <button class="btn soft" type="button" (click)="trail()">{{ trailing() ? 'Arrêter' : 'Suivre la lumière' }}</button><button class="btn ghost" type="button" (click)="resetView()">Recentrer</button></div></div>
  <aside><h2 style="font-size:1.4rem">Structures</h2><ul class="parts">@for (p of parts(); track p.id) {<li><button type="button" [attr.aria-pressed]="sel() === p.id" (click)="stopTrail(); show(p.id)"><i [style.background]="p.color"></i>{{ p.name }}</button></li>}</ul>
  <section class="partinfo" aria-live="polite">
    @if (current(); as p) {
      <h3 style="margin-bottom:.4em">{{ p.name }}</h3><p>{{ p.role }}</p><p class="fact">{{ p.fact }}</p>
      @if (p.quiz) {<details><summary style="cursor:pointer;font-weight:500">Testez-vous</summary><p style="margin:8px 0 0">{{ p.quiz }}</p><p class="muted" style="margin:6px 0 0">Réponse : <strong>{{ p.name }}</strong></p></details>}
    } @else { <p class="muted" style="margin:0">Choisissez une structure pour afficher son rôle.</p> }
  </section></aside></div></div>`,
})
export class Eye3DComponent implements AfterViewInit, OnDestroy {
  readonly parts = signal<EyePart[]>(PARTS);
  readonly sel = signal<string | null>(null);
  readonly current = computed(() => this.parts().find(p => p.id === this.sel()) ?? null);
  readonly explode = signal(0);
  readonly exploded = computed(() => this.explode() > 50);
  readonly trailing = signal(false);
  readonly noWebgl = signal(false);
  private readonly xw = viewChild.required<ElementRef<HTMLElement>>('xw');
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  private renderer?: THREE.WebGLRenderer; private camera!: THREE.PerspectiveCamera; private controls!: OrbitControls;
  private overlay?: HTMLDivElement; private labels: { anchor: THREE.Object3D; el: HTMLButtonElement; index: number; w: number; h: number }[] = [];
  private scene = new THREE.Scene(); private model = new THREE.Group(); private sun!: THREE.DirectionalLight;
  private meshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[] = [];
  private photon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe27a }));
  private photonTarget = -4.5; private resize?: ResizeObserver; private down = { x: 0, y: 0 };
  private hoverId: string | null = null;
  private readonly proj = new THREE.Vector3();
  private T = 0; private anim = 0; private frame = 0; private trailTm: ReturnType<typeof setTimeout>[] = []; private t0?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(HttpClient).get<EyePart[]>('/api/eye-parts').subscribe({ next: v => { if (v.length) this.parts.set(v); }, error: () => undefined });
  }

  ngAfterViewInit(): void {
    const host = this.xw().nativeElement;
    try { this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { this.noWebgl.set(true); return; }
    const r = this.renderer;
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; // film-like contrast instead of flat CG colours
    const pmrem = new THREE.PMREMGenerator(r);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // soft studio reflections on the wet surfaces
    pmrem.dispose();
    host.appendChild(r.domElement);

    // HTML labels projected on each 3D layer: they follow the model and avoid overlapping each other.
    const overlay = document.createElement('div');
    overlay.className = 'eye-labels';
    host.appendChild(overlay);
    this.overlay = overlay;

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    this.camera.position.copy(HOME);
    this.controls = new OrbitControls(this.camera, r.domElement);
    Object.assign(this.controls, { enableDamping: true, enablePan: false, minDistance: 2.2, maxDistance: 18, autoRotate: !this.reduced, autoRotateSpeed: 0.8 });
    this.controls.addEventListener('start', () => this.controls.autoRotate = false); // stop the intro spin once the user takes over

    this.scene.add(new THREE.HemisphereLight(0xfff4e8, 0x6d7f78, 0.5));
    this.sun = new THREE.DirectionalLight(0xfff1e0, 1.6); this.sun.position.set(-4, 5, 6); this.scene.add(this.sun);
    const rim = new THREE.DirectionalLight(0xcfe6ff, 0.9); rim.position.set(5, 1, -4); this.scene.add(rim);

    for (const l of LAYERS) {
      const p = l.mat(), base = p.opacity ?? 1;
      const mat = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...p, transparent: base < 1, depthWrite: base === 1 });
      const m = new THREE.Mesh(l.make(), mat);
      m.userData = { id: l.id, base, envelope: !!l.envelope }; m.position.x = l.x0; if (base < 1) m.renderOrder = 1;
      this.meshes.push(m); this.model.add(m);
    }
    this.photon.add(new THREE.PointLight(0xffe27a, 3, 1.6)); this.photon.visible = false;
    this.scene.add(this.model, this.photon);

    LAYERS.forEach((l, i) => {
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'eye-label'; el.textContent = NAMES.get(l.id) ?? l.id;
      el.style.setProperty('--eye-color', COLORS.get(l.id) ?? '#ffffff');
      el.style.opacity = '0'; el.style.visibility = 'hidden';
      el.addEventListener('click', () => { this.stopTrail(); this.show(l.id); });
      overlay.appendChild(el);
      const anchor = new THREE.Object3D();
      anchor.position.set(l.x0, i % 2 ? -0.62 : 0.62, 0);
      this.model.add(anchor);
      this.labels.push({ anchor, el, index: i, w: 0, h: 0 });
    });

    r.domElement.addEventListener('pointerdown', this.onDown); r.domElement.addEventListener('pointerup', this.onUp);
    r.domElement.addEventListener('pointermove', this.onMove); r.domElement.addEventListener('pointerleave', this.onLeave);
    this.resize = new ResizeObserver(() => this.fit()); this.resize.observe(host); this.fit();

    this.setPupil(.3); this.layout(0);
    const loop = () => { this.frame = requestAnimationFrame(loop); this.tick(); };
    loop();
    this.t0 = setTimeout(() => this.animateTo(1), this.reduced ? 0 : 900);
  }
  ngOnDestroy(): void {
    cancelAnimationFrame(this.anim); cancelAnimationFrame(this.frame); clearTimeout(this.t0); this.stopTrail();
    this.resize?.disconnect(); this.controls?.dispose();
    this.labels = []; this.overlay?.remove();
    this.scene.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.MeshStandardMaterial).map?.dispose(); (o.material as THREE.Material).dispose(); } });
    this.scene.environment?.dispose();
    this.renderer?.dispose(); this.renderer?.domElement.remove();
  }

  setPupil(v: number): void {
    this.meshes.find(m => m.userData['id'] === 'pupil')?.scale.setScalar(0.12 + (1 - v) * 0.2); // more light, smaller pupil
    if (this.sun) this.sun.intensity = 0.8 + v * 2;
  }
  toggleExplode(): void { this.animateTo(this.T > .5 ? 0 : 1); }
  onExplode(e: Event): void { cancelAnimationFrame(this.anim); this.layout(+(e.target as HTMLInputElement).value / 100); }

  show(id: string): void { this.sel.set(id); this.highlight(); this.photonTarget = this.xOf(id); }
  stopTrail(): void { this.trailTm.forEach(clearTimeout); this.trailTm = []; this.trailing.set(false); this.photon.visible = false; }
  trail(): void {
    if (this.trailTm.length) { this.stopTrail(); return; }
    if (this.T < .9) this.animateTo(1);
    this.trailing.set(true); this.photon.position.set(-4.5, 0, 0); this.photon.visible = true;
    TRAIL.forEach((id, i) => this.trailTm.push(setTimeout(() => { this.show(id); if (i === TRAIL.length - 1) this.trailTm.push(setTimeout(() => this.stopTrail(), 1500)); }, 300 + i * 2300)));
  }

  onKey(e: KeyboardEvent): void {
    const step = 0.15, zoom = { '+': 0.9, '=': 0.9, '-': 1.1 }[e.key];
    if (e.key === 'ArrowLeft') this.model.rotation.y -= step;
    else if (e.key === 'ArrowRight') this.model.rotation.y += step;
    else if (e.key === 'ArrowUp') this.model.rotation.x -= step;
    else if (e.key === 'ArrowDown') this.model.rotation.x += step;
    else if (zoom && this.renderer) { const d = clamp(this.camera.position.length() * zoom, 2.2, 18); this.camera.position.setLength(d); }
    else return;
    e.preventDefault(); if (this.controls) this.controls.autoRotate = false;
  }
  resetView(): void {
    if (!this.renderer) return;
    this.camera.position.copy(HOME).setLength(lerp(NEAR, FAR * Math.max(1, 1.9 / (this.camera.aspect || 1.9)), this.T)); this.controls.target.set(0, 0, 0); this.model.rotation.set(0, 0, 0); this.controls.update();
  }

  private tick(): void {
    this.controls.update();
    if (this.photon.visible) this.photon.position.x = lerp(this.photon.position.x, this.photonTarget, this.reduced ? 1 : 0.06);
    this.renderer!.render(this.scene, this.camera);
    this.placeLabels();
  }
  private fit(): void {
    const el = this.xw().nativeElement, w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    this.renderer!.setSize(w, h); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  /** World X of a structure along the optical axis, used as the light's next stop. */
  private xOf(id: string): number {
    const m = this.meshes.find(x => x.userData['id'] === id);
    return m ? m.position.x + this.model.position.x : 0;
  }
  private highlight(): void {
    const sel = this.sel();
    for (const m of this.meshes) {
      const id = m.userData['id'], base = m.userData['base'] as number, mat = m.material;
      const on = !sel || id === sel || (sel === 'pupil' && id === 'iris');
      const hot = id === this.hoverId;
      mat.opacity = on ? base : base * 0.15;
      mat.transparent = mat.opacity < 1; mat.depthWrite = mat.opacity === 1; mat.needsUpdate = true;
      mat.emissive.set(sel && on ? 0x20b8c5 : hot ? 0x0d6b7a : 0x000000);
      mat.emissiveIntensity = sel && on ? 0.35 : hot ? 0.22 : 0;
    }
  }
  private clear(): void { this.sel.set(null); this.highlight(); }
  /** Projects every label anchor and pushes overlapping labels down/up until they are readable. */
  private placeLabels(): void {
    if (!this.labels.length) return;
    const host = this.xw().nativeElement, w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    const items = this.labels.map(l => {
      if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
      const p = l.anchor.getWorldPosition(this.proj).project(this.camera);
      return { el: l.el, w: l.w, h: l.h, x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h };
    }).sort((a, b) => a.x - b.x);
    const placed: { x: number; y: number; w: number; h: number }[] = [];
    for (const it of items) {
      const x = clamp(it.x, it.w / 2 + 6, w - it.w / 2 - 6);
      let y = clamp(it.y, it.h / 2 + 6, h - it.h / 2 - 6);
      const step = it.h + 6;
      for (let k = 1; k <= 10; k++) {
        const candidate = clamp(it.y + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * step, it.h / 2 + 6, h - it.h / 2 - 6);
        if (!placed.some(p => Math.abs(p.x - x) < (p.w + it.w) / 2 + 4 && Math.abs(p.y - candidate) < (p.h + it.h) / 2 + 2)) { y = candidate; break; }
      }
      it.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -50%)`;
      placed.push({ x, y, w: it.w, h: it.h });
    }
  }
  private layout(t: number): void {
    this.T = t;
    LAYERS.forEach((l, i) => this.meshes[i] && (this.meshes[i].position.x = l.x0 + l.k * t));
    // Labels only make sense once the layers are separated; their opacity follows the animation.
    const labelAlpha = clamp((t - 0.4) / 0.25, 0, 1);
    for (const { anchor, el, index } of this.labels) {
      anchor.position.x = LAYERS[index].x0 + LAYERS[index].k * t;
      el.style.opacity = labelAlpha.toFixed(2);
      el.style.visibility = labelAlpha > 0.02 ? 'visible' : 'hidden';
    }
    const xs = LAYERS.map(l => l.x0 + l.k * t);
    this.model.position.x = -(Math.min(...xs) + Math.max(...xs)) / 2; // keep the exploded row centred
    const aspect = this.camera?.aspect || 1.9;
    this.camera?.position.setLength(lerp(NEAR, FAR * Math.max(1, 1.9 / aspect), t)); // pull back so the exploded row fits in the frame
    this.explode.set(Math.round(t * 100));
  }
  private animateTo(target: number): void {
    cancelAnimationFrame(this.anim);
    if (this.reduced) { this.layout(target); return; }
    const from = this.T, t0 = performance.now(), dur = 1100;
    const step = (now: number) => {
      const k = clamp((now - t0) / dur, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      this.layout(lerp(from, target, e)); if (k < 1) this.anim = requestAnimationFrame(step);
    };
    this.anim = requestAnimationFrame(step);
  }
  private onDown = (e: PointerEvent): void => { this.down = { x: e.clientX, y: e.clientY }; };
  private onMove = (e: PointerEvent): void => {
    if (e.buttons) return; // the user is dragging: keep the grab cursor
    const id = (this.pick(e)?.object.userData['id'] as string | undefined) ?? null;
    if (id !== this.hoverId) {
      this.hoverId = id; this.highlight();
      this.renderer!.domElement.style.cursor = id ? 'pointer' : 'grab';
    }
  };
  private onLeave = (): void => {
    if (this.hoverId) { this.hoverId = null; this.highlight(); }
    if (this.renderer) this.renderer.domElement.style.cursor = 'grab';
  };
  /** A click (not a drag) picks the nearest structure under the pointer with a raycaster. */
  private onUp = (e: PointerEvent): void => {
    if (Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 5) return;
    const hit = this.pick(e);
    this.stopTrail();
    if (hit) this.show(hit.object.userData['id']); else this.clear();
  };
  private pick(e: { clientX: number; clientY: number }): THREE.Intersection | null {
    const rect = this.renderer!.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, this.camera);
    // Skip faded layers so a click reaches what is actually visible.
    const op = (h: THREE.Intersection) => (h.object as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>).material.opacity;
    const hits = ray.intersectObjects(this.meshes, false).filter(h => op(h) >= h.object.userData['base']);
    // See-through envelopes (cornea, vitreous) only win when nothing more solid lies behind them.
    return hits.find(h => !h.object.userData['envelope']) ?? hits[0] ?? null;
  }
}
