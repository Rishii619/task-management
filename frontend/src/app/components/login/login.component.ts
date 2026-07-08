import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-container">
      <div class="login-decor shadow-1"></div>
      <div class="login-decor shadow-2"></div>
      
      <div class="glass-card login-card">
        <div class="login-header">
          <h2 class="gradient-text">TaskSphere</h2>
          <p>Enterprise Project & Task Management</p>
        </div>

        <div *ngIf="errorMessage" class="alert alert-danger">
          <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
          </svg>
          <span>{{ errorMessage }}</span>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="username" class="form-label">Username</label>
            <input 
              id="username" 
              type="text" 
              formControlName="username" 
              class="form-control" 
              placeholder="Enter your username"
              [class.is-invalid]="submitted && f['username'].errors"
            />
            <div *ngIf="submitted && f['username'].errors" class="invalid-feedback">
              <span *ngIf="f['username'].errors['required']">Username is required</span>
            </div>
          </div>

          <div class="form-group">
            <label for="password" class="form-label">Password</label>
            <input 
              id="password" 
              type="password" 
              formControlName="password" 
              class="form-control" 
              placeholder="••••••••"
              [class.is-invalid]="submitted && f['password'].errors"
            />
            <div *ngIf="submitted && f['password'].errors" class="invalid-feedback">
              <span *ngIf="f['password'].errors['required']">Password is required</span>
            </div>
          </div>

          <button type="submit" [disabled]="loading" class="btn btn-primary w-full mt-4">
            <span *ngIf="loading" class="spinner"></span>
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="login-footer">
          <p>Demo Accounts:</p>
          <p>Admin: <strong>admin</strong> / <strong>admin123</strong></p>
          <p>Employee: <strong>john_doe</strong> / <strong>password123</strong></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background-color: var(--bg-primary);
      position: relative;
      overflow: hidden;
      padding: 20px;
    }

    .login-decor {
      position: absolute;
      border-radius: 50%;
      filter: blur(100px);
      z-index: 1;
    }
    
    .shadow-1 {
      width: 400px;
      height: 400px;
      background: rgba(99, 102, 241, 0.15);
      top: -100px;
      left: -100px;
    }
    
    .shadow-2 {
      width: 500px;
      height: 500px;
      background: rgba(14, 165, 233, 0.12);
      bottom: -150px;
      right: -150px;
    }

    .login-card {
      width: 100%;
      max-width: 440px;
      z-index: 10;
      position: relative;
    }

    .login-header {
      text-align: center;
      margin-bottom: 30px;
    }

    .login-header h2 {
      font-size: 2.25rem;
      font-weight: 700;
      letter-spacing: -0.03em;
      margin-bottom: 6px;
    }

    .login-header p {
      color: var(--text-secondary);
      font-size: 0.95rem;
    }

    .w-full {
      width: 100%;
    }

    .mt-4 {
      margin-top: 16px;
    }

    .login-footer {
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid var(--glass-border);
      font-size: 0.8rem;
      color: var(--text-muted);
      text-align: center;
      line-height: 1.6;
    }

    .spinner {
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      border-top: 2px solid #ffffff;
      width: 16px;
      height: 16px;
      animation: spin 1s linear infinite;
      display: inline-block;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `]
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  submitted = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }

    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  get f() { return this.loginForm.controls; }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: err => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Login failed. Please check your credentials.';
      }
    });
  }
}
