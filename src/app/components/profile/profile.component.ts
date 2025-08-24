import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../services/auth.service';
import { CalculatorService } from '../../services/calculator.service';
import { ToasterService } from '../../services/toaster.service';
import { UpdateProfileRequest, ChangePasswordRequest, User } from '../../models/auth.models';
import { CalculationStatistics } from '../../models/calculator.models';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatDividerModule
  ],
  template: `
    <div class="profile-container">
      <mat-card class="profile-card">
        <mat-card-header>
          <div mat-card-avatar class="profile-avatar">
            <mat-icon>account_circle</mat-icon>
          </div>
          <mat-card-title>{{currentUser()?.firstName}} {{currentUser()?.lastName}}</mat-card-title>
          <mat-card-subtitle>{{currentUser()?.email}}</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <mat-tab-group animationDuration="300ms">
            <!-- Profile Information Tab -->
            <mat-tab label="Profile Information">
              <div class="tab-content">
                <form [formGroup]="profileForm" (ngSubmit)="onUpdateProfile()" class="profile-form">
                  <div class="form-row">
                    <mat-form-field appearance="outline" class="half-width">
                      <mat-label>First Name</mat-label>
                      <input matInput
                             type="text"
                             formControlName="firstName"
                             placeholder="Enter first name"
                             autocomplete="given-name">
                      <mat-icon matSuffix>person</mat-icon>
                      @if (profileForm.get('firstName')?.invalid && profileForm.get('firstName')?.touched) {
                        <mat-error>
                          @if (profileForm.get('firstName')?.errors?.['required']) {
                            First name is required
                          }
                          @if (profileForm.get('firstName')?.errors?.['minlength']) {
                            First name must be at least 2 characters long
                          }
                        </mat-error>
                      }
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="half-width">
                      <mat-label>Last Name</mat-label>
                      <input matInput
                             type="text"
                             formControlName="lastName"
                             placeholder="Enter last name"
                             autocomplete="family-name">
                      <mat-icon matSuffix>person</mat-icon>
                      @if (profileForm.get('lastName')?.invalid && profileForm.get('lastName')?.touched) {
                        <mat-error>
                          @if (profileForm.get('lastName')?.errors?.['required']) {
                            Last name is required
                          }
                          @if (profileForm.get('lastName')?.errors?.['minlength']) {
                            Last name must be at least 2 characters long
                          }
                        </mat-error>
                      }
                    </mat-form-field>
                  </div>

                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Email</mat-label>
                    <input matInput
                           type="email"
                           formControlName="email"
                           placeholder="Enter your email"
                           autocomplete="email">
                    <mat-icon matSuffix>email</mat-icon>
                    @if (profileForm.get('email')?.invalid && profileForm.get('email')?.touched) {
                      <mat-error>
                        @if (profileForm.get('email')?.errors?.['required']) {
                          Email is required
                        }
                        @if (profileForm.get('email')?.errors?.['email']) {
                          Please enter a valid email address
                        }
                      </mat-error>
                    }
                  </mat-form-field>

                  <div class="form-actions">
                    <button mat-raised-button
                            color="primary"
                            type="submit"
                            [disabled]="profileForm.invalid || authService.isLoading() || !profileForm.dirty">
                      @if (authService.isLoading()) {
                        <mat-spinner diameter="20"></mat-spinner>
                        Updating...
                      } @else {
                        <mat-icon>save</mat-icon>
                        Update Profile
                      }
                    </button>

                    <button mat-button
                            type="button"
                            (click)="onResetProfile()"
                            [disabled]="authService.isLoading() || !profileForm.dirty">
                      <mat-icon>refresh</mat-icon>
                      Reset Changes
                    </button>
                  </div>
                </form>

                <mat-divider class="section-divider"></mat-divider>

                <!-- Account Information -->
                <div class="account-info">
                  <h3><mat-icon>info</mat-icon> Account Information</h3>
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="label">Account Created:</span>
                      <span class="value">{{currentUser()?.createdAt | date:'medium'}}</span>
                    </div>
                    @if (currentUser()?.lastLoginAt) {
                      <div class="info-item">
                        <span class="label">Last Login:</span>
                        <span class="value">{{currentUser()?.lastLoginAt | date:'medium'}}</span>
                      </div>
                    }
                    <div class="info-item">
                      <span class="label">User ID:</span>
                      <span class="value">{{currentUser()?.id}}</span>
                    </div>
                  </div>
                </div>
              </div>
            </mat-tab>

            <!-- Change Password Tab -->
            <mat-tab label="Change Password">
              <div class="tab-content">
                <form [formGroup]="passwordForm" (ngSubmit)="onChangePassword()" class="password-form">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Current Password</mat-label>
                    <input matInput
                           [type]="hideCurrentPassword() ? 'password' : 'text'"
                           formControlName="currentPassword"
                           placeholder="Enter current password"
                           autocomplete="current-password">
                    <button mat-icon-button
                            matSuffix
                            type="button"
                            (click)="toggleCurrentPasswordVisibility()"
                            [attr.aria-label]="'Hide password'"
                            [attr.aria-pressed]="hideCurrentPassword()">
                      <mat-icon>{{hideCurrentPassword() ? 'visibility_off' : 'visibility'}}</mat-icon>
                    </button>
                    @if (passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched) {
                      <mat-error>
                        Current password is required
                      </mat-error>
                    }
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>New Password</mat-label>
                    <input matInput
                           [type]="hideNewPassword() ? 'password' : 'text'"
                           formControlName="newPassword"
                           placeholder="Enter new password"
                           autocomplete="new-password">
                    <button mat-icon-button
                            matSuffix
                            type="button"
                            (click)="toggleNewPasswordVisibility()"
                            [attr.aria-label]="'Hide password'"
                            [attr.aria-pressed]="hideNewPassword()">
                      <mat-icon>{{hideNewPassword() ? 'visibility_off' : 'visibility'}}</mat-icon>
                    </button>
                    @if (passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched) {
                      <mat-error>
                        @if (passwordForm.get('newPassword')?.errors?.['required']) {
                          New password is required
                        }
                        @if (passwordForm.get('newPassword')?.errors?.['minlength']) {
                          Password must be at least 8 characters long
                        }
                        @if (passwordForm.get('newPassword')?.errors?.['pattern']) {
                          Password must contain at least one uppercase letter, one lowercase letter, and one number
                        }
                        @if (passwordForm.get('newPassword')?.errors?.['sameAsOld']) {
                          New password must be different from current password
                        }
                      </mat-error>
                    }
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Confirm New Password</mat-label>
                    <input matInput
                           [type]="hideConfirmPassword() ? 'password' : 'text'"
                           formControlName="confirmNewPassword"
                           placeholder="Confirm new password"
                           autocomplete="new-password">
                    <button mat-icon-button
                            matSuffix
                            type="button"
                            (click)="toggleConfirmPasswordVisibility()"
                            [attr.aria-label]="'Hide password'"
                            [attr.aria-pressed]="hideConfirmPassword()">
                      <mat-icon>{{hideConfirmPassword() ? 'visibility_off' : 'visibility'}}</mat-icon>
                    </button>
                    @if (passwordForm.get('confirmNewPassword')?.invalid && passwordForm.get('confirmNewPassword')?.touched) {
                      <mat-error>
                        @if (passwordForm.get('confirmNewPassword')?.errors?.['required']) {
                          Please confirm your new password
                        }
                        @if (passwordForm.get('confirmNewPassword')?.errors?.['passwordMismatch']) {
                          Passwords do not match
                        }
                      </mat-error>
                    }
                  </mat-form-field>

                  <div class="password-requirements">
                    <h4>Password Requirements:</h4>
                    <ul>
                      <li>At least 8 characters long</li>
                      <li>Contains at least one uppercase letter</li>
                      <li>Contains at least one lowercase letter</li>
                      <li>Contains at least one number</li>
                      <li>Different from your current password</li>
                    </ul>
                  </div>

                  <div class="form-actions">
                    <button mat-raised-button
                            color="primary"
                            type="submit"
                            [disabled]="passwordForm.invalid || authService.isLoading()">
                      @if (authService.isLoading()) {
                        <mat-spinner diameter="20"></mat-spinner>
                        Changing Password...
                      } @else {
                        <mat-icon>lock</mat-icon>
                        Change Password
                      }
                    </button>

                    <button mat-button
                            type="button"
                            (click)="onResetPassword()"
                            [disabled]="authService.isLoading()">
                      <mat-icon>clear</mat-icon>
                      Clear Form
                    </button>
                  </div>
                </form>
              </div>
            </mat-tab>

            <!-- Statistics Tab -->
            <mat-tab label="Statistics">
              <div class="tab-content">
                @if (calculatorService.isLoading()) {
                  <div class="loading-section">
                    <mat-spinner diameter="40"></mat-spinner>
                    <p>Loading statistics...</p>
                  </div>
                } @else if (statistics()) {
                  <div class="statistics-grid">
                    <div class="stat-card">
                      <mat-icon class="stat-icon">calculate</mat-icon>
                      <div class="stat-content">
                        <div class="stat-value">{{statistics()?.totalCalculations}}</div>
                        <div class="stat-label">Total Calculations</div>
                      </div>
                    </div>

                    <div class="stat-card">
                      <mat-icon class="stat-icon">trending_up</mat-icon>
                      <div class="stat-content">
                        <div class="stat-value">{{statistics()?.averageResult | number:'1.2-2'}}</div>
                        <div class="stat-label">Average Result</div>
                      </div>
                    </div>

                    <div class="stat-card">
                      <mat-icon class="stat-icon">star</mat-icon>
                      <div class="stat-content">
                        <div class="stat-value">{{statistics()?.mostUsedOperation ? getOperationSymbol(statistics()!.mostUsedOperation) : 'N/A'}}</div>
                        <div class="stat-label">Most Used Operation</div>
                      </div>
                    </div>

                    <div class="stat-card">
                      <mat-icon class="stat-icon">today</mat-icon>
                      <div class="stat-content">
                        <div class="stat-value">{{statistics()?.calculationsToday}}</div>
                        <div class="stat-label">Calculations Today</div>
                      </div>
                    </div>

                    <div class="stat-card">
                      <mat-icon class="stat-icon">date_range</mat-icon>
                      <div class="stat-content">
                        <div class="stat-value">{{statistics()?.calculationsThisWeek}}</div>
                        <div class="stat-label">This Week</div>
                      </div>
                    </div>

                    <div class="stat-card">
                      <mat-icon class="stat-icon">calendar_month</mat-icon>
                      <div class="stat-content">
                        <div class="stat-value">{{statistics()?.calculationsThisMonth}}</div>
                        <div class="stat-label">This Month</div>
                      </div>
                    </div>
                  </div>

                  <mat-divider class="section-divider"></mat-divider>

                  <div class="operations-breakdown">
                    <h3><mat-icon>pie_chart</mat-icon> Operations Breakdown</h3>
                    <div class="operations-grid">
                      @for (operation of getOperationEntries(); track operation.key) {
                        <div class="operation-stat">
                          <div class="operation-symbol">{{getOperationSymbol(operation.key)}}</div>
                          <div class="operation-details">
                            <div class="operation-name">{{getOperationName(operation.key)}}</div>
                            <div class="operation-count">{{operation.value}} calculations</div>
                            <div class="operation-percentage">
                              {{getOperationPercentage(operation.value)}}%
                            </div>
                          </div>
                          <div class="operation-bar">
                            <div class="bar-fill" [style.width.%]="getOperationPercentage(operation.value)"></div>
                          </div>
                        </div>
                      }
                    </div>
                  </div>
                } @else {
                  <div class="empty-state">
                    <mat-icon>assessment</mat-icon>
                    <h3>No Statistics Available</h3>
                    <p>Start using the calculator to see your usage statistics here.</p>
                    <button mat-raised-button color="primary" (click)="onRefreshStats()">
                      <mat-icon>refresh</mat-icon>
                      Refresh Statistics
                    </button>
                  </div>
                }
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .profile-container {
      padding: 20px;
      max-width: 800px;
      margin: 0 auto;
    }

    .profile-card {
      width: 100%;
    }

    .profile-avatar {
      background-color: #2196f3;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .profile-avatar mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
    }

    mat-card-title {
      font-size: 24px;
      font-weight: 600;
      margin-bottom: 4px;
    }

    mat-card-subtitle {
      font-size: 14px;
      color: #666;
    }

    .tab-content {
      padding: 24px 0;
    }

    .profile-form,
    .password-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
      margin-bottom: 32px;
    }

    .form-row {
      display: flex;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    .half-width {
      flex: 1;
    }

    .form-actions {
      display: flex;
      gap: 16px;
      align-items: center;
      margin-top: 8px;
    }

    .form-actions button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    mat-spinner {
      margin-right: 8px;
    }

    .section-divider {
      margin: 32px 0;
    }

    .account-info {
      margin-top: 24px;
    }

    .account-info h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 20px;
      font-size: 18px;
      font-weight: 500;
    }

    .info-grid {
      display: grid;
      gap: 16px;
    }

    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      background-color: #f5f5f5;
      border-radius: 8px;
    }

    .label {
      font-weight: 500;
      color: #333;
    }

    .value {
      font-family: 'Roboto Mono', monospace;
      color: #666;
      font-size: 14px;
    }

    .password-requirements {
      background-color: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      padding: 16px;
      margin-top: 16px;
    }

    .password-requirements h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
      font-weight: 500;
      color: #495057;
    }

    .password-requirements ul {
      margin: 0;
      padding-left: 20px;
      font-size: 13px;
      color: #6c757d;
    }

    .password-requirements li {
      margin-bottom: 4px;
    }

    .loading-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 60px;
      gap: 16px;
    }

    .statistics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      color: white;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
    }

    .stat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      opacity: 0.9;
    }

    .stat-content {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 24px;
      font-weight: 700;
      line-height: 1.2;
    }

    .stat-label {
      font-size: 12px;
      opacity: 0.8;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .operations-breakdown h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 24px;
      font-size: 18px;
      font-weight: 500;
    }

    .operations-grid {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .operation-stat {
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background-color: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #e9ecef;
    }

    .operation-symbol {
      font-size: 20px;
      font-weight: bold;
      color: #2196f3;
      background-color: white;
      border: 2px solid #2196f3;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .operation-details {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .operation-name {
      font-weight: 500;
      color: #333;
    }

    .operation-count {
      font-size: 13px;
      color: #666;
    }

    .operation-percentage {
      font-size: 12px;
      color: #2196f3;
      font-weight: 500;
    }

    .operation-bar {
      width: 100px;
      height: 8px;
      background-color: #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #2196f3, #64b5f6);
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 60px 20px;
      text-align: center;
      color: #666;
    }

    .empty-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 16px;
      color: #ccc;
    }

    .empty-state h3 {
      margin: 0 0 8px 0;
      font-size: 18px;
      font-weight: 500;
    }

    .empty-state p {
      margin: 0 0 24px 0;
      font-size: 14px;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .profile-container {
        padding: 10px;
      }

      .form-row {
        flex-direction: column;
        gap: 16px;
      }

      .half-width {
        width: 100%;
      }

      .form-actions {
        flex-direction: column;
        align-items: stretch;
      }

      .statistics-grid {
        grid-template-columns: 1fr;
      }

      .operation-stat {
        grid-template-columns: 1fr;
        text-align: center;
        gap: 12px;
      }

      .operation-bar {
        width: 100%;
      }
    }

    /* Accessibility improvements */
    button:focus {
      outline: 2px solid #2196f3;
      outline-offset: 2px;
    }

    mat-form-field {
      margin-bottom: 4px;
    }

    /* Animation for stats */
    .stat-card {
      animation: slideInUp 0.6s ease-out;
    }

    @keyframes slideInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class ProfileComponent implements OnInit, OnDestroy {
  public readonly authService = inject(AuthService);
  public readonly calculatorService = inject(CalculatorService);
  private readonly toasterService = inject(ToasterService);
  private readonly fb = inject(FormBuilder);
  
  private readonly destroy$ = new Subject<void>();
  
  // Component state
  public readonly currentUser = this.authService.currentUser;
  public readonly statistics = this.calculatorService.statistics;
  
  // Password visibility signals
  public readonly hideCurrentPassword = signal<boolean>(true);
  public readonly hideNewPassword = signal<boolean>(true);
  public readonly hideConfirmPassword = signal<boolean>(true);
  
  // Forms
  public readonly profileForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]]
  });
  
  public readonly passwordForm: FormGroup = this.fb.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    ]],
    confirmNewPassword: ['', [Validators.required]]
  }, {
    validators: [this.passwordMatchValidator, this.differentPasswordValidator]
  });
  
  ngOnInit(): void {
    this.loadUserProfile();
    this.loadStatistics();
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  /**
   * Load user profile and populate form
   */
  private loadUserProfile(): void {
    const user = this.currentUser();
    if (user) {
      this.profileForm.patchValue({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      });
    }
    
    // If no user data, fetch from server
    if (!user) {
      this.authService.getUserProfile()
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (profile) => {
            this.profileForm.patchValue({
              firstName: profile.firstName,
              lastName: profile.lastName,
              email: profile.email
            });
          }
        });
    }
  }
  
  /**
   * Load calculation statistics
   */
  private loadStatistics(): void {
    this.calculatorService.getStatistics()
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }
  
  /**
   * Password visibility toggles
   */
  toggleCurrentPasswordVisibility(): void {
    this.hideCurrentPassword.set(!this.hideCurrentPassword());
  }
  
  toggleNewPasswordVisibility(): void {
    this.hideNewPassword.set(!this.hideNewPassword());
  }
  
  toggleConfirmPasswordVisibility(): void {
    this.hideConfirmPassword.set(!this.hideConfirmPassword());
  }
  
  /**
   * Custom validator to ensure passwords match
   */
  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const newPassword = control.get('newPassword');
    const confirmPassword = control.get('confirmNewPassword');
    
    if (!newPassword || !confirmPassword) {
      return null;
    }
    
    if (newPassword.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    // Clear the error if passwords match
    if (confirmPassword.hasError('passwordMismatch')) {
      const errors = { ...confirmPassword.errors };
      delete errors['passwordMismatch'];
      const hasErrors = Object.keys(errors).length > 0;
      confirmPassword.setErrors(hasErrors ? errors : null);
    }
    
    return null;
  }
  
  /**
   * Custom validator to ensure new password is different from current
   */
  private differentPasswordValidator(control: AbstractControl): ValidationErrors | null {
    const currentPassword = control.get('currentPassword');
    const newPassword = control.get('newPassword');
    
    if (!currentPassword || !newPassword) {
      return null;
    }
    
    if (currentPassword.value && newPassword.value && currentPassword.value === newPassword.value) {
      newPassword.setErrors({ ...newPassword.errors, sameAsOld: true });
      return { sameAsOld: true };
    }
    
    // Clear the error if passwords are different
    if (newPassword.hasError('sameAsOld')) {
      const errors = { ...newPassword.errors };
      delete errors['sameAsOld'];
      const hasErrors = Object.keys(errors).length > 0;
      newPassword.setErrors(hasErrors ? errors : null);
    }
    
    return null;
  }
  
  /**
   * Update user profile
   */
  onUpdateProfile(): void {
    if (this.profileForm.valid && this.profileForm.dirty && !this.authService.isLoading()) {
      const profileData: UpdateProfileRequest = this.profileForm.value;
      
      this.authService.updateProfile(profileData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.toasterService.showSuccess('Profile Updated', 'Your profile has been updated successfully');
            this.profileForm.markAsPristine();
          },
          error: (error) => {
            console.error('Profile update failed:', error);
          }
        });
    }
  }
  
  /**
   * Reset profile form
   */
  onResetProfile(): void {
    this.loadUserProfile();
    this.profileForm.markAsPristine();
  }
  
  /**
   * Change password
   */
  onChangePassword(): void {
    if (this.passwordForm.valid && !this.authService.isLoading()) {
      const passwordData: ChangePasswordRequest = this.passwordForm.value;
      
      this.authService.changePassword(passwordData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.toasterService.showSuccess('Password Changed', 'Your password has been changed successfully');
            this.passwordForm.reset();
          },
          error: (error) => {
            console.error('Password change failed:', error);
          }
        });
    }
  }
  
  /**
   * Reset password form
   */
  onResetPassword(): void {
    this.passwordForm.reset();
  }
  
  /**
   * Refresh statistics
   */
  onRefreshStats(): void {
    this.loadStatistics();
  }
  
  /**
   * Get operation symbol for display
   */
  getOperationSymbol(operation: string): string {
    const symbols: { [key: string]: string } = {
      '+': '+',
      '-': '−',
      '*': '×',
      '/': '÷',
      '%': '%'
    };
    return symbols[operation] || operation;
  }
  
  /**
   * Get operation name for display
   */
  getOperationName(operation: string): string {
    const names: { [key: string]: string } = {
      '+': 'Addition',
      '-': 'Subtraction',
      '*': 'Multiplication',
      '/': 'Division',
      '%': 'Modulo'
    };
    return names[operation] || operation;
  }
  
  /**
   * Get operation entries for iteration
   */
  getOperationEntries(): Array<{ key: string; value: number }> {
    const stats = this.statistics();
    if (!stats?.operationCounts) return [];
    
    return Object.entries(stats.operationCounts)
      .map(([key, value]) => ({ key, value }))
      .sort((a, b) => b.value - a.value);
  }
  
  /**
   * Calculate operation percentage
   */
  getOperationPercentage(count: number): number {
    const stats = this.statistics();
    if (!stats?.totalCalculations || stats.totalCalculations === 0) return 0;
    
    return Math.round((count / stats.totalCalculations) * 100);
  }
}