import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LmsService } from '../../core/services/lms.service';

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="flex flex-col w-full pb-12 max-w-[1560px] mx-auto font-sans">
      
      <!-- Welcome Header -->
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-outline-variant/60 shadow-xs mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span class="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">
            Faculty Lecturer Portal
          </span>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight mt-1">
            Welcome, {{ auth.currentUser()?.name || 'Faculty Lecturer' }}
          </h1>
          <p class="text-xs text-on-surface-variant mt-1">
            Department of European &amp; Asian Philology • Academic Year 2025/26
          </p>
        </div>

        <div class="flex items-center gap-3">
          <a routerLink="/portal/teacher/classes" class="px-5 py-2.5 rounded-xl bg-secondary text-white text-xs font-bold hover:bg-[#a01055] transition-all shadow-xs flex items-center gap-2 cursor-pointer no-underline">
            <span class="material-symbols-outlined text-base">video_camera_front</span>
            <span>Launch Virtual Hall</span>
          </a>
        </div>
      </div>

      <!-- KPI Metrics -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
            <span>Active Classes</span>
            <span class="material-symbols-outlined text-primary">groups</span>
          </div>
          <div class="my-3">
            <span class="text-3xl font-extrabold text-primary">{{ authorizedClassesCount }}</span>
            <span class="text-xs text-slate-400 block mt-0.5">Authorized Cohorts</span>
          </div>
          <span class="text-[11px] font-bold text-primary">{{ auth.currentUser()?.department || 'Assigned Expertise' }}</span>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
            <span>Published Assignments</span>
            <span class="material-symbols-outlined text-emerald-600">school</span>
          </div>
          <div class="my-3">
            <span class="text-3xl font-extrabold text-emerald-700">{{ lms.assignments().length }}</span>
            <span class="text-xs text-slate-400 block mt-0.5">Active Batch Tasks</span>
          </div>
          <span class="text-[11px] font-bold text-emerald-700">Live in PostgreSQL</span>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
            <span>Tasks Pending Review</span>
            <span class="material-symbols-outlined text-amber-500">assignment</span>
          </div>
          <div class="my-3">
            <span class="text-3xl font-extrabold text-amber-600">{{ pendingSubmissionsCount }}</span>
            <span class="text-xs text-slate-400 block mt-0.5">Submissions in Queue</span>
          </div>
          <a routerLink="/portal/teacher/assignments" class="text-[11px] font-bold text-secondary hover:underline">Grade Submissions →</a>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
            <span>Today's Sessions</span>
            <span class="material-symbols-outlined text-blue-600">calendar_today</span>
          </div>
          <div class="my-3">
            <span class="text-3xl font-extrabold text-primary">{{ lms.scheduleEvents().length }}</span>
            <span class="text-xs text-slate-400 block mt-0.5">Physical &amp; Virtual Labs</span>
          </div>
          <span class="text-[11px] font-bold text-blue-600">Next: 4:30 PM (Room 03)</span>
        </div>
      </div>

      <!-- Main Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <!-- Broadcast Announcement Card -->
        <div class="bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs flex flex-col gap-4">
          <div class="flex items-center justify-between pb-3 border-b border-outline-variant/40">
            <h3 class="text-base font-bold text-primary">Publish Announcement to Cohorts</h3>
            <span class="text-xs text-secondary font-bold">Official Notice</span>
          </div>

          <form (submit)="sendAnnouncement($event)" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-primary mb-1">Notice Headline</label>
              <input [(ngModel)]="noticeTitle" name="title" required placeholder="e.g. Supplementary Audio Lab materials for Unit 14 uploaded" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/60 text-xs text-on-surface focus:outline-none focus:bg-white">
            </div>

            <div>
              <label class="block text-xs font-bold text-primary mb-1">Detailed Message</label>
              <textarea [(ngModel)]="noticeContent" name="content" rows="3" required placeholder="Provide detailed instructions or deadlines for scholars..." class="w-full p-3 rounded-xl bg-surface-container-low border border-outline-variant/60 text-xs text-on-surface focus:outline-none focus:bg-white"></textarea>
            </div>

            <button type="submit" class="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs">
              <span class="material-symbols-outlined text-sm">send</span>
              <span>Broadcast Notice</span>
            </button>

            <div *ngIf="broadcastSuccess" class="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-2 border border-emerald-300">
              <span class="material-symbols-outlined text-sm">check_circle</span>
              <span>Notice dispatched to all enrolled student dashboards and guardian feeds.</span>
            </div>
          </form>
        </div>

        <!-- Today's Teaching Schedule -->
        <div class="bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs flex flex-col gap-4">
          <div class="flex items-center justify-between pb-3 border-b border-outline-variant/40">
            <h3 class="text-base font-bold text-primary">Today's Faculty Timetable</h3>
            <span class="text-xs text-on-surface-variant font-medium">October 24, 2025</span>
          </div>

          <div class="space-y-3">
            <div class="p-3.5 rounded-2xl bg-surface-container-low flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-secondary text-white flex items-center justify-center font-bold text-xs">
                  4:30
                </div>
                <div class="flex flex-col">
                  <span class="text-xs font-bold text-primary">Akkusativ vs. Dativ Masterclass</span>
                  <span class="text-[11px] text-on-surface-variant">German Intensive • Zoom Room 03</span>
                </div>
              </div>
              <a routerLink="/portal/teacher/classes" class="text-xs font-bold text-secondary hover:underline">Host →</a>
            </div>

            <div class="p-3.5 rounded-2xl bg-surface-container-low flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-xs">
                  6:15
                </div>
                <div class="flex flex-col">
                  <span class="text-xs font-bold text-primary">Medical German Case Studies Review</span>
                  <span class="text-[11px] text-on-surface-variant">Healthcare Track • Physical Lab 02</span>
                </div>
              </div>
              <a routerLink="/portal/teacher/attendance" class="text-xs font-bold text-primary hover:underline">Roll Call →</a>
            </div>
          </div>
        </div>

      </div>

    </div>
  `
})
export class TeacherDashboardComponent {
  auth = inject(AuthService);
  lms = inject(LmsService);

  noticeTitle = '';
  noticeContent = '';
  broadcastSuccess = false;

  ngOnInit(): void {
    this.lms.syncAllWithBackend();
  }

  get authorizedClassesCount(): number {
    return this.lms.getAuthorizedClassesForLecturer().length;
  }

  get pendingSubmissionsCount(): number {
    return this.lms.submissions().filter((s) => s.status !== 'graded').length;
  }

  sendAnnouncement(e: Event) {
    e.preventDefault();
    if (this.noticeTitle && this.noticeContent) {
      this.lms.addAnnouncement({
        id: 'ann-' + Date.now(),
        title: this.noticeTitle,
        content: this.noticeContent,
        date: 'Today',
        targetRole: 'all'
      });
      this.broadcastSuccess = true;
      this.noticeTitle = '';
      this.noticeContent = '';
      setTimeout(() => this.broadcastSuccess = false, 5000);
    }
  }
}
