import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * HTTP Interceptor for attaching JWT tokens to requests and handling token refresh
 */
export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {
  const authService = inject(AuthService);
  
  // Skip token attachment for authentication endpoints
  const isAuthEndpoint = req.url.includes('/api/auth/login') || 
                        req.url.includes('/api/auth/register') ||
                        req.url.includes('/api/auth/refresh-token');
  
  if (isAuthEndpoint) {
    return next(req);
  }
  
  // Get the current token
  const token = authService.getToken();
  
  // Clone the request and add authorization header if token exists
  let authReq = req;
  if (token && authService.isTokenValid(token)) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
  
  // Handle the request and potential 401 errors
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // If 401 error and we have a refresh token, try to refresh
      if (error.status === 401 && authService.getRefreshToken() && !req.url.includes('/api/auth/refresh-token')) {
        return authService.refreshToken().pipe(
          switchMap(() => {
            // Retry the original request with new token
            const newToken = authService.getToken();
            if (newToken) {
              const retryReq = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${newToken}`
                }
              });
              return next(retryReq);
            }
            return throwError(() => error);
          }),
          catchError(() => {
            // Refresh failed, logout user
            authService.logout().subscribe();
            return throwError(() => error);
          })
        );
      }
      
      return throwError(() => error);
    })
  );
};