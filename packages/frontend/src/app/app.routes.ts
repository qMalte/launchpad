import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'projects',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/projects/projects.component').then((m) => m.ProjectsComponent),
  },
  {
    path: 'releases',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/releases/releases.component').then((m) => m.ReleasesComponent),
  },
  {
    path: 'configs',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/configs/configs.component').then((m) => m.ConfigsComponent),
  },
  {
    path: 'api-docs',
    loadComponent: () =>
      import('./pages/api-docs/api-docs.component').then((m) => m.ApiDocsComponent),
  },
];
