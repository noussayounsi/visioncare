import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AdminTestAttemptService } from './admin-test-attempt.service';
import { AdminTestAttempt } from '../models/test-attempt.model';

describe('AdminTestAttemptService', () => {
  let service: AdminTestAttemptService; let http: HttpTestingController;
  const row: AdminTestAttempt = {
    id: 7, userId: 2, userName: 'Ines Younsi', userEmail: 'ines@visioncare.tn',
    testCode: 'LETTER-READING', completedAt: '2026-12-11T10:00:00Z', resultScore: 80, interpretation: 'œil droit',
  };
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AdminTestAttemptService); http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('loads every result into the signal', () => {
    service.loadAll();
    const req = http.expectOne('/api/admin/test-attempts'); expect(req.request.method).toBe('GET');
    req.flush([row]);
    expect(service.attempts()).toEqual([row]);
  });
  it('loads the accounts used by the form', () => {
    service.loadUsers();
    const req = http.expectOne('/api/admin/test-attempts/users'); expect(req.request.method).toBe('GET');
    req.flush([{ id: 2, firstName: 'Ines', lastName: 'Younsi', email: 'ines@visioncare.tn', role: 'USER' }]);
    expect(service.users().length).toBe(1);
  });
  it('creates a result with POST then reloads the list', () => {
    service.create({ userId: 2, testCode: 'LETTER-READING', resultScore: 80, interpretation: 'œil droit', completedAt: null }).subscribe();
    const req = http.expectOne('/api/admin/test-attempts'); expect(req.request.method).toBe('POST');
    expect(req.request.body.testCode).toBe('LETTER-READING');
    req.flush(row); http.expectOne('/api/admin/test-attempts').flush([row]);
    expect(service.attempts().length).toBe(1);
  });
  it('updates a result with PUT /api/admin/test-attempts/{id}', () => {
    service.update(7, { userId: 2, testCode: 'COMFORT-QUESTIONNAIRE', resultScore: 12, interpretation: 'gêne modérée', completedAt: null }).subscribe();
    const req = http.expectOne('/api/admin/test-attempts/7'); expect(req.request.method).toBe('PUT');
    expect(req.request.body.resultScore).toBe(12);
    req.flush({ ...row, testCode: 'COMFORT-QUESTIONNAIRE', resultScore: 12 }); http.expectOne('/api/admin/test-attempts').flush([row]);
    expect(service.attempts().length).toBe(1);
  });
  it('deletes a result with DELETE and does not reload when the server refuses', () => {
    let failed = false;
    service.delete(7).subscribe({ error: () => failed = true });
    http.expectOne('/api/admin/test-attempts/7').flush('missing', { status: 404, statusText: 'Not Found' });
    http.expectNone('/api/admin/test-attempts');
    expect(failed).toBe(true);
  });
});
