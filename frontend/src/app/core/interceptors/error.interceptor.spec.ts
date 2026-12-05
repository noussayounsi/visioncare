import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { errorInterceptor } from './error.interceptor';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

describe('errorInterceptor', () => {
  let http: HttpClient; let ctrl: HttpTestingController; let auth: AuthService; let toast: ToastService;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(withInterceptors([errorInterceptor])), provideHttpClientTesting()] });
    http = TestBed.inject(HttpClient); ctrl = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService); toast = TestBed.inject(ToastService);
    ctrl.expectOne('/api/auth/me').flush({ id: 1, firstName: 'Ines', lastName: 'T', email: 'i@t.tn', role: 'USER' });
  });

  it('logs the user out when a protected call returns 401', () => {
    const nav = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    http.get('/api/tests/history').subscribe({ error: () => undefined });
    const req = ctrl.expectOne('/api/tests/history');
    expect(req.request.withCredentials).toBe(true);
    req.flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(auth.user()).toBeNull();
    expect(nav).toHaveBeenCalledWith('/connexion');
    expect(toast.toasts()[0].message).toContain('session a expiré');
  });
});
