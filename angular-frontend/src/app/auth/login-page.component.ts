import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-surface font-sans text-on-surface antialiased flex flex-col justify-between p-4 sm:p-6">
      <!-- Minimal Institutional Header -->
      <header class="w-full max-w-md mx-auto pt-2 flex items-center justify-between">
        <a routerLink="/" class="flex items-center gap-2.5 no-underline group">
          <div class="w-10 h-10 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center p-0.5 overflow-hidden transition-transform group-hover:scale-105">
            <img alt="Lotus Academy Crest" class="w-full h-full object-contain" src="/assets/images/lotus-crest.png">
          </div>
          <div>
            <div class="text-base font-bold text-primary tracking-tight leading-tight">LOTUS ACADEMY</div>
            <div class="text-[10px] font-semibold text-on-surface-variant tracking-wider uppercase">Learning Management System</div>
          </div>
        </a>

        <a routerLink="/" class="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors no-underline">
          <span class="material-symbols-outlined text-base">arrow_back</span>
          <span>Website</span>
        </a>
      </header>

      <!-- Centered Clean Login Card -->
      <main class="w-full max-w-md mx-auto my-8">
        <div class="bg-white rounded-2xl shadow-lg border border-outline-variant/70 p-6 sm:p-8">
          <div class="mb-6">
            <h1 class="text-2xl font-bold text-primary tracking-tight">Sign in</h1>
            <p class="text-xs text-on-surface-variant mt-1">
              Enter your LMS email, personal email, or Student ID and password to access your portal.
            </p>
          </div>

          @if (successBanner) {
            <div class="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <span class="material-symbols-outlined text-base shrink-0">check_circle</span>
              <span>{{ successBanner }}</span>
            </div>
          }

          @if (errorMessage) {
            <div class="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <span class="material-symbols-outlined text-base shrink-0">error</span>
              <span>{{ errorMessage }}</span>
            </div>
          }

          <form (ngSubmit)="handleLogin()" class="space-y-4">
            <!-- Email / Student ID -->
            <div>
              <label for="login-identifier" class="block text-xs font-bold text-primary mb-1.5">
                LMS Email, Personal Email, or Student ID
              </label>
              <div class="relative">
                <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl pointer-events-none">
                  mail
                </span>
                <input
                  id="login-identifier"
                  type="text"
                  [(ngModel)]="identifier"
                  name="identifier"
                  autocomplete="username"
                  required
                  class="w-full bg-surface-container-low focus:bg-white text-on-surface placeholder:text-outline text-sm rounded-xl pl-11 pr-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  placeholder="name@lotusacademy.lk, personal email, or STU-2026-0042"
                />
              </div>
            </div>

            <!-- Password -->
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label for="login-password" class="block text-xs font-bold text-primary">Password</label>
                <button
                  type="button"
                  (click)="openForgotPasswordModal()"
                  class="text-xs font-semibold text-secondary hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div class="relative">
                <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl pointer-events-none">
                  lock
                </span>
                <input
                  id="login-password"
                  [type]="showPassword ? 'text' : 'password'"
                  [(ngModel)]="password"
                  name="password"
                  autocomplete="current-password"
                  required
                  class="w-full bg-surface-container-low focus:bg-white text-on-surface placeholder:text-outline text-sm rounded-xl pl-11 pr-11 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  (click)="showPassword = !showPassword"
                  aria-label="Toggle password visibility"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary p-1 cursor-pointer"
                >
                  <span class="material-symbols-outlined text-lg">{{ showPassword ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
            </div>

            <!-- Session Option -->
            <div class="flex items-center justify-between pt-0.5">
              <label class="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" [(ngModel)]="rememberMe" name="rememberMe" class="w-4 h-4 rounded text-secondary bg-surface-container-low cursor-pointer">
                <span class="text-xs text-on-surface-variant">Keep me signed in</span>
              </label>
            </div>

            <!-- Submit Button -->
            <button
              type="submit"
              [disabled]="isSubmitting"
              class="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-primary hover:bg-primary-container disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-all duration-150 group cursor-pointer"
            >
              <span>{{ isSubmitting ? 'Signing in...' : 'Sign In' }}</span>
              <span class="material-symbols-outlined text-lg transition-transform group-hover:translate-x-1">arrow_forward</span>
            </button>
          </form>

          <!-- Registration Link -->
          <div class="mt-6 pt-5 border-t border-outline-variant/50 text-center text-xs text-on-surface-variant">
            <span>New student? </span>
            <a routerLink="/register" class="text-secondary font-bold hover:underline">Submit Admission Application</a>
          </div>
        </div>
      </main>

      <!-- Minimal Footer -->
      <footer class="w-full max-w-md mx-auto pb-2 text-center text-[11px] text-on-surface-variant">
        Lotus Academy • No. 188, Welipenna Road, Aluthgama
      </footer>

      <!-- 2-Step Self-Service Forgot Password Modal -->
      @if (isForgotModalOpen) {
        <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4" (click)="closeForgotPasswordModal()">
          <div class="bg-white rounded-2xl border border-outline-variant/80 shadow-2xl w-full max-w-md p-6 space-y-5" (click)="$event.stopPropagation()">
            <div class="flex items-start justify-between gap-3">
              <div>
                <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-pink-50 text-secondary text-[10px] font-bold uppercase tracking-wider border border-pink-200">
                  Self-Service Recovery
                </span>
                <h2 class="text-lg font-bold text-primary mt-1.5">
                  {{ resetStep === 1 ? 'Reset Your Password' : 'Verify Code & Set New Password' }}
                </h2>
                <p class="text-xs text-on-surface-variant mt-0.5">
                  {{ resetStep === 1
                    ? 'Enter your LMS login email, personal email, or Student ID to receive a 6-digit verification code.'
                    : 'Enter the 6-digit verification code sent to your personal email and choose a new password.' }}
                </p>
              </div>
              <button type="button" (click)="closeForgotPasswordModal()" class="text-slate-400 hover:text-primary p-1 cursor-pointer">
                <span class="material-symbols-outlined">close</span>
              </button>
            </div>

            @if (resetError) {
              <div class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
                <span class="material-symbols-outlined text-base shrink-0">error</span>
                <span>{{ resetError }}</span>
              </div>
            }

            @if (resetInfo) {
              <div class="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs space-y-1">
                <div class="font-semibold">{{ resetInfo }}</div>
                @if (resetLoginEmail) {
                  <div class="text-[11px] text-blue-700">Account LMS Login Email: <strong>{{ resetLoginEmail }}</strong></div>
                }
                @if (resetDevCode) {
                  <div class="mt-1.5 p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 flex items-center justify-between gap-2">
                    <span class="text-[11px]">Local Dev Code (SMTP off): <strong class="tracking-widest">{{ resetDevCode }}</strong></span>
                    <button type="button" (click)="resetCode = resetDevCode" class="px-2 py-0.5 rounded bg-amber-200 hover:bg-amber-300 text-[10px] font-bold cursor-pointer">
                      Use Code
                    </button>
                  </div>
                }
              </div>
            }

            @if (resetStep === 1) {
              <form (ngSubmit)="requestPasswordResetCode()" class="space-y-4">
                <div>
                  <label class="block text-xs font-bold text-primary mb-1.5">Email, Personal Email, or Student ID *</label>
                  <input
                    type="text"
                    [(ngModel)]="resetIdentifier"
                    name="resetIdentifier"
                    required
                    class="w-full bg-surface-container-low focus:bg-white text-on-surface text-sm rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary"
                    placeholder="e.g. naveesha@gmail.com or STU-2026-0042"
                  />
                </div>
                <div class="flex items-center justify-end gap-2 pt-1">
                  <button type="button" (click)="closeForgotPasswordModal()" class="px-4 py-2.5 rounded-xl border border-outline-variant text-xs font-bold text-on-surface-variant hover:bg-slate-50 cursor-pointer">
                    Cancel
                  </button>
                  <button type="submit" [disabled]="isSendingResetCode" class="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container disabled:opacity-60 text-white text-xs font-bold cursor-pointer">
                    {{ isSendingResetCode ? 'Sending Code...' : 'Send 6-Digit Code' }}
                  </button>
                </div>
              </form>
            } @else {
              <form (ngSubmit)="submitPasswordReset()" class="space-y-3.5">
                <div>
                  <label class="block text-xs font-bold text-primary mb-1">6-Digit Verification Code *</label>
                  <input
                    type="text"
                    [(ngModel)]="resetCode"
                    name="resetCode"
                    maxlength="6"
                    required
                    class="w-full bg-surface-container-low focus:bg-white text-on-surface text-sm tracking-widest font-bold rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary"
                    placeholder="123456"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold text-primary mb-1">New Password (min 8 characters) *</label>
                  <input
                    type="password"
                    [(ngModel)]="resetNewPassword"
                    name="resetNewPassword"
                    required
                    class="w-full bg-surface-container-low focus:bg-white text-on-surface text-sm rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary"
                    placeholder="Enter new password"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold text-primary mb-1">Confirm New Password *</label>
                  <input
                    type="password"
                    [(ngModel)]="resetConfirmPassword"
                    name="resetConfirmPassword"
                    required
                    class="w-full bg-surface-container-low focus:bg-white text-on-surface text-sm rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary"
                    placeholder="Repeat new password"
                  />
                </div>
                <div class="flex items-center justify-between gap-2 pt-2">
                  <button type="button" (click)="resetStep = 1; resetError = ''" class="text-xs font-semibold text-secondary hover:underline cursor-pointer">
                    Resend / Change Email
                  </button>
                  <button type="submit" [disabled]="isResettingPassword" class="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container disabled:opacity-60 text-white text-xs font-bold cursor-pointer">
                    {{ isResettingPassword ? 'Updating...' : 'Update Password' }}
                  </button>
                </div>
              </form>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class LoginPageComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  identifier = '';
  password = '';
  showPassword = false;
  rememberMe = true;
  isSubmitting = false;
  errorMessage = '';
  successBanner = '';

  isForgotModalOpen = false;
  resetStep: 1 | 2 = 1;
  resetIdentifier = '';
  resetCode = '';
  resetNewPassword = '';
  resetConfirmPassword = '';
  resetError = '';
  resetInfo = '';
  resetLoginEmail = '';
  resetDevCode = '';
  isSendingResetCode = false;
  isResettingPassword = false;

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      this.router.navigate([this.auth.getPortalRouteForRole()]);
      return;
    }
    const qp = this.route.snapshot.queryParamMap;
    const prefill = qp.get('email') || '';
    if (prefill) {
      this.identifier = prefill;
      this.resetIdentifier = prefill;
    }
    if (qp.get('forgot') === '1') {
      this.openForgotPasswordModal();
    }
  }

  handleLogin(): void {
    this.errorMessage = '';
    const id = (this.identifier || '').trim();
    const pass = this.password;

    if (!id) {
      this.errorMessage = 'Email or Student ID is required.';
      return;
    }

    if (!pass) {
      this.errorMessage = 'Password is required.';
      return;
    }

    this.isSubmitting = true;

    this.auth.apiLogin(id, pass).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        const user = res?.user || res?.data?.user || this.auth.currentUser();
        if (user) {
          this.router.navigate([this.auth.getPortalRouteForRole(user.role)]);
        } else {
          this.errorMessage = 'Invalid response from authentication server.';
        }
      },
      error: (err) => {
        // Fallback to local credential verification when backend API is unreachable
        if (err?.status === 0 || err?.status >= 500) {
          const localSuccess = this.auth.login(id, pass);
          this.isSubmitting = false;
          if (localSuccess) {
            this.router.navigate([this.auth.getPortalRouteForRole()]);
            return;
          }
          this.errorMessage = this.auth.errorMessage() || 'Unable to verify credentials.';
          return;
        }

        this.isSubmitting = false;
        this.errorMessage = err?.error?.error || err?.error?.message || 'Invalid email or password.';
      }
    });
  }

  openForgotPasswordModal(): void {
    this.isForgotModalOpen = true;
    this.resetStep = 1;
    this.resetIdentifier = this.resetIdentifier || this.identifier.trim();
    this.resetCode = '';
    this.resetNewPassword = '';
    this.resetConfirmPassword = '';
    this.resetError = '';
    this.resetInfo = '';
    this.resetLoginEmail = '';
    this.resetDevCode = '';
  }

  closeForgotPasswordModal(): void {
    this.isForgotModalOpen = false;
  }

  requestPasswordResetCode(): void {
    this.resetError = '';
    this.resetInfo = '';
    const id = this.resetIdentifier.trim();
    if (!id) {
      this.resetError = 'Please enter your LMS email, personal email, or Student ID.';
      return;
    }
    this.isSendingResetCode = true;
    this.auth.forgotPassword(id).subscribe({
      next: (res) => {
        this.isSendingResetCode = false;
        this.resetStep = 2;
        this.resetInfo = res.message;
        this.resetLoginEmail = res.loginEmail || '';
        this.resetDevCode = res.devCode || '';
      },
      error: (err) => {
        this.isSendingResetCode = false;
        this.resetError = err?.error?.error || 'Could not locate an account matching that identifier.';
      },
    });
  }

  submitPasswordReset(): void {
    this.resetError = '';
    if (!this.resetCode.trim()) {
      this.resetError = 'Please enter the 6-digit verification code.';
      return;
    }
    if (this.resetNewPassword.length < 8) {
      this.resetError = 'New password must be at least 8 characters long.';
      return;
    }
    if (this.resetNewPassword !== this.resetConfirmPassword) {
      this.resetError = 'New passwords do not match.';
      return;
    }
    this.isResettingPassword = true;
    this.auth
      .resetPassword({
        identifier: this.resetIdentifier.trim(),
        code: this.resetCode.trim(),
        newPassword: this.resetNewPassword,
      })
      .subscribe({
        next: (res) => {
          this.isResettingPassword = false;
          this.isForgotModalOpen = false;
          this.identifier = res.loginEmail || this.resetIdentifier.trim();
          this.password = '';
          this.errorMessage = '';
          this.successBanner = res.message;
        },
        error: (err) => {
          this.isResettingPassword = false;
          this.resetError = err?.error?.error || 'Invalid or expired verification code.';
        },
      });
  }
}
