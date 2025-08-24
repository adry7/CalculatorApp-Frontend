import { Injectable, inject } from '@angular/core';
import { CanActivate, CanActivateChild, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate, CanActivateChild {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    return this.checkAuth(state.url);
  }
  
  canActivateChild(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    return this.checkAuth(state.url);
  }
  
  private checkAuth(url: string): Observable<boolean> {
    // Check if user is authenticated
    if (this.authService.isAuthenticated()) {
      const token = this.authService.getToken();
      
      // Check if token is valid
      if (token && this.authService.isTokenValid(token)) {
        return of(true);
      }
      
      // Try to refresh token if we have a refresh token
      const refreshToken = this.authService.getRefreshToken();
      if (refreshToken) {
        return this.authService.refreshToken().pipe(
          map(() => true),
          catchError(() => {
            this.redirectToLogin(url);
            return of(false);
          })
        );
      }
    }
    
    // Redirect to login
    this.redirectToLogin(url);
    return of(false);
  }
  
  private redirectToLogin(returnUrl?: string): void {
    // Store the attempted URL for redirecting after login
    if (returnUrl && returnUrl !== '/') {
      localStorage.setItem('returnUrl', returnUrl);
    }
    
    this.router.navigate(['/auth/login']);
  }
}