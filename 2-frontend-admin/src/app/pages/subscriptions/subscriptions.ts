import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SubscriptionsService } from '../../core/services/admin.services';
import { SyncedSubscription } from '../../core/models/models';

@Component({
  selector: 'app-subscriptions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2>Subscriptions</h2>
          <p class="subtitle">{{ filtered.length }} subscriptions</p>
        </div>
        <div class="filters">
          <select [(ngModel)]="statusFilter" (ngModelChange)="applyFilter()" class="filter-select">
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Expired">Expired</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <input [(ngModel)]="search" (ngModelChange)="applyFilter()"
                 placeholder="Search user..." class="search-input">
        </div>
      </div>

      <div *ngIf="success" class="alert-success"><i class="bi bi-check-circle-fill"></i> {{ success }}</div>
      <div *ngIf="error"   class="alert-error"><i class="bi bi-exclamation-triangle-fill"></i> {{ error }}</div>

      <div *ngIf="isLoading" class="loading"><div class="spinner"></div></div>

      <div *ngIf="!isLoading" class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Plan</th>
              <th>Price</th>
              <th>Status</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let sub of filtered">
              <td>
                <div class="user-cell">
                  <div class="avatar">{{ initials(sub.userName) }}</div>
                  <div>
                    <div class="user-name">{{ sub.userName }}</div>
                    <div class="user-email">{{ sub.userEmail }}</div>
                  </div>
                </div>
              </td>
              <td><span class="plan-badge">{{ sub.planName }}</span></td>
              <td class="price"><span>$</span>{{ sub.planPrice }}/mo</td>
              <td>
                <span class="status-badge" [ngClass]="sub.status.toLowerCase()">
                  {{ sub.status }}
                </span>
              </td>
              <td class="muted">{{ sub.startDate ? (sub.startDate | date:'MMM d, y') : '—' }}</td>
              <td class="muted">{{ sub.endDate   ? (sub.endDate   | date:'MMM d, y') : '—' }}</td>
              <td>
                <button *ngIf="sub.status === 'Active'"
                        (click)="confirmCancel(sub)"
                        class="btn-cancel" title="Cancel subscription">
                  <i class="bi bi-x-circle"></i> Cancel
                </button>
                <span *ngIf="sub.status !== 'Active'" class="muted">—</span>
              </td>
            </tr>
            <tr *ngIf="filtered.length === 0">
              <td colspan="7" class="empty">No subscriptions found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Cancel confirm modal -->
      <div *ngIf="subToCancel" class="modal-overlay">
        <div class="modal">
          <div class="modal-icon"><i class="bi bi-x-circle-fill"></i></div>
          <h3>Cancel Subscription?</h3>
          <p>Cancel <strong>{{ subToCancel.planName }}</strong> for <strong>{{ subToCancel.userEmail }}</strong>?</p>
          <div class="modal-actions">
            <button (click)="subToCancel = null" class="btn-secondary">Keep</button>
            <button (click)="cancelSub()" class="btn-danger" [disabled]="isCancelling">
              <span *ngIf="isCancelling" class="spinner-sm"></span>
              {{ isCancelling ? 'Cancelling...' : 'Yes, Cancel' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
    .page-header h2 { font-weight: 800; color: var(--text); font-size: 1.3rem; margin: 0; }
    .subtitle { color: var(--text-muted); font-size: 0.82rem; margin: 0.2rem 0 0; }
    .filters { display: flex; gap: 0.75rem; flex-wrap: wrap; }
    .filter-select, .search-input {
      background: var(--surface); border: 1px solid var(--border);
      color: var(--text); padding: 0.6rem 1rem; border-radius: 10px;
      font-size: 0.88rem; outline: none;
    }
    .filter-select:focus, .search-input:focus { border-color: var(--amber); }
    .search-input { min-width: 200px; }
    .search-input::placeholder { color: var(--text-muted); }

    .alert-success { background: rgba(34,197,94,0.08); border: 1px solid rgba(34,197,94,0.25); color: #4ade80; padding: 0.75rem 1rem; border-radius: 10px; display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem; }
    .alert-error   { background: rgba(248,113,113,0.08); border: 1px solid rgba(248,113,113,0.25); color: #f87171; padding: 0.75rem 1rem; border-radius: 10px; display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem; }
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .spinner { width: 32px; height: 32px; border-radius: 50%; border: 3px solid var(--amber); border-right-color: transparent; animation: spin 0.8s linear infinite; }
    .spinner-sm { display: inline-block; width: 14px; height: 14px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    .table-wrap { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
    .table { width: 100%; border-collapse: collapse; }
    .table th { padding: 0.9rem 1rem; text-align: left; font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--border); }
    .table td { padding: 0.9rem 1rem; border-bottom: 1px solid rgba(255,255,255,0.04); }
    .table tbody tr:last-child td { border-bottom: none; }
    .table tbody tr:hover { background: rgba(255,255,255,0.02); }

    .user-cell { display: flex; align-items: center; gap: 0.75rem; }
    .avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--amber); color: #000; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.72rem; flex-shrink: 0; }
    .user-name  { font-weight: 600; color: var(--text); font-size: 0.85rem; }
    .user-email { color: var(--text-muted); font-size: 0.75rem; }
    .muted { color: var(--text-muted); font-size: 0.85rem; }
    .price { color: var(--amber); font-weight: 700; font-size: 0.88rem; }

    .plan-badge { background: rgba(245,158,11,0.12); color: var(--amber); padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.75rem; font-weight: 700; }

    .status-badge { padding: 0.25rem 0.7rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700; }
    .status-badge.active    { background: rgba(34,197,94,0.12);   color: #22c55e; }
    .status-badge.pending   { background: rgba(245,158,11,0.12);  color: var(--amber); }
    .status-badge.expired   { background: rgba(248,113,113,0.12); color: #f87171; }
    .status-badge.cancelled { background: rgba(107,114,128,0.12); color: #6b7280; }

    .btn-cancel { background: rgba(248,113,113,0.1); border: 1px solid rgba(248,113,113,0.3); color: #f87171; padding: 0.3rem 0.7rem; border-radius: 8px; cursor: pointer; font-size: 0.78rem; font-weight: 600; display: flex; align-items: center; gap: 0.3rem; transition: all 0.2s; }
    .btn-cancel:hover { background: rgba(248,113,113,0.2); }
    .empty { text-align: center; color: var(--text-muted); padding: 2rem; }

    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 100; }
    .modal { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 2rem; max-width: 380px; width: 90%; text-align: center; }
    .modal-icon { width: 52px; height: 52px; border-radius: 50%; margin: 0 auto 1rem; background: rgba(248,113,113,0.12); border: 2px solid #f87171; display: flex; align-items: center; justify-content: center; color: #f87171; font-size: 1.4rem; }
    .modal h3 { color: #f87171; font-weight: 800; margin: 0 0 0.5rem; }
    .modal p  { color: var(--text-muted); font-size: 0.88rem; margin: 0 0 1.5rem; }
    .modal-actions { display: flex; gap: 0.75rem; }
    .btn-secondary { flex: 1; padding: 0.65rem; border-radius: 10px; cursor: pointer; font-weight: 600; background: transparent; border: 1px solid var(--border); color: var(--text-muted); }
    .btn-danger { flex: 1; padding: 0.65rem; border-radius: 10px; cursor: pointer; font-weight: 700; background: #f87171; border: none; color: white; display: flex; align-items: center; justify-content: center; gap: 0.4rem; }
    .btn-danger:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class Subscriptions implements OnInit {
  subscriptions: SyncedSubscription[] = [];
  filtered: SyncedSubscription[] = [];
  search = '';
  statusFilter = '';
  isLoading = true;
  isCancelling = false;
  success = '';
  error = '';
  subToCancel: SyncedSubscription | null = null;

  constructor(private subsService: SubscriptionsService) {}

  ngOnInit() { this.load(); }

  load() {
    this.isLoading = true;
    this.subsService.getAll().subscribe({
      next: (subs) => { this.subscriptions = subs; this.applyFilter(); this.isLoading = false; },
      error: () => { this.isLoading = false; this.error = 'Failed to load subscriptions.'; }
    });
  }

  applyFilter() {
    let result = this.subscriptions;
    if (this.statusFilter) result = result.filter(s => s.status === this.statusFilter);
    if (this.search) {
      const q = this.search.toLowerCase();
      result = result.filter(s => s.userName.toLowerCase().includes(q) || s.userEmail.toLowerCase().includes(q));
    }
    this.filtered = result;
  }

  confirmCancel(sub: SyncedSubscription) { this.subToCancel = sub; }

  cancelSub() {
    if (!this.subToCancel) return;
    this.isCancelling = true;
    this.subsService.cancel(this.subToCancel.subscriptionId).subscribe({
      next: (updated) => {
        const idx = this.subscriptions.findIndex(s => s.subscriptionId === updated.subscriptionId);
        if (idx >= 0) this.subscriptions[idx].status = 'Cancelled';
        this.applyFilter();
        this.isCancelling = false;
        this.subToCancel = null;
        this.success = 'Subscription cancelled.';
        setTimeout(() => this.success = '', 3000);
      },
      error: () => { this.isCancelling = false; this.error = 'Cancel failed.'; }
    });
  }

  initials(name: string): string {
    return name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
  }
}

