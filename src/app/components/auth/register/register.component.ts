import { Component, inject, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../services/auth.service';
import { ToasterService } from '../../../services/toaster.service';
import { RegisterRequest } from '../../../models/auth.models';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="register-container">
      <mat-card class="register-card">
        <mat-card-header>
          <mat-card-title>Create Account</mat-card-title>
          <mat-card-subtitle>Join us and start calculating</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="register-form">
            <div class="name-row">
              <mat-form-field appearance="outline" class="half-width">
                <mat-label>First Name</mat-label>
                <input matInput
                       type="text"
                       formControlName="firstName"
                       placeholder="Enter first name"
                       autocomplete="given-name">
                <mat-icon matSuffix>person</mat-icon>
                @if (registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched) {
                  <mat-error>
                    @if (registerForm.get('firstName')?.errors?.['required']) {
                      First name is required
                    }
                    @if (registerForm.get('firstName')?.errors?.['minlength']) {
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
                @if (registerForm.get('lastName')?.invalid && registerForm.get('lastName')?.touched) {
                  <mat-error>
                    @if (registerForm.get('lastName')?.errors?.['required']) {
                      Last name is required
                    }
                    @if (registerForm.get('lastName')?.errors?.['minlength']) {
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
              @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
                <mat-error>
                  @if (registerForm.get('email')?.errors?.['required']) {
                    Email is required
                  }
                  @if (registerForm.get('email')?.errors?.['email']) {
                    Please enter a valid email address
                  }
                </mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput
                     [type]="hidePassword() ? 'password' : 'text'"
                     formControlName="password"
                     placeholder="Enter your password"
                     autocomplete="new-password">
              <button mat-icon-button
                      matSuffix
                      type="button"
                      (click)="togglePasswordVisibility()"
                      [attr.aria-label]="'Hide password'"
                      [attr.aria-pressed]="hidePassword()">
                <mat-icon>{{hidePassword() ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
              @if (registerForm.get('password')?.invalid && registerForm.get('password')?.touched) {
                <mat-error>
                  @if (registerForm.get('password')?.errors?.['required']) {
                    Password is required
                  }
                  @if (registerForm.get('password')?.errors?.['minlength']) {
                    Password must be at least 8 characters long
                  }
                  @if (registerForm.get('password')?.errors?.['pattern']) {
                    Password must contain at least one uppercase letter, one lowercase letter, and one number
                  }
                </mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Confirm Password</mat-label>
              <input matInput
                     [type]="hideConfirmPassword() ? 'password' : 'text'"
                     formControlName="confirmPassword"
                     placeholder="Confirm your password"
                     autocomplete="new-password">
              <button mat-icon-button
                      matSuffix
                      type="button"
                      (click)="toggleConfirmPasswordVisibility()"
                      [attr.aria-label]="'Hide password'"
                      [attr.aria-pressed]="hideConfirmPassword()">
                <mat-icon>{{hideConfirmPassword() ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
              @if (registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched) {
                <mat-error>
                  @if (registerForm.get('confirmPassword')?.errors?.['required']) {
                    Please confirm your password
                  }
                  @if (registerForm.get('confirmPassword')?.errors?.['passwordMismatch']) {
                    Passwords do not match
                  }
                </mat-error>
              }
            </mat-form-field>

            <button mat-raised-button
                    color="primary"
                    type="submit"
                    class="full-width register-button"
                    [disabled]="registerForm.invalid || authService.isLoading()">
              @if (authService.isLoading()) {
                <mat-spinner diameter="20"></mat-spinner>
                Creating Account...
              } @else {
                Create Account
              }
            </button>
          </form>
        </mat-card-content>
        
        <mat-card-actions class="text-center">
          <p>Already have an account? <a routerLink="/auth/login" class="login-link">Sign In</a></p>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .register-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
    
    .register-card {
      width: 100%;
      max-width: 500px;
      padding: 20px;
    }
    
    .register-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin: 20px 0;
    }
    
    .name-row {
      display: flex;
      gap: 16px;
    }
    
    .full-width {
      width: 100%;
    }
    
    .half-width {
      flex: 1;
    }
    
    .register-button {
      height: 48px;
      font-size: 16px;
      margin-top: 16px;
    }
    
    .login-link {
      color: #667eea;
      text-decoration: none;
      font-weight: 500;
    }
    
    .login-link:hover {
      text-decoration: underline;
    }
    
    mat-card-header {
      margin-bottom: 20px;
    }
    
    mat-card-title {
      font-size: 24px;
      font-weight: 600;
      text-align: center;
    }
    
    mat-card-subtitle {
      text-align: center;
      margin-top: 8px;
    }
    
    mat-spinner {
      margin-right: 8px;
    }
    
    @media (max-width: 600px) {
      .name-row {
        flex-direction: column;
      }
      
      .half-width {
        width: 100%;
      }
    }
  `]
})
export class RegisterComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toasterService = inject(ToasterService);
  public readonly authService = inject(AuthService);
  
  private readonly destroy$ = new Subject<void>();
  
  // Reactive state
  public readonly hidePassword = signal<boolean>(true);
  public readonly hideConfirmPassword = signal<boolean>(true);
  
  // Form setup with custom validators
  public readonly registerForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    ]],
    confirmPassword: ['', [Validators.required]]
  }, {
    validators: [this.passwordMatchValidator]
  });
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  /**
   * Toggle password visibility
   */
  togglePasswordVisibility(): void {
    this.hidePassword.set(!this.hidePassword());
  }
  
  /**
   * Toggle confirm password visibility
   */
  toggleConfirmPasswordVisibility(): void {
    this.hideConfirmPassword.set(!this.hideConfirmPassword());
  }
  
  /**
   * Custom validator to check if passwords match
   */
  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    
    if (!password || !confirmPassword) {
      return null;
    }
    
    if (password.value !== confirmPassword.value) {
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
   * Handle form submission
   */
  onSubmit(): void {
    if (this.registerForm.valid && !this.authService.isLoading()) {
      const userData: RegisterRequest = this.registerForm.value;
      
      this.authService.register(userData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.toasterService.showSuccess(
              'Account Created!', 
              'Your account has been created successfully. Welcome aboard!'
            );
            this.router.navigate(['/dashboard']);
          },
          error: (error) => {
            // Error handling is done by the auth service and interceptors
            console.error('Registration failed:', error);
          }
        });
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.registerForm.controls).forEach(key => {
        this.registerForm.get(key)?.markAsTouched();
      });
    }
  }
}