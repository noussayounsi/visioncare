import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Glasses } from '../../core/models/glasses.model';
import { GlassesService } from '../../core/services/glasses.service';
import { CompareService } from '../../core/services/compare.service';
import { ToastService } from '../../core/services/toast.service';
import { TndPipe } from '../../shared/pipes/tnd.pipe';
import { LabelPipe } from '../../shared/pipes/label.pipe';
import { TrustedHtmlPipe } from '../../shared/pipes/trusted-html.pipe';
import { frameSvg } from '../../shared/visual';

/** Route with a parameter (/catalogue/:id): same content as the model's detail dialog, as a shareable page. */
@Component({
  selector: 'app-glass-detail',
  imports: [RouterLink, TndPipe, LabelPipe, TrustedHtmlPipe],
  template: `
  <div class="wrap page"><p><a class="btn ghost sm" routerLink="/catalogue">← Retour au catalogue</a></p>
  @if (glass(); as g) {
    <div class="card"><div class="two" style="align-items:center"><div class="gcard" style="border:0"><div class="pic" style="cursor:default" [innerHTML]="svg(g) | trustedHtml"></div></div>
    <div><p class="eyebrow">{{ g.brandName }}</p><h1 style="font-size:2.6rem">{{ g.name }}</h1><p class="price" style="font-size:1.4rem;font-weight:700">{{ g.priceTnd | tnd }}</p>
    <dl style="display:grid;grid-template-columns:auto 1fr;gap:6px 18px;margin:0 0 18px">
      <dt class="muted">Type</dt><dd style="margin:0">{{ g.type === 'PRESCRIPTION' ? 'Lunettes de vue' : 'Lunettes de soleil' }}</dd>
      <dt class="muted">Forme</dt><dd style="margin:0">{{ g.frameShape | label:'cap' }}</dd>
      <dt class="muted">Couleur</dt><dd style="margin:0">{{ g.color | label:'cap' }}</dd>
      <dt class="muted">Matière</dt><dd style="margin:0">{{ g.material | label:'cap' }}</dd>
      <dt class="muted">Styles</dt><dd style="margin:0">{{ g.style | label:'cap' }}</dd>
    </dl>
    <button class="btn" type="button" (click)="toggle(g.id)">{{ cmp.has(g.id) ? 'Retirer du comparateur' : 'Ajouter au comparateur' }}</button></div></div></div>
  } @else { <div class="empty"><p>{{ error() ?? 'Chargement de la monture…' }}</p></div> }
  </div>`,
})
export class GlassDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly glassesService = inject(GlassesService);
  private readonly toast = inject(ToastService);
  protected readonly cmp = inject(CompareService);
  readonly glass = signal<Glasses | null>(null);
  readonly error = signal<string | null>(null);
  readonly svg = frameSvg;
  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id)) { this.error.set('Cette monture n’existe pas.'); return; }
    this.glassesService.findById(id).subscribe({ next: v => this.glass.set(v), error: () => this.error.set('Cette monture est introuvable.') });
  }
  toggle(id: number): void {
    if (this.cmp.has(id)) this.cmp.remove(id);
    else if (!this.cmp.add(id)) this.toast.show('Comparateur plein (3 modèles).');
  }
}
