import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { CatalogComponent } from './features/catalog/catalog.component';
import { GlassDetailComponent } from './features/catalog/glass-detail.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'VisionCare — Accueil' },
  { path: 'catalogue', component: CatalogComponent, title: 'VisionCare — Catalogue' },
  { path: 'catalogue/:id', component: GlassDetailComponent, title: 'VisionCare — Détail des lunettes' },
  { path: '**', redirectTo: '' },
];
