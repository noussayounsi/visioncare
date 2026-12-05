import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { Glasses } from '../../core/models/glasses.model';
import { GlassesService } from '../../core/services/glasses.service';
import { CompareService } from '../../core/services/compare.service';
import { GlassCardComponent } from '../../shared/components/glass-card/glass-card.component';
import { LabelPipe } from '../../shared/pipes/label.pipe';
import { uniq } from '../../shared/visual';

type FacetKey = 'brands' | 'shapes' | 'colors' | 'materials';
interface Filters { q: string; type: '' | Glasses['type']; brands: string[]; shapes: string[]; colors: string[]; materials: string[]; max: number; sort: 'relevance' | 'asc' | 'desc' | 'name'; }
const KEY = 'visioncare.filters';
const FACETS: [FacetKey, (g: Glasses) => string | null, string][] = [['brands', g => g.brandName, 'Marque'], ['shapes', g => g.frameShape, 'Forme'], ['colors', g => g.color, 'Couleur'], ['materials', g => g.material, 'Matière']];
const defaults = (): Filters => ({ q: '', type: '', brands: [], shapes: [], colors: [], materials: [], max: 300, sort: 'relevance' });

function matches(g: Glasses, f: Filters, skip?: FacetKey): boolean {
  if (f.q && !`${g.name} ${g.brandName} ${g.frameShape} ${g.color} ${g.material}`.toLowerCase().includes(f.q.toLowerCase())) return false;
  if (f.type && g.type !== f.type) return false;
  if (g.priceTnd > f.max) return false;
  for (const [k, p] of FACETS) if (k !== skip && f[k].length && !f[k].includes(p(g) ?? '')) return false;
  return true;
}

@Component({
  selector: 'app-catalog',
  imports: [GlassCardComponent, LabelPipe],
  template: `
  <div class="wrap page"><div class="page-head"><p class="eyebrow">Catalogue</p><h1 style="font-size:2.8rem">Trouvez votre monture.</h1></div>
  <div class="cols"><aside class="side" aria-label="Filtres">
    <div class="field"><label for="q">Rechercher</label><input id="q" type="search" placeholder="Nom, marque, forme…" [value]="f().q" (input)="search($event)"></div>
    <div><h3>Type</h3><div class="seg" role="group" aria-label="Type">
      @for (t of types; track t[0]) {<button type="button" [attr.aria-pressed]="f().type === t[0]" (click)="patch({ type: t[0] })">{{ t[1] }}</button>}
    </div></div>
    <div><h3>Prix maximum : <span>{{ f().max }} TND</span></h3><input type="range" min="50" max="300" step="5" [value]="f().max" aria-label="Prix maximum" (input)="patch({ max: +$any($event.target).value })"></div>
    <div style="display:grid;gap:22px">
      @for (facet of facets(); track facet.key) {
        <div><h3>{{ facet.label }}</h3><div class="chips">
          @for (c of facet.chips; track c.value) {
            <button class="chip" type="button" [attr.aria-pressed]="c.on" [disabled]="c.n === 0 && !c.on" (click)="toggle(facet.key, c.value)">{{ c.value | label:'cap' }} <small>{{ c.n }}</small></button>
          }
        </div></div>
      }
    </div>
    <button class="btn ghost sm" type="button" (click)="f.set(defaults())">Réinitialiser les filtres</button>
  </aside>
  <section>
    <div class="toolbar"><p class="muted" style="margin:0" aria-live="polite">{{ list().length }} monture{{ list().length > 1 ? 's' : '' }}</p>
      <label>Trier <select style="width:auto;display:inline-block" [value]="f().sort" (change)="patch({ sort: $any($event.target).value })"><option value="relevance">Pertinence</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option><option value="name">Nom</option></select></label></div>
    @if (glasses.error()) { <div class="empty"><p>{{ glasses.error() }}</p></div> }
    @else if (list().length) {
      <div class="grid-cards">@for (g of list(); track g.id) {<app-glass-card [glass]="g" [compared]="cmp.has(g.id)" (open)="cmp.detailId.set($event)" (compareChange)="onCompare($event)" />}</div>
    } @else if (!glasses.loading()) { <div class="empty"><p>Aucune monture ne correspond. Élargissez votre budget ou retirez un filtre.</p></div> }
  </section></div></div>`,
})
export class CatalogComponent implements OnInit {
  protected readonly glasses = inject(GlassesService);
  protected readonly cmp = inject(CompareService);
  protected readonly defaults = defaults;
  protected readonly types: [Filters['type'], string][] = [['', 'Tous'], ['PRESCRIPTION', 'Vue'], ['SUNGLASSES', 'Soleil']];
  readonly f = signal<Filters>(this.read());
  readonly facets = computed(() => {
    const all = this.glasses.glasses(), f = this.f();
    return FACETS.map(([key, p, label]) => ({ key, label, chips: uniq(all.map(p)).map(value => ({ value, on: f[key].includes(value), n: all.filter(g => p(g) === value && matches(g, f, key)).length })) }));
  });
  readonly list = computed(() => {
    const f = this.f(), list = this.glasses.glasses().filter(g => matches(g, f));
    if (f.sort === 'asc') list.sort((a, b) => a.priceTnd - b.priceTnd);
    else if (f.sort === 'desc') list.sort((a, b) => b.priceTnd - a.priceTnd);
    else if (f.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    return list;
  });
  private timer?: ReturnType<typeof setTimeout>;

  constructor() { effect(() => { try { localStorage.setItem(KEY, JSON.stringify(this.f())); } catch { /* storage unavailable */ } }); }
  ngOnInit(): void { this.glasses.loadAll(); }
  patch(p: Partial<Filters>): void { this.f.update(f => ({ ...f, ...p })); }
  search(e: Event): void { const v = (e.target as HTMLInputElement).value; clearTimeout(this.timer); this.timer = setTimeout(() => this.patch({ q: v }), 150); }
  toggle(k: FacetKey, v: string): void { this.f.update(f => ({ ...f, [k]: f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v] })); }
  onCompare(e: { id: number; checked: boolean; input: HTMLInputElement }): void { if (!this.cmp.setChecked(e.id, e.checked)) e.input.checked = false; }
  private read(): Filters { try { return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return defaults(); } }
}
