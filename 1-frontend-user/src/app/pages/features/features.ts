import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-features',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './features.html',
  styleUrl: './features.css',
})
export class Features {
  constructor(private router: Router) {}

  mainFeatures = [
    {
      icon: 'bi-camera-fill', title: 'Camera Management',
      desc: 'Add, configure, and manage multiple cameras at once. Organize by location, group, or zone.',
      bullets: ['IP & RTSP support', 'Auto-discovery', 'PTZ control'],
    },
    {
      icon: 'bi-camera-video-fill', title: 'Live Video Streaming',
      desc: 'Real-time encrypted video feeds accessible from any device, anywhere in the world.',
      bullets: ['H.264 / H.265 codec', 'Multi-screen view', 'Mobile-friendly'],
    },
    {
      icon: 'bi-robot', title: 'AI Anomaly Detection',
      desc: 'Advanced computer vision models continuously analyze footage for unusual behavior and threats.',
      bullets: ['Loitering detection', 'Crowd analysis', 'Object classification'],
    },
    {
      icon: 'bi-person-bounding-box', title: 'Face Recognition',
      desc: 'Identify known individuals and get instant alerts for unrecognized faces entering your premises.',
      bullets: ['Watchlist management', 'Real-time match', 'Privacy compliant'],
    },
    {
      icon: 'bi-bell-fill', title: 'Instant Alert Generation',
      desc: 'Receive push, SMS, and email notifications the moment an anomaly is detected.',
      bullets: ['Custom alert rules', 'Severity levels', 'Escalation chains'],
    },
    {
      icon: 'bi-clock-history', title: 'Incident History',
      desc: 'Complete searchable log of every recorded incident, with video clips and AI analysis.',
      bullets: ['Up to 90-day archive', 'Export & share', 'AI summaries'],
    },
  ];

  whyItems = [
    { icon: 'bi-lightning-charge-fill', title: 'Advanced AI Accuracy', desc: 'State-of-the-art models trained on millions of real security scenarios.' },
    { icon: 'bi-activity', title: 'Real-Time Responsiveness', desc: 'Sub-second latency from event to alert delivery, every time.' },
    { icon: 'bi-arrow-up-right-circle', title: 'Scalable Infrastructure', desc: 'Grows with you — from 1 camera at home to thousands across enterprise sites.' },
    { icon: 'bi-shield-check', title: 'Secure & Reliable', desc: 'End-to-end encryption, 99.9% uptime SLA, and SOC2-compliant data handling.' },
  ];

  dashFeatures = [
    'Live feeds from all cameras in one view',
    'AI-generated incident summaries',
    'System health and storage monitoring',
    'Configurable alert rules and schedules',
    'Role-based access for your team',
  ];

  fakeCameras = ['Entrance', 'Parking', 'Lobby', 'Rooftop'];

  fakeAlerts = [
    { text: 'Unknown face detected — Entrance', level: 'high', time: '2m ago' },
    { text: 'Motion in restricted zone — Parking', level: 'medium', time: '8m ago' },
    { text: 'Loitering detected — Lobby', level: 'medium', time: '15m ago' },
  ];

  goToPricing() { this.router.navigate(['/pricing']); }
}

