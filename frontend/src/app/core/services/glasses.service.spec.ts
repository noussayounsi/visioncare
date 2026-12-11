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
 const body={brandId:1,name:'Sirocco',reference:null,description:null,priceTnd:120,type:'PRESCRIPTION' as const,frameShape:'ronde',material:'acetate',color:'noir',style:null,imageUrl:null,available:true};
 it('creates a frame with POST then reloads the catalogue',()=>{
  service.create(body).subscribe();const req=http.expectOne('/api/glasses');expect(req.request.method).toBe('POST');expect(req.request.body).toEqual(body);
  req.flush({id:7,brandName:'VC',...body});http.expectOne('/api/glasses').flush([{id:7,brandName:'VC',...body}]);
  expect(service.glasses()[0].id).toBe(7);
 });
 it('updates a frame with PUT /api/glasses/{id}',()=>{
  service.update(7,body).subscribe();const req=http.expectOne('/api/glasses/7');expect(req.request.method).toBe('PUT');
  req.flush({id:7,brandName:'VC',...body});http.expectOne('/api/glasses').flush([]);
 });
 it('deletes a frame with DELETE /api/glasses/{id}',()=>{
  service.delete(7).subscribe();const req=http.expectOne('/api/glasses/7');expect(req.request.method).toBe('DELETE');
  req.flush(null);http.expectOne('/api/glasses').flush([]);expect(service.glasses()).toEqual([]);
 });
});
