import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LmsService } from '../../core/services/lms.service';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  badge?: string;
}

@Component({
  selector: 'app-portal-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Mobile Backdrop -->
    <div 
      *ngIf="isOpen" 
      (click)="closeSidebar.emit()" 
      class="fixed inset-0 bg-primary/40 backdrop-blur-xs z-40 md:hidden"
    ></div>

    <aside 
      [class.-translate-x-full]="!isOpen" 
      class="fixed md:static top-0 left-0 h-screen w-64 bg-surface-container-lowest border-r border-[#E2E8F4] z-50 flex flex-col justify-between shadow-[0_2px_12px_rgba(20,30,60,0.03)] overflow-y-auto transition-transform duration-200 md:translate-x-0"
    >
      <div class="flex flex-col flex-1">
        <!-- Academy Branding Header (Stitch Design) -->
        <div class="h-20 px-6 flex items-center justify-between border-b border-[#F0F4FA]">
          <a routerLink="/" class="flex items-center gap-3.5 no-underline group">
            <img 
              alt="Lotus Academy Logo" 
              class="w-11 h-11 object-contain rounded-xl shadow-xs transition-transform group-hover:scale-105 duration-200" 
              src="/assets/images/lotus-crest.png"
            />
            <div class="flex flex-col">
              <span class="font-bold text-[17px] tracking-tight text-primary leading-snug">Lotus Academy</span>
              <span class="text-[10px] font-semibold text-secondary uppercase tracking-widest">{{ getRoleLabel() }} LMS</span>
            </div>
          </a>
          <button (click)="closeSidebar.emit()" class="lg:hidden p-1.5 text-on-surface-variant hover:text-primary rounded-lg cursor-pointer">
            <span class="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <!-- Navigation Menu (Stitch Design) -->
        <div class="px-4 py-5">
          <nav class="flex flex-col gap-1.5">
            @for (item of navigationItems; track item.route) {
              <a 
                [routerLink]="item.route" 
                routerLinkActive="bg-primary text-white font-semibold shadow-xs" 
                [routerLinkActiveOptions]="{ exact: item.route.endsWith('/student') || item.route.endsWith('/teacher') || item.route.endsWith('/admin') || item.route.endsWith('/parent') }"
                (click)="closeSidebar.emit()"
                class="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-all duration-150 font-medium text-xs sm:text-sm group no-underline"
              >
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined text-xl text-outline group-hover:text-primary transition-colors">{{ item.icon }}</span>
                  <span>{{ item.label }}</span>
                </div>
                
                @if (item.label.includes('Live')) {
                  <span class="relative flex h-2 w-2">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-2 w-2 bg-secondary"></span>
                  </span>
                } @else if (item.badge) {
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary text-white">{{ item.badge }}</span>
                }
              </a>
            }
          </nav>
        </div>
      </div>

      <!-- Bottom Attendance & Goal Card (Stitch Design) -->
      <div class="p-4 border-t border-[#F0F4FA] flex flex-col gap-3">
        @if (auth.currentUser()?.role === 'student') {
          <div class="bg-surface-container-low p-3.5 rounded-2xl border border-[#DCE9FF]">
            <div class="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span class="text-on-surface">Course Completion</span>
              <span class="text-secondary font-bold">{{ studentCourseProgress }}%</span>
            </div>
            <p class="text-[11px] text-on-surface-variant mb-2">{{ completedLessonsLabel }}</p>
            <div class="w-full bg-[#D8E6FC] h-1.5 rounded-full overflow-hidden">
              <div class="bg-secondary h-full rounded-full transition-all duration-500" [style.width.%]="studentCourseProgress"></div>
            </div>
          </div>
        }

        <!-- Quick Footer Links -->
        <div class="flex items-center justify-between px-2 pt-1 text-xs text-on-surface-variant">
          <a routerLink="/" class="flex items-center gap-1 hover:text-primary transition-colors no-underline">
            <span class="material-symbols-outlined text-sm">public</span>
            <span>Public Web</span>
          </a>
          <button (click)="handleLogout()" class="flex items-center gap-1 text-red-600 hover:text-red-700 font-semibold cursor-pointer">
            <span class="material-symbols-outlined text-sm">logout</span>
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  `
})
export class PortalSidebarComponent {
  @Input() isOpen = false;
  @Output() closeSidebar = new EventEmitter<void>();

  auth = inject(AuthService);
  lms = inject(LmsService);
  private router = inject(Router);

  get studentCourseProgress(): number {
    const enrolled = this.auth.currentUser()?.enrolledCourseIds || [];
    return this.lms.getStudentOverallCourseProgress(enrolled);
  }

  get completedLessonsLabel(): string {
    const enrolled = new Set(this.auth.currentUser()?.enrolledCourseIds || []);
    const byCourse = this.lms.studentProgress()?.byCourse || {};
    let done = 0;
    let total = 0;
    for (const [cid, metric] of Object.entries(byCourse)) {
      if (enrolled.size === 0 || enrolled.has(cid)) {
        done += metric.completedLessons;
        total += metric.totalLessons;
      }
    }
    return total > 0 ? `${done} of ${total} lessons completed` : '0 lessons completed yet';
  }

  get roleBadgeClass(): string {
    const role = this.auth.userRole();
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800';
      case 'teacher': return 'bg-blue-100 text-blue-800';
      case 'parent': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-pink-100 text-pink-800';
    }
  }

  getRoleLabel(): string {
    const role = this.auth.userRole();
    if (role === 'admin') return 'Registrar';
    if (role === 'teacher') return 'Faculty';
    if (role === 'parent') return 'Guardian';
    return 'Student';
  }

  get navigationItems(): NavItem[] {
    const role = this.auth.userRole();
    if (role === 'admin') {
      return [
        { label: 'Admin Dashboard', route: '/portal/admin', icon: 'dashboard' },
        { label: 'Students', route: '/portal/admin/students', icon: 'school' },
        { label: 'Lecturers', route: '/portal/admin/teachers', icon: 'badge' },
        { label: 'Course Registry', route: '/portal/admin/courses', icon: 'library_books' },
        { label: 'Class Schedules', route: '/portal/admin/classes', icon: 'calendar_month' },
        { label: 'Enrollments', route: '/portal/admin/enrollments', icon: 'how_to_reg' },
        { label: 'Certificates', route: '/portal/admin/certificates', icon: 'workspace_premium' },
        { label: 'Analytics & Reports', route: '/portal/admin/reports', icon: 'analytics' },
        { label: 'Notices & Academy Info', route: '/portal/admin/cms', icon: 'campaign' },
      ];
    }

    if (role === 'teacher') {
      return [
        { label: 'Teacher Dashboard', route: '/portal/teacher', icon: 'dashboard' },
        { label: 'Live Classes', route: '/portal/teacher/classes', icon: 'videocam', badge: 'Active' },
        { label: 'Quizzes & Materials', route: '/portal/teacher/quizzes', icon: 'quiz' },
        { label: 'Assignments Review', route: '/portal/teacher/assignments', icon: 'assignment_turned_in' },
        { label: 'Class Attendance', route: '/portal/teacher/attendance', icon: 'fact_check' },
      ];
    }

    if (role === 'parent') {
      return [
        { label: 'Ward Dashboard', route: '/portal/parent', icon: 'dashboard' },
      ];
    }

    // Default: Student
    return [
      { label: 'Dashboard', route: '/portal/student', icon: 'dashboard' },
      { label: 'My Courses', route: '/portal/student/courses', icon: 'school' },
      { label: 'Live Classes', route: '/portal/student/live', icon: 'videocam' },
      { label: 'Assignments', route: '/portal/student/assignments', icon: 'assignment' },
      { label: 'Attendance & Grades', route: '/portal/student/attendance', icon: 'fact_check' },
      { label: 'Quizzes & Mocks', route: '/portal/student/quizzes', icon: 'quiz' },
      { label: 'Certifications', route: '/portal/student/certificates', icon: 'workspace_premium' },
    ];
  }

  handleLogout() {
    this.auth.logout();
    this.closeSidebar.emit();
    this.router.navigate(['/login']);
  }
}
