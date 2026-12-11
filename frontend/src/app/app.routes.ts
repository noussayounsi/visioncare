import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { CatalogComponent } from './features/catalog/catalog.component';
import { GlassDetailComponent } from './features/catalog/glass-detail.component';
import { RecommendationComponent } from './features/recommendation/recommendation.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { TestsComponent } from './features/tests/tests.component';
import { LoginComponent } from './features/login/login.component';
import { ProfileComponent } from './features/profile/profile.component';
import { AdminComponent } from './features/admin/admin.component';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Accueil · VisionCare' },
  { path: 'tableau-de-bord', canActivate: [authGuard], component: DashboardComponent, title: 'Tableau de bord · VisionCare' },
  { path: 'oeil-3d', loadComponent: () => import('./features/eye3d/eye3d.component').then(m => m.Eye3DComponent), // lazy: keeps Three.js out of the initial bundle
    title: 'Œil en 3D · VisionCare' },
  { path: 'tests', canActivate: [authGuard], component: TestsComponent, title: 'Tests visuels · VisionCare' },
  { path: 'catalogue', component: CatalogComponent, title: 'Catalogue · VisionCare' },
  { path: 'catalogue/:id', component: GlassDetailComponent, title: 'Détail des lunettes · VisionCare' },
  { path: 'recommandation', canActivate: [authGuard], component: RecommendationComponent, title: 'Recommandation · VisionCare' },
  { path: 'profil', canActivate: [authGuard], component: ProfileComponent, title: 'Profil · VisionCare' },
  { path: 'connexion', component: LoginComponent, title: 'Connexion · VisionCare' },
  { path: 'admin', canActivate: [adminGuard], component: AdminComponent, title: 'Administration · VisionCare' },
  { path: '**', redirectTo: '' }
];
