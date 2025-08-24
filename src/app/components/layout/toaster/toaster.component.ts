import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ToasterService } from '../../../services/toaster.service';
import { ToastMessage } from '../../../models/common.models';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-toaster',
  standalone: true,
  imports: [
    CommonModule,
    MatSnackBarModule,
    MatIconModule,
    MatButtonModule
  ],
  template: `
    <div class="toaster-container">
      @for (message of toasterService.messages(); track message.id) {
        <div class="toast-message" [class]="'toast-' + message.type">
          <div class="toast-content">
            <mat-icon class="toast-icon">
              @switch (message.type) {
                @case ('success') { check_circle }
                @case ('error') { error }
                @case ('warning') { warning }
                @case ('info') { info }
                @default { info }
              }
            </mat-icon>
            
            <div class="toast-text">
              <div class="toast-title">{{message.title}}</div>
              @if (message.message) {
                <div class="toast-description">{{message.message}}</div>
              }
            </div>
          </div>
          
          @if (message.dismissible) {
            <button mat-icon-button
                    class="toast-close"
                    (click)="onDismiss(message.id)"
                    aria-label="Close notification">
              <mat-icon>close</mat-icon>
            </button>
          }
          
          @if (message.duration && message.duration > 0) {
            <div class="toast-progress">
              <div class="progress-bar" 
                   [style.animation-duration.ms]="message.duration"></div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .toaster-container {
      position: fixed;
      top: 80px;
      right: 20px;
      z-index: 1050;
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-width: 400px;
      width: 100%;
    }

    .toast-message {
      display: flex;
      align-items: flex-start;
      padding: 16px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      backdrop-filter: blur(10px);
      position: relative;
      overflow: hidden;
      animation: slideInRight 0.3s ease-out;
    }

    .toast-success {
      background: linear-gradient(135deg, #4caf50, #66bb6a);
      color: white;
    }

    .toast-error {
      background: linear-gradient(135deg, #f44336, #ef5350);
      color: white;
    }

    .toast-warning {
      background: linear-gradient(135deg, #ff9800, #ffb74d);
      color: white;
    }

    .toast-info {
      background: linear-gradient(135deg, #2196f3, #42a5f5);
      color: white;
    }

    .toast-content {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      flex: 1;
    }

    .toast-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      margin-top: 2px;
    }

    .toast-text {
      flex: 1;
    }

    .toast-title {
      font-weight: 600;
      font-size: 14px;
      line-height: 1.4;
    }

    .toast-description {
      font-size: 12px;
      margin-top: 4px;
      opacity: 0.9;
      line-height: 1.3;
    }

    .toast-close {
      margin: -4px -4px -4px 8px;
      color: inherit;
      opacity: 0.8;
    }

    .toast-close:hover {
      opacity: 1;
      background-color: rgba(255, 255, 255, 0.1);
    }

    .toast-progress {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 3px;
      background-color: rgba(255, 255, 255, 0.2);
    }

    .progress-bar {
      height: 100%;
      background-color: rgba(255, 255, 255, 0.8);
      animation: progressBar linear;
      transform-origin: left;
    }

    @keyframes slideInRight {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @keyframes progressBar {
      from {
        transform: scaleX(1);
      }
      to {
        transform: scaleX(0);
      }
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .toaster-container {
        top: 70px;
        right: 16px;
        left: 16px;
        max-width: none;
      }

      .toast-message {
        padding: 12px;
      }

      .toast-title {
        font-size: 13px;
      }

      .toast-description {
        font-size: 11px;
      }
    }

    @media (max-width: 480px) {
      .toaster-container {
        top: 60px;
        right: 8px;
        left: 8px;
      }

      .toast-message {
        padding: 10px;
      }

      .toast-content {
        gap: 8px;
      }

      .toast-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    }

    /* Animation for dismissal */
    .toast-message.dismissing {
      animation: slideOutRight 0.3s ease-out forwards;
    }

    @keyframes slideOutRight {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(100%);
        opacity: 0;
      }
    }

    /* Hover effects */
    .toast-message:hover .progress-bar {
      animation-play-state: paused;
    }

    /* Focus management */
    .toast-close:focus {
      outline: 2px solid rgba(255, 255, 255, 0.5);
      outline-offset: 2px;
    }

    /* High contrast mode support */
    @media (prefers-contrast: high) {
      .toast-message {
        border: 2px solid;
      }

      .toast-success {
        border-color: #4caf50;
      }

      .toast-error {
        border-color: #f44336;
      }

      .toast-warning {
        border-color: #ff9800;
      }

      .toast-info {
        border-color: #2196f3;
      }
    }

    /* Reduced motion support */
    @media (prefers-reduced-motion: reduce) {
      .toast-message {
        animation: none;
      }

      .progress-bar {
        animation: none;
      }
    }
  `]
})
export class ToasterComponent implements OnDestroy {
  public readonly toasterService = inject(ToasterService);
  private readonly snackBar = inject(MatSnackBar);
  
  private readonly destroy$ = new Subject<void>();

  constructor() {
    // Component initialization - toaster service manages messages via signals
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Dismiss a toast message
   */
  onDismiss(messageId: string): void {
    this.toasterService.removeMessage(messageId);
  }
}