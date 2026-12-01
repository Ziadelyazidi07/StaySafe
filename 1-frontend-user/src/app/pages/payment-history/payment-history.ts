import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SubscriptionService } from '../../core/services/subscription.service';
import { PaymentResponse } from '../../core/models/models';

@Component({
  selector: 'app-payment-history',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './payment-history.html',
  styleUrl: './payment-history.css',
})
export class PaymentHistory implements OnInit {
  payments: PaymentResponse[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(private subscriptionService: SubscriptionService) {}

  ngOnInit() {
    // GET /api/payments/my
    this.subscriptionService.getPaymentHistory().subscribe({
      next: (payments) => {
        this.payments = payments;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Could not load payment history.';
      }
    });
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      'Completed': '#22c55e',
      'Pending': '#f59e0b',
      'Failed': '#f87171',
      'Refunded': '#60a5fa',
    };
    return map[status] || '#ccc';
  }

  getMethodIcon(method: string): string {
    const map: Record<string, string> = {
      'CreditCard': 'bi-credit-card-fill',
      'DebitCard': 'bi-credit-card',
      'BankTransfer': 'bi-bank',
      'PayPal': 'bi-paypal',
    };
    return map[method] || 'bi-wallet2';
  }
}

