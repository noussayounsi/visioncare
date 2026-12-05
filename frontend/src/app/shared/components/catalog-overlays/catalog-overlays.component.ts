import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { CompareService } from '../../../core/services/compare.service';
import { GlassesService } from '../../../core/services/glasses.service';
import { ToastService } from '../../../core/services/toast.service';
import { Glasses } from '../../../core/models/glasses.model';
import { ModalComponent } from '../modal/modal.component';
import { TndPipe } from '../../pipes/tnd.pipe';
import { LabelPipe } from '../../pipes/label.pipe';
import { TrustedHtmlPipe } from '../../pipes/trusted-html.pipe';
import { cap, frameSvg, label, styleList } from '../../visual';

type Row = { label: string; key: (g: Glasses) => string | number; fmt: (g: Glasses) => string; best?: 'min' };
const WEIGHT: Record<string, number> = { titane: 0, 'bio-acetate': 1, metal: 2, acetate: 3 };

/** Comparator tray, comparison table and frame detail dialog (model's drawTray / compareModal / detail). */
@Component({
  selector: 'app-catalog-overlays',
  imports: [ModalComponent, TndPipe, LabelPipe, TrustedHtmlPipe],
  template: `
  <div class="tray" [class.show]="showTray()" role="region" aria-label="Comparateur">
    <span>{{ n() }} modèle{{ n() > 1 ? 's' : '' }} sélectionné{{ n() > 1 ? 's' : '' }}</span>
    <button class="btn sm" type="button" [disabled]="n() < 2" (click)="cmp.compareOpen.set(true)">Comparer</button>
    <button class="btn sm" type="button" style="background:transparent;color:#fff;border-color:#fff4" (click)="cmp.clear()">Vider</button>
  </div>

  @if (cmp.compareOpen()) {
    <app-modal (closed)="cmp.compareOpen.set(false)">
      <h2 style="font-size:1.8rem">Comparaison</h2><p class="muted">En vert : la meilleure valeur. En gris : identique pour tous.</p>
      <div class="table-wrap"><table><thead><tr><th></th>@for (g of cmp.selected(); track g.id) {<th>{{ g.name }}<br><small class="muted">{{ g.brandName }}</small></th>}</tr></thead>
      <tbody>@for (r of table(); track r.label) {<tr><th scope="row">{{ r.label }}</th>@for (c of r.cells; track $index) {<td [class]="c.cls">{{ c.text }}</td>}</tr>}</tbody></table></div>
    </app-modal>
  }

  @if (detail(); as g) {
    <app-modal (closed)="cmp.detailId.set(null)">
      <div class="two" style="align-items:center"><div class="gcard" style="border:0"><div class="pic" style="cursor:default" [innerHTML]="svg(g) | trustedHtml"></div></div>
      <div><p class="eyebrow">{{ g.brandName }}</p><h2 style="font-size:2rem">{{ g.name }}</h2><p class="price" style="font-size:1.4rem;font-weight:700">{{ g.priceTnd | tnd }}</p>
      <dl style="display:grid;grid-template-columns:auto 1fr;gap:6px 18px;margin:0 0 18px">
        <dt class="muted">Type</dt><dd style="margin:0">{{ g.type === 'PRESCRIPTION' ? 'Lunettes de vue' : 'Lunettes de soleil' }}</dd>
        <dt class="muted">Forme</dt><dd style="margin:0">{{ g.frameShape | label:'cap' }}</dd>
        <dt class="muted">Couleur</dt><dd style="margin:0">{{ g.color | label:'cap' }}</dd>
        <dt class="muted">Matière</dt><dd style="margin:0">{{ g.material | label:'cap' }}</dd>
        <dt class="muted">Styles</dt><dd style="margin:0">{{ g.style | label:'cap' }}</dd>
      </dl>
      <button class="btn" type="button" (click)="toggleDetail(g.id)">{{ cmp.has(g.id) ? 'Retirer du comparateur' : 'Ajouter au comparateur' }}</button></div></div>
    </app-modal>
  }`,
})
export class CatalogOverlaysComponent {
  protected readonly cmp = inject(CompareService);
  private readonly glasses = inject(GlassesService);
  private readonly toast = inject(ToastService);
  private readonly url = toSignal(inject(Router).events.pipe(filter(e => e instanceof NavigationEnd), map(e => e.urlAfterRedirects)), { initialValue: '' });
  readonly n = computed(() => this.cmp.ids().length);
  readonly showTray = computed(() => this.n() > 0 && /^\/(catalogue|recommandation)/.test(this.url()));
  readonly detail = computed(() => this.glasses.glasses().find(g => g.id === this.cmp.detailId()) ?? null);
  readonly svg = frameSvg;
  private readonly tnd = new TndPipe();

  readonly table = computed(() => {
    const gs = this.cmp.selected();
    const rows: Row[] = [
      { label: 'Prix', key: g => g.priceTnd, fmt: g => this.tnd.transform(g.priceTnd), best: 'min' },
      { label: 'Type', key: g => g.type, fmt: g => g.type === 'PRESCRIPTION' ? 'Vue' : 'Soleil' },
      { label: 'Forme', key: g => g.frameShape ?? '', fmt: g => cap(label(g.frameShape)) },
      { label: 'Matière (légèreté)', key: g => WEIGHT[g.material ?? ''] ?? 9, fmt: g => cap(label(g.material)), best: 'min' },
      { label: 'Couleur', key: g => g.color ?? '', fmt: g => cap(label(g.color)) },
      { label: 'Styles', key: g => styleList(g).join(), fmt: g => styleList(g).join(', ') },
    ];
    return rows.map(r => {
      const vals = gs.map(r.key), same = new Set(vals).size === 1;
      const b = r.best && !same ? Math.min(...(vals as number[])) : null;
      return { label: r.label, cells: gs.map((g, i) => ({ text: r.fmt(g), cls: same ? 'same' : vals[i] === b ? 'best' : '' })) };
    });
  });

  toggleDetail(id: number): void {
    if (this.cmp.has(id)) this.cmp.remove(id);
    else if (!this.cmp.add(id)) { this.toast.show('Comparateur plein (3 modèles).'); return; }
    this.cmp.detailId.set(null);
  }
}
