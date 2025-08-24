import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, throwError, timer, EMPTY } from 'rxjs';
import { map, catchError, switchMap, tap, finalize } from 'rxjs/operators';
import {
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  RevokeTokenRequest,
  User,
  UpdateProfileRequest,
  ChangePasswordRequest,
  ApiResponse,
  ApiError
} from '../models/auth.models';
import { LoadingState } from '../models/common.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly API_BASE_URL = 'https://localhost:5149/api/auth';
  private readonly TOKEN_KEY = 'auth_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_KEY = 'user_data';

  // Signals for reactive state management
  private readonly _currentUser = signal<User | null>(this.getUserFromStorage());
  private readonly _isAuthenticated = signal<boolean>(this.hasValidToken());
  private readonly _loadingState = signal<LoadingState>({ isLoading: false });

  // Public reactive state
  public readonly currentUser = this._currentUser.asReadonly();
  public readonly isAuthenticated = this._isAuthenticated.asReadonly();
  public readonly loadingState = this._loadingState.asReadonly();
  public readonly isLoading = computed(() => this._loadingState().isLoading);
  public readonly error = computed(() => this._loadingState().error);

  // Token refresh timer
  private refreshTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.initializeAuthState();
  }

  /**
   * Initialize authentication state on service creation
   */
  private initializeAuthState(): void {
    const token = this.getToken();
    const user = this.getUserFromStorage();

    if (token && user && this.isTokenValid(token)) {
      this._isAuthenticated.set(true);
      this._currentUser.set(user);
      this.scheduleTokenRefresh();
    } else {
      this.clearAuthData();
    }
  }

  /**
   * User login
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    this.setLoadingState(true);

    return this.http.post<ApiResponse<LoginResponse>>(`${this.API_BASE_URL}/login`, credentials)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Login failed');
        }),
        tap(response => this.handleLoginSuccess(response)),
        catchError(error => this.handleAuthError(error)),
        finalize(() => this.setLoadingState(false))
      );
  }

  /**
   * User registration
   */
  register(userData: RegisterRequest): Observable<LoginResponse> {
    this.setLoadingState(true);

    return this.http.post<ApiResponse<LoginResponse>>(`${this.API_BASE_URL}/register`, userData)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Registration failed');
        }),
        tap(response => this.handleLoginSuccess(response)),
        catchError(error => this.handleAuthError(error)),
        finalize(() => this.setLoadingState(false))
      );
  }

  /**
   * Refresh access token
   */
  refreshToken(): Observable<RefreshTokenResponse> {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    const request: RefreshTokenRequest = { refreshToken };

    return this.http.post<ApiResponse<RefreshTokenResponse>>(`${this.API_BASE_URL}/refresh-token`, request)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Token refresh failed');
        }),
        tap(response => this.handleTokenRefresh(response)),
        catchError(error => {
          this.logout();
          return throwError(() => error);
        })
      );
  }

  /**
   * User logout
   */
  logout(): Observable<void> {
    this.setLoadingState(true);

    const refreshToken = this.getRefreshToken();

    if (refreshToken) {
      const request: RevokeTokenRequest = { refreshToken };

      return this.http.post<ApiResponse<void>>(`${this.API_BASE_URL}/revoke-token`, request)
        .pipe(
          map(() => undefined),
          tap(() => this.handleLogout()),
          catchError(() => {
            // Even if revoke fails, still logout locally
            this.handleLogout();
            return EMPTY;
          }),
          finalize(() => this.setLoadingState(false))
        );
    } else {
      this.handleLogout();
      this.setLoadingState(false);
      return EMPTY;
    }
  }

  /**
   * Get user profile
   */
  getUserProfile(): Observable<User> {
    this.setLoadingState(true);

    return this.http.get<ApiResponse<User>>(`${this.API_BASE_URL}/profile`)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Failed to get profile');
        }),
        tap(user => {
          this._currentUser.set(user);
          this.saveUserToStorage(user);
        }),
        catchError(error => this.handleAuthError(error)),
        finalize(() => this.setLoadingState(false))
      );
  }

  /**
   * Update user profile
   */
  updateProfile(profileData: UpdateProfileRequest): Observable<User> {
    this.setLoadingState(true);

    return this.http.put<ApiResponse<User>>(`${this.API_BASE_URL}/profile`, profileData)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Profile update failed');
        }),
        tap(user => {
          this._currentUser.set(user);
          this.saveUserToStorage(user);
        }),
        catchError(error => this.handleAuthError(error)),
        finalize(() => this.setLoadingState(false))
      );
  }

  /**
   * Change user password
   */
  changePassword(passwordData: ChangePasswordRequest): Observable<void> {
    this.setLoadingState(true);

    return this.http.post<ApiResponse<void>>(`${this.API_BASE_URL}/change-password`, passwordData)
      .pipe(
        map(response => {
          if (response.success) {
            return;
          }
          throw new Error(response.error?.message || 'Password change failed');
        }),
        catchError(error => this.handleAuthError(error)),
        finalize(() => this.setLoadingState(false))
      );
  }

  /**
   * Check if user has a specific role or permission
   */
  hasRole(role: string): boolean {
    // Implement role-based access control if needed
    return false;
  }

  /**
   * Get current access token
   */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Get current refresh token
   */
  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  /**
   * Check if token is valid (not expired)
   */
  isTokenValid(token?: string): boolean {
    const authToken = token || this.getToken();
    if (!authToken) return false;

    try {
      const payload = JSON.parse(atob(authToken.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp > currentTime;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get token expiration time in seconds
   */
  getTokenExpirationTime(): number {
    const token = this.getToken();
    if (!token) return 0;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Handle successful login/registration
   */
  private handleLoginSuccess(response: LoginResponse): void {
    this.saveTokens(response.token, response.refreshToken);
    this.saveUserToStorage(response.user);
    this._currentUser.set(response.user);
    this._isAuthenticated.set(true);
    this.scheduleTokenRefresh();
  }

  /**
   * Handle token refresh success
   */
  private handleTokenRefresh(response: RefreshTokenResponse): void {
    this.saveTokens(response.token, response.refreshToken);
    this.scheduleTokenRefresh();
  }

  /**
   * Handle logout process
   */
  private handleLogout(): void {
    this.clearAuthData();
    this._currentUser.set(null);
    this._isAuthenticated.set(false);
    this.clearRefreshTimer();
    this.router.navigate(['/auth/login']);
  }

  /**
   * Handle authentication errors
   */
  private handleAuthError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unexpected error occurred';

    if (error.error?.error?.message) {
      errorMessage = error.error.error.message;
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    this.setLoadingState(false, errorMessage);

    // If unauthorized, logout user
    if (error.status === 401) {
      this.handleLogout();
    }

    return throwError(() => new Error(errorMessage));
  }

  /**
   * Save tokens to localStorage
   */
  private saveTokens(token: string, refreshToken: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
  }

  /**
   * Save user data to localStorage
   */
  private saveUserToStorage(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  /**
   * Get user data from localStorage
   */
  private getUserFromStorage(): User | null {
    const userData = localStorage.getItem(this.USER_KEY);
    return userData ? JSON.parse(userData) : null;
  }

  /**
   * Check if valid token exists
   */
  private hasValidToken(): boolean {
    const token = this.getToken();
    return token ? this.isTokenValid(token) : false;
  }

  /**
   * Clear all authentication data
   */
  private clearAuthData(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  /**
   * Set loading state
   */
  private setLoadingState(isLoading: boolean, error?: string | null): void {
    this._loadingState.set({ isLoading, error });
  }

  /**
   * Schedule automatic token refresh
   */
  private scheduleTokenRefresh(): void {
    this.clearRefreshTimer();

    const expirationTime = this.getTokenExpirationTime();
    const currentTime = Math.floor(Date.now() / 1000);
    const timeUntilExpiration = (expirationTime - currentTime) * 1000;

    // Refresh token 5 minutes before expiration
    const refreshTime = Math.max(timeUntilExpiration - (5 * 60 * 1000), 60000);

    if (refreshTime > 0) {
      this.refreshTimer = setTimeout(() => {
        this.refreshToken().subscribe({
          error: () => this.logout()
        });
      }, refreshTime);
    }
  }

  /**
   * Clear token refresh timer
   */
  private clearRefreshTimer(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = undefined;
    }
  }
}
