import { Component, OnInit, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

declare var google: any;

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit, AfterViewChecked {
  mode: 'login' | 'register' = 'login';
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';
  showPassword = false;

  loginForm!: FormGroup;
  registerForm!: FormGroup;

  private googleBtnRendered = new Set<string>();
  private googleInitialized = false;

  constructor(
    private fb: NonNullableFormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (this.authService.getToken()) {
      this.router.navigateByUrl('/');
      return;
    }

    this.initForms();

    this.route.queryParams.subscribe((p) => {
      if (p['mode'] === 'register') this.mode = 'register';
      // Pre-fill email if redirected from forgot-password flow
      if (p['email']) this.loginForm.patchValue({ email: p['email'] });
    });

    if (this.router.url.startsWith('/register')) this.mode = 'register';
    this.loadGoogleSignIn();
  }

  ngAfterViewChecked() {
    if (!this.googleInitialized) return;
    this.renderGoogleButtonIfNeeded('google-btn');
    this.renderGoogleButtonIfNeeded('google-btn-reg');
  }

  private loadGoogleSignIn() {
    const tryInit = () => {
      if (typeof google !== 'undefined' && google?.accounts?.id) {
        google.accounts.id.initialize({
          client_id: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
          callback: (response: any) => this.handleGoogleLogin(response),
        });
        this.googleInitialized = true;
        this.cdr.detectChanges();
      } else {
        setTimeout(tryInit, 300);
      }
    };
    setTimeout(tryInit, 300);
  }

  private renderGoogleButtonIfNeeded(id: string) {
    if (this.googleBtnRendered.has(id)) return;
    const el = document.getElementById(id);
    if (!el) return;
    google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', width: 350 });
    this.googleBtnRendered.add(id);
  }

  private initForms() {
    this.loginForm = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });

    this.registerForm = this.fb.group({
      fullName:        ['', [Validators.required, Validators.minLength(3)]],
      email:           ['', [Validators.required, Validators.email]],
      password:        ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    });
  }

  get lf() { return this.loginForm.controls as any; }
  get rf() { return this.registerForm.controls as any; }

  get passwordStrength(): number {
    const p = this.registerForm?.get('password')?.value || '';
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  }
  get strengthColor() { return ['','#ef4444','#f59e0b','#3b82f6','#22c55e'][this.passwordStrength] || 'var(--text-muted)'; }
  get strengthLabel() { return ['','Weak','Fair','Good','Strong'][this.passwordStrength] || ''; }

  handleGoogleLogin(response: any) {
    if (this.isSubmitting) return;
    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const googlePayload = JSON.parse(atob(response.credential.split('.')[1]));
    const googleName  = googlePayload.name  ?? '';
    const googleEmail = googlePayload.email ?? '';

    // POST /api/auth/google { idToken }
    this.authService.loginWithGoogle(response.credential).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        // requiresConfirmation = account created, needs email confirmation
        if (res.requiresConfirmation) {
          this.setMode('login');
          this.successMessage = 'Account created! Please check your email to confirm before signing in.';
        } else {
          this.router.navigate(['/']);
        }
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.status === 404) {
          // Account not found → pre-fill register form
          this.setMode('register');
          setTimeout(() => {
            this.registerForm.patchValue({ fullName: googleName, email: googleEmail });
          });
          this.errorMessage = 'No account found. Please create one below.';
        } else {
          this.errorMessage = err.error?.message || 'Google sign-in failed.';
        }
      }
    });
  }

  setMode(m: 'login' | 'register') {
    this.mode = m;
    this.successMessage = '';
    this.errorMessage = '';
    this.googleBtnRendered.delete(m === 'login' ? 'google-btn' : 'google-btn-reg');
  }

  // POST /api/auth/login { email, password }
  // Backend returns: { token, expiresAtUtc, refreshToken, refreshTokenExpiresAt }
  submitLogin() {
    if (this.loginForm.invalid) { this.loginForm.markAllAsTouched(); return; }
    this.isSubmitting = true;
    this.errorMessage = '';
    const { email, password } = this.loginForm.value;
    this.authService.login(email, password).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigateByUrl('/');
      },
      error: (err) => {
        this.isSubmitting = false;
        const msg = err?.error?.message || '';
        if (msg.toLowerCase().includes('email not confirmed') || msg.toLowerCase().includes('disabled')) {
          this.errorMessage = 'Please confirm your email before signing in. Check your inbox.';
        } else {
          this.errorMessage = msg || 'Invalid email or password.';
        }
      }
    });
  }

  // POST /api/auth/register { fullName, email, password }
  // Backend sends confirmation email, returns message
  submitRegister() {
    if (this.registerForm.invalid) { this.registerForm.markAllAsTouched(); return; }
    const { password, confirmPassword, fullName, email } = this.registerForm.value;
    if (password !== confirmPassword) { this.errorMessage = 'Passwords do not match.'; return; }
    this.isSubmitting = true;
    this.errorMessage = '';
    this.authService.register({ fullName, email, password }).subscribe({
      next: (res: any) => {
        this.isSubmitting = false;
        this.successMessage = res.message ?? '✅ Account created! Please check your email to confirm your account.';
        this.registerForm.reset();
        // Stay on login mode so user can sign in after confirming email
        setTimeout(() => this.setMode('login'), 1500);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err?.error?.message || 'Registration failed. Please try again.';
      }
    });
  }
}

