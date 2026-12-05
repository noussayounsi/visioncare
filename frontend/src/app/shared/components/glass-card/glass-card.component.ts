import { Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { Glasses } from '../../../core/models/glasses.model';
import { TndPipe } from '../../pipes/tnd.pipe';
import { LabelPipe } from '../../pipes/label.pipe';
import { TrustedHtmlPipe } from '../../pipes/trusted-html.pipe';
import { COLORS, frameSvg, uniq } from '../../visual';

/**
 * Product card of the reference model (.gcard).
 * @Input() receives the frame and comparator state; @Output() tells the parent page what the user did.
 * Extra content (score, reasons) is projected with <ng-content>.
 */
@Component({
  selector: 'app-glass-card',
  imports: [TndPipe, LabelPipe, TrustedHtmlPipe],
  template: `
  <article class="gcard">
    <button class="pic" type="button" [attr.aria-label]="'Voir la fiche ' + glass.name" (click)="open.emit(glass.id)" [innerHTML]="svg() | trustedHtml"></button>
    <div class="body">
      <span class="brandline">{{ glass.brandName }} · {{ glass.type === 'PRESCRIPTION' ? 'Vue' : 'Soleil' }}</span>
      <h3 style="font-size:1.3rem;margin:0">{{ glass.name }}</h3>
      <div><span class="tag">{{ glass.frameShape | label }}</span> <span class="tag">{{ glass.material | label }}</span></div>
      <ng-content />
      <div class="sw" role="group" aria-label="Couleurs disponibles">
        @for (c of swatches(); track c) {
          <button type="button" [attr.aria-label]="'Couleur ' + (c | label)" [attr.aria-pressed]="c === preview()" [style.background]="colors[c]" (click)="preview.set(c)"></button>
        }
      </div>
      <div class="row"><span class="price">{{ glass.priceTnd | tnd }}</span><label class="cmp"><input type="checkbox" [checked]="compared" (change)="onCompare($event)"> Comparer</label></div>
    </div>
  </article>`,
})
export class GlassCardComponent {
  private readonly g = signal<Glasses | null>(null);
  @Input({ required: true }) set glass(v: Glasses) { this.g.set(v); this.preview.set(v.color ?? ''); }
  get glass(): Glasses { return this.g()!; }
  @Input() compared = false;
  @Output() readonly open = new EventEmitter<number>();
  /** Emits the wanted state; the parent answers false when the comparator is full. */
  @Output() readonly compareChange = new EventEmitter<{ id: number; checked: boolean; input: HTMLInputElement }>();

  readonly colors = COLORS;
  readonly preview = signal('');
  readonly swatches = computed(() => uniq([this.g()?.color, 'noir', 'ecaille', 'bleu', 'vert']).slice(0, 4));
  readonly svg = computed(() => frameSvg({ ...this.g()!, color: this.preview() }));
  onCompare(e: Event): void { const input = e.target as HTMLInputElement; this.compareChange.emit({ id: this.glass.id, checked: input.checked, input }); }
}
