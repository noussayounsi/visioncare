import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { AdminTestAttempt, AdminUser, TestAttemptRequest } from '../models/test-attempt.model';

/**
 * CRUD for the third entity of the admin space (after glasses and brands):
 * /api/admin/test-attempts. The signal is the shared state read by the admin page.
 */
@Injectable({ providedIn: 'root' })
export class AdminTestAttemptService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/admin/test-attempts';
  readonly attempts = signal<AdminTestAttempt[]>([]);
  readonly users = signal<AdminUser[]>([]);

  loadAll(): void {
    this.http.get<AdminTestAttempt[]>(this.apiUrl).subscribe({ next: v => this.attempts.set(v), error: () => this.attempts.set([]) });
  }
  loadUsers(): void {
    this.http.get<AdminUser[]>(`${this.apiUrl}/users`).subscribe({ next: v => this.users.set(v), error: () => this.users.set([]) });
  }
  create(body: TestAttemptRequest) {
    return this.http.post<AdminTestAttempt>(this.apiUrl, body).pipe(tap(() => this.loadAll()));
  }
  update(id: number, body: TestAttemptRequest) {
    return this.http.put<AdminTestAttempt>(`${this.apiUrl}/${id}`, body).pipe(tap(() => this.loadAll()));
  }
  delete(id: number) {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(tap(() => this.loadAll()));
  }
}
