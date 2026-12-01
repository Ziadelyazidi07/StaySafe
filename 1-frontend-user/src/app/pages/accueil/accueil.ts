import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-accueil',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './accueil.html',
  styleUrl: './accueil.css',
})
export class Accueil {
  constructor(private router: Router) {}

  stats = [
    { value: '10K+', label: 'Active Users' },
    { value: '99.9%', label: 'Uptime' },
    { value: '24/7', label: 'Monitoring' },
  ];

  features = [
    { icon: 'bi-person-bounding-box', title: 'Face Recognition', desc: 'Track individuals precisely and get alerts when unknown faces are detected.' },
    { icon: 'bi-person-walking', title: 'Motion Detection', desc: 'AI instantly detects movement and sends real-time notifications to keep you informed.' },
    { icon: 'bi-moon-stars-fill', title: 'Night Vision', desc: 'Crystal-clear video monitoring even in complete darkness with IR technology.' },
    { icon: 'bi-speedometer2', title: 'Smart Dashboard', desc: 'Monitor all cameras, alerts, and analytics in one beautiful unified interface.' },
  ];

  steps = [
    { title: 'Connect Your Cameras', desc: 'Add your cameras in minutes — supports IP cameras, RTSP streams, and more.' },
    { title: 'AI Analyzes 24/7', desc: 'Our models run continuously, detecting anomalies, faces, and suspicious behavior.' },
    { title: 'Receive Instant Alerts', desc: 'Get push notifications, SMS or email alerts the moment something is detected.' },
  ];

  goToPricing() { this.router.navigate(['/pricing']); }
  goToFeatures() { this.router.navigate(['/features']); }
}

