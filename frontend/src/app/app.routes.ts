import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { CatalogComponent } from './features/catalog/catalog.component';
import { GlassDetailComponent } from './features/catalog/glass-detail.component';
import { RecommendationComponent } from './features/recommendation/recommendation.component';
import { authGuard, adminGuard } from './core/guards/auth.guard';
import { DashboardComponent, Eye3DComponent, TestsComponent, LoginComponent, ProfileComponent, AdminComponent } from './features/other-pages';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'VisionCare — Accueil' },
  { path: 'tableau-de-bord', canActivate:[authGuard], component: DashboardComponent, title: 'VisionCare — Tableau de bord' },
  { path: 'oeil-3d', component: Eye3DComponent, title: 'VisionCare — Œil 3D' },
  { path: 'tests', canActivate:[authGuard], component: TestsComponent, title: 'VisionCare — Tests visuels' },
  { path: 'catalogue', component: CatalogComponent, title: 'VisionCare — Catalogue' },
  { path: 'catalogue/:id', component: GlassDetailComponent, title: 'VisionCare — Détail des lunettes' },
  { path: 'recommandation', canActivate:[authGuard], component: RecommendationComponent, title: 'VisionCare — Pour vous' },
  { path: 'profil', canActivate:[authGuard], component: ProfileComponent, title: 'VisionCare — Profil' },
  { path: 'connexion', component: LoginComponent, title: 'VisionCare — Connexion' },
  { path: 'admin', canActivate:[adminGuard], component: AdminComponent, title: 'VisionCare — Administration' },
  { path: '**', redirectTo: '' }
];
