import * as THREE from 'three';

/**
 * Procedural textures for the 3D eye, painted on a <canvas> at runtime (no image files to download or license).
 * On the eye shells, the top of the canvas is the front edge of the shell and the bottom is the back pole.
 */
type Ctx = CanvasRenderingContext2D;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

function paint(w: number, h: number, draw: (c: Ctx, w: number, h: number) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

/** A wiggly vessel that splits into thinner branches. dir = rough heading in radians. */
function vessel(c: Ctx, x: number, y: number, dir: number, width: number, len: number, color: string): void {
  c.strokeStyle = color; c.lineCap = 'round';
  for (let s = 0; s < len && width > 0.4; s += 6) {
    dir += rnd(-0.35, 0.35);
    const nx = x + Math.cos(dir) * 6, ny = y + Math.sin(dir) * 6;
    c.lineWidth = width; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke();
    x = nx; y = ny; width *= 0.985;
    if (Math.random() < 0.04) vessel(c, x, y, dir + rnd(-1, 1), width * 0.6, len * 0.5, color);
  }
}

/** White of the eye: warm ivory, a few fine red veins coming from the front edge. */
export const scleraTexture = () => paint(1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#fbf6f1'); g.addColorStop(0.6, '#f1e7e1'); g.addColorStop(1, '#e4d6d3');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(190,150,140,${rnd(0.02, 0.06)})`; c.fillRect(rnd(0, w), rnd(0, h), 2, 2); }
  for (let i = 0; i < 26; i++) vessel(c, rnd(0, w), 0, Math.PI / 2 + rnd(-0.4, 0.4), rnd(1, 2.6), rnd(60, 220), `rgba(178,48,52,${rnd(0.25, 0.55)})`);
});

/** Retina: orange-red fundus, vessels fanning out from the optic disc at the back pole, darker macula. */
export const retinaTexture = () => paint(1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#e08a5c'); g.addColorStop(0.7, '#c9503a'); g.addColorStop(1, '#b8402f');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) vessel(c, (i + 0.5) * w / 14, h - 10, -Math.PI / 2 + rnd(-0.3, 0.3), rnd(3, 5), rnd(250, 420), 'rgba(120,18,22,.85)');
  const disc = c.createLinearGradient(0, h - 34, 0, h);
  disc.addColorStop(0, 'rgba(246,214,160,0)'); disc.addColorStop(1, '#f6d6a0');
  c.fillStyle = disc; c.fillRect(0, h - 34, w, 34);
  const mac = c.createRadialGradient(w * 0.3, h - 90, 0, w * 0.3, h - 90, 60);
  mac.addColorStop(0, 'rgba(90,20,15,.55)'); mac.addColorStop(1, 'rgba(90,20,15,0)');
  c.fillStyle = mac; c.fillRect(0, 0, w, h);
});

/** Choroid: dark wine-red layer full of interlaced vessels. */
export const choroidTexture = () => paint(1024, 512, (c, w, h) => {
  c.fillStyle = '#5a1420'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) vessel(c, rnd(0, w), rnd(0, h), rnd(0, Math.PI * 2), rnd(1.5, 4), rnd(80, 200), `rgba(190,60,60,${rnd(0.3, 0.6)})`);
});

/** Iris seen from the front: brown collarette, blue-green stroma with radial fibres, dark limbal ring. */
export const irisTexture = () => paint(512, 512, (c, w) => {
  const r = w / 2, g = c.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, '#000'); g.addColorStop(0.2, '#2a170c'); g.addColorStop(0.3, '#7a4a22'); g.addColorStop(0.42, '#5d7f63');
  g.addColorStop(0.75, '#3f7f86'); g.addColorStop(0.9, '#2c5562'); g.addColorStop(1, '#14232b');
  c.fillStyle = g; c.fillRect(0, 0, w, w);
  for (let i = 0; i < 700; i++) {
    const a = rnd(0, Math.PI * 2), r0 = r * rnd(0.22, 0.4), r1 = r * rnd(0.7, 0.97);
    c.strokeStyle = Math.random() < 0.5 ? `rgba(220,235,225,${rnd(0.08, 0.25)})` : `rgba(10,30,35,${rnd(0.1, 0.3)})`;
    c.lineWidth = rnd(0.6, 1.8); c.beginPath(); c.moveTo(r + Math.cos(a) * r0, r + Math.sin(a) * r0);
    c.quadraticCurveTo(r + Math.cos(a + 0.05) * (r0 + r1) / 2, r + Math.sin(a + 0.05) * (r0 + r1) / 2, r + Math.cos(a) * r1, r + Math.sin(a) * r1); c.stroke();
  }
  for (let i = 0; i < 40; i++) { const a = rnd(0, Math.PI * 2), d = r * rnd(0.45, 0.8); c.fillStyle = 'rgba(15,30,30,.35)'; c.beginPath(); c.ellipse(r + Math.cos(a) * d, r + Math.sin(a) * d, rnd(3, 8), rnd(1.5, 3), a, 0, Math.PI * 2); c.fill(); }
});

/** Ciliary body: dark red ring with the folds of the ciliary processes. */
export const ciliaryTexture = () => paint(1024, 128, (c, w, h) => {
  c.fillStyle = '#7d2620'; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 8) { c.fillStyle = `rgba(30,5,5,${rnd(0.3, 0.55)})`; c.fillRect(x, 0, 3, h); }
});

/** Optic nerve: creamy sheath with long fibre bundles. */
export const nerveTexture = () => paint(256, 512, (c, w, h) => {
  c.fillStyle = '#e9d6a6'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '255,248,225' : '160,120,60'},${rnd(0.1, 0.3)})`; c.fillRect(rnd(0, w), 0, rnd(1, 3), h); }
});
