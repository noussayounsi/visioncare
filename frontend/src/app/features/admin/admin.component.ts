import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Glasses, GlassesRequest, GlassesType } from '../../core/models/glasses.model';
import { Brand } from '../../core/models/brand.model';
import { AdminTestAttempt, TestCode, TestAttemptRequest } from '../../core/models/test-attempt.model';
import { AdminTestAttemptService } from '../../core/services/admin-test-attempt.service';
import { BrandService } from '../../core/services/brand.service';
import { GlassesService } from '../../core/services/glasses.service';
import { CompareService } from '../../core/services/compare.service';
import { ToastService } from '../../core/services/toast.service';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';
import { LabelPipe } from '../../shared/pipes/label.pipe';
import { TrustedHtmlPipe } from '../../shared/pipes/trusted-html.pipe';
import { COLORS, cap, frameSvg, label } from '../../shared/visual';

interface Stats { testAttempts?: number; acuityBands?: { low: number; mid: number; high: number }; }

/** Custom validator: a price strictly greater than 0. */
export const positivePrice: ValidatorFn = (c): ValidationErrors | null => Number(c.value) > 0 ? null : { positivePrice: true };

/** Custom validator: the score is optional, but when present it must fit the test scale (letters 0–100, comfort 0–18). */
export const attemptScore: ValidatorFn = (c): ValidationErrors | null => {
  if (c.value === null || c.value === '' || c.value === undefined) return null;
  const n = Number(c.value);
  const max = c.parent?.get('testCode')?.value === 'COMFORT-QUESTIONNAIRE' ? 18 : 100;
  return Number.isFinite(n) && n >= 0 && n <= max ? null : { attemptScore: true };
};

@Component({
  selector: 'app-admin',
  imports: [DatePipe, ReactiveFormsModule, NgTemplateOutlet, ModalComponent, TndPipe, LabelPipe, TrustedHtmlPipe],
  templateUrl: './admin.component.html',
})
export class AdminComponent implements OnInit {
  private readonly http = inject(HttpClient); // only for the read-only stats endpoint; CRUD goes through the services
  private readonly toast = inject(ToastService);
  private readonly cmp = inject(CompareService);
  protected readonly glasses = inject(GlassesService);
  private readonly brandService = inject(BrandService);
  private readonly attemptService = inject(AdminTestAttemptService);
  readonly tab = signal<'glasses' | 'brands' | 'results' | 'stats'>('glasses');
  readonly tabs = [['glasses', 'Lunettes'], ['brands', 'Marques'], ['results', 'Résultats'], ['stats', 'Statistiques']] as const;
  readonly q = signal('');
  readonly brands = this.brandService.brands;
  readonly stats = signal<Stats>({});
  /** Frames hidden while their deletion can still be cancelled. */
  readonly hidden = signal<number[]>([]);
  readonly visible = computed(() => this.glasses.glasses().filter(g => !this.hidden().includes(g.id)));
  readonly list = computed(() => { const q = this.q().toLowerCase(); return this.visible().filter(g => !q || `${g.name} ${g.brandName}`.toLowerCase().includes(q)); });

  // ----- Frame form (modal) -----
  readonly editing = signal<Glasses | 'new' | null>(null);
  readonly shapes = ['ronde', 'ovale', 'carree', 'rectangulaire', 'papillon', 'aviateur'];
  readonly colors = Object.keys(COLORS);
  readonly materials = ['acetate', 'bio-acetate', 'metal', 'titane'];
  private readonly fb = inject(FormBuilder).nonNullable;
  readonly form = this.fb.group({
    name: ['', Validators.required], brandId: [0], type: ['PRESCRIPTION' as GlassesType], frameShape: ['ronde'], color: ['noir'], material: ['acetate'],
    priceTnd: [120, [positivePrice]], available: [true],
  });
  private readonly formValue = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  readonly submitted = signal(false);
  readonly preview = computed(() => {
    const v = { ...this.form.getRawValue(), ...this.formValue() };
    return { svg: frameSvg({ name: v.name || 'Nom de la monture', type: v.type!, frameShape: v.frameShape!, color: v.color!, material: v.material! }), name: v.name || 'Nom de la monture', brand: this.brands().find(b => b.id === v.brandId)?.name ?? '', price: Number(v.priceTnd) || 0 };
  });

  // ----- Brands -----
  readonly brandName = signal('');
  readonly brandEditing = signal<Brand | null>(null);
  readonly brandForm = this.fb.group({ name: ['', [Validators.required, Validators.maxLength(120)]], country: ['', Validators.maxLength(80)], description: [''] });
  // Counts every frame still on the server, including one whose deletion can still be cancelled.
  readonly brandRows = computed(() => this.brands().map(b => ({ ...b, count: this.glasses.glasses().filter(g => g.brandId === b.id).length })));

  // ----- Test results (third CRUD) -----
  readonly attempts = this.attemptService.attempts;
  readonly users = this.attemptService.users;
  readonly attemptQ = signal('');
  readonly hiddenAttempts = signal<number[]>([]);
  readonly attemptRows = computed(() => {
    const q = this.attemptQ().toLowerCase();
    return this.attempts()
      .filter(a => !this.hiddenAttempts().includes(a.id))
      .filter(a => !q || `${a.userName} ${a.userEmail} ${a.testCode} ${a.interpretation ?? ''}`.toLowerCase().includes(q));
  });
  readonly attemptEditing = signal<AdminTestAttempt | 'new' | null>(null);
  readonly attemptSubmitted = signal(false);
  readonly attemptForm = this.fb.group({
    userId: [0, Validators.required],
    testCode: ['LETTER-READING' as TestCode],
    resultScore: [80, [attemptScore]],
    interpretation: ['', Validators.maxLength(500)],
    completedAt: [''],
  });
  private readonly attemptValue = toSignal(this.attemptForm.valueChanges, { initialValue: this.attemptForm.getRawValue() });
  readonly scoreMax = computed(() => this.attemptValue().testCode === 'COMFORT-QUESTIONNAIRE' ? 18 : 100);
  readonly testOptions = [['LETTER-READING', 'Lecture de lettres'], ['COMFORT-QUESTIONNAIRE', 'Confort visuel']] as const;

  // ----- Stats (computed from the catalogue, like the model) -----
  readonly by = (k: 'brandName' | 'frameShape' | 'material') => computed(() => {
    const c: Record<string, number> = {}; this.visible().forEach(g => { const v = g[k] ?? '—'; c[v] = (c[v] || 0) + 1; });
    const arr = Object.entries(c).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...arr.map(x => x[1]));
    return arr.map(([key, n]) => ({ label: cap(label(key)), n, pct: n / mx * 100 }));
  });
  readonly byBrand = this.by('brandName'); readonly byShape = this.by('frameShape'); readonly byMaterial = this.by('material');
  readonly median = (t: GlassesType) => computed(() => {
    const a = this.visible().filter(g => g.type === t).map(g => g.priceTnd).sort((x, y) => x - y);
    return a.length ? (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2) : null;
  });
  readonly medVue = this.median('PRESCRIPTION'); readonly medSoleil = this.median('SUNGLASSES');
  readonly acuity = computed(() => {
    const b = this.stats().acuityBands; if (!b) return null;
    const rows = [['< 0,5', +b.low], ['0,5 – 0,7', +b.mid], ['≥ 0,8', +b.high]] as [string, number][];
    const total = rows.reduce((s, r) => s + r[1], 0), mx = Math.max(1, ...rows.map(r => r[1]));
    return total >= 5 ? rows.map(([l, n]) => ({ label: l, n, pct: n / mx * 100 })) : null;
  });

  ngOnInit(): void {
    this.glasses.loadAll(); this.brandService.loadAll();
    this.attemptService.loadAll(); this.attemptService.loadUsers();
    this.http.get<Stats>('/api/admin/stats').subscribe({ next: v => this.stats.set(v), error: () => undefined });
  }

  openForm(g?: Glasses): void {
    this.submitted.set(false);
    this.form.reset({ name: g?.name ?? '', brandId: g?.brandId ?? this.brands()[0]?.id ?? 0, type: g?.type ?? 'PRESCRIPTION', frameShape: g?.frameShape ?? 'ronde', color: g?.color ?? 'noir', material: g?.material ?? 'acetate', priceTnd: g?.priceTnd ?? 120, available: g?.available ?? true });
    this.editing.set(g ?? 'new');
  }
  saveForm(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;
    const e = this.editing(), v = this.form.getRawValue();
    const base = e && e !== 'new' ? { reference: e.reference, description: e.description, style: e.style, imageUrl: e.imageUrl } : { reference: null, description: null, style: null, imageUrl: null };
    const body: GlassesRequest = { ...base, ...v, name: v.name.trim(), priceTnd: Math.round(Number(v.priceTnd) * 1000) / 1000 };
    const req = e && e !== 'new' ? this.glasses.update(e.id, body) : this.glasses.create(body);
    req.subscribe({ next: () => { this.editing.set(null); this.toast.show('Enregistré'); }, error: () => this.toast.show('Enregistrement impossible : vérifiez les champs.') });
  }
  remove(g: Glasses): void {
    this.hidden.update(h => [...h, g.id]); this.cmp.remove(g.id);
    this.toast.undoable(`« ${g.name} » supprimée`,
      () => this.glasses.delete(g.id).subscribe({ next: () => { this.hidden.update(h => h.filter(x => x !== g.id)); }, error: () => { this.hidden.update(h => h.filter(x => x !== g.id)); this.toast.show('Suppression impossible.'); } }),
      () => this.hidden.update(h => h.filter(x => x !== g.id)));
  }
  addBrand(e: Event): void {
    e.preventDefault();
    const v = this.brandName().trim();
    if (!v) { this.toast.show('Saisissez le nom de la marque.'); return; }
    if (this.brands().some(b => b.name.toLowerCase() === v.toLowerCase())) { this.toast.show('Cette marque existe déjà.'); return; }
    this.brandService.create({ name: v, country: null, description: null }).subscribe({ next: () => { this.brandName.set(''); this.toast.show('Marque ajoutée'); }, error: () => this.toast.show('Ajout impossible.') });
  }
  editBrand(b: Brand): void { this.brandForm.reset({ name: b.name, country: b.country ?? '', description: b.description ?? '' }); this.brandEditing.set(b); }
  saveBrand(): void {
    const b = this.brandEditing(); if (!b || this.brandForm.invalid) return;
    const v = this.brandForm.getRawValue();
    this.brandService.update(b.id, { name: v.name.trim(), country: v.country.trim() || null, description: v.description.trim() || null }).subscribe({
      next: () => { this.brandEditing.set(null); this.glasses.loadAll(); this.toast.show('Marque modifiée'); }, // reload frames: they show the brand name
      error: e => this.toast.show(e?.status === 409 ? 'Cette marque existe déjà.' : 'Modification impossible.'),
    });
  }
  deleteBrand(b: Brand & { count: number }): void {
    if (b.count) { this.toast.show(`Impossible : ${b.count} monture${b.count > 1 ? 's' : ''} utilisent cette marque. Réaffectez-les d’abord.`); return; }
    this.brandService.delete(b.id).subscribe({ next: () => { this.toast.show('Marque supprimée'); }, error: e => this.toast.show(e?.status === 409 ? 'Impossible : des montures utilisent encore cette marque.' : 'Suppression impossible.') });
  }

  // ----- Test results (third CRUD) -----
  constructor() {
    // The score scale depends on the selected test: re-check it when the test changes.
    this.attemptForm.controls.testCode.valueChanges.subscribe(() =>
      this.attemptForm.controls.resultScore.updateValueAndValidity({ emitEvent: false }));
  }
  openAttempt(a?: AdminTestAttempt): void {
    this.attemptSubmitted.set(false);
    this.attemptForm.reset({
      userId: a?.userId ?? this.users()[0]?.id ?? 0,
      testCode: a?.testCode ?? 'LETTER-READING',
      resultScore: a?.resultScore ?? 80,
      interpretation: a?.interpretation ?? '',
      completedAt: this.toLocalInput(a?.completedAt ?? null),
    });
    this.attemptEditing.set(a ?? 'new');
  }
  saveAttempt(): void {
    this.attemptSubmitted.set(true);
    if (this.attemptForm.invalid) return;
    const e = this.attemptEditing(), v = this.attemptForm.getRawValue();
    const body: TestAttemptRequest = {
      userId: Number(v.userId), testCode: v.testCode as TestCode,
      resultScore: v.resultScore === null || v.resultScore === undefined ? null : Number(v.resultScore),
      interpretation: v.interpretation?.trim() || null,
      completedAt: this.fromLocalInput(v.completedAt),
    };
    const req = e && e !== 'new' ? this.attemptService.update(e.id, body) : this.attemptService.create(body);
    req.subscribe({ next: () => { this.attemptEditing.set(null); this.toast.show('Résultat enregistré'); }, error: () => this.toast.show('Enregistrement impossible : vérifiez le compte, le test et le score.') });
  }
  removeAttempt(a: AdminTestAttempt): void {
    this.hiddenAttempts.update(h => [...h, a.id]);
    this.toast.undoable(`Résultat de ${a.userName} supprimé`,
      () => this.attemptService.delete(a.id).subscribe({ error: () => { this.hiddenAttempts.update(h => h.filter(x => x !== a.id)); this.toast.show('Suppression impossible.'); } }),
      () => this.hiddenAttempts.update(h => h.filter(x => x !== a.id)));
  }
  testLabel(code: TestCode): string { return code === 'COMFORT-QUESTIONNAIRE' ? 'Confort visuel' : 'Lecture de lettres'; }
  scoreLabel(a: AdminTestAttempt): string {
    if (a.resultScore === null) return '—';
    return a.testCode === 'COMFORT-QUESTIONNAIRE' ? `${a.resultScore}/18` : `${(a.resultScore / 100).toFixed(1).replace('.', ',')}`;
  }
  private toLocalInput(iso: string | null): string {
    if (!iso) return '';
    const d = new Date(iso), p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  private fromLocalInput(value: string | null): string | null {
    return value ? new Date(value).toISOString() : null;
  }
}
