import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { catchError, finalize, tap, throwError } from 'rxjs';
import { Glasses, GlassesRequest } from '../models/glasses.model';

@Injectable({ providedIn: 'root' })
export class GlassesService {
  private readonly apiUrl = '/api/glasses';
  readonly glasses = signal<Glasses[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  constructor(private readonly http: HttpClient) {}
  loadAll(): void { this.loading.set(true); this.error.set(null); this.http.get<Glasses[]>(this.apiUrl).pipe(tap((items) => this.glasses.set(items)), catchError(() => { this.error.set('Le catalogue est temporairement indisponible. Réessayez dans un instant.'); return throwError(() => new Error('Impossible de charger les lunettes.')); }), finalize(() => this.loading.set(false))).subscribe({ error: () => undefined }); }
  findById(id: number) { return this.http.get<Glasses>(`${this.apiUrl}/${id}`); }
  // CRUD: each call refreshes the shared `glasses` signal on success, so every page sees the change.
  create(body: GlassesRequest) { return this.http.post<Glasses>(this.apiUrl, body).pipe(tap(() => this.loadAll())); }
  update(id: number, body: GlassesRequest) { return this.http.put<Glasses>(`${this.apiUrl}/${id}`, body).pipe(tap(() => this.loadAll())); }
  delete(id: number) { return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(tap(() => this.loadAll())); }
}
