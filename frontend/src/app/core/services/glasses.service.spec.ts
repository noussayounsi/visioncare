import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { GlassesService } from './glasses.service';

describe('GlassesService', () => {
 let service:GlassesService; let http:HttpTestingController;
 beforeEach(()=>{TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});service=TestBed.inject(GlassesService);http=TestBed.inject(HttpTestingController);});
 afterEach(()=>http.verify());
 it('loads the catalogue from the REST API',()=>{
  service.loadAll();const req=http.expectOne('/api/glasses');expect(req.request.method).toBe('GET');
  req.flush([{id:1,name:'Sirocco',priceTnd:120,type:'PRESCRIPTION'}]);
  expect(service.glasses().length).toBe(1);expect(service.loading()).toBe(false);
 });
});
