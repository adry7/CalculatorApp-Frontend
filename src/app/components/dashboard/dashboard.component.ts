import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatDividerModule } from '@angular/material/divider';
import { CalculatorComponent } from '../calculator/calculator.component';
import { AuthService } from '../../services/auth.service';
import { CalculatorService } from '../../services/calculator.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatGridListModule,
    MatDividerModule,
    CalculatorComponent
  ],
  template: `
    <div class="dashboard-container">
      <!-- Welcome Header -->
      <div class="welcome-section">
        <div class="welcome-content">
          <h1 class="welcome-title">
            Welcome back, {{authService.currentUser()?.firstName}}!
          </h1>
          <p class="welcome-subtitle">
            Ready to crunch some numbers? Your calculator is ready to go.
          </p>
        </div>
        
        @if (calculatorService.statistics()) {
          <div class="quick-stats">
            <div class="stat-item">
              <mat-icon>calculate</mat-icon>
              <div class="stat-content">
                <span class="stat-number">{{calculatorService.statistics()?.totalCalculations}}</span>
                <span class="stat-label">Total Calculations</span>
              </div>
            </div>
            
            <div class="stat-item">
              <mat-icon>history</mat-icon>
              <div class="stat-content">
                <span class="stat-number">{{calculatorService.statistics()?.calculationsToday}}</span>
                <span class="stat-label">Today</span>
              </div>
            </div>
            
            <div class="stat-item">
              <mat-icon>trending_up</mat-icon>
              <div class="stat-content">
                <span class="stat-number">{{calculatorService.statistics()?.calculationsThisWeek}}</span>
                <span class="stat-label">This Week</span>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Main Content Grid -->
      <div class="dashboard-grid">
        <!-- Calculator Section -->
        <div class="calculator-section">
          <app-calculator></app-calculator>
        </div>

        <!-- Quick Actions Sidebar -->
        <div class="sidebar-section">
          <!-- Recent Calculations -->
          <mat-card class="recent-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>history</mat-icon>
                Recent Calculations
              </mat-card-title>
              <div class="header-actions">
                <button mat-icon-button
                        routerLink="/history"
                        matTooltip="View all history"
                        aria-label="View all history">
                  <mat-icon>open_in_new</mat-icon>
                </button>
              </div>
            </mat-card-header>
            
            <mat-card-content>
              @if (calculatorService.history().length > 0) {
                <div class="recent-list">
                  @for (calculation of getRecentCalculations(); track calculation.id) {
                    <div class="recent-item">
                      <div class="calculation-expression">
                        {{calculation.expression}}
                      </div>
                      <div class="calculation-result">
                        = {{calculation.result}}
                      </div>
                      <div class="calculation-time">
                        {{calculation.timestamp | date:'shortTime'}}
                      </div>
                    </div>
                  }
                </div>
                
                <mat-divider></mat-divider>
                
                <div class="card-actions">
                  <button mat-button
                          routerLink="/history"
                          color="primary">
                    <mat-icon>history</mat-icon>
                    View All History
                  </button>
                </div>
              } @else {
                <div class="empty-recent">
                  <mat-icon>calculate</mat-icon>
                  <p>No recent calculations</p>
                  <span>Start calculating to see your recent results here</span>
                </div>
              }
            </mat-card-content>
          </mat-card>

          <!-- Quick Actions -->
          <mat-card class="actions-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>rocket_launch</mat-icon>
                Quick Actions
              </mat-card-title>
            </mat-card-header>
            
            <mat-card-content>
              <div class="action-buttons">
                <button mat-raised-button
                        color="primary"
                        routerLink="/history"
                        class="action-btn">
                  <mat-icon>history</mat-icon>
                  <span>View History</span>
                </button>
                
                <button mat-raised-button
                        color="accent"
                        routerLink="/profile"
                        class="action-btn">
                  <mat-icon>person</mat-icon>
                  <span>My Profile</span>
                </button>
                
                @if (calculatorService.hasHistory()) {
                  <button mat-stroked-button
                          color="warn"
                          (click)="onClearHistory()"
                          class="action-btn">
                    <mat-icon>clear_all</mat-icon>
                    <span>Clear History</span>
                  </button>
                }
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Tips Card -->
          <mat-card class="tips-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>lightbulb</mat-icon>
                Calculator Tips
              </mat-card-title>
            </mat-card-header>
            
            <mat-card-content>
              <div class="tips-list">
                <div class="tip-item">
                  <mat-icon class="tip-icon">keyboard</mat-icon>
                  <span>Use keyboard shortcuts for faster calculations</span>
                </div>
                
                <div class="tip-item">
                  <mat-icon class="tip-icon">percent</mat-icon>
                  <span>Try the modulo (%) operation for remainders</span>
                </div>
                
                <div class="tip-item">
                  <mat-icon class="tip-icon">history</mat-icon>
                  <span>Access your calculation history anytime</span>
                </div>
                
                <div class="tip-item">
                  <mat-icon class="tip-icon">insights</mat-icon>
                  <span>Check your usage statistics in your profile</span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .welcome-section {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
      padding: 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 16px;
      color: white;
      box-shadow: 0 8px 32px rgba(102, 126, 234, 0.3);
    }

    .welcome-content {
      flex: 1;
    }

    .welcome-title {
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 8px 0;
      line-height: 1.2;
    }

    .welcome-subtitle {
      font-size: 16px;
      margin: 0;
      opacity: 0.9;
      line-height: 1.4;
    }

    .quick-stats {
      display: flex;
      gap: 24px;
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background-color: rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      backdrop-filter: blur(10px);
    }

    .stat-item mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
      opacity: 0.9;
    }

    .stat-content {
      display: flex;
      flex-direction: column;
    }

    .stat-number {
      font-size: 20px;
      font-weight: 700;
      line-height: 1;
    }

    .stat-label {
      font-size: 11px;
      opacity: 0.8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: 1fr 350px;
      gap: 32px;
    }

    .calculator-section {
      display: flex;
      justify-content: center;
    }

    .sidebar-section {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .recent-card,
    .actions-card,
    .tips-card {
      height: fit-content;
    }

    mat-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      gap: 8px;
    }

    .recent-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 16px;
    }

    .recent-item {
      display: grid;
      grid-template-columns: 1fr auto auto;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background-color: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #e9ecef;
    }

    .calculation-expression {
      font-family: 'Roboto Mono', monospace;
      font-size: 14px;
      color: #495057;
    }

    .calculation-result {
      font-family: 'Roboto Mono', monospace;
      font-size: 14px;
      font-weight: 600;
      color: #2196f3;
    }

    .calculation-time {
      font-size: 11px;
      color: #6c757d;
    }

    .empty-recent {
      text-align: center;
      padding: 32px 16px;
      color: #6c757d;
    }

    .empty-recent mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 12px;
      color: #ccc;
    }

    .empty-recent p {
      margin: 0 0 4px 0;
      font-weight: 500;
    }

    .empty-recent span {
      font-size: 12px;
    }

    .card-actions {
      margin-top: 16px;
    }

    .action-buttons {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .action-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      justify-content: flex-start;
      width: 100%;
      font-weight: 500;
    }

    .tips-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .tip-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      font-size: 14px;
      line-height: 1.4;
    }

    .tip-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #2196f3;
      margin-top: 1px;
    }

    /* Responsive adjustments */
    @media (max-width: 1200px) {
      .dashboard-grid {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .sidebar-section {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 20px;
      }
    }

    @media (max-width: 768px) {
      .dashboard-container {
        padding: 16px;
      }

      .welcome-section {
        flex-direction: column;
        gap: 20px;
        padding: 20px;
      }

      .welcome-title {
        font-size: 24px;
      }

      .welcome-subtitle {
        font-size: 14px;
      }

      .quick-stats {
        flex-direction: column;
        gap: 12px;
        width: 100%;
      }

      .stat-item {
        padding: 12px;
      }

      .sidebar-section {
        grid-template-columns: 1fr;
      }

      .recent-item {
        grid-template-columns: 1fr;
        gap: 8px;
        text-align: center;
      }

      .calculation-time {
        grid-column: 1;
      }
    }

    @media (max-width: 480px) {
      .dashboard-container {
        padding: 8px;
      }

      .welcome-section {
        padding: 16px;
      }

      .dashboard-grid {
        gap: 16px;
      }

      .sidebar-section {
        gap: 16px;
      }
    }

    /* Animation for cards */
    mat-card {
      animation: fadeInUp 0.6s ease-out;
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    /* Hover effects */
    .recent-item:hover {
      background-color: #e9ecef;
      border-color: #dee2e6;
    }

    .action-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }

    /* Focus improvements */
    .action-btn:focus {
      outline: 2px solid #2196f3;
      outline-offset: 2px;
    }
  `]
})
export class DashboardComponent implements OnInit {
  public readonly authService = inject(AuthService);
  public readonly calculatorService = inject(CalculatorService);

  ngOnInit(): void {
    // Load initial data
    this.calculatorService.getHistory({ page: 1, pageSize: 5 }).subscribe();
    this.calculatorService.getStatistics().subscribe();
  }

  /**
   * Get recent calculations for display
   */
  getRecentCalculations() {
    return this.calculatorService.history().slice(0, 5);
  }

  /**
   * Clear history with confirmation
   */
  onClearHistory(): void {
    if (confirm('Are you sure you want to clear all calculation history? This action cannot be undone.')) {
      this.calculatorService.clearHistory().subscribe();
    }
  }
}