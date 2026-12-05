import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { GlassesService } from './glasses.service';
import { ToastService } from './toast.service';

const KEY = 'visioncare.compare';

/** Comparator state (max 3 frames), kept in localStorage like the reference model; also drives the detail modal. */
@Injectable({ providedIn: 'root' })
export class CompareService {
  private readonly toast = inject(ToastService);
  private readonly glasses = inject(GlassesService);
  readonly ids = signal<number[]>(this.read());
  readonly compareOpen = signal(false);
  readonly detailId = signal<number | null>(null);
  readonly selected = computed(() => this.ids().map(id => this.glasses.glasses().find(g => g.id === id)).filter(g => !!g));

  constructor() { effect(() => { try { localStorage.setItem(KEY, JSON.stringify(this.ids())); } catch { /* storage unavailable */ } }); }

  has(id: number): boolean { return this.ids().includes(id); }
  /** Returns false when the comparator is already full. */
  add(id: number): boolean {
    if (this.has(id)) return true;
    if (this.ids().length >= 3) return false;
    this.ids.update(v => [...v, id]); return true;
  }
  remove(id: number): void { this.ids.update(v => v.filter(x => x !== id)); }
  setChecked(id: number, checked: boolean): boolean {
    if (!checked) { this.remove(id); return true; }
    if (this.add(id)) return true;
    this.toast.show('Vous pouvez comparer 3 modèles au maximum. Retirez-en un d’abord.'); return false;
  }
  clear(): void { this.ids.set([]); }
  private read(): number[] { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter(Number.isInteger) : []; } catch { return []; } }
}
