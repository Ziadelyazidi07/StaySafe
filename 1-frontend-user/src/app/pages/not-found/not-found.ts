import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div style="
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: var(--bg);
      font-family: 'Space Grotesk', sans-serif;
      text-align: center;
      padding: 2rem;
    ">
      <div style="font-size: 8rem; font-weight: 900; color: var(--amber); line-height: 1;">404</div>
      <div style="font-size: 1.5rem; font-weight: 700; color: var(--text); margin-top: 1rem;">
        Page not found
      </div>
      <div style="color: var(--text-muted); margin-top: 0.5rem; font-size: 0.95rem;">
        The page you're looking for doesn't exist or has been moved.
      </div>
      <a routerLink="/"
         style="
           margin-top: 2rem;
           padding: 0.75rem 2rem;
           background: var(--amber);
           color: #000;
           border-radius: 12px;
           font-weight: 700;
           text-decoration: none;
           font-size: 0.95rem;
           transition: opacity 0.2s;
         "
         onmouseover="this.style.opacity='0.85'"
         onmouseout="this.style.opacity='1'">
        ← Back to Home
      </a>
    </div>
  `
})
export class NotFound {}