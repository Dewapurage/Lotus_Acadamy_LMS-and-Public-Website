import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { LotusLogoComponent } from '../shared/lotus-logo.component';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-public-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, LotusLogoComponent],
  template: `
    <header class="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-outline-variant/60 shadow-[0_2px_12px_rgba(5,19,57,0.03)]">
      <!-- Main Navigation Bar -->
      <div class="max-w-7xl mx-auto px-6 sm:px-12 h-20 flex items-center justify-between">
        <app-lotus-logo></app-lotus-logo>

        <!-- Clean Minimal Nav Links -->
        <nav class="hidden lg:flex items-center gap-8 text-[14px] font-medium text-on-surface-variant">
          <a routerLink="/" routerLinkActive="text-primary font-bold" [routerLinkActiveOptions]="{exact: true}" class="hover:text-primary transition-colors">Home</a>
          <a routerLink="/about" routerLinkActive="text-primary font-bold" class="hover:text-primary transition-colors">About</a>
          <a routerLink="/languages" routerLinkActive="text-primary font-bold" class="hover:text-primary transition-colors">Languages</a>
          <a routerLink="/lecturers" routerLinkActive="text-primary font-bold" class="hover:text-primary transition-colors">Lecturers</a>
          <a routerLink="/gallery" routerLinkActive="text-primary font-bold" class="hover:text-primary transition-colors">Gallery</a>
          <a routerLink="/contact" routerLinkActive="text-primary font-bold" class="hover:text-primary transition-colors">Contact</a>
        </nav>

        <!-- Action Portal & CTAs -->
        <div class="flex items-center gap-3">
          @if (auth.isAuthenticated()) {
            <button (click)="goToPortal()" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container-low text-primary font-semibold text-sm border border-outline-variant hover:bg-surface-container transition-all">
              <span class="material-symbols-outlined text-[18px]">account_circle</span>
              <span>{{ auth.currentUser()?.name?.split(' ')?.[0] }} ({{ auth.userRole() | uppercase }})</span>
              <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          } @else {
            <a routerLink="/login" class="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-primary hover:text-secondary transition-colors">
              Login
            </a>
            <a routerLink="/register" class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-secondary text-white text-sm font-semibold shadow-sm hover:bg-[#a01055] transition-all duration-200">
              Sign Up
            </a>
          }

          <!-- Mobile Menu Button -->
          <button (click)="isMobileMenuOpen = !isMobileMenuOpen" class="lg:hidden p-2 rounded-lg text-primary hover:bg-surface-container transition-colors" aria-label="Toggle Navigation">
            <span class="material-symbols-outlined text-2xl">{{ isMobileMenuOpen ? 'close' : 'menu' }}</span>
          </button>
        </div>
      </div>

      <!-- Mobile Dropdown Menu -->
      @if (isMobileMenuOpen) {
        <div class="lg:hidden border-t border-outline-variant/60 bg-white px-6 py-4 space-y-3 shadow-lg">
          <nav class="flex flex-col gap-2.5 text-sm font-medium text-on-surface-variant">
            <a routerLink="/" (click)="isMobileMenuOpen = false" class="py-1.5 hover:text-primary">Home</a>
            <a routerLink="/about" (click)="isMobileMenuOpen = false" class="py-1.5 hover:text-primary">About</a>
            <a routerLink="/languages" (click)="isMobileMenuOpen = false" class="py-1.5 hover:text-primary">Languages</a>
            <a routerLink="/lecturers" (click)="isMobileMenuOpen = false" class="py-1.5 hover:text-primary">Lecturers</a>
            <a routerLink="/gallery" (click)="isMobileMenuOpen = false" class="py-1.5 hover:text-primary">Gallery</a>
            <a routerLink="/contact" (click)="isMobileMenuOpen = false" class="py-1.5 hover:text-primary">Contact</a>
          </nav>
          <div class="pt-3 border-t border-outline-variant/50 flex flex-col gap-2">
            @if (auth.isAuthenticated()) {
              <button (click)="goToPortal(); isMobileMenuOpen = false" class="w-full py-2.5 rounded-lg bg-primary text-white text-sm font-semibold text-center">
                Open {{ auth.userRole() | uppercase }} Portal
              </button>
            } @else {
              <a routerLink="/login" (click)="isMobileMenuOpen = false" class="w-full py-2.5 rounded-lg bg-surface-container-low text-primary text-sm font-semibold text-center">
                Portal Login
              </a>
              <a routerLink="/register" (click)="isMobileMenuOpen = false" class="w-full py-2.5 rounded-lg bg-secondary text-white text-sm font-semibold text-center">
                Sign Up & Enroll
              </a>
            }
          </div>
        </div>
      }
    </header>
  `
})
export class PublicNavbarComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  isMobileMenuOpen = false;

  goToPortal() {
    const role = this.auth.userRole();
    if (role === 'admin') this.router.navigate(['/portal/admin']);
    else if (role === 'teacher') this.router.navigate(['/portal/teacher']);
    else if (role === 'parent') this.router.navigate(['/portal/parent']);
    else this.router.navigate(['/portal/student']);
  }
}
