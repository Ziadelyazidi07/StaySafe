import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import { ThemeService, Theme } from '../../core/services/theme.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-icon">
          <i class="bi bi-shield-lock-fill"></i>
        </div>
        <div>
          <div class="brand-name">StaySafe</div>
          <div class="brand-sub">Admin Panel</div>
        </div>
      </div>

      <nav class="nav">
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
          <i class="bi bi-grid-fill"></i>
          <span>Dashboard</span>
        </a>
        <a routerLink="/users" routerLinkActive="active" class="nav-item">
          <i class="bi bi-people-fill"></i>
          <span>Users</span>
        </a>
        <a routerLink="/subscriptions" routerLinkActive="active" class="nav-item">
          <i class="bi bi-credit-card-fill"></i>
          <span>Subscriptions</span>
        </a>
        <a routerLink="/payments" routerLinkActive="active" class="nav-item">
          <i class="bi bi-receipt"></i>
          <span>Payments</span>
        </a>
        <a routerLink="/audit" routerLinkActive="active" class="nav-item">
          <i class="bi bi-journal-text"></i>
          <span>Audit Logs</span>
        </a>
      </nav>

      <!-- Theme selector -->
      <div class="theme-section">
        <div class="theme-label">
          <i class="bi bi-palette"></i> Theme
        </div>
        <div class="theme-grid">
          <button *ngFor="let t of themeService.themes"
                  (click)="themeService.apply(t.id)"
                  class="theme-dot-btn"
                  [class.active]="themeService.current() === t.id"
                  [title]="t.label"
                  [style.background]="t.preview">
            <i *ngIf="themeService.current() === t.id" class="bi bi-check" style="color:#000;font-size:0.7rem;"></i>
          </button>
        </div>
      </div>

      <div class="sidebar-footer">
        <div class="admin-info">
          <div class="admin-avatar">{{ initials }}</div>
          <div>
            <div class="admin-name">{{ admin?.fullName }}</div>
            <div class="admin-role">{{ admin?.role }}</div>
          </div>
        </div>
        <button (click)="logout()" class="logout-btn" title="Sign out">
          <i class="bi bi-box-arrow-right"></i>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 240px;
      background: var(--surface);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      padding: 1.5rem 1rem;
      gap: 2rem;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0 0.5rem;
    }
    .brand-icon {
      width: 36px; height: 36px;
      background: rgba(245,158,11,0.15);
      border: 1px solid rgba(245,158,11,0.3);
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      color: var(--amber); font-size: 1.1rem;
    }
    .brand-name { font-weight: 800; font-size: 1rem; color: var(--text); }
    .brand-sub  { font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.08em; }
    .nav { display: flex; flex-direction: column; gap: 0.25rem; flex: 1; }
    .nav-item {
      display: flex; align-items: center; gap: 0.75rem;
      padding: 0.7rem 0.9rem; border-radius: 10px;
      color: var(--text-muted); text-decoration: none;
      font-size: 0.88rem; font-weight: 500;
      transition: all 0.2s;
    }
    .nav-item:hover { background: rgba(255,255,255,0.05); color: var(--text); }
    .nav-item.active { background: rgba(245,158,11,0.12); color: var(--amber); border: 1px solid rgba(245,158,11,0.2); }
    .nav-item i { font-size: 1rem; width: 18px; }
    .theme-section {
      padding: 0.75rem;
      background: rgba(255,255,255,0.03);
      border-radius: 10px;
      border: 1px solid var(--border);
    }
    .theme-label {
      font-size: 0.72rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 0.6rem;
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }
    .theme-grid {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .theme-dot-btn {
      width: 24px; height: 24px;
      border-radius: 50%;
      border: 2px solid transparent;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: all 0.2s;
    }
    .theme-dot-btn.active {
      border-color: var(--text);
      transform: scale(1.2);
    }
    .sidebar-footer {
      display: flex; align-items: center; gap: 0.5rem;
      padding: 0.75rem; background: rgba(255,255,255,0.03);
      border-radius: 10px; border: 1px solid var(--border);
    }
    .admin-info { display: flex; align-items: center; gap: 0.6rem; flex: 1; min-width: 0; }
    .admin-avatar {
      width: 32px; height: 32px; border-radius: 50%;
      background: var(--amber); color: #000;
      display: flex; align-items: center; justify-content: center;
      font-weight: 800; font-size: 0.75rem; flex-shrink: 0;
    }
    .admin-name { font-size: 0.8rem; font-weight: 600; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .admin-role { font-size: 0.68rem; color: var(--amber); }
    .logout-btn {
      background: none; border: none; color: var(--text-muted);
      cursor: pointer; padding: 0.3rem; border-radius: 6px;
      transition: all 0.2s; font-size: 1rem;
    }
    .logout-btn:hover { color: #f87171; background: rgba(248,113,113,0.1); }
  `]
})
export class Sidebar {
  constructor(
    private authService: AdminAuthService,
    public themeService: ThemeService
  ) {}

  get admin() { return this.authService.getAdmin(); }
  get initials() {
    return this.admin?.fullName?.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0,2) || 'A';
  }
  logout() { this.authService.logout(); }
}