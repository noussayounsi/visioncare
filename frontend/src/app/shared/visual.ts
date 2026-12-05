// Visual helpers ported from docs/reference/VisionCare-modele-HTML.html (icons, frame drawing, labels).
import { Glasses } from '../core/models/glasses.model';

export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const cap = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
export const uniq = (a: (string | null | undefined)[]) => [...new Set(a.filter((x): x is string => !!x))].sort((x, y) => x.localeCompare(y, 'fr'));
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** The database stores catalogue values without accents; the interface shows them in French. */
const LABELS: Record<string, string> = { carree: 'carrée', acetate: 'acétate', 'bio-acetate': 'bio-acétate', metal: 'métal', ecaille: 'écaille' };
export const label = (v: string | null | undefined) => v ? (LABELS[v] ?? v) : '';

export const I = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h5"/></svg>',
  glasses: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="6.5" cy="14" r="3.5"/><circle cx="17.5" cy="14" r="3.5"/><path d="M10 14h4M3 14L5 7M21 14l-2-7"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};

export const COLORS: Record<string, string> = { noir: '#1d1f1f', ecaille: '#8a5a33', bleu: '#2b5d8a', vert: '#2f6a4f', rose: '#d98aa0', argent: '#a9b2b8', or: '#c9a14a', rouge: '#b3412f', gris: '#6c777d' };

function lens(shape: string, cx: number, w = 74, h = 56): string {
  const y = 50;
  switch (shape) {
    case 'ronde': return `<circle cx="${cx}" cy="${y}" r="${h / 1.7}"/>`;
    case 'ovale': return `<ellipse cx="${cx}" cy="${y}" rx="${w / 1.9}" ry="${h / 2.2}"/>`;
    case 'carree': return `<rect x="${cx - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="8"/>`;
    case 'rectangulaire': return `<rect x="${cx - w / 2}" y="${y - h / 2.4}" width="${w}" height="${h / 1.2}" rx="6"/>`;
    case 'papillon': return `<path d="M${cx - w / 2} ${y - 12} Q${cx} ${y - 34} ${cx + w / 2 + 6} ${y - 24} Q${cx + w / 2} ${y + 30} ${cx} ${y + 28} Q${cx - w / 2 - 4} ${y + 28} ${cx - w / 2} ${y - 12}Z"/>`;
    case 'aviateur': return `<path d="M${cx - w / 2} ${y - 22} H${cx + w / 2} Q${cx + w / 2 - 4} ${y + 30} ${cx} ${y + 30} Q${cx - w / 2 + 4} ${y + 30} ${cx - w / 2} ${y - 22}Z"/>`;
    default: return `<circle cx="${cx}" cy="${y}" r="26"/>`;
  }
}

export type FrameLike = Pick<Glasses, 'name' | 'type' | 'frameShape' | 'color' | 'material'>;
/** Generated frame drawing. Every interpolated text is escaped, so the result is safe to trust as HTML. */
export function frameSvg(g: FrameLike): string {
  const shape = g.frameShape ?? '';
  const col = COLORS[g.color ?? ''] || '#333';
  const fill = g.type === 'SUNGLASSES' ? 'rgba(30,40,40,.55)' : 'rgba(255,255,255,.35)';
  const sw = g.material === 'metal' || g.material === 'titane' ? 3.2 : 6;
  return `<svg viewBox="0 0 240 100" role="img" aria-label="Monture ${esc(g.name)}, ${esc(label(shape))}, ${esc(label(g.color))}"><g fill="${fill}" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round">${lens(shape, 62)}${lens(shape, 178)}<path d="M${shape === 'ronde' ? 92 : 100} 46 Q120 36 ${shape === 'ronde' ? 148 : 140} 46" fill="none"/><path d="M14 44 L4 38 M226 44 L236 38" fill="none"/></g></svg>`;
}

export const styleList = (g: Pick<Glasses, 'style'>) => (g.style ?? '').split(',').map(s => s.trim()).filter(Boolean);
