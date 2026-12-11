import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { Brand, BrandRequest } from '../models/brand.model';

/** CRUD for /api/brands. The `brands` signal is the shared state read by the components. */
@Injectable({ providedIn: 'root' })
export class BrandService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/brands';
  readonly brands = signal<Brand[]>([]);

  loadAll(): void { this.http.get<Brand[]>(this.apiUrl).subscribe({ next: v => this.brands.set(v), error: () => undefined }); }
  create(body: BrandRequest) { return this.http.post<Brand>(this.apiUrl, body).pipe(tap(() => this.loadAll())); }
  update(id: number, body: BrandRequest) { return this.http.put<Brand>(`${this.apiUrl}/${id}`, body).pipe(tap(() => this.loadAll())); }
  delete(id: number) { return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(tap(() => this.loadAll())); }
}
