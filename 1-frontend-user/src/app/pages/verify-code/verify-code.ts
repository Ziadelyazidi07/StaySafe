import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-verify-code',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './verify-code.html',
  styleUrl: './verify-code.css',
})
export class VerifyCode implements OnInit, OnDestroy {
  isSubmitting = false;
  message = '';
  error = '';
  timeLeft = 60;
  private timer: any;

  form!: FormGroup;
  otpDigits = ['', '', '', '', '', ''];

  target = localStorage.getItem('reset_target') || '';

  constructor(
    private fb: NonNullableFormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    });
  }

  ngOnInit() {
    // If no target (came here directly), redirect to forgot-password
    if (!this.target) {
      this.router.navigateByUrl('/forgot-password');
      return;
    }
    this.startTimer();
    setTimeout(() => {
      const el = document.getElementById('otp-0') as HTMLInputElement;
      if (el) el.focus();
    }, 100);
  }

  ngOnDestroy() { clearInterval(this.timer); }

  startTimer() {
    this.timeLeft = 60;
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (this.timeLeft > 0) this.timeLeft--;
      else clearInterval(this.timer);
    }, 1000);
  }

  // POST /api/auth/forgot-password to resend the email with reset link
  resend() {
    this.message = '';
    this.error = '';
    this.otpDigits = ['', '', '', '', '', ''];
    this.form.get('code')?.setValue('');
    for (let i = 0; i < 6; i++) {
      const el = document.getElementById('otp-' + i) as HTMLInputElement;
      if (el) el.value = '';
    }

    this.authService.forgotPassword(this.target).subscribe({
      next: () => {
        this.startTimer();
        this.message = 'A new reset link has been sent to your email!';
        setTimeout(() => this.message = '', 4000);
      },
      error: () => {
        this.error = 'Could not resend. Please try again.';
      }
    });
  }

  onOtpInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const val = input.value.replace(/\D/g, '').slice(-1);
    input.value = val;
    this.otpDigits[index] = val;
    const full = this.otpDigits.join('');
    this.form.get('code')?.setValue(full);
    if (val && index < 5) {
      const next = document.getElementById('otp-' + (index + 1)) as HTMLInputElement;
      if (next) next.focus();
    }
  }

  onOtpKey(event: KeyboardEvent, index: number) {
    if (event.key === 'Backspace') {
      const input = event.target as HTMLInputElement;
      if (!input.value && index > 0) {
        this.otpDigits[index - 1] = '';
        const prev = document.getElementById('otp-' + (index - 1)) as HTMLInputElement;
        if (prev) { prev.value = ''; prev.focus(); }
      }
    }
  }

  // Note: backend uses token links (not codes). This submit redirects to reset-password page.
  // The actual reset flow uses the email link with ?token= parameter.
  submit() {
    this.message = 'Check your email for the password reset link. Click it to set your new password.';
    this.error = '';
  }
}

