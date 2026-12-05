import { Injectable, signal } from '@angular/core';

export interface Toast { id: number; message: string; action?: { label: string; run: () => void }; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private next = 0;
  show(message: string, action?: Toast['action']): void {
    const t = { id: ++this.next, message, action };
    this.toasts.update(list => [...list, t]);
    setTimeout(() => this.dismiss(t.id), action ? 8000 : 3200);
  }
  dismiss(id: number): void { this.toasts.update(list => list.filter(t => t.id !== id)); }
  /** Model's "undo" pattern: the change is applied in the UI now and committed after the toast closes. */
  undoable(message: string, commit: () => void, undo: () => void): void {
    let cancelled = false;
    this.show(message, { label: 'Annuler', run: () => { cancelled = true; undo(); } });
    setTimeout(() => { if (!cancelled) commit(); }, 8000);
  }
}
