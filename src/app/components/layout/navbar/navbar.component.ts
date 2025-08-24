import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../services/auth.service';
import { CalculatorService } from '../../../services/calculator.service';
import { ToasterService } from '../../../services/toaster.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatBadgeModule,
    MatDividerModule
  ],
  template: `
    <mat-toolbar color="primary" class="navbar">
      <div class="navbar-brand">
        <button mat-icon-button
                routerLink="/dashboard"
                class="brand-button"
                aria-label="Home">
          <mat-icon>calculate</mat-icon>
        </button>
        <h1 class="brand-title">Calculator Pro</h1>
      </div>

      @if (authService.isAuthenticated()) {
        <div class="navbar-nav">
          <button mat-button
                  routerLink="/dashboard"
                  routerLinkActive="active"
                  class="nav-button">
            <mat-icon>calculate</mat-icon>
            Calculator
          </button>

          <button mat-button
                  routerLink="/history"
                  routerLinkActive="active"
                  class="nav-button"
                  [matBadge]="calculatorService.hasHistory() ? calculatorService.history().length : null"
                  [matBadgeHidden]="!calculatorService.hasHistory()"
                  matBadgeColor="accent"
                  matBadgeSize="small">
            <mat-icon>history</mat-icon>
            History
          </button>

          <button mat-button
                  routerLink="/profile"
                  routerLinkActive="active"
                  class="nav-button">
            <mat-icon>person</mat-icon>
            Profile
          </button>
        </div>

        <div class="navbar-actions">
          <button mat-icon-button
                  [matMenuTriggerFor]="userMenu"
                  class="user-menu-button"
                  [attr.aria-label]="'User menu for ' + authService.currentUser()?.firstName">
            <mat-icon>account_circle</mat-icon>
          </button>

          <mat-menu #userMenu="matMenu" class="user-menu">
            <div class="user-info">
              <div class="user-name">
                {{authService.currentUser()?.firstName}} {{authService.currentUser()?.lastName}}
              </div>
              <div class="user-email">{{authService.currentUser()?.email}}</div>
            </div>
            
            <mat-divider></mat-divider>
            
            <button mat-menu-item routerLink="/profile">
              <mat-icon>person</mat-icon>
              <span>My Profile</span>
            </button>
            
            <button mat-menu-item routerLink="/history">
              <mat-icon>history</mat-icon>
              <span>Calculation History</span>
            </button>
            
            <mat-divider></mat-divider>
            
            <button mat-menu-item (click)="onLogout()">
              <mat-icon>logout</mat-icon>
              <span>Sign Out</span>
            </button>
          </mat-menu>
        </div>
      } @else {
        <div class="navbar-auth">
          <button mat-button
                  routerLink="/auth/login"
                  routerLinkActive="active"
                  class="auth-button">
            <mat-icon>login</mat-icon>
            Sign In
          </button>
          
          <button mat-raised-button
                  color="accent"
                  routerLink="/auth/register"
                  routerLinkActive="active"
                  class="auth-button">
            <mat-icon>person_add</mat-icon>
            Sign Up
          </button>
        </div>
      }
    </mat-toolbar>
  `,
  styles: [`
    .navbar {
      position: sticky;
      top: 0;
      z-index: 1000;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 16px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .brand-button {
      border-radius: 50%;
    }

    .brand-title {
      font-size: 20px;
      font-weight: 600;
      margin: 0;
      color: white;
      text-decoration: none;
    }

    .navbar-nav {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .nav-button {
      color: rgba(255, 255, 255, 0.8);
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 500;
      position: relative;
    }

    .nav-button:hover {
      background-color: rgba(255, 255, 255, 0.1);
      color: white;
    }

    .nav-button.active {
      background-color: rgba(255, 255, 255, 0.15);
      color: white;
    }

    .navbar-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-menu-button {
      color: white;
      font-size: 24px;
    }

    .user-menu-button:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }

    .user-menu {
      min-width: 250px;
    }

    .user-info {
      padding: 16px;
      background-color: #f5f5f5;
    }

    .user-name {
      font-weight: 600;
      color: #333;
      font-size: 14px;
    }

    .user-email {
      font-size: 12px;
      color: #666;
      margin-top: 4px;
    }

    .navbar-auth {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .auth-button {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 500;
    }

    .auth-button mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .navbar {
        padding: 0 8px;
      }

      .brand-title {
        display: none;
      }

      .navbar-nav {
        gap: 4px;
      }

      .nav-button span {
        display: none;
      }

      .nav-button {
        min-width: 48px;
        justify-content: center;
      }

      .auth-button span {
        display: none;
      }

      .auth-button {
        min-width: auto;
        padding: 0 12px;
      }
    }

    @media (max-width: 480px) {
      .navbar-nav .nav-button:not(.active) {
        display: none;
      }

      .user-menu {
        min-width: 200px;
      }
    }

    /* Badge adjustments */
    ::ng-deep .mat-badge-content {
      font-size: 10px;
      font-weight: 600;
    }

    /* Animation for active state */
    .nav-button.active::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 4px;
      height: 4px;
      background-color: white;
      border-radius: 50%;
    }

    /* Accessibility improvements */
    .nav-button:focus,
    .user-menu-button:focus,
    .auth-button:focus {
      outline: 2px solid rgba(255, 255, 255, 0.5);
      outline-offset: 2px;
    }

    /* Loading state for user menu */
    .user-menu-button[disabled] {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `]
})
export class NavbarComponent implements OnDestroy {
  public readonly authService = inject(AuthService);
  public readonly calculatorService = inject(CalculatorService);
  private readonly toasterService = inject(ToasterService);
  private readonly router = inject(Router);
  
  private readonly destroy$ = new Subject<void>();

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Handle user logout
   */
  onLogout(): void {
    this.authService.logout()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.toasterService.showSuccess('Goodbye!', 'You have been signed out successfully.');
        },
        error: (error) => {
          console.error('Logout failed:', error);
          // Even if server logout fails, still redirect to login
          this.router.navigate(['/auth/login']);
        }
      });
  }
}