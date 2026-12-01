import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-contactus',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './contactus.html',
  styleUrl: './contactus.css',
})
export class Contactus {
  constructor(private router: Router) {}

  Name = '';
  Email = '';
  Subject = '';
  Message = '';

  submitted = false;
  isSubmitting = false;
  successMessage = '';

  subjects = [
    'General Inquiry',
    'Technical Support',
    'Billing & Subscriptions',
    'Enterprise Sales',
    'Partnership',
    'Other',
  ];

  contactItems = [
    { icon: 'bi-envelope-fill', label: 'Email', value: 'support@StaySafe.com' },
    { icon: 'bi-telephone-fill', label: 'Phone', value: '+212600000000' },
    { icon: 'bi-geo-alt-fill', label: 'Address', value: 'Oujda, Morocco — Remote-first team' },
    { icon: 'bi-clock-fill', label: 'Support Hours', value: 'Mon–Fri, 9am–6pm CET' },
  ];

  socials = ['bi-twitter-x', 'bi-linkedin', 'bi-github', 'bi-youtube'];

  onSubmit(form: any) {
    if (!form.valid) {
      Object.values(form.controls).forEach((c: any) => c.markAsTouched());
      return;
    }

    this.isSubmitting = true;

    // TODO: replace with real API call
    setTimeout(() => {
      this.isSubmitting = false;
      this.submitted = true;
      this.successMessage = `Thanks ${this.Name}! We've received your message and will get back to you within 24 hours.`;
    }, 1000);
  }

  reset() {
    this.submitted = false;
    this.Name = '';
    this.Email = '';
    this.Subject = '';
    this.Message = '';
  }

  goToHome() { this.router.navigate(['/']); }
}

