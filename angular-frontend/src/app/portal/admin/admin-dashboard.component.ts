import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="flex flex-col w-full pb-12 max-w-[1560px] mx-auto font-sans">
      
      <!-- Welcome Header -->
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-outline-variant/60 shadow-xs mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider">
            Executive Central Council
          </span>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight mt-1">
            Academic Administration Console
          </h1>
          <p class="text-xs text-on-surface-variant mt-1">
            Central oversight of student registrations, lecturer assignments, attendance audits, and accredited certifications.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <a routerLink="/portal/admin/courses" class="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-all shadow-xs flex items-center gap-1.5 no-underline">
            <span class="material-symbols-outlined text-base">add_circle</span>
            <span>Add Course</span>
          </a>
          <a routerLink="/portal/admin/certificates" class="px-4 py-2.5 rounded-xl bg-secondary text-white text-xs font-bold hover:bg-[#a01055] transition-all shadow-xs flex items-center gap-1.5 no-underline">
            <span class="material-symbols-outlined text-base">workspace_premium</span>
            <span>Issue Certificate</span>
          </a>
        </div>
      </div>

      <!-- KPI Metrics Grid (100% Real Database Counts) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
            <span>Total Matriculated</span>
            <span class="material-symbols-outlined text-secondary">groups</span>
          </div>
          <div class="my-3">
            <span class="text-3xl font-extrabold text-primary">{{ totalStudentsCount }}</span>
            <span class="text-xs text-slate-400 block mt-0.5">{{ activeStudentsCount }} active · {{ pendingRegistrationsCount }} pending applications</span>
          </div>
          <span class="text-[11px] font-bold text-secondary">Database Student Records</span>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
            <span>Faculty Lecturers</span>
            <span class="material-symbols-outlined text-primary">badge</span>
          </div>
          <div class="my-3">
            <span class="text-3xl font-extrabold text-primary">{{ lecturersCount }}</span>
            <span class="text-xs text-slate-400 block mt-0.5">Active Accredited Lecturers</span>
          </div>
          <span class="text-[11px] font-bold text-primary">Database Faculty Directory</span>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
            <span>Active Courses</span>
            <span class="material-symbols-outlined text-emerald-600">menu_book</span>
          </div>
          <div class="my-3">
            <span class="text-3xl font-extrabold text-emerald-700">{{ lms.courses().length }}</span>
            <span class="text-xs text-slate-400 block mt-0.5">{{ activeCoursesCount }} active · {{ lms.languages().length }} languages</span>
          </div>
          <span class="text-[11px] font-bold text-emerald-700">Database Course Records</span>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
            <span>Certificates Issued</span>
            <span class="material-symbols-outlined text-amber-500">verified</span>
          </div>
          <div class="my-3">
            <span class="text-3xl font-extrabold text-amber-600">{{ lms.certificates().length }}</span>
            <span class="text-xs text-slate-400 block mt-0.5">{{ lms.certificates().length === 0 ? 'No certificates issued yet' : 'Verified in database' }}</span>
          </div>
          <span class="text-[11px] font-bold text-amber-600">Database Credential Ledger</span>
        </div>
      </div>

      <!-- Quick Administration Actions -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a routerLink="/portal/admin/students" class="p-6 rounded-3xl bg-white border border-outline-variant/60 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group no-underline">
          <div class="flex items-center gap-3 mb-4">
            <span class="w-12 h-12 rounded-2xl bg-surface-container text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
              <span class="material-symbols-outlined text-2xl">school</span>
            </span>
            <div>
              <h3 class="text-base font-bold text-primary">Student Directory</h3>
              <p class="text-xs text-on-surface-variant">View all student academic profiles</p>
            </div>
          </div>
          <span class="text-xs font-bold text-secondary flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>Open Students Ledger</span>
            <span class="material-symbols-outlined text-sm">arrow_forward</span>
          </span>
        </a>

        <a routerLink="/portal/admin/teachers" class="p-6 rounded-3xl bg-white border border-outline-variant/60 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group no-underline">
          <div class="flex items-center gap-3 mb-4">
            <span class="w-12 h-12 rounded-2xl bg-surface-container text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
              <span class="material-symbols-outlined text-2xl">co_present</span>
            </span>
            <div>
              <h3 class="text-base font-bold text-primary">Faculty Allocations</h3>
              <p class="text-xs text-on-surface-variant">Manage teaching loads &amp; timetables</p>
            </div>
          </div>
          <span class="text-xs font-bold text-secondary flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>Open Faculty Directory</span>
            <span class="material-symbols-outlined text-sm">arrow_forward</span>
          </span>
        </a>

        <a routerLink="/portal/admin/reports" class="p-6 rounded-3xl bg-white border border-outline-variant/60 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group no-underline">
          <div class="flex items-center gap-3 mb-4">
            <span class="w-12 h-12 rounded-2xl bg-surface-container text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
              <span class="material-symbols-outlined text-2xl">analytics</span>
            </span>
            <div>
              <h3 class="text-base font-bold text-primary">Audit &amp; Compliance</h3>
              <p class="text-xs text-on-surface-variant">80% Attendance audits &amp; pass rates</p>
            </div>
          </div>
          <span class="text-xs font-bold text-secondary flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>Generate Executive Reports</span>
            <span class="material-symbols-outlined text-sm">arrow_forward</span>
          </span>
        </a>
      </div>

    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  lms = inject(LmsService);
  auth = inject(AuthService);

  ngOnInit(): void {
    this.auth.syncWithBackend();
    this.lms.syncAllWithBackend();
  }

  get totalStudentsCount(): number {
    return this.auth.usersList().filter((u) => u.role === 'student').length;
  }

  get activeStudentsCount(): number {
    return this.auth.usersList().filter((u) => u.role === 'student' && u.status === 'active').length;
  }

  get pendingRegistrationsCount(): number {
    return this.lms.registrations().filter((r) => r.status === 'Pending').length;
  }

  get lecturersCount(): number {
    return this.lms.teachers().length;
  }

  get activeCoursesCount(): number {
    return this.lms.courses().filter((c) => c.status === 'active').length;
  }
}
