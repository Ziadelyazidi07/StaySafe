import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Theme = 'dark-amber' | 'dark-blue' | 'dark-green' | 'light' | 'cyberpunk';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly STORAGE_KEY = 'staysafe-theme';

  private _theme$ = new BehaviorSubject<Theme>(this.getSavedTheme());
  theme$ = this._theme$.asObservable();

  themes = [
    { id: 'dark-amber' as Theme, value: 'dark-amber' as Theme, label: 'Dark Amber',  preview: '#f59e0b', color: '#f59e0b', description: 'Default dark theme' },
    { id: 'dark-blue'  as Theme, value: 'dark-blue'  as Theme, label: 'Dark Blue',   preview: '#3b82f6', color: '#3b82f6', description: 'Professional blue' },
    { id: 'dark-green' as Theme, value: 'dark-green' as Theme, label: 'Dark Green',  preview: '#22c55e', color: '#22c55e', description: 'Nature green' },
    { id: 'cyberpunk'  as Theme, value: 'cyberpunk'  as Theme, label: 'Cyberpunk',   preview: '#a855f7', color: '#a855f7', description: 'Neon purple' },
    { id: 'light'      as Theme, value: 'light'      as Theme, label: 'Light',       preview: '#f1f5f9', color: '#f1f5f9', description: 'Light mode' },
  ];

  constructor() {
    this.applyTheme(this._theme$.value);
  }

  apply(theme: Theme) {
    this._theme$.next(theme);
    localStorage.setItem(this.STORAGE_KEY, theme);
    this.applyTheme(theme);
  }

  current(): Theme {
    return this._theme$.value;
  }

  setTheme(theme: Theme) {
    this.apply(theme);
  }

  private applyTheme(theme: Theme) {
    document.documentElement.setAttribute('data-theme', theme);
  }

  private getSavedTheme(): Theme {
    return (localStorage.getItem(this.STORAGE_KEY) as Theme) || 'dark-amber';
  }
}