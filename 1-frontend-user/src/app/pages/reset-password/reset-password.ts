import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css',
})
export class ResetPassword implements OnInit {
  isSubmitting = false;
  message = '';
  error = '';
  done = false;
  showPassword = false;
  showConfirm = false;
  tokenMissing = false;

  form!: FormGroup;
  private token = '';
  private email = '';

  constructor(
    private fb: NonNullableFormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      newPassword:     ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'] || '';
      this.email = params['email'] || '';
      if (!this.token || !this.email) {
        this.tokenMissing = true;
        this.error = 'Invalid or expired reset link. Please request a new one.';
      }
    });
  }

  get passwordStrength(): number {
    const p = this.form.get('newPassword')?.value || '';
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  }

  get strengthColor() { return ['','#ef4444','#f59e0b','#3b82f6','#22c55e'][this.passwordStrength] || '#ccc'; }
  get strengthLabel() { return ['','Weak','Fair','Good','Strong'][this.passwordStrength] || ''; }

  // POST /api/auth/reset-password { email, token, newPassword }
  submit() {
    this.error = '';
    this.message = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { newPassword, confirmPassword } = this.form.value;
    if (newPassword !== confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }

    this.isSubmitting = true;

    this.authService.resetPassword({ email: this.email, token: this.token, newPassword }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.done = true;
        this.message = 'Password reset successfully! You can now sign in.';
        setTimeout(() => this.router.navigate(['/login']), 3000);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.error = err?.error?.message || 'Reset failed. The link may have expired.';
      }
    });
  }

  get f() { return this.form.controls as any; }
}

