import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

export interface AuthUser { id:number; firstName:string; lastName:string; email:string; role:'USER'|'ADMIN'; birthYear?:number|null; }
@Injectable({providedIn:'root'})
export class AuthService {
  readonly user = signal<AuthUser|null>(null);
  readonly loading = signal(false);
  private resolveInit!: () => void;
  readonly initialized = new Promise<void>(resolve => this.resolveInit = resolve);
  constructor(private readonly http:HttpClient) { this.http.get<AuthUser>('/api/auth/me').subscribe({next:u=>{this.user.set(u);this.resolveInit();},error:()=>{this.user.set(null);this.resolveInit();}}); }
  login(email:string,password:string):Observable<AuthUser>{this.loading.set(true);return this.http.post<AuthUser>('/api/auth/login',{email,password}).pipe(tap({next:u=>{this.user.set(u);this.loading.set(false)},error:()=>this.loading.set(false)}));}
  register(firstName:string,lastName:string,email:string,password:string):Observable<AuthUser>{this.loading.set(true);return this.http.post<AuthUser>('/api/auth/register',{firstName,lastName,email,password}).pipe(tap({next:u=>{this.user.set(u);this.loading.set(false)},error:()=>this.loading.set(false)}));}
  updateProfile(p:{firstName:string;lastName:string;email:string;birthYear:number|null}):Observable<AuthUser>{return this.http.put<AuthUser>('/api/auth/me',p).pipe(tap(u=>this.user.set(u)));}
  logout():Observable<void>{return this.http.post<void>('/api/auth/logout',{}).pipe(tap(()=>this.user.set(null)));}
}
