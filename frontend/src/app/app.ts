import { Component, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  readonly menuOpen = signal(false);
  readonly chatOpen = signal(false);
  readonly chatInput = signal('');
  readonly chatMessages = signal<{from: 'user'|'assistant'; text: string}[]>([]);
  protected readonly navigation = [
    {label:'Accueil',path:'/'},{label:'Tableau de bord',path:'/tableau-de-bord'},
    {label:'Œil 3D',path:'/oeil-3d'},{label:'Tests',path:'/tests'},
    {label:'Catalogue',path:'/catalogue'},{label:'Pour vous',path:'/recommandation'}
  ];
  constructor(public readonly auth: AuthService, private readonly router: Router, private readonly http: HttpClient) {}
  toggleMenu(): void { this.menuOpen.update(value => !value); }
  logout(): void { this.auth.logout().subscribe({complete:()=>this.router.navigateByUrl('/')}); }
  sendChat(event: Event): void {
    event.preventDefault();
    const text=this.chatInput().trim(); if(!text) return;
    this.chatMessages.update(v=>[...v,{from:'user',text}]); this.chatInput.set('');
    this.http.post<{answer:string}>('/api/ai/chat',{message:text}).subscribe({
      next: response => this.chatMessages.update(v=>[...v,{from:'assistant',text:response.answer}]),
      error: () => this.chatMessages.update(v=>[...v,{from:'assistant',text:'L’assistant est temporairement indisponible. Réessayez dans un instant.'}])
    });
  }
}
