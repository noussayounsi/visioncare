import { Component, DestroyRef, OnInit, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Subject, switchMap, catchError, of } from 'rxjs';
import { Glasses } from '../../core/models/glasses.model';
import { GlassesService } from '../../core/services/glasses.service';
import { CompareService } from '../../core/services/compare.service';
import { GlassCardComponent } from '../../shared/components/glass-card/glass-card.component';
import { LabelPipe } from '../../shared/pipes/label.pipe';
import { uniq } from '../../shared/visual';

/** Custom validator: the budget must be a number between 0 and 5000 TND (same limit as the API). */
export const budgetRangeValidator: ValidatorFn = (control): ValidationErrors | null => {
  const value = Number(control.value); return Number.isFinite(value) && value >= 0 && value <= 5000 ? null : { budgetRange: true };
};
type PrefKey = 'styles' | 'shapes' | 'colors' | 'materials' | 'brands';
type Prefs = Record<PrefKey, string[]>;
type Recommendation = { glass: Glasses; score: number; reasons: string[]; compromise: string | null };
const KEY = 'visioncare.reco';
const emptyPrefs = (): Prefs => ({ styles: [], shapes: [], colors: [], materials: [], brands: [] });

@Component({
  selector: 'app-recommendation',
  imports: [ReactiveFormsModule, GlassCardComponent, LabelPipe],
  template: `
  <div class="wrap page"><div class="page-head"><p class="eyebrow">Pour vous</p><h1 style="font-size:2.8rem">Des montures qui vous ressemblent.</h1><p>Réglez votre budget et vos préférences : le classement se met à jour en direct, avec les raisons de chaque choix.</p></div>
  <div class="cols"><aside class="side" [formGroup]="form">
    <div class="field"><label for="bn">Budget</label><div style="display:grid;grid-template-columns:1fr 100px;gap:12px;align-items:center"><input type="range" min="50" max="300" step="5" formControlName="budget" aria-label="Budget en curseur"><input type="number" id="bn" min="0" max="5000" formControlName="budget" aria-label="Budget en TND"></div>
      @if (form.controls.budget.invalid) {<span class="err">Saisissez un budget entre 0 et 5 000 TND.</span>}</div>
    @for (g of groups(); track g.key) {
      <div><h3>{{ g.label }}</h3><div class="chips">@for (v of g.values; track v) {<button class="chip" type="button" [attr.aria-pressed]="prefs()[g.key].includes(v)" (click)="toggle(g.key, v)">{{ v | label:'cap' }}</button>}</div></div>
    }
    <button class="btn ghost sm" type="button" (click)="reset()">Effacer les préférences</button>
  </aside>
  <section>
    @if (glasses.error()) { <div class="empty"><p>{{ glasses.error() }}</p></div> }
    @else if (results().length) {
      <div class="grid-cards">@for (r of results(); track r.glass.id) {
        <app-glass-card [glass]="r.glass" [compared]="cmp.has(r.glass.id)" (open)="cmp.detailId.set($event)" (compareChange)="onCompare($event)">
          <div class="score" role="img" [attr.aria-label]="'Compatibilité ' + r.score + ' %'"><i [style.width.%]="r.score"></i></div><p class="why"><strong>{{ r.score }} % compatible</strong></p>
          <details class="why"><summary style="cursor:pointer">Pourquoi ce choix ?</summary><ul>
            @for (x of r.reasons; track x) {<li>{{ x }}</li>}
            @if (r.compromise) {<li>Compromis : {{ r.compromise }}</li>}
            @if (!r.reasons.length && !r.compromise) {<li>Sans préférence précise, classement par budget et popularité.</li>}
          </ul></details>
        </app-glass-card>
      }</div>
    } @else if (!loading()) { <div class="empty"><p>Aucune monture ne tient dans ce budget. Augmentez-le un peu : nous incluons jusqu’à 30 % au-dessus.</p></div> }
  </section></div></div>`,
})
export class RecommendationComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly http = inject(HttpClient);
  protected readonly glasses = inject(GlassesService);
  protected readonly cmp = inject(CompareService);
  private readonly saved = this.read();
  readonly budget = signal(this.saved.budget);
  readonly prefs = signal<Prefs>(this.saved.prefs);
  readonly results = signal<Recommendation[]>([]);
  readonly loading = signal(false);
  readonly form = this.fb.group({ budget: [this.saved.budget, [budgetRangeValidator]] });
  readonly groups = computed(() => {
    const all = this.glasses.glasses();
    return ([['styles', 'Style', ['classique', 'moderne', 'audacieux', 'minimaliste', 'sportif']], ['shapes', 'Forme', uniq(all.map(g => g.frameShape))], ['colors', 'Couleur', uniq(all.map(g => g.color))], ['materials', 'Matière', uniq(all.map(g => g.material))], ['brands', 'Marque', uniq(all.map(g => g.brandName))]] as [PrefKey, string, string[]][])
      .map(([key, label, values]) => ({ key, label, values }));
  });
  private readonly refresh$ = new Subject<void>();

  constructor() {
    effect(() => { try { localStorage.setItem(KEY, JSON.stringify({ budget: this.budget(), prefs: this.prefs() })); } catch { /* storage unavailable */ } });
    // switchMap drops outdated answers when the user moves the slider quickly.
    this.refresh$.pipe(switchMap(() => {
      this.loading.set(true);
      return this.http.post<{ glasses: Glasses; score: number; reasons?: string[]; compromise?: string | null }[]>('/api/recommendations', { budgetTnd: this.budget(), type: null, ...this.prefs() }).pipe(catchError(() => of([])));
    }), takeUntilDestroyed(this.destroyRef)).subscribe(items => {
      this.results.set(items.map(x => ({ glass: x.glasses, score: x.score, reasons: x.reasons ?? [], compromise: x.compromise ?? null })));
      this.loading.set(false);
    });
  }
  ngOnInit(): void {
    this.glasses.loadAll(); this.refresh$.next();
    this.form.controls.budget.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(v => { if (this.form.controls.budget.valid) { this.budget.set(Number(v) || 0); this.refresh$.next(); } });
  }
  toggle(k: PrefKey, v: string): void { this.prefs.update(p => ({ ...p, [k]: p[k].includes(v) ? p[k].filter(x => x !== v) : [...p[k], v] })); this.refresh$.next(); }
  reset(): void { this.prefs.set(emptyPrefs()); this.form.controls.budget.setValue(150); }
  onCompare(e: { id: number; checked: boolean; input: HTMLInputElement }): void { if (!this.cmp.setChecked(e.id, e.checked)) e.input.checked = false; }
  private read(): { budget: number; prefs: Prefs } {
    try { const v = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return { budget: Number.isFinite(v.budget) ? v.budget : 150, prefs: { ...emptyPrefs(), ...v.prefs } }; }
    catch { return { budget: 150, prefs: emptyPrefs() }; }
  }
}
