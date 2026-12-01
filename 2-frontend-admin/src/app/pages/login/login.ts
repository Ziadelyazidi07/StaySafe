import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import { LoginRequest } from '../../core/models/models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-page">
      <div class="login-card">

        <div class="login-header">
          <div class="login-icon">
            <i class="bi bi-shield-lock-fill"></i>
          </div>
          <h1>StaySafe</h1>
          <p>Admin Panel — Secure Access</p>
        </div>

        <div *ngIf="error" class="alert-error">
          <i class="bi bi-exclamation-triangle-fill"></i> {{ error }}
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" class="login-form">
          <div class="field">
            <label>Username</label>
            <div class="input-wrap">
              <i class="bi bi-person-fill"></i>
              <input formControlName="username" type="text" placeholder="superadmin">
            </div>
          </div>

          <div class="field">
            <label>Password</label>
            <div class="input-wrap">
              <i class="bi bi-lock-fill"></i>
              <input formControlName="password"
                     [type]="showPass ? 'text' : 'password'"
                     placeholder="••••••••">
              <button type="button" (click)="showPass = !showPass" class="eye-btn">
                <i [class]="'bi '+(showPass?'bi-eye-slash':'bi-eye')"></i>
              </button>
            </div>
          </div>

          <button type="submit" class="login-btn" [disabled]="isLoading">
            <span *ngIf="isLoading" class="spinner"></span>
            <i *ngIf="!isLoading" class="bi bi-box-arrow-in-right"></i>
            {{ isLoading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <p class="hint">Default: superadmin / Admin&#64;123456</p>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh; display: flex;
      align-items: center; justify-content: center;
      background: var(--bg); padding: 1rem;
    }
    .login-card {
      width: 100%; max-width: 400px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 20px; padding: 2.5rem;
    }
    .login-header { text-align: center; margin-bottom: 2rem; }
    .login-icon {
      width: 60px; height: 60px; border-radius: 16px; margin: 0 auto 1rem;
      background: rgba(245,158,11,0.12); border: 1px solid rgba(245,158,11,0.3);
      display: flex; align-items: center; justify-content: center;
      color: var(--amber); font-size: 1.6rem;
    }
    .login-header h1 { font-weight: 800; font-size: 1.8rem; color: var(--text); margin: 0; }
    .login-header p  { color: var(--text-muted); font-size: 0.85rem; margin: 0.3rem 0 0; }
    .alert-error {
      background: rgba(248,113,113,0.08); border: 1px solid rgba(248,113,113,0.25);
      color: #f87171; padding: 0.75rem 1rem; border-radius: 10px;
      margin-bottom: 1.5rem; font-size: 0.88rem;
      display: flex; align-items: center; gap: 0.5rem;
    }
    .login-form { display: flex; flex-direction: column; gap: 1.2rem; }
    .field label { display: block; font-size: 0.78rem; font-weight: 600; color: var(--amber); margin-bottom: 0.4rem; }
    .input-wrap {
      position: relative; display: flex; align-items: center;
      background: rgba(255,255,255,0.04); border: 1px solid var(--border);
      border-radius: 10px; overflow: hidden;
    }
    .input-wrap > i:first-child { padding: 0 0.75rem; color: var(--text-muted); font-size: 0.9rem; }
    .input-wrap input {
      flex: 1; background: none; border: none; outline: none;
      color: var(--text); padding: 0.75rem 0.5rem;
      font-size: 0.92rem; font-family: inherit;
    }
    .input-wrap input::placeholder { color: var(--text-muted); }
    .input-wrap:focus-within { border-color: var(--amber); box-shadow: 0 0 0 3px rgba(245,158,11,0.12); }
    .eye-btn { background: none; border: none; cursor: pointer; padding: 0 0.75rem; color: var(--text-muted); }
    .login-btn {
      background: var(--amber); color: #000; border: none; border-radius: 10px;
      padding: 0.8rem; font-weight: 700; font-size: 0.95rem; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      transition: all 0.2s; margin-top: 0.5rem;
    }
    .login-btn:hover:not(:disabled) { background: #d97706; transform: translateY(-1px); }
    .login-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .spinner {
      width: 16px; height: 16px; border-radius: 50%;
      border: 2px solid rgba(0,0,0,0.3); border-top-color: #000;
      animation: spin 0.7s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .hint { text-align: center; color: var(--text-muted); font-size: 0.75rem; margin-top: 1.5rem; }
  `]
})
export class Login {
  isLoading = false;
  error = '';
  showPass = false;
  form: FormGroup;

  constructor(
    private fb: NonNullableFormBuilder,
    private authService: AdminAuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.isLoading = true;
    this.error = '';

    const payload: LoginRequest = {
      username: this.form.get('username')?.value,
      password: this.form.get('password')?.value,
    };

    this.authService.login(payload).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading = false;
        this.error = err?.error?.message || 'Invalid credentials.';
      }
    });
  }
}
