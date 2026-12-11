import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { BrandService } from './brand.service';

describe('BrandService', () => {
  let service: BrandService; let http: HttpTestingController;
  const ray = { id: 1, name: 'Rayon', country: 'Tunisie', description: null };
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(BrandService); http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('loads the brands into the signal', () => {
    service.loadAll();
    const req = http.expectOne('/api/brands'); expect(req.request.method).toBe('GET');
    req.flush([ray]);
    expect(service.brands()).toEqual([ray]);
  });
  it('creates a brand with POST then reloads the list', () => {
    service.create({ name: 'Rayon', country: 'Tunisie', description: null }).subscribe();
    const req = http.expectOne('/api/brands'); expect(req.request.method).toBe('POST');
    req.flush(ray); http.expectOne('/api/brands').flush([ray]);
    expect(service.brands().length).toBe(1);
  });
  it('updates a brand with PUT /api/brands/{id}', () => {
    service.update(1, { name: 'Rayon 2', country: null, description: null }).subscribe();
    const req = http.expectOne('/api/brands/1'); expect(req.request.method).toBe('PUT'); expect(req.request.body.name).toBe('Rayon 2');
    req.flush({ ...ray, name: 'Rayon 2' }); http.expectOne('/api/brands').flush([{ ...ray, name: 'Rayon 2' }]);
    expect(service.brands()[0].name).toBe('Rayon 2');
  });
  it('deletes a brand with DELETE and does not reload when the server refuses', () => {
    let failed = false;
    service.delete(1).subscribe({ error: () => failed = true });
    http.expectOne('/api/brands/1').flush('in use', { status: 409, statusText: 'Conflict' });
    http.expectNone('/api/brands');
    expect(failed).toBe(true);
  });
});
