import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-aboutus',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './aboutus.html',
  styleUrl: './aboutus.css',
})
export class Aboutus {
  missionStats = [
    { val: '10K+', label: 'Users Protected' },
    { val: '99.9%', label: 'Uptime' },
    { val: '< 1s', label: 'Alert Latency' },
  ];

  offerings = [
    { icon: 'bi-bell-fill', title: 'Instant Alerts', desc: 'Receive real-time notifications the moment unusual activity is detected — day or night, through push, SMS, or email.' },
    { icon: 'bi-speedometer2', title: 'Dynamic Dashboards', desc: 'User-friendly interfaces that let you manage multiple cameras, review incidents, and track activity trends in one place.' },
    { icon: 'bi-clock-history', title: 'Incident History', desc: 'Log and analyze every event with AI-generated summaries. Identify patterns and make better security decisions over time.' },
    { icon: 'bi-eye', title: 'Live Streaming', desc: 'Watch your cameras in real-time from any device, with secure encrypted streams and zero lag.' },
  ];

  whyChooseUs = [
    { icon: 'bi-cpu', title: 'Reliable & Smart', desc: 'Our AI models are highly reliable with minimal false positives, trained on real-world security scenarios.' },
    { icon: 'bi-layout-dashboard', title: 'Easy to Manage', desc: 'Centralized camera management, live streaming, and dashboards make monitoring simple for anyone.' },
    { icon: 'bi-arrow-up-right-circle', title: 'Scalable', desc: 'From 1 home camera to thousands across enterprise — our system scales without compromising performance.' },
  ];
}

