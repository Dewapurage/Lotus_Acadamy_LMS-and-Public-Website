import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="access-denied-wrapper">
      <div class="access-card card">
        <div class="icon-wrap">
          <span class="material-symbols-outlined shield-icon">lock_person</span>
        </div>
        <h1 class="title">Restricted Access</h1>
        <p class="desc">
          You are currently signed in as 
          <span class="role-highlight">{{ auth.userRole() | uppercase }}</span>.
          This section requires elevated or specific portal credentials according to Academic Council security policy.
        </p>

        <div class="actions">
          <button class="btn btn-primary" (click)="goToRolePortal()">
            <span class="material-symbols-outlined">dashboard</span>
            Go to My {{ auth.userRole() | titlecase }} Portal
          </button>
          <a routerLink="/" class="btn btn-outline">
            <span class="material-symbols-outlined">home</span>
            Return to Homepage
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .access-denied-wrapper {
      min-height: 80vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1.5rem;
    }
    .access-card {
      max-width: 520px;
      width: 100%;
      text-align: center;
      padding: 3rem 2rem;
      border: 1px solid rgba(239, 68, 68, 0.3);
      background: rgba(15, 23, 42, 0.9);
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 30px rgba(239, 68, 68, 0.15);
    }
    .icon-wrap {
      width: 64px;
      height: 64px;
      margin: 0 auto 1.5rem auto;
      border-radius: 50%;
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .shield-icon {
      font-size: 2.5rem;
      color: #f87171;
    }
    .title {
      font-size: 1.875rem;
      font-weight: 800;
      color: #ffffff;
      margin-bottom: 0.75rem;
    }
    .desc {
      color: var(--text-secondary);
      line-height: 1.6;
      font-size: 0.95rem;
      margin-bottom: 2rem;
    }
    .role-highlight {
      color: var(--lotus-pink);
      font-weight: 700;
    }
    .actions {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
  `]
})
export class AccessDeniedComponent {
  auth = inject(AuthService);
  router = inject(Router);

  goToRolePortal(): void {
    const role = this.auth.userRole();
    this.router.navigateByUrl(`/portal/${role}`);
  }
}
