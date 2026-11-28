import { Component, OnInit, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';
import { CourseModule, Lesson } from '../../core/types/academic';

@Component({
  selector: 'app-lesson-player',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="flex flex-col lg:flex-row gap-6 w-full pb-12 max-w-[1560px] mx-auto font-sans items-start">
      
      <!-- 1. Left Modules & Lessons Drawer/Sidebar (4 cols on lg) -->
      <aside class="w-full lg:w-80 bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs flex flex-col gap-4 shrink-0">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-secondary block mb-1">Course Syllabus</span>
          <h3 class="text-base font-bold text-primary">{{ activeCourseName }}</h3>
          
          <div class="w-full bg-surface-container rounded-full h-1.5 overflow-hidden my-2">
            <div class="bg-secondary h-full rounded-full" [style.width.%]="overallProgress"></div>
          </div>
          <span class="text-xs text-on-surface-variant">{{ overallProgress }}% Modules Completed</span>
        </div>

        <div class="divide-y divide-outline-variant/40 max-h-[600px] overflow-y-auto">
          @for (mod of currentModules; track mod.id) {
            <div class="py-3 flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2 text-xs font-bold text-primary">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-5 h-5 rounded-md bg-surface-container flex items-center justify-center text-[10px] shrink-0">M{{ mod.moduleNumber }}</span>
                  <span class="truncate">{{ mod.title }}</span>
                </div>
                <label class="inline-flex items-center gap-1 text-[10px] font-semibold text-secondary cursor-pointer shrink-0" title="Mark entire module completed">
                  <input
                    type="checkbox"
                    [checked]="isModuleCompleted(mod)"
                    (change)="toggleModuleComplete(mod, $any($event.target).checked)"
                    class="rounded border-outline-variant text-secondary focus:ring-secondary cursor-pointer"
                  />
                  <span>Done</span>
                </label>
              </div>

              <div class="flex flex-col gap-1 pl-2">
                @for (les of mod.lessons; track les.id) {
                  <button 
                    (click)="selectLesson(mod, les)" 
                    [class.bg-primary]="selectedLesson?.id === les.id"
                    [class.text-white]="selectedLesson?.id === les.id"
                    [class.text-on-surface-variant]="selectedLesson?.id !== les.id"
                    [class.hover:bg-surface-container-low]="selectedLesson?.id !== les.id"
                    class="w-full text-left p-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <div class="flex items-center gap-2 truncate">
                      <span class="material-symbols-outlined text-base" [class.text-emerald-500]="isLessonCompleted(les) && selectedLesson?.id !== les.id">
                        {{ isLessonCompleted(les) ? 'check_circle' : 'play_circle' }}
                      </span>
                      <span class="truncate font-medium">{{ les.title }}</span>
                    </div>
                    <span class="text-[10px] shrink-0 opacity-80">{{ les.durationMinutes }}m</span>
                  </button>
                }
              </div>
            </div>
          }
        </div>
      </aside>

      <!-- 2. Main Lesson Content Viewport (8 cols on lg) -->
      <div class="flex-1 flex flex-col gap-6 min-w-0 w-full">
        @if (selectedLesson) {
          <!-- Video Player Simulation Container -->
          <div class="bg-primary rounded-3xl overflow-hidden shadow-xl aspect-video relative flex flex-col justify-between p-6 text-white group">
            <div class="flex items-center justify-between z-10">
              <span class="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider">
                Full HD 1080p • Audio Lab Synced
              </span>
              <span class="text-xs text-slate-300">CEFR Standard Stream</span>
            </div>

            <!-- Big Center Play Button / Simulation -->
            <div class="my-auto text-center flex flex-col items-center justify-center gap-3">
              <button (click)="togglePlay()" class="w-16 h-16 rounded-full bg-secondary text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer">
                <span class="material-symbols-outlined text-3xl">{{ isPlaying ? 'pause' : 'play_arrow' }}</span>
              </button>
              <h3 class="text-xl sm:text-2xl font-bold tracking-tight">{{ selectedLesson.title }}</h3>
              <p class="text-xs text-slate-300 max-w-md">{{ activeModule?.title }} • Herr Lukas Weber</p>
            </div>

            <!-- Bottom Progress Track -->
            <div class="z-10 flex flex-col gap-2">
              <div class="w-full bg-white/20 rounded-full h-1.5 overflow-hidden cursor-pointer">
                <div class="bg-secondary h-full rounded-full" [style.width.%]="isPlaying ? 54 : 20"></div>
              </div>
              <div class="flex items-center justify-between text-xs text-slate-300">
                <span>{{ isPlaying ? '14:20' : '00:00' }} / {{ selectedLesson.durationMinutes }}:00</span>
                <button (click)="markComplete()" class="font-bold text-white hover:text-secondary-container transition-colors cursor-pointer">
                  {{ isLessonCompleted(selectedLesson) ? 'Lesson Completed ✓ (Click to Undo)' : 'Mark Lesson as Complete ✓' }}
                </button>
              </div>
            </div>
          </div>

          <!-- Lesson Details & Downloadable Resources -->
          <div class="bg-white rounded-3xl p-6 sm:p-8 border border-outline-variant/60 shadow-xs flex flex-col gap-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/40">
              <div>
                <span class="text-xs font-bold text-secondary uppercase tracking-widest">Active Lesson Module</span>
                <h2 class="text-xl font-bold text-primary mt-1">{{ selectedLesson.title }}</h2>
              </div>
              <div class="flex gap-2">
                <a routerLink="/portal/student/assignments" class="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors shadow-xs">
                  Submit Unit Homework
                </a>
              </div>
            </div>

            <!-- Lesson Transcript / Handout notes -->
            <div>
              <h4 class="text-sm font-bold text-primary mb-2">Curriculum Objectives &amp; Study Notes</h4>
              <p class="text-xs text-on-surface-variant leading-relaxed mb-4">
                {{ selectedLesson.description || 'In this lecture unit, students analyze key sentence structures and contrastive grammatical cases with native pronunciation drills.' }}
              </p>
              
              <div class="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/50 text-xs text-primary leading-relaxed space-y-2">
                <p><strong>Core Rule:</strong> Two-way prepositions take the <em>Akkusativ</em> when expressing movement / change of location (Wohin?), and the <em>Dativ</em> when expressing static location / position (Wo?).</p>
                <p><em>Beispiel:</em> "Ich lege das Buch auf <strong>den</strong> Tisch (Akk)." vs. "Das Buch liegt auf <strong>dem</strong> Tisch (Dat)."</p>
              </div>
            </div>

            <!-- Lecturer-Uploaded Batch Materials -->
            <div>
              <h4 class="text-sm font-bold text-primary mb-3">Batch Lecture Materials &amp; Handouts</h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                @for (mat of batchMaterials; track mat.id) {
                  <div class="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/50 flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      <span class="material-symbols-outlined text-secondary text-2xl shrink-0">
                        {{ mat.materialType === 'AUDIO' ? 'audio_file' : mat.materialType === 'VIDEO' ? 'video_library' : 'picture_as_pdf' }}
                      </span>
                      <div class="flex flex-col min-w-0">
                        <span class="text-xs font-bold text-primary truncate">{{ mat.title }}</span>
                        <span class="text-[10px] text-slate-500 truncate">{{ mat.materialType }} • {{ mat.uploadedByName || 'Lecturer' }}</span>
                      </div>
                    </div>
                    <a [href]="mat.fileUrl" target="_blank" rel="noopener" class="p-2 text-primary hover:text-secondary cursor-pointer shrink-0" title="Open material">
                      <span class="material-symbols-outlined text-xl">download</span>
                    </a>
                  </div>
                }
                @if (batchMaterials.length === 0) {
                  <div class="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/50 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                      <span class="material-symbols-outlined text-secondary text-2xl">picture_as_pdf</span>
                      <div class="flex flex-col">
                        <span class="text-xs font-bold text-primary">Modul-06-Grammatik-Regeln.pdf</span>
                        <span class="text-[10px] text-slate-400">Official Unit Worksheet</span>
                      </div>
                    </div>
                  </div>
                }
              </div>
            </div>

          </div>
        }
      </div>

    </div>
  `
})
export class LessonPlayerPageComponent implements OnInit {
  lms = inject(LmsService);
  private auth = inject(AuthService);
  route = inject(ActivatedRoute);

  get batchMaterials() {
    const user = this.auth.currentUser();
    const all = this.lms.materials();
    if (!user) return all;
    const batches = new Set([
      ...(user.assignedClassIds || []),
      ...this.lms.classes().filter((c) => c.studentIds?.includes(user.id)).map((c) => c.id)
    ]);
    const courses = new Set(user.enrolledCourseIds || []);
    if (batches.size === 0 && courses.size === 0) return all;
    const filtered = all.filter((m) => batches.has(m.classId) || courses.has(m.courseId));
    return filtered.length > 0 ? filtered : all;
  }

  activeCourseId = 'course-ger-intensive';
  activeCourseName = 'German Intensive (CEFR A1–B2)';
  currentModules: CourseModule[] = [];
  activeModule: CourseModule | null = null;
  selectedLesson: Lesson | null = null;
  isPlaying = false;

  constructor() {
    effect(() => {
      const mods = this.lms.modules();
      const courses = this.lms.courses();
      if (mods.length > 0 || courses.length > 0) {
        this.refreshCurriculumSelection();
      }
    });
  }

  get overallProgress(): number {
    if (this.currentModules.length === 0) return 0;
    const total = this.currentModules.reduce((sum, m) => sum + (m.lessons?.length || 0), 0);
    if (total === 0) return 0;
    const completed = this.currentModules.reduce(
      (sum, m) => sum + (m.lessons || []).filter((l) => this.isLessonCompleted(l)).length,
      0
    );
    return completed === 0 ? 0 : Math.max(1, Math.min(100, Math.round((completed / total) * 100)));
  }

  isLessonCompleted(les: Lesson | null): boolean {
    if (!les) return false;
    return this.lms.isLessonCompletedForStudent(les.id);
  }

  isModuleCompleted(mod: CourseModule): boolean {
    const lessons = mod.lessons || [];
    return lessons.length > 0 && lessons.every((l) => this.isLessonCompleted(l));
  }

  ngOnInit() {
    this.lms.syncAllWithBackend();
    this.route.queryParamMap.subscribe((params) => {
      const requestedCourse = params.get('courseId');
      const enrolled = this.auth.currentUser()?.enrolledCourseIds || [];
      this.activeCourseId = requestedCourse || enrolled[0] || 'course-ger-intensive';
      this.refreshCurriculumSelection();
    });
  }

  private refreshCurriculumSelection(): void {
    const course = this.lms.courses().find((c) => c.id === this.activeCourseId);
    if (course) {
      this.activeCourseName = `${course.name}${course.level ? ` (${course.level})` : ''}`;
    }
    const courseMods = this.lms.courseModules().filter((m) => m.courseId === this.activeCourseId);
    this.currentModules = courseMods.length > 0 ? courseMods : this.lms.courseModules();
    if (
      this.currentModules.length > 0 &&
      (!this.activeModule || !this.currentModules.some((m) => m.id === this.activeModule?.id))
    ) {
      this.activeModule = this.currentModules[0];
      this.selectedLesson = this.currentModules[0].lessons[0] || null;
    }
  }

  selectLesson(mod: CourseModule, les: Lesson) {
    this.activeModule = mod;
    this.selectedLesson = les;
    this.isPlaying = false;
  }

  togglePlay() {
    this.isPlaying = !this.isPlaying;
  }

  toggleModuleComplete(mod: CourseModule, completed: boolean) {
    this.lms.toggleModuleCompletion(mod.id, completed);
  }

  markComplete() {
    if (this.selectedLesson && this.activeModule) {
      const nextCompleted = !this.isLessonCompleted(this.selectedLesson);
      this.lms.toggleLessonCompletion(this.activeModule.courseId, this.activeModule.id, this.selectedLesson.id, nextCompleted);
    }
  }
}
