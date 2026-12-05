import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { ToastService } from './core/services/toast.service';
import { ChatComponent } from './shared/components/chat/chat.component';
import { CatalogOverlaysComponent } from './shared/components/catalog-overlays/catalog-overlays.component';
import { TrustedHtmlPipe } from './shared/pipes/trusted-html.pipe';
import { I } from './shared/visual';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ChatComponent, CatalogOverlaysComponent, TrustedHtmlPipe],
  templateUrl: './app.html',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  protected readonly icons = I;
  readonly menuOpen = signal(false);
  protected readonly links = computed(() => {
    const base: [string, string][] = [['/', 'Accueil'], ['/tableau-de-bord', 'Tableau de bord'], ['/oeil-3d', 'Œil 3D'], ['/tests', 'Tests'], ['/catalogue', 'Catalogue'], ['/recommandation', 'Pour vous']];
    return this.auth.user()?.role === 'ADMIN' ? [...base, ['/admin', 'Admin'] as [string, string]] : base;
  });
  logout(): void { this.auth.logout().subscribe({ complete: () => { this.toast.show('Vous êtes déconnecté.'); this.router.navigateByUrl('/'); } }); }
}
