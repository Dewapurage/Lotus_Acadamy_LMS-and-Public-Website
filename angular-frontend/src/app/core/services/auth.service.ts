import { Injectable, signal, computed, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { User, UserRole, StudentProfile } from '../types/auth';
import { StorageService } from './storage.service';
import { ApiService } from './api.service';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private storage = inject(StorageService);
  private api = inject(ApiService);
  private supabase = inject(SupabaseService);

  private _usersList = signal<User[]>([]);
  private _currentUser = signal<User | null>(null);
  private _studentProfile = signal<StudentProfile>(this.storage.getStudentProfile());
  private _errorMessage = signal<string | null>(null);

  readonly usersList = this._usersList.asReadonly();
  readonly currentUser = this._currentUser.asReadonly();
  readonly studentProfile = this._studentProfile.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();

  readonly userRole = computed<UserRole>(() => {
    const user = this._currentUser();
    const rawRole = (user?.role || '').toString().toLowerCase();
    if (rawRole === 'lecturer') return 'teacher';
    if (rawRole === 'admin' || rawRole === 'teacher' || rawRole === 'parent' || rawRole === 'student') {
      return rawRole as UserRole;
    }
    return 'student';
  });

  readonly isAuthenticated = computed<boolean>(() => {
    return !!this._currentUser();
  });

  constructor() {
    this.refreshFromStorage();
    setTimeout(() => this.syncWithBackend(), 0);
  }

  syncWithBackend(): void {
    // Fetch users from backend REST database
    this.api.getUsers().subscribe({
      next: (users) => {
        if (users && users.length > 0) {
          this._usersList.set(users);
          this.storage.saveUsers(users);
          const currentId = this.storage.getCurrentUserId();
          if (currentId) {
            const foundUser = users.find((u) => u.id === currentId);
            if (foundUser) {
              this._currentUser.set(foundUser);
              this.clearMismatchedToken(foundUser);
            }
          }
        }
      },
      error: (err) => console.warn('Could not sync users from backend, using local store:', err.message)
    });

    // Fetch scholar profile from backend REST database
    this.api.getStudentProfile().subscribe({
      next: (profile) => {
        if (profile) {
          this._studentProfile.set(profile);
          this.storage.saveStudentProfile(profile);
        }
      },
      error: (err) => console.warn('Could not sync student profile from backend:', err.message)
    });
  }

  refreshFromStorage(): void {
    const users = this.storage.getUsers();
    this._usersList.set(users);

    const currentId = this.storage.getCurrentUserId();
    const foundUser = users.find((u) => u.id === currentId) || null;
    this._currentUser.set(foundUser);
    if (foundUser) {
      this.clearMismatchedToken(foundUser);
    }

    this._studentProfile.set(this.storage.getStudentProfile());
  }

  private tokenMatchesUser(token: string, user: User): boolean {
    if (!token || !user) return false;
    const localMatch = token.match(/^lotus-token-(.+?)-\d+$/);
    if (localMatch) {
      return localMatch[1].toLowerCase() === user.id.toLowerCase();
    }
    const parts = token.split('.');
    if (parts.length === 3) {
      try {
        const payloadJson = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
        const payload = JSON.parse(payloadJson);
        const tokenEmail = String(payload?.email || '').trim().toLowerCase();
        const tokenSub = String(payload?.sub || '').trim();
        return (
          (Boolean(tokenEmail) &&
            (tokenEmail === user.email.toLowerCase() ||
              (Boolean(user.personalEmail) && tokenEmail === user.personalEmail!.toLowerCase()))) ||
          (Boolean(tokenSub) && tokenSub === user.id)
        );
      } catch {
        return false;
      }
    }
    return false;
  }

  private clearMismatchedToken(user: User): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const token = localStorage.getItem('lotus_token');
        if (token && !this.tokenMatchesUser(token, user)) {
          localStorage.removeItem('lotus_token');
        }
      }
    } catch (_) {}
  }

  hasMatchingAuthToken(): boolean {
    const user = this._currentUser();
    if (!user) return false;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const token = localStorage.getItem('lotus_token');
        return Boolean(token && this.tokenMatchesUser(token, user));
      }
    } catch (_) {}
    return false;
  }

  login(identifier: string, roleOrPassword?: UserRole | string): boolean {
    this._errorMessage.set(null);
    const trimmedId = (identifier || '').trim();

    if (!trimmedId) {
      this._errorMessage.set('Email or Student ID is required.');
      return false;
    }

    const idLower = trimmedId.toLowerCase();
    const users = this.storage.getUsers();
    const found =
      users.find(
        (u) =>
          u.email.toLowerCase() === idLower ||
          (u.studentId && u.studentId.toLowerCase() === idLower)
      ) ||
      users.find((u) => u.personalEmail && u.personalEmail.toLowerCase() === idLower);

    if (!found) {
      this._errorMessage.set('No account found matching this email or student ID.');
      return false;
    }

    if (found.status === 'inactive') {
      this._errorMessage.set('Account is deactivated. Please contact the Academic Registrar.');
      return false;
    }

    const pass = typeof roleOrPassword === 'string' && !['student', 'teacher', 'admin', 'parent'].includes(roleOrPassword)
      ? roleOrPassword
      : '';

    if (!pass || (found.password && found.password !== pass)) {
      this._errorMessage.set('Incorrect password. Please verify your credentials.');
      return false;
    }

    // Set immediate local token so authenticated portal calls have a valid Bearer header right away
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('lotus_token', `lotus-token-${found.id}-${Date.now()}`);
      }
    } catch (_) {}

    // Authenticate via backend API endpoint
    this.api.login(trimmedId, pass).subscribe({
      next: (res) => {
        if (res && res.token) {
          try {
            if (typeof window !== 'undefined' && window.localStorage) {
              localStorage.setItem('lotus_token', res.token);
            }
          } catch (_) {}
          if (!(res as any).isRealDatabaseToken) {
            this.supabase.clearSessionOnly();
          }
        }
      },
      error: (err) => console.warn('Backend login notification:', err.message)
    });

    this.storage.setCurrentUserId(found.id);
    this._currentUser.set(found);
    this.storage.addAuditLog('USER_LOGIN', 'User', found.id, `User ${found.name} signed in as ${found.role}`, found);
    return true;
  }

  apiLogin(identifier: string, password?: string): Observable<any> {
    return this.api.login(identifier, password).pipe(
      tap((res: any) => {
        const userPayload = res?.user || res?.data?.user;
        const tokenPayload = res?.token || res?.accessToken || res?.data?.accessToken;
        if (userPayload) {
          const normalizedRole = ((userPayload.role || 'student') as string).toLowerCase() === 'lecturer'
            ? 'teacher'
            : ((userPayload.role || 'student') as string).toLowerCase() as UserRole;
          const user: User = { ...userPayload, role: normalizedRole };
          this.storage.saveCertificates([]);
          this.storage.setCurrentUserId(user.id);
          this._currentUser.set(user);
          const resolvedToken = tokenPayload || `lotus-token-${user.id}-${Date.now()}`;
          try {
            if (typeof window !== 'undefined' && window.localStorage) {
              localStorage.setItem('lotus_token', resolvedToken);
            }
          } catch (_) {}
          if (!res?.isRealDatabaseToken) {
            this.supabase.clearSessionOnly();
          }
          this.storage.addAuditLog('USER_LOGIN', 'User', user.id, `User ${user.name} signed in as ${user.role}`, user);
        }
      })
    );
  }

  getPortalRouteForRole(role?: string | null): string {
    const normalized = (role || this.userRole() || 'student').toString().toLowerCase();
    if (normalized === 'admin') return '/portal/admin';
    if (normalized === 'teacher' || normalized === 'lecturer') return '/portal/teacher';
    if (normalized === 'parent') return '/portal/parent';
    return '/portal/student';
  }

  changePassword(currentPassword: string, newPassword: string): Observable<{ success: boolean; message: string; mustChangePassword?: boolean }> {
    const current = this._currentUser();
    return this.api.changePassword({
      userId: current?.id,
      identifier: current?.email,
      currentPassword,
      newPassword
    }).pipe(
      tap((res) => {
        if (res?.success && current) {
          const updated: User = { ...current, password: newPassword, mustChangePassword: false };
          this._currentUser.set(updated);
          this.storage.updateUser(current.id, { password: newPassword, mustChangePassword: false });
          this.storage.addAuditLog('PASSWORD_CHANGED', 'User', current.id, `User ${current.name} updated account password`, updated);
        }
      })
    );
  }

  forgotPassword(identifier: string) {
    return this.api.forgotPassword(identifier);
  }

  resetPassword(payload: { identifier: string; code: string; newPassword: string }) {
    return this.api.resetPassword(payload).pipe(
      tap(() => {
        this.api.getUsers().subscribe({
          next: (users) => {
            if (Array.isArray(users) && users.length > 0) {
              this.storage.saveUsers(users);
              this._usersList.set(users);
            }
          },
          error: () => {},
        });
      })
    );
  }

  logout(): void {
    const current = this._currentUser();
    if (current) {
      this.storage.addAuditLog('USER_LOGOUT', 'User', current.id, `User ${current.name} logged out`, current);
    }
    this.storage.setCurrentUserId('');
    this.storage.saveCertificates([]);
    this._currentUser.set(null);
    this.supabase.signOut().catch(() => {});
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem('lotus_token');
      }
    } catch (_) {}
  }

  updateProfile(updates: Partial<StudentProfile>): void {
    const current = this._studentProfile();
    const updated = { ...current, ...updates };
    this.storage.saveStudentProfile(updated);
    this._studentProfile.set(updated);

    // Persist to backend database via REST
    this.api.updateStudentProfile(updated).subscribe({
      next: (profile) => this._studentProfile.set(profile),
      error: (err) => console.error('Failed to update student profile on backend:', err)
    });
  }

  addUser(user: User): void {
    this.storage.addUser(user);
    this.refreshFromStorage();

    // Persist to backend database via REST
    this.api.createUser(user).subscribe({
      next: () => this.syncWithBackend(),
      error: (err) => console.error('Failed to create user on backend:', err)
    });
  }

  updateUser(id: string, updates: Partial<User>): void {
    this.storage.updateUser(id, updates);
    this.refreshFromStorage();

    // Persist to backend database via REST
    this.api.updateUser(id, updates).subscribe({
      next: () => this.syncWithBackend(),
      error: (err) => console.error('Failed to update user on backend:', err)
    });
  }

  updateUserAsync(id: string, updates: Partial<User>): Observable<User> {
    return this.api.updateUser(id, updates).pipe(
      tap((updated) => {
        this.storage.updateUser(id, updated || updates);
        this.refreshFromStorage();
        this.syncWithBackend();
      })
    );
  }

  deleteUser(id: string): Observable<{ success: boolean; message: string }> {
    return this.api.deleteUser(id).pipe(
      tap(() => {
        const remaining = this.storage.getUsers().filter((u) => u.id !== id);
        this.storage.saveUsers(remaining);
        this.refreshFromStorage();
        this.syncWithBackend();
      })
    );
  }
}
