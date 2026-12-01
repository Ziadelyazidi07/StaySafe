import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { SubscriptionService } from '../../core/services/subscription.service';

export type TabKey = 'account' | 'subscription' | 'security';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  Name            = '';
  Email           = '';
  Phone           = '';
  Password        = '';
  ConfirmPassword = '';
  Subscription    = '';
  SubscriptionStatus = '';
  StartDate       = '';
  EndDate         = '';
  PlanPrice       = 0;
  MemberSince     = '';

  isEditing      = false;
  showPass       = false;
  isLoading      = true;
  showCancelConfirm = false;
  isSaving       = false;
  activeTab: TabKey = 'account';
  successMessage = '';
  errorMessage   = '';

  tabs = [
    { key: 'account'      as TabKey, icon: 'bi-person-fill',      label: 'Account'      },
    { key: 'subscription' as TabKey, icon: 'bi-credit-card-fill', label: 'Subscription' },
    { key: 'security'     as TabKey, icon: 'bi-shield-lock-fill', label: 'Security'     },
  ];

  constructor(
    private authService:         AuthService,
    private profileService:      ProfileService,
    private subscriptionService: SubscriptionService,
    private router:              Router
  ) {}

  get avatarInitials(): string {
    if (!this.Name) return '??';
    return this.Name
      .split(' ')
      .filter((w: string) => w.length > 0)
      .map((w: string) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  ngOnInit() {
    // Load from cache first
    const cached = this.authService.getUser();
    if (cached) {
      this.Name  = cached.fullName    || '';
      this.Email = cached.email       || '';
      this.Phone = cached.phoneNumber || '';
    }

    // GET /api/profile — fresh data
    this.profileService.getProfile().subscribe({
      next: (data) => {
        this.Name       = data.fullName  || this.Name;
        this.Email      = data.email     || this.Email;
        this.Phone      = data.phone     || this.Phone;
        this.MemberSince = data.createdAt ? data.createdAt.substring(0, 10) : '';
        this.isLoading  = false;
        this.authService.updateLocalUser({ fullName: this.Name, email: this.Email, phoneNumber: this.Phone });
      },
      error: () => { this.isLoading = false; }
    });

    // GET /api/subscriptions/my — active subscription
    this.subscriptionService.getMySubscription().subscribe({
      next: (sub) => {
        this.Subscription       = sub?.planName || 'No active plan';
        this.SubscriptionStatus = sub?.status   || '';
        this.PlanPrice          = sub?.planPrice || 0;
        this.StartDate          = (sub?.startDate || '').substring(0, 10);
        this.EndDate            = (sub?.endDate   || '').substring(0, 10);
      },
      error: () => {
        this.Subscription = 'No active plan';
      }
    });
  }

  setTab(key: TabKey) {
    this.activeTab = key;
    this.successMessage = '';
    this.errorMessage = '';
  }

  toggleEdit() {
    this.isEditing      = !this.isEditing;
    this.successMessage = '';
    this.errorMessage   = '';
    if (!this.isEditing) { this.Password = ''; this.ConfirmPassword = ''; }
  }

  // PUT /api/profile { fullName, phone }
  save() {
    this.successMessage = '';
    this.errorMessage   = '';

    if (!this.Name.trim()) { this.errorMessage = 'Name cannot be empty.'; return; }

    this.isSaving = true;

    this.profileService.updateProfile({ fullName: this.Name, phone: this.Phone || undefined }).subscribe({
      next: () => {
        this.authService.updateLocalUser({ fullName: this.Name, phoneNumber: this.Phone });
        this.isSaving        = false;
        this.isEditing       = false;
        this.Password        = '';
        this.ConfirmPassword = '';
        this.successMessage  = 'Profile updated successfully!';
        setTimeout(() => this.successMessage = '', 4000);
      },
      error: (err) => {
        this.isSaving = false;
        this.errorMessage = err?.error?.message || 'Failed to update profile.';
      }
    });
  }

  goToSettings()       { this.router.navigate(['/settings']); }
  goToPaymentHistory() { this.router.navigate(['/payment-history']); }
  goToPricing()        { this.router.navigate(['/pricing']); }
  logout()             { this.authService.logout(); }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      'Active': '#22c55e', 'Pending': '#f59e0b', 'Expired': '#f87171', 'Cancelled': '#9ca3af'
    };
    return map[status] || '#9ca3af';
  }

  cancelSubscription() {
  this.subscriptionService.cancelSubscription().subscribe({
    next: () => {
      this.showCancelConfirm = false;
      this.Subscription = 'No active plan';
      this.SubscriptionStatus = 'Cancelled';
      this.successMessage = 'Subscription cancelled successfully.';
    },
    error: (err) => {
      this.showCancelConfirm = false;
      this.errorMessage = err?.error?.message || 'Failed to cancel subscription.';
    }
  });
}
}

