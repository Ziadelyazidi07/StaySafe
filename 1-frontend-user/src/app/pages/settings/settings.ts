import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { ThemeService, Theme } from '../../core/services/theme.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings {
  isDeleting = false;
  isChangingPassword = false;
  showDeleteConfirm = false;
  successMessage = '';
  errorMessage = '';
  showNewPass = false;
  showConfirmPass = false;

  passwordForm!: FormGroup;

  constructor(
    private fb: NonNullableFormBuilder,
    private auth: AuthService,
    private profile: ProfileService,
    private router: Router,
    public themeService: ThemeService
  ) {
    this.passwordForm = this.fb.group({
      newPassword:     ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    });
  }

  get pf() { return this.passwordForm.controls as any; }

  get passwordStrength(): number {
    const p = this.passwordForm.get('newPassword')?.value || '';
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  }

  get strengthColor() { return ['','#ef4444','#f59e0b','#3b82f6','#22c55e'][this.passwordStrength] || '#ccc'; }
  get strengthLabel() { return ['','Weak','Fair','Good','Strong'][this.passwordStrength] || ''; }

  setTheme(id: Theme) { this.themeService.apply(id); }
  isActiveTheme(id: Theme) { return this.themeService.current() === id; }

  changePassword() {
    this.successMessage = '';
    this.errorMessage = '';
    if (this.passwordForm.invalid) { this.passwordForm.markAllAsTouched(); return; }
    const { newPassword, confirmPassword } = this.passwordForm.value;
    if (newPassword !== confirmPassword) { this.errorMessage = 'Passwords do not match.'; return; }

    this.isChangingPassword = true;
    const user = this.auth.getUser();
    this.profile.updateProfile({
      fullName: user?.fullName || '',
      phone: user?.phoneNumber,
      newPassword: newPassword
    }).subscribe({
      next: () => {
        this.isChangingPassword = false;
        this.successMessage = 'Password changed successfully!';
        this.passwordForm.reset();
        setTimeout(() => this.successMessage = '', 4000);
      },
      error: (err) => {
        this.isChangingPassword = false;
        this.errorMessage = err?.error?.message || 'Failed to change password.';
      }
    });
  }

  deleteAccount() {
    this.isDeleting = true;
    this.profile.deleteAccount().subscribe({
      next: () => {
        this.auth.logout();
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.isDeleting = false;
        this.errorMessage = err?.error?.message || 'Failed to delete account.';
        this.showDeleteConfirm = false;
      }
    });
  }
}

