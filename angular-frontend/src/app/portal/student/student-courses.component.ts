import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';

interface StitchCourseCard {
  id: string;
  badge: string;
  badgeIcon: string;
  dept: string;
  title: string;
  code: string;
  progress: number;
  thumbnail?: string;
  bannerGradient: string;
  progressColor: string;
  actionText: string;
  actionRoute: string;
  isCompleted?: boolean;
}

@Component({
  selector: 'app-student-courses',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="flex flex-col w-full pb-16 max-w-7xl mx-auto font-sans">
      
      <!-- Top Title & Overview Controls -->
      <div class="flex flex-col gap-6 mb-8 pt-2">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-3xl font-extrabold text-primary tracking-tight">Course overview</h1>
            <p class="text-sm text-on-surface-variant mt-1">Review and continue your enrolled language curricula, modules, and exam tracks.</p>
          </div>
          <div class="flex items-center gap-3">
            <a routerLink="/courses" class="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-xl shadow-xs hover:bg-primary-container transition-all cursor-pointer no-underline">
              <span class="material-symbols-outlined text-[18px]">add_circle</span>
              <span>Enroll in New Course</span>
            </a>
          </div>
        </div>

        <!-- Filter & Search Action Bar (Exact Stitch Layout) -->
        <div class="flex flex-wrap items-center justify-between gap-4 p-3 bg-surface-container-lowest rounded-2xl shadow-xs border border-outline-variant/60">
          <div class="flex flex-wrap items-center gap-3 flex-1 min-w-0">
            <!-- Filter Dropdown Button -->
            <div class="relative">
              <button 
                type="button" 
                (click)="toggleFilterMenu()" 
                class="flex items-center gap-2 px-4 py-2 bg-surface-container-low text-primary font-semibold text-xs rounded-xl hover:bg-surface-container transition-all cursor-pointer border border-transparent"
              >
                <span>{{ activeFilterLabel }}</span>
                <span class="material-symbols-outlined text-[16px] text-outline">expand_more</span>
              </button>
            </div>

            <!-- Search Box with Search Icon -->
            <div class="relative min-w-[220px] max-w-sm flex-1">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px] pointer-events-none">search</span>
              <input 
                [(ngModel)]="searchKeyword" 
                placeholder="Search" 
                type="text"
                class="w-full pl-9 pr-3 py-2 bg-surface-container-low text-on-surface placeholder:text-outline text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-transparent"
              />
            </div>
          </div>

          <!-- Right: Sort Dropdown & Card Display Switcher -->
          <div class="flex items-center gap-3">
            <div class="relative">
              <button 
                (click)="sortAsc = !sortAsc" 
                class="flex items-center gap-2 px-3.5 py-2 bg-surface-container-low text-on-surface text-xs font-semibold rounded-xl hover:bg-surface-container transition-all cursor-pointer" 
                type="button"
              >
                <span>Sort by course name ({{ sortAsc ? 'A-Z' : 'Z-A' }})</span>
                <span class="material-symbols-outlined text-[16px] text-outline">sort_by_alpha</span>
              </button>
            </div>
            
            <div class="relative hidden sm:block">
              <div class="flex items-center gap-1.5 px-3 py-2 bg-surface-container-low text-on-surface text-xs font-semibold rounded-xl">
                <span class="material-symbols-outlined text-[18px] text-outline">grid_view</span>
                <span>Card View</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Course Cards Grid (Matching Stitch Reference Layout Exactly) -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        @for (course of filteredCourses; track course.id) {
          <div class="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group border border-outline-variant/60">
            <div>
              <!-- Vibrant Pattern / Course Artwork Header Banner -->
              <div class="h-36 relative overflow-hidden p-4 flex flex-col justify-between text-white" [ngClass]="course.bannerGradient">
                @if (course.thumbnail) {
                  <img [src]="course.thumbnail" [alt]="course.title" class="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" />
                  <div class="absolute inset-0 bg-gradient-to-t from-[#051339]/85 via-[#051339]/40 to-transparent"></div>
                } @else {
                  <div class="absolute -right-6 -bottom-6 w-36 h-36 rounded-full bg-white/10 pointer-events-none"></div>
                  <div class="absolute left-10 -top-10 w-24 h-24 rounded-full bg-white/10 pointer-events-none"></div>
                }
                
                <div class="flex items-center justify-between z-10">
                  <span class="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-bold tracking-wider uppercase">
                    {{ course.badge }}
                  </span>
                  <span class="material-symbols-outlined text-[20px] text-white/80">{{ course.badgeIcon }}</span>
                </div>
                
                <div class="z-10">
                  <span class="text-[11px] font-semibold text-white/90 tracking-wide uppercase">
                    {{ course.dept }}
                  </span>
                </div>
              </div>

              <!-- Card Body -->
              <div class="p-5 flex flex-col gap-3">
                <div>
                  <h3 class="text-base font-bold text-primary group-hover:text-secondary transition-colors line-clamp-2 leading-snug">
                    {{ course.title }}
                  </h3>
                  <p class="text-xs text-outline mt-1 truncate">{{ course.code }}</p>
                </div>

                <!-- Progress Bar & Indicator -->
                <div class="space-y-1.5 pt-1">
                  <div class="flex items-center justify-between text-xs">
                    <span class="text-on-surface-variant font-medium">Progress</span>
                    <span class="font-bold text-primary">{{ course.progress }}% complete</span>
                  </div>
                  <div class="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-500" [ngClass]="course.progressColor" [style.width.%]="course.progress"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Card Footer -->
            <div class="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t-0">
              <a 
                [routerLink]="course.actionRoute" 
                [queryParams]="{ courseId: course.id }"
                class="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-secondary transition-colors no-underline cursor-pointer"
              >
                <span>{{ course.actionText }}</span>
                <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
              </a>
              <button 
                (click)="openCourseDetails(course)" 
                class="p-1.5 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer" 
                title="View course modules" 
                type="button"
              >
                <span class="material-symbols-outlined text-[20px]">more_vert</span>
              </button>
            </div>
          </div>
        }

      </div>

      <!-- Quick Modal Drawer for Course Details -->
      @if (selectedCourseModal) {
        <div class="fixed inset-0 z-50 bg-primary/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-outline-variant/60 flex flex-col gap-5">
            <div class="flex items-start justify-between">
              <div>
                <span class="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold uppercase">
                  {{ selectedCourseModal.badge }}
                </span>
                <h3 class="text-xl font-bold text-primary mt-2">{{ selectedCourseModal.title }}</h3>
                <p class="text-xs text-outline mt-0.5">{{ selectedCourseModal.code }}</p>
              </div>
              <button (click)="selectedCourseModal = null" class="p-1 rounded-full text-outline hover:text-primary">
                <span class="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            <div class="space-y-3">
              <div class="flex items-center justify-between text-xs font-semibold">
                <span class="text-on-surface-variant">Syllabus Completion</span>
                <span class="text-primary font-bold">{{ selectedCourseModal.progress }}%</span>
              </div>
              <div class="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                <div class="h-full bg-secondary rounded-full" [style.width.%]="selectedCourseModal.progress"></div>
              </div>
            </div>

            <div class="flex flex-col gap-2 pt-2">
              <span class="text-xs font-bold text-primary uppercase tracking-wider">Curriculum Modules Included</span>
              <div class="p-3 rounded-xl bg-surface-container-low text-xs space-y-1.5">
                <div class="flex items-center gap-2 text-on-surface">
                  <span class="material-symbols-outlined text-sm text-on-tertiary-container">check_circle</span>
                  <span>Modul 01: Grundstufe Phonetics &amp; Articulation</span>
                </div>
                <div class="flex items-center gap-2 text-on-surface">
                  <span class="material-symbols-outlined text-sm text-on-tertiary-container">check_circle</span>
                  <span>Modul 02: Structural Syntax &amp; Word Order</span>
                </div>
                <div class="flex items-center gap-2 text-on-surface">
                  <span class="material-symbols-outlined text-sm text-secondary">pending</span>
                  <span>Modul 06: Akkusativ vs. Dativ Prepositions (Current)</span>
                </div>
                <div class="flex items-center gap-2 text-slate-400">
                  <span class="material-symbols-outlined text-sm">lock</span>
                  <span>Modul 07: Reflexive Verbs in Clinical Communication</span>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/40">
              <button (click)="selectedCourseModal = null" class="px-4 py-2 text-xs font-semibold text-on-surface-variant hover:text-primary">
                Close
              </button>
              <a 
                [routerLink]="selectedCourseModal.actionRoute" 
                [queryParams]="{ courseId: selectedCourseModal.id }"
                (click)="selectedCourseModal = null" 
                class="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container shadow-xs no-underline"
              >
                Launch Courseware
              </a>
            </div>
          </div>
        </div>
      }

    </div>
  `
})
export class StudentCoursesComponent {
  auth = inject(AuthService);
  lms = inject(LmsService);

  searchKeyword = '';
  activeFilter: 'all' | 'progress' | 'completed' = 'all';
  sortAsc = true;
  selectedCourseModal: StitchCourseCard | null = null;

  ngOnInit(): void {
    this.lms.syncAllWithBackend();
  }

  get courses(): StitchCourseCard[] {
    const user = this.auth.currentUser();
    const enrolled = new Set(user?.enrolledCourseIds || []);
    const activeList = this.lms.courses().filter((c) => enrolled.size === 0 || enrolled.has(c.id));
    const displayList = activeList.length > 0 ? activeList : this.lms.courses();
    const gradients = [
      'bg-gradient-to-r from-secondary to-secondary-container',
      'bg-gradient-to-r from-primary to-primary-container',
      'bg-gradient-to-r from-tertiary-container to-primary',
      'bg-gradient-to-r from-secondary-container to-secondary',
      'bg-gradient-to-r from-primary-container to-surface-tint',
      'bg-gradient-to-r from-emerald-800 to-teal-700',
    ];
    const progressColors = ['bg-secondary', 'bg-primary', 'bg-on-tertiary-container', 'bg-secondary-container'];

    return displayList.map((c, idx) => {
      const progress = this.lms.getCourseProgressPercent(c.id);
      const isCertified = this.lms.certificates().some(
        (cert) => (!user || cert.studentId === user.id || cert.studentId === user.studentId) && cert.courseName === c.name
      );
      const isCompleted = progress >= 100 || isCertified;
      return {
        id: c.id,
        badge: isCertified ? 'Certified' : c.category || c.level || 'Accredited Track',
        badgeIcon: isCertified ? 'verified' : 'school',
        dept: `Lotus Academy • ${c.languageName || 'Language'} Dept`,
        title: c.name,
        code: `${c.code || c.id} • ${c.level || 'CEFR'}`,
        progress,
        thumbnail: c.thumbnail,
        bannerGradient: gradients[idx % gradients.length],
        progressColor: isCompleted ? 'bg-on-tertiary-container' : progressColors[idx % progressColors.length],
        actionText: isCompleted ? 'View Certificate' : 'Enter Course',
        actionRoute: isCompleted ? '/portal/student/certificates' : '/portal/student/lesson',
        isCompleted,
      };
    });
  }

  get activeFilterLabel(): string {
    const completedCount = this.courses.filter((c) => c.isCompleted).length;
    const progressCount = this.courses.filter((c) => !c.isCompleted).length;
    if (this.activeFilter === 'progress') return `In progress (${progressCount})`;
    if (this.activeFilter === 'completed') return `Completed (${completedCount})`;
    return `All (${this.courses.length})`;
  }

  toggleFilterMenu(): void {
    if (this.activeFilter === 'all') this.activeFilter = 'progress';
    else if (this.activeFilter === 'progress') this.activeFilter = 'completed';
    else this.activeFilter = 'all';
  }

  get filteredCourses(): StitchCourseCard[] {
    let list = this.courses.filter(c => {
      if (this.activeFilter === 'completed') return c.isCompleted;
      if (this.activeFilter === 'progress') return !c.isCompleted;
      return true;
    });

    if (this.searchKeyword.trim()) {
      const q = this.searchKeyword.toLowerCase().trim();
      list = list.filter(c => c.title.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.badge.toLowerCase().includes(q));
    }

    return list.sort((a, b) => {
      const cmp = a.title.localeCompare(b.title);
      return this.sortAsc ? cmp : -cmp;
    });
  }

  openCourseDetails(c: StitchCourseCard): void {
    this.selectedCourseModal = c;
  }
}

export { StudentCoursesComponent as StudentCoursesPageComponent };
