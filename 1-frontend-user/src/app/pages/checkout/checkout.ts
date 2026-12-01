import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { SubscriptionService } from '../../core/services/subscription.service';
import { SubscriptionPlan } from '../../core/models/models';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  isSubmitting = false;
  isLoadingPlans = true;
  successMessage = '';
  errorMessage = '';
  showCvv = false;
  step: string = 'payment';

  // Plans loaded from backend
  plans: SubscriptionPlan[] = [];
  selectedPlan: SubscriptionPlan | null = null;
  pendingSubscriptionId: string | null = null;

  // Stripe-like payment methods
  paymentMethods = [
    { key: 'CreditCard', label: 'Credit Card', icon: 'bi-credit-card-fill' },
    { key: 'DebitCard', label: 'Debit Card', icon: 'bi-credit-card' },
    { key: 'PayPal', label: 'PayPal', icon: 'bi-paypal' },
  ];
  selectedPaymentMethod = 'CreditCard';

  trustBadges = [
    { icon: 'bi-lock-fill', text: 'SSL Encrypted' },
    { icon: 'bi-shield-check-fill', text: 'PCI Compliant' },
    { icon: 'bi-arrow-counterclockwise', text: 'Cancel Anytime' },
  ];

  form!: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: NonNullableFormBuilder,
    private subscriptionService: SubscriptionService
  ) {
    this.form = this.fb.group({
      fullName:   ['', [Validators.required, Validators.minLength(3)]],
      email:      ['', [Validators.required, Validators.email]],
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      expiry:     ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
      cvv:        ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
    });
  }

  ngOnInit() {
    // Load real plans from backend
    this.subscriptionService.getPlans().subscribe({
      next: (plans) => {
        this.plans = plans;
        this.isLoadingPlans = false;
        // Select plan from route param
        this.route.paramMap.subscribe(params => {
          const planName = (params.get('plan') || '').toLowerCase();
          const found = plans.find(p => p.name.toLowerCase() === planName);
          this.selectedPlan = found || plans.find(p => p.name.toLowerCase() === 'pro') || plans[0] || null;
        });
      },
      error: () => {
        this.isLoadingPlans = false;
        this.errorMessage = 'Could not load plans. Please try again.';
      }
    });
  }

  selectPlan(plan: SubscriptionPlan) {
    this.selectedPlan = plan;
    this.successMessage = '';
    this.errorMessage = '';
    this.step = 'payment';
    this.pendingSubscriptionId = null;
  }

  formatCard(event: Event) {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 16);
    this.form.get('cardNumber')?.setValue(digits, { emitEvent: false });
    input.value = digits.replace(/(.{4})/g, '$1 ').trim();
  }

  formatExpiry(event: Event) {
    const input = event.target as HTMLInputElement;
    let val = input.value.replace(/\D/g, '').slice(0, 4);
    if (val.length >= 3) val = val.slice(0, 2) + '/' + val.slice(2);
    this.form.get('expiry')?.setValue(val, { emitEvent: false });
    input.value = val;
  }

  // STEP 1: Start subscription → creates Pending subscription
  submit() {
    this.successMessage = '';
    this.errorMessage = '';

    if (!this.selectedPlan) {
      this.errorMessage = 'Please select a plan.';
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage = 'Please fix the errors above.';
      return;
    }

    // For non-card methods, skip card validation
    if (this.selectedPaymentMethod !== 'CreditCard' && this.selectedPaymentMethod !== 'DebitCard') {
      this.form.get('cardNumber')?.clearValidators();
      this.form.get('expiry')?.clearValidators();
      this.form.get('cvv')?.clearValidators();
    }

    this.isSubmitting = true;

    // Step 1: POST /api/subscriptions/start → get subscription ID
    this.subscriptionService.startSubscription(this.selectedPlan.id).subscribe({
      next: (sub) => {
        this.pendingSubscriptionId = sub.id;
        // Step 2: POST /api/payments/confirm → activate subscription
        this.subscriptionService.confirmPayment(sub.id, this.selectedPaymentMethod).subscribe({
          next: () => {
            this.isSubmitting = false;
            this.step = 'done';
            this.successMessage = `Payment successful! Your ${this.selectedPlan!.name} plan is now active.`;
            this.form.reset();
            setTimeout(() => this.router.navigate(['/profile']), 3000);
          },
          error: (err) => {
            this.isSubmitting = false;
            this.errorMessage = err?.error?.message || 'Payment confirmation failed.';
          }
        });
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err?.error?.message || 'Could not initiate subscription.';
      }
    });
  }

  get f() { return this.form.controls as any; }

  getAnnualPrice(price: number): number {
    return Math.round(price * 12 * 0.8);
  }
}

