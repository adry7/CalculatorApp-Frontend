import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/layout/navbar/navbar.component';
import { ToasterComponent } from './components/layout/toaster/toaster.component';
import { LoadingService } from './services/loading.service';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    ToasterComponent,
    MatProgressBarModule
  ],
  template: `
    <div class="app-container">
      <!-- Global Loading Bar -->
      @if (loadingService.isLoading()) {
        <mat-progress-bar mode="indeterminate" class="global-loading-bar"></mat-progress-bar>
      }
      
      <!-- Navigation -->
      <app-navbar></app-navbar>
      
      <!-- Main Content -->
      <main class="main-content" role="main">
        <router-outlet></router-outlet>
      </main>
      
      <!-- Toast Notifications -->
      <app-toaster></app-toaster>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background-color: #f8f9fa;
    }

    .global-loading-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1100;
      height: 3px;
    }

    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: calc(100vh - 64px);
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .main-content {
        min-height: calc(100vh - 56px);
      }
    }

    /* Animation for route transitions */
    :host ::ng-deep router-outlet ~ * {
      animation: routeAnimation 0.3s ease-in-out;
    }

    @keyframes routeAnimation {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    /* Accessibility improvements */
    .main-content:focus-within {
      outline: none;
    }

    /* Print styles */
    @media print {
      .global-loading-bar,
      app-navbar,
      app-toaster {
        display: none !important;
      }

      .main-content {
        background: white;
        min-height: auto;
      }
    }
  `]
})
export class AppComponent {
  title = 'Calculator Pro';
  
  public readonly loadingService = inject(LoadingService);
}
