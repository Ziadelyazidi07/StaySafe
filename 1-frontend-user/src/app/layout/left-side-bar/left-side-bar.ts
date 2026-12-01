import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService, Theme } from '../../core/services/theme.service';
import { UserInfo } from '../../core/models/models';

@Component({
  selector: 'app-left-side-bar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './left-side-bar.html',
  styleUrl: './left-side-bar.css',
})
export class LeftSideBar implements OnInit, OnDestroy {
  isScrolled  = false;
  mobileOpen  = false;
  isLoggedIn  = false;
  themeMenuOpen = false;
  currentUser: UserInfo | null = null;
  currentTheme: Theme = 'dark-amber';

  themes = [
    { value: 'dark-amber' as Theme, label: 'Dark Amber',  color: '#f59e0b' },
    { value: 'dark-blue'  as Theme, label: 'Dark Blue',   color: '#3b82f6' },
    { value: 'dark-green' as Theme, label: 'Dark Green',  color: '#22c55e' },
    { value: 'cyberpunk'  as Theme, label: 'Cyberpunk',   color: '#a855f7' },
    { value: 'light'      as Theme, label: 'Light',       color: '#f1f5f9' },
  ];

  private subs = new Subscription();

  constructor(
    public router: Router,
    private authService: AuthService,
    private themeService: ThemeService
  ) {}

  ngOnInit() {
    this.subs.add(this.authService.isLoggedIn$.subscribe(v => this.isLoggedIn = v));
    this.subs.add(this.authService.currentUser$.subscribe(u => this.currentUser = u));
    this.subs.add(this.themeService.theme$.subscribe(t => this.currentTheme = t));
  }

  ngOnDestroy() { this.subs.unsubscribe(); }

  @HostListener('window:scroll')
  onScroll() { this.isScrolled = window.scrollY > 20; }

  @HostListener('document:click', ['$event'])
  onDocClick(e: Event) {
    const target = e.target as HTMLElement;
    if (!target.closest('.relative')) this.themeMenuOpen = false;
  }

  setTheme(theme: Theme) { this.themeService.setTheme(theme); }

  logout() {
    this.mobileOpen = false;
    this.authService.logout();
  }

  goToAuth() { this.router.navigate(['/login']); }

  get userInitials(): string {
    const name = this.currentUser?.fullName || '';
    return name.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2) || '?';
  }
}
