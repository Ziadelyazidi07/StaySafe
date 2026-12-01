import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditService } from '../../core/services/admin.services';
import { AuditLog } from '../../core/models/models';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2>Audit Logs</h2>
          <p class="subtitle">All admin actions recorded</p>
        </div>
        <button (click)="load()" class="refresh-btn">
          <i class="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>

      <div *ngIf="isLoading" class="loading"><div class="spinner"></div></div>

      <div *ngIf="!isLoading" class="logs-list">
        <div *ngFor="let log of logs" class="log-item">
          <div class="log-icon" [style.background]="getActionBg(log.action)">
            <i [class]="'bi ' + getActionIcon(log.action)"
               [style.color]="getActionColor(log.action)"></i>
          </div>
          <div class="log-content">
            <div class="log-action">{{ log.action }}</div>
            <div class="log-details">{{ log.details }}</div>
            <div class="log-meta">
              <span>by <strong>{{ log.performedBy }}</strong></span>
              <span *ngIf="log.targetType"> • {{ log.targetType }}</span>
            </div>
          </div>
          <div class="log-time">{{ log.createdAt | date:'MMM d, y HH:mm' }}</div>
        </div>

        <div *ngIf="logs.length === 0" class="empty">
          <i class="bi bi-journal-x"></i>
          <p>No audit logs yet.</p>
        </div>
      </div>

      <!-- Pagination -->
      <div *ngIf="totalPages > 1" class="pagination">
        <button (click)="prevPage()" [disabled]="page === 0" class="page-btn">
          <i class="bi bi-chevron-left"></i>
        </button>
        <span class="page-info">Page {{ page + 1 }} / {{ totalPages }}</span>
        <button (click)="nextPage()" [disabled]="page >= totalPages - 1" class="page-btn">
          <i class="bi bi-chevron-right"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .page { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-header { display: flex; align-items: center; justify-content: space-between; }
    .page-header h2 { font-weight: 800; color: var(--text); font-size: 1.3rem; margin: 0; }
    .subtitle { color: var(--text-muted); font-size: 0.82rem; margin: 0.2rem 0 0; }
    .refresh-btn {
      background: var(--surface); border: 1px solid var(--border); color: var(--text-muted);
      padding: 0.6rem 1rem; border-radius: 10px; cursor: pointer; font-size: 0.85rem;
      display: flex; align-items: center; gap: 0.4rem; transition: all 0.2s;
    }
    .refresh-btn:hover { border-color: var(--amber); color: var(--amber); }
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .spinner { width: 32px; height: 32px; border-radius: 50%; border: 3px solid var(--amber); border-right-color: transparent; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    .logs-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .log-item {
      display: flex; align-items: flex-start; gap: 1rem;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; padding: 1rem 1.25rem;
      transition: border-color 0.2s;
    }
    .log-item:hover { border-color: rgba(245,158,11,0.2); }
    .log-icon {
      width: 36px; height: 36px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1rem; flex-shrink: 0;
    }
    .log-content { flex: 1; }
    .log-action { font-weight: 700; color: var(--text); font-size: 0.88rem; margin-bottom: 0.2rem; }
    .log-details { color: var(--text-muted); font-size: 0.82rem; margin-bottom: 0.3rem; }
    .log-meta { font-size: 0.75rem; color: var(--text-muted); }
    .log-meta strong { color: var(--amber); }
    .log-time { color: var(--text-muted); font-size: 0.75rem; white-space: nowrap; flex-shrink: 0; }

    .empty { text-align: center; padding: 3rem; color: var(--text-muted); }
    .empty i { font-size: 2.5rem; display: block; margin-bottom: 0.75rem; }

    .pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; }
    .page-btn {
      background: var(--surface); border: 1px solid var(--border); color: var(--text-muted);
      padding: 0.5rem 0.75rem; border-radius: 8px; cursor: pointer;
    }
    .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .page-info { color: var(--text-muted); font-size: 0.85rem; }
  `]
})
export class Audit implements OnInit {
  logs: AuditLog[] = [];
  isLoading = true;
  page = 0;
  totalPages = 1;

  constructor(private auditService: AuditService) {}

  ngOnInit() { this.load(); }

  load() {
    this.isLoading = true;
    this.auditService.getAll(this.page).subscribe({
      next: (res) => {
        this.logs = res.content;
        this.totalPages = res.totalPages;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  prevPage() { if (this.page > 0) { this.page--; this.load(); } }
  nextPage() { if (this.page < this.totalPages - 1) { this.page++; this.load(); } }

  getActionIcon(action: string): string {
    if (action.includes('DELETE'))   return 'bi-trash3-fill';
    if (action.includes('BLOCK'))    return 'bi-slash-circle-fill';
    if (action.includes('ACTIVAT'))  return 'bi-check-circle-fill';
    if (action.includes('ROLE'))     return 'bi-person-gear';
    if (action.includes('CANCEL'))   return 'bi-x-circle-fill';
    return 'bi-journal-text';
  }

  getActionColor(action: string): string {
    if (action.includes('DELETE') || action.includes('BLOCK') || action.includes('CANCEL')) return '#f87171';
    if (action.includes('ACTIVAT')) return '#22c55e';
    if (action.includes('ROLE'))    return '#60a5fa';
    return 'var(--amber)';
  }

  getActionBg(action: string): string {
    if (action.includes('DELETE') || action.includes('BLOCK') || action.includes('CANCEL')) return 'rgba(248,113,113,0.1)';
    if (action.includes('ACTIVAT')) return 'rgba(34,197,94,0.1)';
    if (action.includes('ROLE'))    return 'rgba(96,165,250,0.1)';
    return 'rgba(245,158,11,0.1)';
  }
}

