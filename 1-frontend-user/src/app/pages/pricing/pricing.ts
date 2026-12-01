import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, DecimalPipe } from '@angular/common';
import { SubscriptionService } from '../../core/services/subscription.service';
import { SubscriptionPlan } from '../../core/models/models';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, DecimalPipe],
  templateUrl: './pricing.html',
  styleUrl: './pricing.css',
})
export class Pricing implements OnInit {
  billing: 'monthly' | 'annual' = 'monthly';
  plans: SubscriptionPlan[] = [];
  isLoading = true;
  errorMessage = '';

  // UI icon & feature mapping by plan name (from backend)
  private planMeta: Record<string, { icon: string; featured: boolean; cta: string; features: string[] }> = {
    starter: {
      icon: 'bi-camera', featured: false, cta: 'Get Started',
      features: ['Up to 2 cameras', 'Motion detection', 'Basic alerts', '7-day event history', 'Email support'],
    },
    pro: {
      icon: 'bi-camera-video-fill', featured: true, cta: 'Start Free Trial',
      features: ['Up to 5 cameras', 'Face recognition', 'Smart zones & schedules', '30-day history', 'Email + SMS alerts', 'Priority support'],
    },
    business: {
      icon: 'bi-building', featured: false, cta: 'Contact Sales',
      features: ['Unlimited cameras', 'Advanced analytics', 'Team roles & access', '90-day history', 'Dedicated account manager', 'SLA guarantee'],
    },
  };

  enrichedPlans: any[] = [];

  valueFeatures = [
    { icon: 'bi-bar-chart-steps', title: 'Tiered Pricing Plans', desc: 'Flexible plans designed for any budget and scale.' },
    { icon: 'bi-shield-lock', title: 'Secure Payments', desc: 'PCI-compliant payment gateways to protect your data.' },
    { icon: 'bi-chevron-double-up', title: 'Easy Upgrades', desc: 'Upgrade or downgrade your plan at any time, instantly.' },
    { icon: 'bi-diagram-3', title: 'Advanced Features', desc: 'Access AI analytics, face recognition, and smart zones.' },
    { icon: 'bi-x-circle', title: 'Cancel Anytime', desc: 'No contracts, no commitments — cancel whenever you want.' },
    { icon: 'bi-headset', title: '24/7 Support', desc: 'Dedicated support team always ready to assist you.' },
  ];

  constructor(public router: Router, private subscriptionService: SubscriptionService) {}

  ngOnInit() {
    this.subscriptionService.getPlans().subscribe({
      next: (plans) => {
        this.plans = plans;
        this.enrichedPlans = plans.map(p => {
          const key = p.name.toLowerCase();
          const meta = this.planMeta[key] || {
            icon: 'bi-box', featured: false, cta: 'Get Started', features: [p.description || '']
          };
          return { ...p, ...meta };
        });
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Could not load plans. Please try again later.';
      }
    });
  }

  toggleBilling() {
    this.billing = this.billing === 'monthly' ? 'annual' : 'monthly';
  }

  getPrice(plan: SubscriptionPlan): number {
    return this.billing === 'annual' ? Math.round(plan.price * 0.8) : plan.price;
  }

  goToPlan(planName: string) {
    this.router.navigate(['/checkout', planName.toLowerCase()]);
  }
}

