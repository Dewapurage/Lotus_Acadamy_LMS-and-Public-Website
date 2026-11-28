import { Component, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LmsService } from '../../core/services/lms.service';

@Component({
  selector: 'app-portal-header',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <header class="h-20 bg-white/90 backdrop-blur-md sticky top-0 z-40 px-6 sm:px-8 flex items-center justify-between border-b border-[#E8EFFB]">
      <!-- Left: Mobile Toggle & Clean Search Field (Stitch Design) -->
      <div class="flex items-center gap-4 flex-1 max-w-xl">
        <button (click)="toggleSidebar.emit()" class="md:hidden p-2 text-primary hover:bg-surface-container-low rounded-xl cursor-pointer">
          <span class="material-symbols-outlined text-2xl">menu</span>
        </button>

        <div class="relative w-full max-w-md">
          <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg pointer-events-none">search</span>
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            placeholder="Search live classes, lectures, faculty..." 
            class="w-full pl-10 pr-4 py-2 bg-surface-container-low hover:bg-[#E5EEFF] focus:bg-white text-xs md:text-sm text-on-surface rounded-xl border border-transparent focus:border-primary-container outline-none transition-all placeholder:text-outline/70 shadow-2xs"
          />
        </div>
      </div>

      <!-- Right: User & Quick Status Pill (Stitch Design) -->
      <div class="flex items-center gap-4 sm:gap-5">
        <!-- Live System Ready Badge (Stitch Design) -->
        <div class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-low text-xs font-medium text-primary border border-[#DCE9FF]">
          <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Zoom v6.0 Connected</span>
        </div>

        <!-- Announcements Notification Bell Dropdown -->
        <div class="relative">
          <button 
            (click)="isNotificationsOpen = !isNotificationsOpen" 
            class="relative p-2 rounded-xl text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors cursor-pointer" 
            title="Notifications"
          >
            <span class="material-symbols-outlined text-xl">notifications</span>
            <span class="absolute top-2 right-2 w-2 h-2 rounded-full bg-secondary ring-2 ring-white"></span>
          </button>

          <!-- Dropdown Card -->
          <div *ngIf="isNotificationsOpen" class="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-outline-variant/80 p-4 z-50">
            <div class="flex items-center justify-between pb-3 border-b border-outline-variant/50">
              <span class="text-xs font-bold text-primary">Academic Notices</span>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary/10 text-secondary">
                {{ lms.announcements().length }} Active
              </span>
            </div>
            <div class="divide-y divide-outline-variant/40 max-h-72 overflow-y-auto">
              @for (ann of lms.announcements(); track ann.id) {
                <div class="py-3 flex flex-col gap-1">
                  <span class="text-xs font-bold text-primary">{{ ann.title }}</span>
                  <p class="text-[11px] text-on-surface-variant line-clamp-2 leading-relaxed">{{ ann.content }}</p>
                  <span class="text-[10px] text-slate-400">{{ ann.date || 'Today' }}</span>
                </div>
              }
            </div>
          </div>
        </div>

        <div class="h-7 w-px bg-[#E2E8F4] hidden sm:block"></div>

        <!-- User Profile Badge & Password Settings -->
        <div class="flex items-center gap-3">
          @if (auth.currentUser()?.mustChangePassword) {
            <button
              type="button"
              (click)="openPasswordModal()"
              class="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold cursor-pointer"
            >
              <span class="material-symbols-outlined text-sm">key</span>
              <span>Update Temp Password</span>
            </button>
          }
          <button
            type="button"
            (click)="openPasswordModal()"
            class="p-2 rounded-xl text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors cursor-pointer"
            title="Change Password"
          >
            <span class="material-symbols-outlined text-xl">key</span>
          </button>
          <div class="text-right hidden sm:block">
            <div class="text-xs font-bold text-primary leading-tight">{{ auth.currentUser()?.name || 'Academy User' }}</div>
            <div class="text-[11px] text-secondary font-medium">{{ currentPathway }}</div>
          </div>
          <img 
            alt="Profile" 
            class="w-9 h-9 rounded-full object-cover ring-2 ring-secondary/20 shadow-xs" 
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
          />
        </div>
      </div>
    </header>

    <!-- Change Password Modal -->
    @if (isPasswordModalOpen) {
      <div class="fixed inset-0 z-50 bg-primary/40 backdrop-blur-xs flex items-center justify-center p-4" (click)="isPasswordModalOpen = false">
        <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-outline-variant/60 space-y-4" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between border-b border-outline-variant/40 pb-3">
            <div>
              <h3 class="text-lg font-bold text-primary">Change Account Password</h3>
              <p class="text-xs text-on-surface-variant">{{ auth.currentUser()?.email }}</p>
            </div>
            <button type="button" (click)="isPasswordModalOpen = false" class="p-1 text-outline hover:text-primary cursor-pointer">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          @if (pwMessage) {
            <div class="p-3 rounded-xl text-xs font-semibold" [ngClass]="pwSuccess ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'">
              {{ pwMessage }}
            </div>
          }

          <form (ngSubmit)="submitPasswordChange()" class="space-y-3">
            <div>
              <label class="block text-xs font-bold text-primary mb-1">Current Password</label>
              <input type="password" [(ngModel)]="currentPassword" name="currentPassword" required class="w-full px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant text-xs" />
            </div>
            <div>
              <label class="block text-xs font-bold text-primary mb-1">New Password (min 8 characters)</label>
              <input type="password" [(ngModel)]="newPassword" name="newPassword" minlength="8" required class="w-full px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant text-xs" />
            </div>
            <div>
              <label class="block text-xs font-bold text-primary mb-1">Confirm New Password</label>
              <input type="password" [(ngModel)]="confirmPassword" name="confirmPassword" required class="w-full px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant text-xs" />
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" (click)="isPasswordModalOpen = false" class="px-4 py-2 rounded-xl border border-outline-variant text-xs font-bold text-primary cursor-pointer">Cancel</button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold cursor-pointer">Update Password</button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class PortalHeaderComponent {
  @Output() toggleSidebar = new EventEmitter<void>();

  auth = inject(AuthService);
  lms = inject(LmsService);

  searchQuery = '';
  isNotificationsOpen = false;
  isPasswordModalOpen = false;
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  pwMessage = '';
  pwSuccess = false;

  openPasswordModal(): void {
    this.isPasswordModalOpen = true;
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.pwMessage = '';
    this.pwSuccess = false;
  }

  submitPasswordChange(): void {
    this.pwMessage = '';
    if (this.newPassword.length < 8) {
      this.pwMessage = 'New password must be at least 8 characters.';
      this.pwSuccess = false;
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.pwMessage = 'New passwords do not match.';
      this.pwSuccess = false;
      return;
    }
    this.auth.changePassword(this.currentPassword, this.newPassword).subscribe({
      next: (res) => {
        this.pwSuccess = true;
        this.pwMessage = res?.message || 'Password updated successfully.';
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
      },
      error: (err) => {
        this.pwSuccess = false;
        this.pwMessage = err?.error?.error || 'Could not update password.';
      }
    });
  }

  get currentPathway(): string {
    const role = this.auth.userRole();
    if (role === 'admin') return 'Registrar Office';
    if (role === 'teacher') return 'Senior Lecturer · Faculty';
    if (role === 'parent') return 'Guardian Access';
    return 'German Intensive A1-B2';
  }
}
