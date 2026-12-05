import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Glasses, GlassesType } from '../../core/models/glasses.model';
import { GlassesService } from '../../core/services/glasses.service';
import { CompareService } from '../../core/services/compare.service';
import { ToastService } from '../../core/services/toast.service';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';
import { LabelPipe } from '../../shared/pipes/label.pipe';
import { TrustedHtmlPipe } from '../../shared/pipes/trusted-html.pipe';
import { COLORS, cap, frameSvg, label } from '../../shared/visual';

interface Brand { id: number; name: string; country: string | null; description: string | null; }
interface Stats { testAttempts?: number; acuityBands?: { low: number; mid: number; high: number }; }

/** Custom validator: a price strictly greater than 0. */
export const positivePrice: ValidatorFn = (c): ValidationErrors | null => Number(c.value) > 0 ? null : { positivePrice: true };

@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule, NgTemplateOutlet, ModalComponent, TndPipe, LabelPipe, TrustedHtmlPipe],
  templateUrl: './admin.component.html',
})
export class AdminComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  private readonly cmp = inject(CompareService);
  protected readonly glasses = inject(GlassesService);
  readonly tab = signal<'glasses' | 'brands' | 'stats'>('glasses');
  readonly tabs = [['glasses', 'Lunettes'], ['brands', 'Marques'], ['stats', 'Statistiques']] as const;
  readonly q = signal('');
  readonly brands = signal<Brand[]>([]);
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
    this.glasses.loadAll(); this.loadBrands();
    this.http.get<Stats>('/api/admin/stats').subscribe({ next: v => this.stats.set(v), error: () => undefined });
  }
  loadBrands(): void { this.http.get<Brand[]>('/api/brands').subscribe({ next: v => this.brands.set(v), error: () => undefined }); }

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
    const body = { ...base, ...v, name: v.name.trim(), priceTnd: Math.round(Number(v.priceTnd) * 1000) / 1000 };
    const req = e && e !== 'new' ? this.http.put('/api/glasses/' + e.id, body) : this.http.post('/api/glasses', body);
    req.subscribe({ next: () => { this.editing.set(null); this.toast.show('Enregistré'); this.glasses.loadAll(); }, error: () => this.toast.show('Enregistrement impossible : vérifiez les champs.') });
  }
  remove(g: Glasses): void {
    this.hidden.update(h => [...h, g.id]); this.cmp.remove(g.id);
    this.toast.undoable(`« ${g.name} » supprimée`,
      () => this.http.delete('/api/glasses/' + g.id).subscribe({ next: () => { this.glasses.loadAll(); this.hidden.update(h => h.filter(x => x !== g.id)); }, error: () => { this.hidden.update(h => h.filter(x => x !== g.id)); this.toast.show('Suppression impossible.'); } }),
      () => this.hidden.update(h => h.filter(x => x !== g.id)));
  }
  addBrand(e: Event): void {
    e.preventDefault();
    const v = this.brandName().trim();
    if (!v) { this.toast.show('Saisissez le nom de la marque.'); return; }
    if (this.brands().some(b => b.name.toLowerCase() === v.toLowerCase())) { this.toast.show('Cette marque existe déjà.'); return; }
    this.http.post('/api/brands', { name: v, country: null, description: null }).subscribe({ next: () => { this.brandName.set(''); this.loadBrands(); this.toast.show('Marque ajoutée'); }, error: () => this.toast.show('Ajout impossible.') });
  }
  editBrand(b: Brand): void { this.brandForm.reset({ name: b.name, country: b.country ?? '', description: b.description ?? '' }); this.brandEditing.set(b); }
  saveBrand(): void {
    const b = this.brandEditing(); if (!b || this.brandForm.invalid) return;
    const v = this.brandForm.getRawValue();
    this.http.put('/api/brands/' + b.id, { name: v.name.trim(), country: v.country.trim() || null, description: v.description.trim() || null }).subscribe({
      next: () => { this.brandEditing.set(null); this.loadBrands(); this.glasses.loadAll(); this.toast.show('Marque modifiée'); },
      error: e => this.toast.show(e?.status === 409 ? 'Cette marque existe déjà.' : 'Modification impossible.'),
    });
  }
  deleteBrand(b: Brand & { count: number }): void {
    if (b.count) { this.toast.show(`Impossible : ${b.count} monture${b.count > 1 ? 's' : ''} utilisent cette marque. Réaffectez-les d’abord.`); return; }
    this.http.delete('/api/brands/' + b.id).subscribe({ next: () => { this.loadBrands(); this.toast.show('Marque supprimée'); }, error: e => this.toast.show(e?.status === 409 ? 'Impossible : des montures utilisent encore cette marque.' : 'Suppression impossible.') });
  }
}
