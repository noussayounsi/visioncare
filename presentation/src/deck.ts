/**
 * VisionCare — cinematic presentation engine.
 * A single Three.js scene (the realistic eye of the app, light particles, HUD rings, bloom) lives behind
 * the HTML slides. Each slide names a "scene" (camera shot + eye state); the engine glides to it with
 * critically-damped easing, so moving between slides plays like a continuous camera move.
 * Build: see presentation/README.md (esbuild bundles this file and Three.js into deck.bundle.js).
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { choroidTexture, ciliaryTexture, irisTexture, nerveTexture, retinaTexture, scleraTexture } from '../../frontend/src/app/features/eye3d/eye-textures';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- scenes (one per slide "data-scene")
type V3 = [number, number, number];
interface Shot { cam: V3; look: V3; eye: V3; rotY: number; explode: number; cut: number; pupil: number; photons: number; rings: number; bloom: number; orbit: number; dim: number; shift: number; }
const BASE: Shot = { cam: [-4.2, 0.1, 0], look: [0, 0, 0], eye: [0, 0, 1.25], rotY: 0, explode: 0, cut: 0, pupil: 0.35, photons: 0, rings: 1, bloom: 0.5, orbit: 0, dim: 0, shift: 0 };
const SCENES: Record<string, Partial<Shot>> = {
  title:    {},
  context:  { cam: [-4.6, 0.35, -0.3], eye: [0, 0, 1.45], rotY: 0.32, rings: 0.35 },
  scope:    { cam: [-7.5, 1.2, 0.4], eye: [0, 0.2, 2.9], rotY: 0.15, rings: 0.8, photons: 0.35, bloom: 0.6 },
  archi:    { cam: [-2.05, 0, 0], look: [0, 0, 0], eye: [0, 0, 0], pupil: 0.95, photons: 1, rings: 0, dim: 0.55, bloom: 0.6 },
  data:     { cam: [-1.9, 2.3, 3.0], look: [0.15, 0, 0.2], eye: [0, 0, 0], cut: 1, rings: 0, dim: 0.3, bloom: 0.45, shift: 0.24 },
  chapter:  { cam: [-1.35, 0, 0], eye: [0, 0, 0], pupil: 1, photons: 1, rings: 0.5, dim: 0.4, bloom: 0.7 },
  demo:     { cam: [-9, 0.6, 0], eye: [0, 0, 0], rotY: -0.2, rings: 0.7, photons: 0.3, dim: 0.5, bloom: 0.45, shift: -0.05 },
  anatomy:  { cam: [-3.0, 2.2, 6.6], look: [0.55, 0, 0], eye: [0, 0, 0], explode: 1, cut: 1, rings: 0, orbit: 1, bloom: 0.4, shift: 0.2 },
  require:  { cam: [-4.6, 1.4, -1.4], eye: [0, 0, 0], rotY: -0.25, rings: 1, photons: 0.4, dim: 0.2, shift: 0.32 },
  security: { cam: [-3.6, -0.2, 0.2], eye: [0, 0, 1.25], pupil: 0.02, rings: 1, bloom: 0.6 },
  api:      { cam: [-2.6, 1.9, 4.6], look: [-0.6, 0.1, 0.4], eye: [0, 0, 0], cut: 1, photons: 1, rings: 0.2, dim: 0.35, shift: 0.22 },
  deploy:   { cam: [-3.8, 1.8, 3.2], eye: [0, 0, 0], explode: 0.35, cut: 1, orbit: 0.6, rings: 0.6, dim: 0.25, shift: 0.27 },
  outro:    { cam: [-4.6, -0.3, 0.3], eye: [0, 0, -1.5], rotY: -0.3, rings: 0.5, photons: 0.3 },
  thanks:   { cam: [-1.75, 0, 0], eye: [0, 0, 0], pupil: 1, photons: 0.6, rings: 0.6, bloom: 0.6, dim: 0.2 },
};
const shot = (name: string): Shot => ({ ...BASE, ...(SCENES[name] ?? {}) });

// ---------------------------------------------------------------- renderer + post-processing
const canvas = document.getElementById('gl') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x061412);
scene.fog = new THREE.FogExp2(0x061412, 0.035);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 200);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.4, 0.93);
composer.addPass(bloom);
composer.addPass(new OutputPass());

scene.add(new THREE.HemisphereLight(0xfff4e8, 0x2a3f3a, 0.3));
const key = new THREE.DirectionalLight(0xfff1e0, 1.25); key.position.set(-5, 4, 3); scene.add(key);
const rim = new THREE.DirectionalLight(0x7fd6c8, 0.9); rim.position.set(4, 2, -5); scene.add(rim);
const warm = new THREE.PointLight(0xd4784f, 6, 9); warm.position.set(-2.5, -1.5, 2); scene.add(warm);

// ---------------------------------------------------------------- the eye (same anatomy as the app)
const shell = (r: number, t0: number, phi0: number, phiLen: number) =>
  new THREE.SphereGeometry(r, 96, 64, phi0, phiLen, t0, Math.PI - t0).rotateZ(Math.PI / 2);
const wet = { clearcoat: 1, clearcoatRoughness: 0.08 };
interface Part { mesh: THREE.Mesh; x0: number; k: number; quarter?: THREE.Mesh; }
const eye = new THREE.Group(); scene.add(eye);
const layers = new THREE.Group(); eye.add(layers);
const parts: Part[] = [];
function add(geo: THREE.BufferGeometry, mat: THREE.MeshPhysicalMaterialParameters, x0: number, k: number, quarterGeo?: THREE.BufferGeometry): THREE.Mesh {
  const base = mat.opacity ?? 1;
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...mat, transparent: base < 1, depthWrite: base === 1 }));
  m.position.x = x0; layers.add(m);
  let quarter: THREE.Mesh | undefined;
  if (quarterGeo) { // the quarter that closes the cut-away: slides out when the eye "opens"
    quarter = new THREE.Mesh(quarterGeo, new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...mat, transparent: true }));
    m.add(quarter);
  }
  parts.push({ mesh: m, x0, k, quarter });
  return m;
}
add(new THREE.SphereGeometry(0.62, 64, 32, 0, 2 * Math.PI, 0, 0.95).rotateZ(Math.PI / 2), { color: 0xeaf6fb, opacity: 0.16, roughness: 0, ior: 1.376, specularIntensity: 1, ...wet, clearcoatRoughness: 0 }, -0.47, -2.4);
add(new THREE.RingGeometry(0.1, 0.46, 128).rotateY(Math.PI / 2), { map: irisTexture(), roughness: 0.5, emissive: 0x0c2a28, emissiveIntensity: 0.6 }, -0.78, -1.7);
const pupil = add(new THREE.CircleGeometry(1, 64).rotateY(Math.PI / 2), { color: 0x020202, roughness: 0.15, ...wet }, -0.785, -1.7);
add(new THREE.SphereGeometry(0.4, 64, 48).scale(0.42, 1, 1), { color: 0xf6e3a8, opacity: 0.72, roughness: 0.08, ior: 1.42, ...wet }, -0.6, -1.0);
add(new THREE.TorusGeometry(0.47, 0.07, 24, 128).rotateY(Math.PI / 2), { map: ciliaryTexture(), roughness: 0.6, clearcoat: 0.4 }, -0.6, -0.4);
add(new THREE.SphereGeometry(0.86, 64, 48).scale(0.85, 1, 1), { color: 0xdfeef2, opacity: 0.12, roughness: 0.05 }, 0.18, 0.3);
const P = Math.PI;
add(shell(0.93, 0.85, P, 1.5 * P), { map: retinaTexture(), roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.1 }, 0, 1.0, shell(0.93, 0.85, 0.5 * P, 0.5 * P));
add(shell(0.965, 0.7, P, 1.5 * P), { map: choroidTexture(), roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.1 }, 0, 1.6, shell(0.965, 0.7, 0.5 * P, 0.5 * P));
add(shell(1, 0.45, P, 1.5 * P), { map: scleraTexture(), roughness: 0.35, ...wet }, 0, 2.2, shell(1, 0.45, 0.5 * P, 0.5 * P));
add(new THREE.CylinderGeometry(0.15, 0.18, 0.9, 48).rotateZ(Math.PI / 2), { map: nerveTexture(), roughness: 0.6, clearcoat: 0.3 }, 1.35, 2.9);

// ---------------------------------------------------------------- motion-design layers
// HUD rings in front of the eye, facing the camera axis (-X).
const ringMat = new THREE.MeshBasicMaterial({ color: 0xffb08a, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
const rings = new THREE.Group(); eye.add(rings);
[[1.28, 1.3, 0, 1.6], [1.45, 1.462, 0.4, 0.9], [1.62, 1.64, 1.2, 2.2], [1.9, 1.905, 2, 5.8]].forEach(([a, b, s, len]) => {
  const r = new THREE.Mesh(new THREE.RingGeometry(a, b, 160, 1, s, len).rotateY(-Math.PI / 2), ringMat); r.position.x = -0.6; rings.add(r);
});
const tickGeo = new THREE.BufferGeometry();
const ticks: number[] = []; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r0 = i % 6 ? 1.74 : 1.7; ticks.push(-0.6, Math.cos(a) * r0, Math.sin(a) * r0, -0.6, Math.cos(a) * 1.78, Math.sin(a) * 1.78); }
tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3));
const tickLines = new THREE.LineSegments(tickGeo, new THREE.LineBasicMaterial({ color: 0x9fe3d5, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
rings.add(tickLines);

// Light photons streaming into the pupil and focusing (what the eye does with light).
const N = reduced ? 300 : 1400;
const photonPos = new Float32Array(N * 3), photonSeed = new Float32Array(N * 3);
for (let i = 0; i < N; i++) { photonSeed[i * 3] = Math.random(); photonSeed[i * 3 + 1] = Math.random() * Math.PI * 2; photonSeed[i * 3 + 2] = 0.2 + Math.random() * 1.8; }
const photonGeo = new THREE.BufferGeometry(); photonGeo.setAttribute('position', new THREE.BufferAttribute(photonPos, 3));
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,220,180,.8)'); gr.addColorStop(1, 'rgba(255,200,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const photonMat = new THREE.PointsMaterial({ size: 0.07, map: dot, color: 0xffd2a8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
const photons = new THREE.Points(photonGeo, photonMat); eye.add(photons);

// Dust: a slow field of particles that gives depth to every camera move.
const D = reduced ? 600 : 2600, dust = new Float32Array(D * 3);
for (let i = 0; i < D; i++) { const r = 6 + Math.random() * 30, a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1); dust.set([r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)], i * 3); }
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
const dustPts = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.06, map: dot, color: 0x8fd8c8, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
scene.add(dustPts);

// ---------------------------------------------------------------- animated state
const cur = shot('title'), tgt = shot('title');
const v = (a: V3) => new THREE.Vector3(...a);
const eyePos = v(cur.eye);
const camPos = v(cur.cam).add(new THREE.Vector3(-3, 0.6, -1.5)), lookAt = v(cur.look); // intro: start farther, glide in
const mouse = new THREE.Vector2(), mouseS = new THREE.Vector2();
addEventListener('pointermove', e => mouse.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5));

export function setScene(name: string, instant = false): void {
  Object.assign(tgt, shot(name));
  if (instant || reduced) { Object.assign(cur, shot(name)); camPos.copy(v(tgt.cam)); lookAt.copy(v(tgt.look)); eyePos.copy(v(tgt.eye)); }
  document.documentElement.style.setProperty('--dim', String(tgt.dim));
}

function resize(): void {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const clock = new THREE.Clock();
const num = ['rotY', 'explode', 'cut', 'pupil', 'photons', 'rings', 'bloom', 'orbit', 'dim', 'shift'] as const;
function frame(): void {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  const k = reduced ? 1 : 1 - Math.exp(-dt * 2.1); // critically-damped glide, ~1.5 s per move
  for (const n of num) (cur as any)[n] += ((tgt as any)[n] - (cur as any)[n]) * k;
  camPos.lerp(v(tgt.cam), k); lookAt.lerp(v(tgt.look), k); eyePos.lerp(v(tgt.eye), k);
  mouseS.lerp(mouse, reduced ? 1 : 0.04);

  // camera: target shot + slow orbit (anatomy) + breathing drift + mouse parallax
  const orbitA = reduced ? 0 : t * 0.18 * cur.orbit;
  const p = camPos.clone().sub(lookAt).applyAxisAngle(new THREE.Vector3(0, 1, 0), orbitA).add(lookAt);
  if (!reduced) p.add(new THREE.Vector3(Math.sin(t * 0.31) * 0.06, Math.sin(t * 0.23) * 0.05, Math.cos(t * 0.27) * 0.06));
  p.add(new THREE.Vector3(0, -mouseS.y * 0.25, mouseS.x * 0.35));
  camera.position.copy(p); camera.lookAt(lookAt);
  // frame the subject off-centre (positive shift = to the right) so text and 3D share the screen
  camera.setViewOffset(innerWidth, innerHeight, -cur.shift * innerWidth, 0, innerWidth, innerHeight);

  // eye: position, gaze with tiny saccades, explode, opening, pupil
  eye.position.copy(eyePos);
  eye.rotation.y = cur.rotY + (reduced ? 0 : Math.sin(t * 0.9) * 0.025 + Math.sin(t * 2.3) * 0.008);
  eye.rotation.z = reduced ? 0 : Math.sin(t * 0.6) * 0.02;
  for (const pt of parts) {
    pt.mesh.position.x = pt.x0 + pt.k * cur.explode;
    if (pt.quarter) {
      pt.quarter.position.set(0, cur.cut * 0.9, cur.cut * 0.9);
      const m = pt.quarter.material as THREE.MeshPhysicalMaterial; m.opacity = 1 - cur.cut; m.visible = cur.cut < 0.98;
    }
  }
  layers.position.x = -cur.explode * 0.25;
  pupil.scale.setScalar(0.11 + cur.pupil * 0.25 + (reduced ? 0 : Math.sin(t * 1.3) * 0.006));

  rings.visible = cur.rings > 0.01; ringMat.opacity = 0.75 * cur.rings; (tickLines.material as THREE.LineBasicMaterial).opacity = 0.45 * cur.rings;
  rings.children.forEach((r, i) => { r.rotation.x = (reduced ? 0 : t) * (i % 2 ? -0.12 : 0.08) * (i + 1); });
  rings.scale.setScalar(1 + (1 - cur.rings) * 0.25);

  // photons: travel along +X toward the pupil, the beam narrowing as it focuses
  photonMat.opacity = cur.photons * 0.9; photons.visible = cur.photons > 0.01;
  if (photons.visible) {
    // start the stream in front of the camera, never through it (on-axis shots would fill the screen)
    const x0 = Math.max(-9, camera.position.x - eye.position.x + 0.7), span = -0.8 - x0;
    for (let i = 0; i < N; i++) {
      const s = photonSeed[i * 3], a = photonSeed[i * 3 + 1], r = photonSeed[i * 3 + 2];
      const u = (s + t * 0.12) % 1;                 // 0 far away → 1 at the pupil
      const x = x0 + u * span, focus = Math.pow(1 - u, 1.4);
      photonPos.set([x, Math.cos(a + u * 2) * r * focus * 1.3 + Math.cos(a) * 0.05, Math.sin(a + u * 2) * r * focus * 1.3 + Math.sin(a) * 0.05], i * 3);
    }
    photonGeo.attributes['position'].needsUpdate = true;
  }

  dustPts.rotation.y = reduced ? 0 : t * 0.01; dustPts.rotation.x = reduced ? 0 : t * 0.004;
  warm.intensity = 2.5 + cur.photons * 4;
  bloom.strength = cur.bloom;
  composer.render();
}
setScene('title');
frame();

// ---------------------------------------------------------------- slides, navigation, kinetic typography
const slides = [...document.querySelectorAll<HTMLElement>('.slide')];
let index = 0, autoplay: ReturnType<typeof setInterval> | undefined;

// Split headings into words (each word rises from a mask) and give every revealed element its delay.
slides.forEach(s => {
  s.querySelectorAll<HTMLElement>('.split').forEach(h => {
    h.innerHTML = h.innerHTML.split(/(<[^>]+>|\s+)/).map(part => {
      if (!part || /^\s+$/.test(part)) return part ?? '';
      if (part.startsWith('<')) return part;
      return `<span class="w"><span>${part}</span></span>`;
    }).join('');
  });
  let i = 0;
  s.querySelectorAll<HTMLElement>('.split .w > span, .rv').forEach(el => el.style.setProperty('--d', `${280 + i++ * (el.closest('.split') ? 55 : 95)}ms`));
});

function countUp(el: HTMLElement): void {
  const end = Number(el.dataset['count']), dec = (el.dataset['count']!.split('.')[1] ?? '').length;
  if (reduced) { el.textContent = end.toFixed(dec); return; }
  const t0 = performance.now(), dur = 1400;
  const step = (now: number) => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = (end * e).toFixed(dec); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
let typing: ReturnType<typeof setTimeout>[] = [];
function typeLines(box: HTMLElement): void {
  typing.forEach(clearTimeout); typing = [];
  const lines = [...box.querySelectorAll<HTMLElement>('[data-line]')];
  lines.forEach(l => { l.textContent = ''; l.classList.remove('done'); });
  let at = 600;
  lines.forEach(l => {
    const text = l.dataset['line']!;
    if (reduced) { l.textContent = text; return; }
    for (let c = 1; c <= text.length; c++) { typing.push(setTimeout(() => { l.textContent = text.slice(0, c); }, at)); at += l.classList.contains('cmt') ? 12 : 28; }
    typing.push(setTimeout(() => l.classList.add('done'), at)); at += 260;
  });
}

function go(n: number, instant = false): void {
  n = Math.max(0, Math.min(slides.length - 1, n));
  const prev = slides[index], next = slides[n];
  if (prev !== next) { prev.classList.remove('active'); prev.classList.add('leaving'); setTimeout(() => prev.classList.remove('leaving'), 700); }
  index = n;
  next.classList.add('active');
  setScene(next.dataset['scene'] ?? 'title', instant);
  next.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
  next.querySelectorAll<HTMLElement>('.term').forEach(typeLines);
  const wipe = document.getElementById('wipe')!; wipe.classList.remove('go'); void wipe.offsetWidth; if (!instant && !reduced) wipe.classList.add('go');
  document.getElementById('num')!.textContent = String(n + 1).padStart(2, '0');
  document.getElementById('chapter')!.textContent = next.dataset['chapter'] ?? '';
  (document.getElementById('bar') as HTMLElement).style.transform = `scaleX(${(n + 1) / slides.length})`;
  history.replaceState(null, '', '#' + (n + 1));
}
document.getElementById('total')!.textContent = String(slides.length).padStart(2, '0');

addEventListener('keydown', e => {
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); stopAuto(); go(index + 1); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); stopAuto(); go(index - 1); }
  else if (e.key === 'Home') go(0);
  else if (e.key === 'End') go(slides.length - 1);
  else if (e.key === 'f' || e.key === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
  else if (e.key === 'p' || e.key === 'P') { autoplay ? stopAuto() : startAuto(); }
});
addEventListener('click', e => { if ((e.target as HTMLElement).closest('a, button')) return; stopAuto(); go(index + (e.clientX < innerWidth * 0.25 ? -1 : 1)); });
function startAuto(): void { document.body.classList.add('playing'); autoplay = setInterval(() => index < slides.length - 1 ? go(index + 1) : stopAuto(), 9000); }
function stopAuto(): void { clearInterval(autoplay); autoplay = undefined; document.body.classList.remove('playing'); }

const start = Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1);
requestAnimationFrame(() => go(start, start !== 0));
