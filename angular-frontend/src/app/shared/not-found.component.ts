import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="not-found-wrapper">
      <div class="not-found-card card">
        <div class="code-badge">404</div>
        <h1 class="title">Page Not Found</h1>
        <p class="desc">
          The academic module or resource you requested does not exist or has been relocated to another section.
        </p>
        <div class="actions">
          <a routerLink="/" class="btn btn-primary">
            <span class="material-symbols-outlined">home</span>
            Return to Homepage
          </a>
          <a routerLink="/courses" class="btn btn-secondary">
            <span class="material-symbols-outlined">menu_book</span>
            Browse All Courses
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .not-found-wrapper {
      min-height: 80vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1.5rem;
    }
    .not-found-card {
      max-width: 520px;
      width: 100%;
      text-align: center;
      padding: 3.5rem 2rem;
    }
    .code-badge {
      display: inline-block;
      font-size: 3rem;
      font-weight: 900;
      font-family: var(--font-heading);
      background: var(--gradient-brand);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 0.5rem;
    }
    .title {
      font-size: 1.75rem;
      font-weight: 800;
      color: #ffffff;
      margin-bottom: 0.75rem;
    }
    .desc {
      color: var(--text-secondary);
      font-size: 0.95rem;
      line-height: 1.6;
      margin-bottom: 2rem;
    }
    .actions {
      display: flex;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
    }
  `]
})
export class NotFoundComponent {}
