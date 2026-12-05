import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ToastService } from './toast.service';

/** Raw row returned by GET /api/tests/history. */
interface AttemptRow { id: number; test_type: string; completed_at: string; result_score: number; interpretation: string | null; }

/**
 * A result as the reference model shows it.
 * Storage convention: LETTER-READING score = acuity × 100, interpretation = eye label;
 * COMFORT-QUESTIONNAIRE score = 0–18, interpretation = band.
 */
export type TestResult =
  | { id: number; type: 'LETTERS'; date: string; acuity: number; eyeLabel: string }
  | { id: number; type: 'COMFORT'; date: string; score: number; band: string };

@Injectable({ providedIn: 'root' })
export class TestHistoryService {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  readonly results = signal<TestResult[]>([]);
  readonly letters = computed(() => this.results().filter(r => r.type === 'LETTERS'));
  readonly comfort = computed(() => this.results().filter(r => r.type === 'COMFORT'));

  load(): void {
    this.http.get<AttemptRow[]>('/api/tests/history').subscribe({ next: rows => this.results.set(rows.map(toResult)), error: () => this.results.set([]) });
  }
  saveLetters(acuity: number, eyeLabel: string): Observable<AttemptRow> {
    return this.http.post<AttemptRow>('/api/tests/attempts', { testCode: 'LETTER-READING', resultScore: Math.round(acuity * 100), interpretation: eyeLabel }).pipe(tap(row => this.results.update(v => [toResult(row), ...v])));
  }
  saveComfort(score: number, band: string): Observable<AttemptRow> {
    return this.http.post<AttemptRow>('/api/tests/attempts', { testCode: 'COMFORT-QUESTIONNAIRE', resultScore: score, interpretation: band }).pipe(tap(row => this.results.update(v => [toResult(row), ...v])));
  }
  /** Hides results now; deletes on the server only if the user does not click "Annuler". */
  clear(message: string, afterUndo?: () => void): void {
    const backup = this.results();
    this.results.set([]);
    this.toast.undoable(message,
      () => this.http.delete('/api/tests/history').subscribe({ error: () => { this.results.set(backup); this.toast.show('Suppression impossible. Réessayez.'); } }),
      () => { this.results.set(backup); afterUndo?.(); });
  }
}

function toResult(r: AttemptRow): TestResult {
  return r.test_type === 'LETTER-READING'
    ? { id: r.id, type: 'LETTERS', date: r.completed_at, acuity: r.result_score / 100, eyeLabel: r.interpretation ?? '' }
    : { id: r.id, type: 'COMFORT', date: r.completed_at, score: r.result_score, band: r.interpretation ?? '' };
}
