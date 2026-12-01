import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/admin.services';
import { DashboardStats } from '../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard">

      <!-- Loading -->
      <div *ngIf="isLoading" class="loading">
        <div class="spinner-lg"></div>
      </div>

      <ng-container *ngIf="!isLoading && stats">

        <!-- Stats Cards -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon blue"><i class="bi bi-people-fill"></i></div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalUsers }}</div>
              <div class="stat-label">Total Users</div>
            </div>
            <div class="stat-sub green">+{{ stats.newUsersToday }} today</div>
          </div>

          <div class="stat-card">
            <div class="stat-icon green"><i class="bi bi-credit-card-fill"></i></div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.activeSubscriptions }}</div>
              <div class="stat-label">Active Subscriptions</div>
            </div>
            <div class="stat-sub">{{ stats.totalSubscriptions }} total</div>
          </div>

          <div class="stat-card">
            <div class="stat-icon amber"><i class="bi bi-cash-stack"></i></div>
            <div class="stat-info">
              <div class="stat-value"><span>$</span>{{ stats.totalRevenue | number:'1.0-0' }}</div>
              <div class="stat-label">Total Revenue</div>
            </div>
            <div class="stat-sub green">+<span>$</span>{{ stats.revenueToday | number:'1.0-0' }} today</div>
          </div>

          <div class="stat-card">
            <div class="stat-icon red"><i class="bi bi-person-x-fill"></i></div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.inactiveUsers }}</div>
              <div class="stat-label">Inactive Users</div>
            </div>
            <div class="stat-sub">{{ stats.activeUsers }} active</div>
          </div>
        </div>

        <!-- Second row -->
        <div class="cards-row">

          <!-- Subscriptions by plan -->
          <div class="card">
            <div class="card-header">
              <h3>Subscriptions by Plan</h3>
              <a routerLink="/subscriptions" class="view-all">View all →</a>
            </div>
            <div class="plan-list">
              <div *ngFor="let entry of planEntries()" class="plan-item">
                <div class="plan-name">
                  <span class="plan-dot" [style.background]="getPlanColor(entry[0])"></span>
                  {{ entry[0] }}
                </div>
                <div class="plan-bar-wrap">
                  <div class="plan-bar"
                       [style.width]="getBarWidth(entry[1]) + '%'"
                       [style.background]="getPlanColor(entry[0])">
                  </div>
                </div>
                <div class="plan-count">{{ entry[1] }}</div>
              </div>
              <div *ngIf="planEntries().length === 0" class="empty">No data yet</div>
            </div>
          </div>

          <!-- Subscription status -->
          <div class="card">
            <div class="card-header">
              <h3>Subscription Status</h3>
            </div>
            <div class="status-list">
              <div class="status-item">
                <div class="status-label">
                  <span class="dot green"></span> Active
                </div>
                <div class="status-count green">{{ stats.activeSubscriptions }}</div>
              </div>
              <div class="status-item">
                <div class="status-label">
                  <span class="dot amber"></span> Pending
                </div>
                <div class="status-count amber">{{ stats.pendingSubscriptions }}</div>
              </div>
              <div class="status-item">
                <div class="status-label">
                  <span class="dot red"></span> Expired
                </div>
                <div class="status-count red">{{ stats.expiredSubscriptions }}</div>
              </div>
              <div class="status-item">
                <div class="status-label">
                  <span class="dot gray"></span> Cancelled
                </div>
                <div class="status-count gray">{{ stats.cancelledSubscriptions }}</div>
              </div>
            </div>

            <div class="payments-today">
              <i class="bi bi-receipt"></i>
              <span>{{ stats.paymentsToday }} payments processed today</span>
            </div>
          </div>

        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .dashboard { display: flex; flex-direction: column; gap: 1.5rem; }
    .loading { display: flex; justify-content: center; padding: 4rem; }
    .spinner-lg {
      width: 40px; height: 40px; border-radius: 50%;
      border: 3px solid var(--amber); border-right-color: transparent;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; }
    .stat-card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 14px; padding: 1.25rem;
      display: flex; align-items: center; gap: 1rem; position: relative;
    }
    .stat-icon {
      width: 44px; height: 44px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.1rem; flex-shrink: 0;
    }
    .stat-icon.blue  { background: rgba(96,165,250,0.12);  color: #60a5fa; }
    .stat-icon.green { background: rgba(34,197,94,0.12);   color: #22c55e; }
    .stat-icon.amber { background: rgba(245,158,11,0.12);  color: var(--amber); }
    .stat-icon.red   { background: rgba(248,113,113,0.12); color: #f87171; }
    .stat-info { flex: 1; }
    .stat-value { font-size: 1.6rem; font-weight: 800; color: var(--text); }
    .stat-label { font-size: 0.78rem; color: var(--text-muted); }
    .stat-sub { font-size: 0.72rem; color: var(--text-muted); position: absolute; top: 1rem; right: 1rem; }
    .stat-sub.green { color: #22c55e; }

    .cards-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 14px; padding: 1.5rem;
    }
    .card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; }
    .card-header h3 { font-weight: 700; color: var(--text); font-size: 0.95rem; }
    .view-all { color: var(--amber); font-size: 0.8rem; text-decoration: none; }

    .plan-list { display: flex; flex-direction: column; gap: 1rem; }
    .plan-item { display: flex; align-items: center; gap: 0.75rem; }
    .plan-name { display: flex; align-items: center; gap: 0.5rem; color: var(--text); font-size: 0.85rem; width: 90px; flex-shrink: 0; }
    .plan-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .plan-bar-wrap { flex: 1; background: rgba(255,255,255,0.06); border-radius: 4px; height: 8px; overflow: hidden; }
    .plan-bar { height: 100%; border-radius: 4px; transition: width 0.5s; }
    .plan-count { color: var(--text); font-weight: 700; font-size: 0.85rem; width: 30px; text-align: right; }
    .empty { color: var(--text-muted); font-size: 0.85rem; text-align: center; padding: 1rem; }

    .status-list { display: flex; flex-direction: column; gap: 0.9rem; }
    .status-item { display: flex; align-items: center; justify-content: space-between; }
    .status-label { display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); font-size: 0.88rem; }
    .dot { width: 8px; height: 8px; border-radius: 50%; }
    .dot.green  { background: #22c55e; }
    .dot.amber  { background: var(--amber); }
    .dot.red    { background: #f87171; }
    .dot.gray   { background: #6b7280; }
    .status-count { font-weight: 700; font-size: 0.95rem; }
    .status-count.green  { color: #22c55e; }
    .status-count.amber  { color: var(--amber); }
    .status-count.red    { color: #f87171; }
    .status-count.gray   { color: #6b7280; }
    .payments-today {
      display: flex; align-items: center; gap: 0.5rem;
      margin-top: 1.5rem; padding-top: 1rem;
      border-top: 1px solid var(--border);
      color: var(--text-muted); font-size: 0.82rem;
    }
    .payments-today i { color: var(--amber); }

    @media (max-width: 1100px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .cards-row  { grid-template-columns: 1fr; }
    }
  `]
})
export class Dashboard implements OnInit {
  stats: DashboardStats | null = null;
  isLoading = true;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.dashboardService.getStats().subscribe({
      next: (s) => { this.stats = s; this.isLoading = false; },
      error: () => { this.isLoading = false; }
    });
  }

  planEntries(): [string, number][] {
    if (!this.stats?.subscriptionsByPlan) return [];
    return Object.entries(this.stats.subscriptionsByPlan);
  }

  getBarWidth(count: number): number {
    const max = Math.max(...this.planEntries().map(e => e[1]), 1);
    return (count / max) * 100;
  }

  getPlanColor(plan: string): string {
    const colors: Record<string, string> = {
      'Basic': '#60a5fa', 'Starter': '#60a5fa',
      'Pro': '#f59e0b',
      'Enterprise': '#22c55e', 'Business': '#22c55e'
    };
    return colors[plan] || '#a78bfa';
  }
}

