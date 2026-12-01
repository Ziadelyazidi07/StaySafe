import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ThemeService, Theme } from '../../core/services/theme.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="topbar">
      <div class="page-title">{{ getTitle() }}</div>
      <div class="topbar-right">

        <!-- Theme picker dropdown -->
        <div class="theme-dropdown-wrap">
          <button class="theme-toggle-btn" (click)="showThemes = !showThemes" title="Change theme">
            <i class="bi bi-palette-fill"></i>
            <span class="theme-toggle-label">Theme</span>
            <i class="bi bi-chevron-down" style="font-size:0.65rem;"></i>
          </button>

          <div *ngIf="showThemes" class="theme-dropdown">
            <div class="theme-dropdown-title">Interface Theme</div>
            <div class="theme-dropdown-list">
              <button *ngFor="let t of themeService.themes"
                      class="theme-dropdown-item"
                      [class.active]="isActive(t.id)"
                      (click)="applyTheme(t.id)">
                <span class="td-dot" [style.background]="t.preview"></span>
                <div class="td-info">
                  <span class="td-label">{{ t.label }}</span>
                  <span class="td-desc">{{ t.description }}</span>
                </div>
                <i *ngIf="isActive(t.id)" class="bi bi-check-lg td-check"></i>
              </button>
            </div>
          </div>

          <!-- backdrop -->
          <div *ngIf="showThemes" class="theme-backdrop" (click)="showThemes = false"></div>
        </div>

        <div class="badge-live">
          <span class="dot"></span> Live
        </div>
      </div>
    </header>
  `,
  styles: [`
    .topbar {
      height: 60px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 2rem;
      position: relative; z-index: 100;
    }
    .page-title { font-weight: 700; color: var(--text); font-size: 1rem; }
    .topbar-right { display: flex; align-items: center; gap: 1rem; }
    .badge-live {
      display: flex; align-items: center; gap: 0.4rem;
      font-size: 0.75rem; color: #22c55e; font-weight: 600;
    }
    .dot {
      width: 7px; height: 7px; border-radius: 50%;
      background: #22c55e;
      animation: pulse 2s infinite;
    }
    @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }

    /* Theme toggle button */
    .theme-dropdown-wrap { position: relative; }
    .theme-toggle-btn {
      display: flex; align-items: center; gap: 0.4rem;
      padding: 0.35rem 0.7rem;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text-muted);
      cursor: pointer;
      font-size: 0.78rem; font-weight: 600;
      font-family: 'Space Grotesk', sans-serif;
      transition: all 0.18s;
    }
    .theme-toggle-btn:hover { border-color: var(--amber); color: var(--text); }
    .theme-toggle-label { display: none; }
    @media (min-width: 640px) { .theme-toggle-label { display: inline; } }

    /* Dropdown */
    .theme-dropdown {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      width: 220px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      box-shadow: 0 16px 40px rgba(0,0,0,0.4);
      overflow: hidden;
      z-index: 200;
    }
    .theme-dropdown-title {
      padding: 0.65rem 1rem 0.4rem;
      font-size: 0.7rem; font-weight: 700;
      color: var(--amber);
      text-transform: uppercase; letter-spacing: 0.06em;
      border-bottom: 1px solid var(--border);
    }
    .theme-dropdown-list { padding: 0.4rem; }
    .theme-dropdown-item {
      display: flex; align-items: center; gap: 0.6rem;
      width: 100%; padding: 0.55rem 0.7rem;
      border-radius: 8px;
      border: none; background: transparent;
      color: var(--text-muted); cursor: pointer;
      font-family: 'Space Grotesk', sans-serif;
      transition: background 0.15s;
      text-align: left;
    }
    .theme-dropdown-item:hover { background: var(--surface-2); color: var(--text); }
    .theme-dropdown-item.active { background: var(--amber-glow); color: var(--amber); }
    .td-dot { width: 11px; height: 11px; border-radius: 50%; flex-shrink: 0; }
    .td-info { display: flex; flex-direction: column; flex: 1; }
    .td-label { font-size: 0.82rem; font-weight: 600; }
    .td-desc  { font-size: 0.68rem; opacity: 0.6; }
    .td-check { font-size: 0.8rem; margin-left: auto; }

    /* backdrop */
    .theme-backdrop {
      position: fixed; inset: 0; z-index: 150;
    }
  `]
})
export class Topbar {
  showThemes = false;

  constructor(private router: Router, public themeService: ThemeService) {}

  getTitle(): string {
    const url = this.router.url;
    if (url.includes('dashboard'))     return 'Dashboard';
    if (url.includes('users'))         return 'User Management';
    if (url.includes('subscriptions')) return 'Subscriptions';
    if (url.includes('payments'))      return 'Payments';
    if (url.includes('audit'))         return 'Audit Logs';
    return 'Admin Panel';
  }

  applyTheme(id: Theme) {
    this.themeService.apply(id);
    this.showThemes = false;
  }

  isActive(id: Theme): boolean {
    return this.themeService.current() === id;
  }
}

