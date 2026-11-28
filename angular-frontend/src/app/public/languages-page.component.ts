import { Component, OnInit, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { LmsService } from '../core/services/lms.service';
import { Language, Course } from '../core/types/academic';
import { GsapTilt3dDirective } from '../shared/gsap-tilt-3d.directive';

@Component({
  selector: 'app-languages-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, GsapTilt3dDirective],
  template: `
    <div class="py-12 px-6 sm:px-12 max-w-7xl mx-auto font-sans">
      
      <!-- Page Header -->
      <div class="text-center max-w-3xl mx-auto mb-10">
        <span class="text-xs font-bold text-secondary uppercase tracking-widest">
          Academic Prospectus &amp; Embassy Accreditations · Aluthgama
        </span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight mt-1 mb-3">
          World Languages &amp; Academic Courses
        </h1>
        <p class="text-sm text-on-surface-variant leading-relaxed">
          Build accredited international language skills, earn official certifications (IELTS, Goethe, JLPT, DELF, TORFL), and gain practical communication readiness to study and work abroad. We provide government and foreign ministry-approved certifications for all course completions from our campus at No. 188, Welipenna Road, Aluthgama or via live online cohorts.
        </p>

        <!-- Official Accreditation Badge -->
        <div class="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold shadow-xs">
          <span class="material-symbols-outlined text-base text-emerald-600">verified</span>
          <span>Government &amp; Foreign Ministry-Approved Certifications</span>
          <span class="opacity-40">•</span>
          <span>Bo Sewana Foundation</span>
        </div>

        <!-- Main Mixed-Tab Navigation (Languages & Courses View Switcher) -->
        <div class="inline-flex p-1.5 rounded-2xl bg-surface-container-low border border-outline-variant/60 shadow-xs mt-8">
          <button 
            type="button"
            (click)="setView('languages')"
            [class.bg-white]="activeView === 'languages'"
            [class.text-primary]="activeView === 'languages'"
            [class.shadow-sm]="activeView === 'languages'"
            [class.font-bold]="activeView === 'languages'"
            [class.text-on-surface-variant]="activeView !== 'languages'"
            class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2"
          >
            <span class="material-symbols-outlined text-[18px]">public</span>
            <span>Language Departments</span>
          </button>

          <button 
            type="button"
            (click)="setView('courses')"
            [class.bg-white]="activeView === 'courses'"
            [class.text-primary]="activeView === 'courses'"
            [class.shadow-sm]="activeView === 'courses'"
            [class.font-bold]="activeView === 'courses'"
            [class.text-on-surface-variant]="activeView !== 'courses'"
            class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2"
          >
            <span class="material-symbols-outlined text-[18px]">menu_book</span>
            <span>All Courses &amp; Batches ({{ lms.courses().length }})</span>
          </button>
        </div>
      </div>

      <!-- ======================================================== -->
      <!-- VIEW 1: LANGUAGE DEPARTMENTS VIEW                        -->
      <!-- ======================================================== -->
      @if (activeView === 'languages') {
        
        <!-- Language Selector Pills -->
        <div class="flex items-center justify-center flex-wrap gap-2 mb-10">
          @for (lang of lms.languages(); track lang.id) {
            <button 
              type="button"
              (click)="selectLanguage(lang)"
              [class.bg-primary]="selectedLanguage?.id === lang.id"
              [class.text-white]="selectedLanguage?.id === lang.id"
              [class.bg-white]="selectedLanguage?.id !== lang.id"
              [class.text-primary]="selectedLanguage?.id !== lang.id"
              class="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold border border-outline-variant/60 shadow-xs hover:border-primary transition-all cursor-pointer"
            >
              <span class="text-base">{{ lang.flagEmoji }}</span>
              <span>{{ lang.name }}</span>
            </button>
          }
        </div>

        <!-- Selected Language Detail Showcase -->
        @if (selectedLanguage) {
          <div class="bg-white rounded-3xl p-8 sm:p-12 border border-outline-variant/60 shadow-md mb-12 flex flex-col gap-8">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline-variant/40">
              <div class="flex items-center gap-4">
                <span class="text-4xl p-2 rounded-2xl bg-surface-container-low border border-outline-variant/40">{{ selectedLanguage.flagEmoji }}</span>
                <div>
                  <span class="text-xs font-bold text-secondary uppercase tracking-wider">{{ selectedLanguage.nativeName }} • {{ selectedLanguage.code }}</span>
                  <h2 class="text-2xl font-bold text-primary">{{ selectedLanguage.name }} Language Department</h2>
                </div>
              </div>

              <div class="flex flex-col sm:text-right">
                <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider self-start sm:self-end">
                  Official Exam Preparation
                </span>
                <span class="text-xs text-on-surface-variant font-semibold mt-1">
                  {{ selectedLanguage.examBoards.join(' • ') }}
                </span>
              </div>
            </div>

            <p class="text-sm text-on-surface-variant leading-relaxed">
              {{ selectedLanguage.description }}
            </p>

            <!-- CEFR & Level Progression Flow -->
            <div>
              <h3 class="text-base font-bold text-primary mb-4">Level Progression &amp; Certification Framework</h3>
              <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                @for (lvl of selectedLanguage.levels; track lvl; let idx = $index) {
                  <div class="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/50 text-center flex flex-col items-center justify-center gap-1">
                    <span class="text-base font-extrabold text-primary">{{ lvl }}</span>
                    <span class="text-[10px] text-on-surface-variant uppercase font-semibold">Tier {{ idx + 1 }}</span>
                  </div>
                }
              </div>
            </div>

            <!-- Enrolling Courses for this Language -->
            <div>
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h3 class="text-base font-bold text-primary">Active Courses &amp; Batches for {{ selectedLanguage.name }}</h3>
                  <p class="text-xs text-on-surface-variant mt-0.5">Physical classes at Aluthgama Academy and hybrid live interactive options.</p>
                </div>
                <button 
                  type="button" 
                  (click)="filterByLanguageInCourses(selectedLanguage.name)" 
                  class="text-xs font-bold text-secondary hover:underline cursor-pointer"
                >
                  View All in Catalog →
                </button>
              </div>

              @if (associatedCourses.length > 0) {
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  @for (course of associatedCourses; track course.id) {
                    <div appGsapTilt3D class="rounded-2xl overflow-hidden bg-surface-container-low/60 border border-outline-variant/50 hover:bg-surface-container-low transition-colors flex flex-col justify-between gap-4">
                      <div>
                        <div class="h-36 bg-primary-container relative overflow-hidden p-4 flex flex-col justify-between text-white">
                          @if (course.thumbnail) {
                            <img [src]="course.thumbnail" [alt]="course.name" class="absolute inset-0 w-full h-full object-cover" />
                            <div class="absolute inset-0 bg-gradient-to-t from-[#051339]/80 via-[#051339]/30 to-transparent"></div>
                          }
                          <div class="flex items-center justify-between z-10">
                            <span class="px-2.5 py-0.5 rounded-full bg-white/25 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider">
                              {{ course.level }}
                            </span>
                            <span class="text-xs font-semibold text-white/95">{{ course.durationWeeks }} Weeks</span>
                          </div>
                          <div class="z-10">
                            <span class="text-[11px] font-bold text-white/95 uppercase tracking-wide">{{ course.classType }}</span>
                          </div>
                        </div>

                        <div class="p-5">
                          <h4 class="text-base font-bold text-primary mb-1">{{ course.name }}</h4>
                          <p class="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">{{ course.description }}</p>
                          
                          <div class="mt-3 text-xs text-on-surface-variant space-y-1">
                            <div class="flex items-center gap-1.5">
                              <span class="material-symbols-outlined text-[15px] text-secondary">co_present</span>
                              <span class="line-clamp-1">Lecturer: <strong>{{ course.assignedLecturerName }}</strong></span>
                            </div>
                            <div class="flex items-center gap-1.5">
                              <span class="material-symbols-outlined text-[15px] text-primary">calendar_month</span>
                              <span>{{ course.classType }}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div class="px-5 pb-5 flex items-center justify-between pt-3 border-t border-outline-variant/40">
                        <div>
                          <span class="text-[10px] text-slate-400 block uppercase font-semibold">Tuition</span>
                          <span class="text-xs text-primary font-bold">LKR {{ (course.feeLkr || course.courseFee).toLocaleString() }}</span>
                        </div>
                        <div class="flex items-center gap-2">
                          <button 
                            type="button"
                            (click)="openSyllabus(course)"
                            class="px-3 py-1.5 rounded-lg border border-outline-variant text-primary text-xs font-semibold hover:bg-white transition-all cursor-pointer"
                          >
                            Syllabus
                          </button>
                          <a routerLink="/register" [queryParams]="{ courseId: course.id }" class="px-4 py-1.5 rounded-lg bg-secondary text-white text-xs font-bold hover:bg-[#a01055] transition-all no-underline shadow-xs">
                            Reserve Seat
                          </a>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <div class="p-8 text-center bg-surface-container-low rounded-2xl border border-outline-variant/40 text-on-surface-variant text-xs">
                  New intakes for {{ selectedLanguage.name }} will open for next semester. Contact admissions for waiting list priority.
                </div>
              }
            </div>
          </div>
        }
      }

      <!-- ======================================================== -->
      <!-- VIEW 2: ALL COURSES & CERTIFICATION BATCHES VIEW         -->
      <!-- ======================================================== -->
      @if (activeView === 'courses') {
        
        <!-- Filters & Search Toolbar -->
        <div class="bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs mb-10 flex flex-wrap items-center justify-between gap-4">
          <div class="relative flex-1 min-w-[240px] max-w-md">
            <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg">search</span>
            <input 
              type="text" 
              [(ngModel)]="searchQuery" 
              placeholder="Search by course name, language, or level..."
              class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50 text-xs text-on-surface focus:outline-none focus:bg-white focus:border-primary transition-all"
            />
          </div>

          <div class="flex flex-wrap items-center gap-3 text-xs">
            <select [(ngModel)]="selectedLanguageFilter" class="px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50 text-primary font-semibold focus:outline-none cursor-pointer">
              <option value="All">All Languages</option>
              @for (lang of lms.languages(); track lang.id) {
                <option [value]="lang.name">{{ lang.name }}</option>
              }
            </select>

            <select [(ngModel)]="selectedFormatFilter" class="px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50 text-primary font-semibold focus:outline-none cursor-pointer">
              <option value="All">All Delivery Modes</option>
              <option value="Physical">Physical Academy (Aluthgama)</option>
              <option value="Online">Online Interactive</option>
              <option value="Hybrid">Hybrid Cohort</option>
            </select>
          </div>
        </div>

        <!-- Courses Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          @for (course of filteredCourses; track course.id) {
            <div appGsapTilt3D class="bg-white rounded-3xl overflow-hidden border border-outline-variant/60 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between group">
              <div>
                <!-- Top Banner Header (Dynamic Course Thumbnail from DB) -->
                <div class="h-44 bg-primary-container relative p-5 flex flex-col justify-between text-white overflow-hidden">
                  @if (course.thumbnail) {
                    <img [src]="course.thumbnail" [alt]="course.name" class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div class="absolute inset-0 bg-gradient-to-t from-[#051339]/75 via-[#051339]/20 to-[#051339]/30 pointer-events-none"></div>
                  } @else {
                    <div class="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-secondary/20 pointer-events-none"></div>
                  }
                  <div class="flex items-center justify-between z-10">
                    <span class="px-2.5 py-0.5 rounded-full bg-white/25 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider">
                      {{ course.level }}
                    </span>
                    <span class="px-2 py-0.5 rounded-full bg-black/30 backdrop-blur-xs text-[11px] font-semibold text-white">{{ course.classType }}</span>
                  </div>
                  <div class="z-10">
                    <span class="text-xs font-bold text-white/95 uppercase tracking-wide drop-shadow-xs">{{ course.languageName || 'Modern Language' }}</span>
                  </div>
                </div>

                <!-- Card Body -->
                <div class="p-6 flex flex-col gap-3">
                  <h3 class="text-base font-bold text-primary group-hover:text-secondary transition-colors line-clamp-2 leading-snug">
                    {{ course.name }}
                  </h3>
                  <p class="text-xs text-on-surface-variant line-clamp-3 leading-relaxed">
                    {{ course.description }}
                  </p>

                  <div class="space-y-1.5 pt-2 text-xs text-on-surface-variant">
                    <div class="flex items-center gap-2">
                      <span class="material-symbols-outlined text-[16px] text-primary">schedule</span>
                      <span>Duration: <strong>{{ course.durationWeeks }} Weeks</strong> ({{ course.totalHours || (course.durationWeeks * 4) }} Total Hrs)</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="material-symbols-outlined text-[16px] text-secondary">co_present</span>
                      <span>Lecturer: <strong>{{ course.assignedLecturerName }}</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Card Footer -->
              <div class="p-6 pt-3 border-t border-outline-variant/40 flex items-center justify-between">
                <div>
                  <span class="text-[10px] text-slate-400 uppercase font-semibold block">Tuition Fee</span>
                  <span class="text-base font-extrabold text-primary">LKR {{ (course.feeLkr || course.courseFee).toLocaleString() }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <button 
                    type="button"
                    (click)="openSyllabus(course)"
                    class="px-3 py-2 rounded-xl border border-outline-variant text-primary text-xs font-semibold hover:bg-surface-container transition-all cursor-pointer"
                  >
                    Syllabus
                  </button>
                  <a routerLink="/register" [queryParams]="{ courseId: course.id }" class="px-5 py-2 rounded-xl bg-secondary text-white text-xs font-bold hover:bg-[#a01055] transition-all shadow-xs no-underline">
                    Enroll Now
                  </a>
                </div>
              </div>
            </div>
          }
        </div>
      }

      <!-- ======================================================== -->
      <!-- INTERACTIVE SYLLABUS MODAL                               -->
      <!-- ======================================================== -->
      @if (selectedCourseForModal) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div class="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-outline-variant/60 max-h-[90vh] overflow-y-auto">
            <div class="flex items-start justify-between pb-4 border-b border-outline-variant/40">
              <div>
                <span class="text-xs font-bold text-secondary uppercase tracking-wider">{{ selectedCourseForModal.languageName }} · {{ selectedCourseForModal.level }}</span>
                <h3 class="text-xl font-bold text-primary mt-0.5">{{ selectedCourseForModal.name }}</h3>
              </div>
              <button 
                type="button" 
                (click)="selectedCourseForModal = null" 
                class="p-2 rounded-xl hover:bg-surface text-on-surface-variant cursor-pointer"
              >
                <span class="material-symbols-outlined">close</span>
              </button>
            </div>

            <div class="py-6 space-y-4 text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              <p>{{ selectedCourseForModal.description }}</p>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-surface-container-low border border-outline-variant/40">
                <div>
                  <span class="text-[10px] uppercase font-bold text-slate-400 block">Duration</span>
                  <span class="font-bold text-primary">{{ selectedCourseForModal.durationWeeks }} Weeks</span>
                </div>
                <div>
                  <span class="text-[10px] uppercase font-bold text-slate-400 block">Format</span>
                  <span class="font-bold text-primary">{{ selectedCourseForModal.classType }}</span>
                </div>
                <div>
                  <span class="text-[10px] uppercase font-bold text-slate-400 block">Tuition Fee</span>
                  <span class="font-bold text-secondary">LKR {{ (selectedCourseForModal.feeLkr || selectedCourseForModal.courseFee).toLocaleString() }}</span>
                </div>
              </div>

              <div>
                <h4 class="font-bold text-primary text-sm mb-2">Faculty Instructor</h4>
                <p class="text-xs text-on-surface-variant">Led by <strong>{{ selectedCourseForModal.assignedLecturerName }}</strong> with calibrated exam simulations, mock interviews, and listening phonetics drills.</p>
              </div>

              <div>
                <h4 class="font-bold text-primary text-sm mb-2">Campus Location &amp; Facilities</h4>
                <p class="text-xs text-on-surface-variant">Conducted at <strong>Lotus Academy, No. 188, Welipenna Road, Aluthgama</strong> with high-fidelity phonetic audio labs and air-conditioned physical classrooms.</p>
              </div>
            </div>

            <div class="pt-4 border-t border-outline-variant/40 flex items-center justify-end gap-3">
              <button 
                type="button"
                (click)="selectedCourseForModal = null" 
                class="px-5 py-2.5 rounded-xl border border-outline-variant text-primary text-xs font-semibold hover:bg-surface cursor-pointer"
              >
                Close
              </button>
              <a 
                routerLink="/register" 
                [queryParams]="{ courseId: selectedCourseForModal.id }"
                (click)="selectedCourseForModal = null"
                class="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-sm hover:bg-primary/90 transition-all no-underline"
              >
                Apply for this Course →
              </a>
            </div>
          </div>
        </div>
      }

    </div>
  `
})
export class LanguagesPageComponent implements OnInit {
  lms = inject(LmsService);
  route = inject(ActivatedRoute);
  router = inject(Router);

  // Active view: 'languages' (Departments & Level progression) or 'courses' (Full catalog)
  activeView: 'languages' | 'courses' = 'languages';

  // Language department state
  selectedLanguage: Language | null = null;

  // Course catalog filters
  searchQuery = '';
  selectedLanguageFilter = 'All';
  selectedFormatFilter = 'All';

  // Syllabus modal state
  selectedCourseForModal: Course | null = null;

  requestedLangFilter = '';

  constructor() {
    effect(() => {
      const langs = this.lms.languages();
      if (langs.length > 0 && !this.selectedLanguage) {
        const match = this.requestedLangFilter
          ? langs.find(l => l.name.toLowerCase() === this.requestedLangFilter.toLowerCase())
          : langs[0];
        this.selectedLanguage = match || langs[0];
      }
    });
  }

  ngOnInit() {
    this.lms.loadCatalogFromDb();
    const langs = this.lms.languages();
    if (langs.length > 0) {
      this.selectedLanguage = langs[0];
    }

    // Check query params or route
    this.route.queryParams.subscribe(params => {
      if (params['tab'] === 'courses' || this.router.url.includes('/courses')) {
        this.activeView = 'courses';
      }
      if (params['lang']) {
        this.requestedLangFilter = params['lang'];
        this.selectedLanguageFilter = params['lang'];
        const found = this.lms.languages().find(l => l.name.toLowerCase() === params['lang'].toLowerCase());
        if (found) this.selectedLanguage = found;
      }
    });
  }

  setView(view: 'languages' | 'courses') {
    this.activeView = view;
  }

  selectLanguage(lang: Language) {
    this.selectedLanguage = lang;
  }

  filterByLanguageInCourses(langName: string) {
    this.selectedLanguageFilter = langName;
    this.activeView = 'courses';
  }

  openSyllabus(course: Course) {
    this.selectedCourseForModal = course;
  }

  get associatedCourses(): Course[] {
    if (!this.selectedLanguage) return [];
    return this.lms.courses().filter(c => c.languageId === this.selectedLanguage?.id);
  }

  get filteredCourses(): Course[] {
    return this.lms.courses().filter(course => {
      const matchSearch = !this.searchQuery || 
        course.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        course.level.toLowerCase().includes(this.searchQuery.toLowerCase());
      
      const matchLang = this.selectedLanguageFilter === 'All' || course.languageName === this.selectedLanguageFilter;
      const matchFormat = this.selectedFormatFilter === 'All' || course.classType.includes(this.selectedFormatFilter);

      return matchSearch && matchLang && matchFormat;
    });
  }
}
