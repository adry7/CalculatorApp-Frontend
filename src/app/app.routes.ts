import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { GuestGuard } from './guards/guest.guard';

export const routes: Routes = [
  // Default redirect
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  
  // Auth routes (for guests only)
  {
    path: 'auth',
    canActivate: [GuestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./components/auth/login/login.component').then(m => m.LoginComponent),
        title: 'Sign In - Calculator Pro'
      },
      {
        path: 'register',
        loadComponent: () => import('./components/auth/register/register.component').then(m => m.RegisterComponent),
        title: 'Sign Up - Calculator Pro'
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },
  
  // Protected routes (for authenticated users only)
  {
    path: 'dashboard',
    canActivate: [AuthGuard],
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
    title: 'Dashboard - Calculator Pro'
  },
  
  {
    path: 'calculator',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  
  {
    path: 'history',
    canActivate: [AuthGuard],
    loadComponent: () => import('./components/history/history.component').then(m => m.HistoryComponent),
    title: 'Calculation History - Calculator Pro'
  },
  
  {
    path: 'profile',
    canActivate: [AuthGuard],
    loadComponent: () => import('./components/profile/profile.component').then(m => m.ProfileComponent),
    title: 'My Profile - Calculator Pro'
  },
  
  // Wildcard route - must be last
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];
