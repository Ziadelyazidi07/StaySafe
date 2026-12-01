import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'app-email-confirmed',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './email-confirmed.html',
  styleUrl: './email-confirmed.css',
})
export class EmailConfirmed implements OnInit {
  status: 'success' | 'error' | 'loading' = 'loading';

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const s = params['status'];
      this.status = s === 'success' ? 'success' : s === 'error' ? 'error' : 'success';
    });
  }
}

