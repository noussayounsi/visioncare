import { AfterViewInit, Component, ElementRef, OnDestroy, computed, inject, signal, viewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { clamp, esc } from '../../shared/visual';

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

// Canvas height, eye axis and baseline of the labels drawn under the eye. Taller than the model so the top
// labels (Sclère) no longer sit on their layer.
const H = 480, CY = 255, LY = H - 22;
interface Layer { id: string; ax: number; ex: number; dy?: number; top?: number; bottom?: number; side?: 'b'; svg: string; g?: SVGGElement; lab?: SVGGElement | null; }
const LAYERS: Layer[] = [ // drawn from back to front
  { id: 'optic_nerve', ax: 705, ex: 1040, dy: 75, bottom: 18, side: 'b', svg: '<path d="M-42,-18 L42,-14 Q56,0 42,14 L-42,18 Q-56,0 -42,-18Z" fill="url(#gNerve)" stroke="#8a5420"/><path d="M-36,-6 H40 M-36,6 H40" stroke="#fff" stroke-opacity=".35"/>' },
  { id: 'sclera', ax: 605, ex: 915, top: 175, svg: '<path d="M-10,-175 C140,-130 140,130 -10,175 C65,110 65,-110 -10,-175Z" fill="url(#gScl)" stroke="#9b8794"/>' },
  { id: 'choroid', ax: 590, ex: 800, top: 165, svg: '<path d="M-10,-165 C125,-125 125,125 -10,165 C55,105 55,-105 -10,-165Z" fill="url(#gCho)" stroke="#3a0a12"/><g stroke="#ff9a8a" stroke-opacity=".4" fill="none"><path d="M10,-120 C60,-60 60,60 10,120"/><path d="M5,-80 C40,-30 40,30 5,80"/><path d="M30,-140 C75,-70 75,70 30,140"/><path d="M20,-30 C45,-10 45,10 20,30"/></g>' },
  { id: 'retina', ax: 575, ex: 690, top: 155, svg: '<path d="M-10,-155 C110,-120 110,120 -10,155 C45,100 45,-100 -10,-155Z" fill="url(#gRet)" stroke="#b9500f"/><g stroke="#fff" stroke-opacity=".35" fill="none"><path d="M8,-90 C50,-40 50,40 8,90"/></g>' },
  { id: 'vitreous', ax: 495, ex: 555, top: 165, svg: '<ellipse rx="85" ry="165" fill="url(#gVit)" stroke="#c4ccd1"/><ellipse cx="-20" cy="-30" rx="26" ry="70" fill="#fff" opacity=".35"/>' },
  { id: 'ciliary', ax: 430, ex: 420, top: 133, svg: '<ellipse rx="30" ry="118" fill="none" stroke="#b3382e" stroke-width="30" stroke-dasharray="3 2"/><ellipse rx="30" ry="118" fill="none" stroke="#6e1712" stroke-width="30" stroke-dasharray="1 7" opacity=".55"/>' },
  { id: 'lens', ax: 430, ex: 305, top: 100, svg: '<ellipse rx="26" ry="100" fill="url(#gLens)" stroke="#6f93ab"/><ellipse cx="-8" cy="-20" rx="7" ry="45" fill="#fff" opacity=".4"/>' },
  { id: 'iris', ax: 402, ex: 200, top: 135, svg: '<ellipse rx="27" ry="135" fill="url(#gIris)" stroke="#12303f"/><ellipse rx="20" ry="96" fill="none" stroke="#d29a5c" stroke-width="24" stroke-dasharray="2 4" opacity=".5"/><ellipse class="pupil" rx="12" ry="55" fill="#080808"/>' },
  { id: 'cornea', ax: 370, ex: 90, top: 135, svg: '<path d="M12,-135 C-62,-80 -62,80 12,135 C-4,60 -4,-60 12,-135Z" fill="url(#gCornea)" stroke="#7aa6b8"/><path d="M-26,-70 C-34,-30 -34,30 -26,70" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>' },
];
const TRAIL = ['cornea', 'pupil', 'lens', 'vitreous', 'retina', 'optic_nerve'];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const DEFS = `<defs>
  <linearGradient id="gCornea" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#bcd6df" stop-opacity=".45"/></linearGradient>
  <radialGradient id="gIris"><stop offset="0" stop-color="#6b3b1f"/><stop offset=".5" stop-color="#3d7f99"/><stop offset="1" stop-color="#1e4a63"/></radialGradient>
  <linearGradient id="gLens" x1="0" x2="1"><stop offset="0" stop-color="#e8b46c"/><stop offset=".55" stop-color="#9db8c9"/><stop offset="1" stop-color="#d6e6ee"/></linearGradient>
  <radialGradient id="gVit"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#dfe6ea" stop-opacity=".6"/></radialGradient>
  <linearGradient id="gRet" x1="0" x2="1"><stop offset="0" stop-color="#ffa54a"/><stop offset="1" stop-color="#e5651d"/></linearGradient>
  <linearGradient id="gCho" x1="0" x2="1"><stop offset="0" stop-color="#9a2433"/><stop offset="1" stop-color="#4a0f18"/></linearGradient>
  <linearGradient id="gScl" x1="0" x2="1"><stop offset="0" stop-color="#f7ecec"/><stop offset="1" stop-color="#b9a3b3"/></linearGradient>
  <linearGradient id="gNerve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8a24a"/><stop offset="1" stop-color="#9b5a22"/></linearGradient></defs>`;

/**
 * Exploded view of the eye (model's eye3d): explode/assemble, layer selection, light trail, pupil reacting to light.
 * The SVG is built once and driven directly (requestAnimationFrame), as in the model, for smooth animation.
 */
@Component({
  selector: 'app-eye3d',
  template: `
  <div class="wrap page"><div class="page-head"><p class="eyebrow">Anatomie interactive</p><h1 style="font-size:2.8rem">L’œil, couche par couche.</h1><p>Éclatez le modèle, cliquez une couche, ou suivez le trajet de la lumière. Glissez sur l’image pour l’incliner.</p></div>
  <div class="eye-layout"><div><div class="xstage"><div class="xwrap" #xw></div></div>
    <div class="eye-tools"><button class="btn" type="button" style="min-width:9.5em" (click)="toggleExplode()">{{ exploded() ? 'Assembler' : 'Éclater' }}</button>
      <label>Éclatement <input type="range" min="0" max="100" [value]="explode()" aria-label="Degré d’éclatement des couches" (input)="onExplode($event)"></label>
      <label>Lumière <input type="range" min="0" max="100" value="30" aria-label="Intensité de la lumière : la pupille se contracte" (input)="setPupil(+$any($event.target).value / 100)"></label>
      <button class="btn soft" type="button" (click)="trail()">{{ trailing() ? 'Arrêter' : 'Suivre la lumière' }}</button></div></div>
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
  private readonly xw = viewChild.required<ElementRef<HTMLElement>>('xw');
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private svg!: SVGSVGElement; private pupil!: SVGEllipseElement; private plab!: SVGGElement;
  private T = 0; private anim = 0; private trailTm: ReturnType<typeof setTimeout>[] = []; private t0?: ReturnType<typeof setTimeout>;
  private moved = 0; private dragX = 0; private dragging = false; private ry = 0;

  constructor() {
    inject(HttpClient).get<EyePart[]>('/api/eye-parts').subscribe({ next: v => { if (v.length) this.parts.set(v); }, error: () => undefined });
  }

  ngAfterViewInit(): void {
    const byId = Object.fromEntries(PARTS.map(p => [p.id, p]));
    const sorted = LAYERS.slice().sort((a, b) => a.ex - b.ex);
    const labelOf = (l: Layer, i: number) => {
      const y = l.side === 'b' ? LY : (i % 2 ? 58 : 30);
      const y2 = l.side === 'b' ? CY + (l.dy || 0) + l.bottom! + 4 : CY - l.top! - 4;
      const y1 = l.side === 'b' ? y - 16 : y + 8;
      return `<g class="lab" data-id="${l.id}" style="cursor:pointer"><line x1="0" x2="0" y1="${y1}" y2="${y2}" stroke="#102A43" stroke-opacity=".55"/><circle cx="0" cy="${y2}" r="3" fill="#102A43"/><text x="0" y="${y}" text-anchor="middle">${esc(byId[l.id].name)}</text></g>`;
    };
    const xw = this.xw().nativeElement;
    xw.innerHTML = `<svg viewBox="0 0 1120 ${H}" role="img" aria-label="Vue éclatée des couches de l’œil : cornée, iris, cristallin, corps ciliaire, humeur vitrée, rétine, choroïde, sclère et nerf optique">${DEFS}
      ${LAYERS.map(l => `<g class="layer" data-id="${l.id}" tabindex="0" role="button" aria-label="${esc(byId[l.id].name)}">${l.svg}</g>`).join('')}
      ${sorted.map(labelOf).join('')}
      <g class="lab" data-id="pupil" style="cursor:pointer" id="plab"><line x1="0" x2="0" y1="${LY - 16}" y2="${CY + 30}" stroke="#102A43" stroke-opacity=".55"/><circle cx="0" cy="${CY + 30}" r="3" fill="#102A43"/><text x="0" y="${LY}" text-anchor="middle">Pupille</text></g></svg>`;
    this.svg = xw.querySelector('svg')!;
    LAYERS.forEach(l => { l.g = this.svg.querySelector(`.layer[data-id="${l.id}"]`) as SVGGElement; l.lab = this.svg.querySelector(`.lab[data-id="${l.id}"]`); });
    this.pupil = this.svg.querySelector('.pupil') as SVGEllipseElement;
    this.plab = this.svg.querySelector('#plab') as SVGGElement;

    this.svg.addEventListener('click', e => {
      if (this.moved > 5) return;
      const el = (e.target as Element).closest('.layer, .lab') as SVGGElement | null;
      this.stopTrail(); if (el) this.show(el.dataset['id']!); else this.clear();
    });
    this.svg.addEventListener('keydown', e => {
      const t = e.target as Element;
      if ((e.key === 'Enter' || e.key === ' ') && t.matches('.layer')) { e.preventDefault(); this.stopTrail(); this.show((t as SVGGElement).dataset['id']!); }
    });
    xw.addEventListener('pointerdown', e => { this.dragging = true; this.moved = 0; this.dragX = e.clientX; });
    window.addEventListener('pointermove', this.onMove); window.addEventListener('pointerup', this.onUp);
    xw.addEventListener('dblclick', () => { this.ry = 0; this.svg.style.setProperty('--ry', '0deg'); });

    this.setPupil(.3); this.layout(0);
    this.t0 = setTimeout(() => this.animateTo(1), this.reduced ? 0 : 350);
  }
  ngOnDestroy(): void {
    cancelAnimationFrame(this.anim); clearTimeout(this.t0); this.stopTrail();
    window.removeEventListener('pointermove', this.onMove); window.removeEventListener('pointerup', this.onUp);
  }

  setPupil(v: number): void { const ry = 30 + (1 - v) * 45; this.pupil.setAttribute('ry', String(ry)); this.pupil.setAttribute('rx', String(7 + (1 - v) * 9)); }
  toggleExplode(): void { this.animateTo(this.T > .5 ? 0 : 1); }
  onExplode(e: Event): void { cancelAnimationFrame(this.anim); this.layout(+(e.target as HTMLInputElement).value / 100); }

  show(id: string): void {
    this.sel.set(id); const lid = id === 'pupil' ? 'iris' : id;
    this.svg.classList.add('has-sel');
    LAYERS.forEach(l => { l.g!.classList.toggle('sel', l.id === lid); l.lab?.classList.toggle('sel', l.id === id); });
    this.plab.classList.toggle('sel', id === 'pupil');
  }
  stopTrail(): void { this.trailTm.forEach(clearTimeout); this.trailTm = []; this.trailing.set(false); }
  trail(): void {
    if (this.trailTm.length) { this.stopTrail(); return; }
    if (this.T < .9) this.animateTo(1);
    this.trailing.set(true);
    TRAIL.forEach((id, i) => this.trailTm.push(setTimeout(() => { this.show(id); if (i === TRAIL.length - 1) this.stopTrail(); }, 300 + i * 2300)));
  }

  private clear(): void {
    this.sel.set(null); this.svg.classList.remove('has-sel');
    LAYERS.forEach(l => { l.g!.classList.remove('sel'); l.lab?.classList.remove('sel'); }); this.plab.classList.remove('sel');
  }
  private layout(t: number): void {
    this.T = t; const op = String(clamp((t - .45) / .45, 0, 1));
    const iris = LAYERS.find(l => l.id === 'iris')!;
    LAYERS.forEach(l => { const x = lerp(l.ax, l.ex, t); l.g!.setAttribute('transform', `translate(${x} ${CY + (l.dy || 0)})`); if (l.lab) { l.lab.setAttribute('transform', `translate(${x} 0)`); l.lab.style.opacity = op; } });
    this.plab.setAttribute('transform', `translate(${lerp(iris.ax, iris.ex, t)} 0)`); this.plab.style.opacity = op;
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
  private onMove = (e: PointerEvent): void => {
    if (!this.dragging) return;
    const dx = e.clientX - this.dragX; this.dragX = e.clientX; this.moved += Math.abs(dx);
    this.ry = clamp(this.ry + dx * .15, -22, 22); this.svg.style.setProperty('--ry', this.ry + 'deg');
  };
  private onUp = (): void => { this.dragging = false; };
}
