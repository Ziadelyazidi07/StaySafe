import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentsService } from '../../core/services/admin.services';
import { SyncedPayment } from '../../core/models/models';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2>Payments</h2>
          <p class="subtitle">{{ filtered.length }} transactions &bull; Total: <span>$</span>{{ totalRevenue | number:'1.2-2' }}</p>
        </div>
        <div class="filters">
          <select [(ngModel)]="statusFilter" (ngModelChange)="applyFilter()" class="filter-select">
            <option value="">All Status</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>
          <input [(ngModel)]="search" (ngModelChange)="applyFilter()"
                 placeholder="Search user..." class="search-input">
        </div>
      </div>

      <div *ngIf="isLoading" class="loading"><div class="spinner"></div></div>

      <div *ngIf="!isLoading" class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Transaction ID</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let p of filtered">
              <td>
                <div class="user-cell">
                  <div class="avatar">{{ initials(p.userName) }}</div>
                  <div>
                    <div class="user-name">{{ p.userName }}</div>
                    <div class="user-email">{{ p.userEmail }}</div>
                  </div>
                </div>
              </td>
              <td class="amount"><span class="dollar">$</span>{{ p.amount }} <span class="currency">{{ p.currency }}</span></td>
              <td>
                <span class="method-badge">
                  <i [class]="'bi ' + getMethodIcon(p.paymentMethod)"></i>
                  {{ p.paymentMethod }}
                </span>
              </td>
              <td>
                <span class="status-badge" [ngClass]="p.status.toLowerCase()">
                  {{ p.status }}
                </span>
              </td>
              <td class="tx-id">{{ p.transactionId ? p.transactionId.slice(0,12)+'...' : '—' }}</td>
              <td class="muted">{{ p.createdAt | date:'MMM d, y' }}</td>
            </tr>
            <tr *ngIf="filtered.length === 0">
              <td colspan="6" class="empty">No payments found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
    .page-header h2 { font-weight: 800; color: var(--text); font-size: 1.3rem; margin: 0; }
    .subtitle { color: var(--text-muted); font-size: 0.82rem; margin: 0.2rem 0 0; }
    .filters { display: flex; gap: 0.75rem; flex-wrap: wrap; }
    .filter-select, .search-input { background: var(--surface); border: 1px solid var(--border); color: var(--text); padding: 0.6rem 1rem; border-radius: 10px; font-size: 0.88rem; outline: none; }
    .filter-select:focus, .search-input:focus { border-color: var(--amber); }
    .search-input { min-width: 200px; }
    .search-input::placeholder { color: var(--text-muted); }
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .spinner { width: 32px; height: 32px; border-radius: 50%; border: 3px solid var(--amber); border-right-color: transparent; animation: spin 0.8s linear infinite; }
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
    .dollar { color: var(--amber); font-weight: 800; }
    .amount { color: var(--amber); font-weight: 800; font-size: 0.95rem; }
    .currency { color: var(--text-muted); font-size: 0.75rem; font-weight: 400; }
    .method-badge { display: flex; align-items: center; gap: 0.4rem; color: var(--text-muted); font-size: 0.82rem; }
    .status-badge { padding: 0.25rem 0.7rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700; }
    .status-badge.completed { background: rgba(34,197,94,0.12);   color: #22c55e; }
    .status-badge.pending   { background: rgba(245,158,11,0.12);  color: var(--amber); }
    .status-badge.failed    { background: rgba(248,113,113,0.12); color: #f87171; }
    .status-badge.refunded  { background: rgba(96,165,250,0.12);  color: #60a5fa; }
    .tx-id { font-family: monospace; font-size: 0.78rem; color: var(--text-muted); }
    .empty { text-align: center; color: var(--text-muted); padding: 2rem; }
  `]
})
export class Payments implements OnInit {
  payments: SyncedPayment[] = [];
  filtered: SyncedPayment[] = [];
  search = '';
  statusFilter = '';
  isLoading = true;

  constructor(private paymentsService: PaymentsService) {}

  ngOnInit() { this.load(); }

  load() {
    this.isLoading = true;
    this.paymentsService.getAll().subscribe({
      next: (p) => { this.payments = p; this.applyFilter(); this.isLoading = false; },
      error: () => { this.isLoading = false; }
    });
  }

  applyFilter() {
    let result = this.payments;
    if (this.statusFilter) result = result.filter(p => p.status === this.statusFilter);
    if (this.search) {
      const q = this.search.toLowerCase();
      result = result.filter(p => p.userName.toLowerCase().includes(q) || p.userEmail.toLowerCase().includes(q));
    }
    this.filtered = result;
  }

  get totalRevenue(): number {
    return this.filtered.filter(p => p.status === 'Completed').reduce((sum, p) => sum + p.amount, 0);
  }

  getMethodIcon(method: string): string {
    const icons: Record<string, string> = {
      'CreditCard': 'bi-credit-card-fill',
      'DebitCard':  'bi-credit-card',
      'PayPal':     'bi-paypal',
      'BankTransfer': 'bi-bank'
    };
    return icons[method] || 'bi-wallet2';
  }

  initials(name: string): string {
    return name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
  }
}
