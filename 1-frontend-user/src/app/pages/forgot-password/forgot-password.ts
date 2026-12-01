import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
})
export class ForgotPassword {
  isSubmitting = false;
  message = '';
  error = '';
  sent = false;

  form!: FormGroup;

  constructor(
    private fb: NonNullableFormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  // POST /api/auth/forgot-password { email }
  // Backend sends email with link → /reset-password?token=xxx&email=xxx
  submit() {
    this.message = '';
    this.error = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const { email } = this.form.value;

    this.authService.forgotPassword(email).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.sent = true;
        this.message = `If an account with ${email} exists, a reset link has been sent. Please check your inbox.`;
      },
      error: () => {
        this.isSubmitting = false;
        // Always show the same message for security (don't reveal if email exists)
        this.sent = true;
        this.message = `If an account with ${email} exists, a reset link has been sent. Please check your inbox.`;
      }
    });
  }

  get f() { return this.form.controls as any; }
}

