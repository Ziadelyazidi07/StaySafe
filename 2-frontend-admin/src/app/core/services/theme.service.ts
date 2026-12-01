import { Injectable } from '@angular/core';

export type Theme = 'dark-amber' | 'dark-blue' | 'dark-green' | 'light' | 'cyberpunk';

export interface ThemeOption {
  id: Theme;
  label: string;
  description: string;
  preview: string;
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private STORAGE_KEY = 'staysafe-theme';

  themes: ThemeOption[] = [
    { id: 'dark-amber',  label: 'Dark Amber',  description: 'Default',    preview: '#f59e0b' },
    { id: 'dark-blue',   label: 'Dark Blue',   description: 'Ocean',      preview: '#3b82f6' },
    { id: 'dark-green',  label: 'Dark Green',  description: 'Matrix',     preview: '#22c55e' },
    { id: 'light',       label: 'Light',       description: 'Clean',      preview: '#f59e0b' },
    { id: 'cyberpunk',   label: 'Cyberpunk',   description: 'Neon',       preview: '#a855f7' },
  ];

  init(): void {
    const saved = (localStorage.getItem(this.STORAGE_KEY) as Theme) || 'dark-amber';
    this.apply(saved);
  }

  apply(theme: Theme): void {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(this.STORAGE_KEY, theme);
  }

  current(): Theme {
    return (localStorage.getItem(this.STORAGE_KEY) as Theme) || 'dark-amber';
  }
}

