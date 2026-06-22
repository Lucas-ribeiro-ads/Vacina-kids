import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'children/new',
    loadComponent: () => import('./child-form/child-form.component').then((m) => m.ChildFormComponent),
  },
  {
    path: 'children/:id/edit',
    loadComponent: () => import('./child-form/child-form.component').then((m) => m.ChildFormComponent),
  },
  {
    path: 'children/:id/vaccines/new',
    loadComponent: () => import('./vaccine-form/vaccine-form.component').then((m) => m.VaccineFormComponent),
  },
  {
    path: 'children/:id',
    loadComponent: () => import('./child-detail/child-detail.page').then((m) => m.ChildDetailPage),
  },
  {
    path: 'vaccines/new',
    loadComponent: () => import('./vaccine-form/vaccine-form.component').then((m) => m.VaccineFormComponent),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
