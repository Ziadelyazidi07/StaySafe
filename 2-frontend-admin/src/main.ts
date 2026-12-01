import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Apply saved theme before render (prevents flash)
const savedTheme = localStorage.getItem('staysafe-theme') || 'dark-amber';
document.documentElement.setAttribute('data-theme', savedTheme);

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));

