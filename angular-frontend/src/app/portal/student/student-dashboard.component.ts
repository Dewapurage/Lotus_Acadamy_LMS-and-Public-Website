import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LmsService } from '../../core/services/lms.service';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="flex flex-col w-full pb-16 max-w-7xl mx-auto font-sans">
      
      <!-- Subtle ambient top gradient glow -->
      <div class="relative w-full flex flex-col gap-6">

        <!-- TOP WELCOME & ACADEMIC BANNER WITH IMMERSIVE CONTEXT -->
        <section class="relative w-full rounded-2xl overflow-hidden bg-primary shadow-xl">
          <!-- Background Graphic & Image Overlay -->
          <div class="absolute inset-0 z-0 opacity-25 mix-blend-luminosity">
            <img 
              alt="Lotus Academy Modern Collaborative Language Laboratory" 
              class="w-full h-full object-cover object-center" 
              src="/assets/images/language-lab.png"
              (error)="onImgErr($event)"
            />
          </div>
          <div class="absolute inset-0 z-0 bg-gradient-to-r from-primary via-primary/95 to-primary-container/85"></div>

          <!-- Content Grid -->
          <div class="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6">
            <!-- Student Salutation & Path Identification -->
            <div class="flex flex-col gap-2 max-w-2xl">
              <div class="flex flex-wrap items-center gap-2">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-white font-label-sm text-xs uppercase tracking-wider font-bold shadow-sm">
                  <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                  Spring 2025 Intake
                </span>
                <span class="inline-flex items-center px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-slate-200 font-label-sm text-xs tracking-wide">
                  Target: Goethe-Zertifikat B1 &amp; Medical Track
                </span>
                <span class="inline-flex items-center px-2.5 py-1 rounded-full bg-tertiary-container text-tertiary-fixed font-label-sm text-xs font-mono font-bold">
                  ID: {{ studentMatriculationId }}
                </span>
              </div>
              
              <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mt-2">
                Guten Tag, {{ studentFirstName }}! <span class="inline-block transform hover:rotate-12 transition-transform duration-300 origin-bottom-right">👋</span>
              </h1>
              
              <p class="text-base sm:text-lg text-slate-300 leading-relaxed mt-1">
                Welcome back to your academic terminal. Today's focus is interactive verbal drilling and structural case prepositions.
              </p>
            </div>

            <!-- Next Live Session Spotlight Card -->
            <div class="w-full xl:w-auto xl:min-w-[420px] rounded-2xl bg-white/10 backdrop-blur-md p-5 shadow-inner border border-white/10 flex flex-col gap-3">
              <div class="flex items-center justify-between">
                <span class="inline-flex items-center gap-1.5 text-secondary-fixed font-label-md text-xs uppercase tracking-wider font-bold">
                  <span class="material-symbols-outlined text-base text-secondary animate-pulse">sensors</span>
                  Upcoming Live Session
                </span>
                <span class="px-2 py-0.5 rounded bg-white/20 text-white font-label-sm text-xs font-semibold">
                  {{ nextLiveSessionTiming }}
                </span>
              </div>

              <div class="flex flex-col">
                <h3 class="font-title-sm text-base text-white font-bold line-clamp-1">
                  Akkusativ vs. Dativ Prepositions (Wechselpräpositionen)
                </h3>
                <span class="font-body-sm text-xs text-slate-300 flex items-center gap-1 mt-1">
                  <span class="material-symbols-outlined text-sm text-secondary-fixed">school</span>
                  Herr Lukas Weber, M.A. (Aluthgama Lab 03 &amp; Zoom)
                </span>
              </div>

              <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1">
                <a 
                  routerLink="/portal/student/live" 
                  class="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-secondary text-white font-semibold text-xs rounded-xl shadow-md hover:bg-secondary-container hover:text-on-secondary-container transition-all duration-200 group no-underline"
                >
                  <span class="material-symbols-outlined text-lg group-hover:scale-110 transition-transform">videocam</span>
                  <span>Join Zoom Classroom</span>
                </a>
                <a 
                  (click)="downloadHandout()" 
                  class="w-full sm:w-auto inline-flex items-center justify-center gap-1 px-3 py-2.5 bg-white/15 hover:bg-white/25 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer" 
                  title="Download Lesson Handout"
                >
                  <span class="material-symbols-outlined text-base">picture_as_pdf</span>
                  <span>Handout</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <!-- KEY METRICS & PROGRESS AT A GLANCE (4 STAT CARDS) -->
        <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          <!-- Metric 1: Overall Syllabus Completion -->
          <div class="bg-surface-container-lowest rounded-2xl p-5 shadow-xs border border-outline-variant/60 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div class="flex items-start justify-between">
              <div class="flex flex-col">
                <span class="font-label-md text-xs text-on-surface-variant uppercase tracking-wider font-semibold">Course Progress</span>
                <div class="flex items-baseline gap-1 mt-1.5">
                  <span class="text-3xl font-extrabold text-primary">{{ overallCourseProgress }}%</span>
                  <span class="text-xs text-outline font-medium">completed</span>
                </div>
              </div>
              <div class="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary">
                <span class="material-symbols-outlined text-xl">account_tree</span>
              </div>
            </div>
            
            <div class="mt-4 flex flex-col gap-1.5">
              <div class="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                <div class="h-full bg-secondary rounded-full transition-all duration-500" [style.width.%]="overallCourseProgress"></div>
              </div>
              <div class="flex justify-between items-center text-xs text-outline font-medium">
                <span>{{ completedModulesCount }} of {{ totalModulesCount }} Modules</span>
                <span class="text-secondary font-bold">{{ remainingModulesCount }} Left</span>
              </div>
            </div>
          </div>

          <!-- Metric 2: Attendance Rate -->
          <div class="bg-surface-container-lowest rounded-2xl p-5 shadow-xs border border-outline-variant/60 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div class="flex items-start justify-between">
              <div class="flex flex-col">
                <span class="font-label-md text-xs text-on-surface-variant uppercase tracking-wider font-semibold">Attendance Rate</span>
                <div class="flex items-baseline gap-1 mt-1.5">
                  <span class="text-3xl font-extrabold text-tertiary-container">{{ attendanceSummary.percentage }}%</span>
                  <span class="text-xs text-on-tertiary-container font-semibold">{{ attendanceSummary.total > 0 ? 'Present' : 'No Records' }}</span>
                </div>
              </div>
              <div class="w-10 h-10 rounded-xl bg-tertiary-fixed-dim/30 flex items-center justify-center text-tertiary-container">
                <span class="material-symbols-outlined text-xl">verified_user</span>
              </div>
            </div>
            
            <div class="mt-4 flex items-center justify-between pt-1">
              <span class="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-tertiary-fixed-dim/30 text-on-tertiary-fixed-variant font-bold">
                <span class="w-1.5 h-1.5 rounded-full bg-on-tertiary-container"></span>
                Exam Qualified
              </span>
              <span class="text-xs text-outline font-medium">Min. 80% Required</span>
            </div>
          </div>

          <!-- Metric 3: Academic Benchmarks -->
          <div class="bg-surface-container-lowest rounded-2xl p-5 shadow-xs border border-outline-variant/60 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div class="flex items-start justify-between">
              <div class="flex flex-col">
                <span class="font-label-md text-xs text-on-surface-variant uppercase tracking-wider font-semibold">Assignments &amp; Quizzes</span>
                <div class="flex items-baseline gap-1 mt-1.5">
                  <span class="text-3xl font-extrabold text-primary">{{ averageGradeScore }}<span class="text-lg font-semibold text-outline">/100</span></span>
                </div>
              </div>
              <div class="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary">
                <span class="material-symbols-outlined text-xl">military_tech</span>
              </div>
            </div>
            
            <div class="mt-4 flex items-center justify-between pt-1">
              <span class="inline-flex items-center gap-1 text-xs text-secondary font-bold">
                <span class="material-symbols-outlined text-sm">trending_up</span> {{ evaluatedItemsCount }} Evaluated
              </span>
              <span class="text-xs text-outline font-medium">{{ gradeStandingLabel }}</span>
            </div>
          </div>

          <!-- Metric 4: Deadlines & Tasks -->
          <div class="bg-surface-container-lowest rounded-2xl p-5 shadow-xs border border-outline-variant/60 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div class="flex items-start justify-between">
              <div class="flex flex-col">
                <span class="font-label-md text-xs text-on-surface-variant uppercase tracking-wider font-semibold">Pending Action Items</span>
                <div class="flex items-baseline gap-1 mt-1.5">
                  <span class="text-3xl font-extrabold text-secondary">{{ pendingActionItemsCount }}</span>
                  <span class="text-xs text-outline font-medium">pending</span>
                </div>
              </div>
              <div class="w-10 h-10 rounded-xl bg-secondary-fixed/40 flex items-center justify-center text-secondary">
                <span class="material-symbols-outlined text-xl">pending_actions</span>
              </div>
            </div>
            
            <div class="mt-4 flex items-center justify-between pt-1">
              <span class="text-xs text-error font-bold flex items-center gap-1">
                <span class="material-symbols-outlined text-sm">alarm</span> {{ pendingActionItemsCount }} awaiting completion
              </span>
              <a routerLink="/portal/student/assignments" class="text-xs text-primary hover:text-secondary font-bold transition-colors">Review →</a>
            </div>
          </div>
        </section>

        <!-- 2-COLUMN MAIN CONTENT PLANE (8 OF 12 COLS LEFT, 4 COLS RIGHT) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          <!-- LEFT COLUMN: CORE COURSEWARE & SCHEDULE (8 Cols) -->
          <div class="lg:col-span-8 flex flex-col gap-6">
            
            <!-- SECTION: CURRENT ACTIVE MODULES ("CONTINUE LEARNING") -->
            <div class="bg-surface-container-lowest rounded-2xl p-6 shadow-xs border border-outline-variant/60 flex flex-col gap-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span class="text-xs font-bold text-secondary uppercase tracking-wider">Self-Paced Learning</span>
                  <h2 class="text-xl font-bold text-primary">Continue Active Modules</h2>
                </div>
                <a routerLink="/portal/student/courses" class="text-xs font-bold text-primary hover:text-secondary flex items-center gap-1 transition-colors">
                  <span>View Full Syllabus ({{ totalModulesCount }} Units)</span>
                  <span class="material-symbols-outlined text-sm">arrow_forward</span>
                </a>
              </div>

              <!-- Module Cards Grid -->
              <div class="flex flex-col gap-3.5">
                @for (mod of studentModules; track mod.id) {
                  <div class="group bg-surface-container-low/70 hover:bg-surface-container-low rounded-2xl p-4 transition-all duration-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-outline-variant/40">
                    <div class="flex items-start gap-3.5 flex-1 min-w-0">
                      <div class="w-12 h-12 rounded-xl bg-primary-container text-white flex items-center justify-center shrink-0 shadow-xs">
                        <span class="material-symbols-outlined text-2xl">{{ isModuleCompleted(mod) ? 'task_alt' : 'menu_book' }}</span>
                      </div>
                      <div class="flex flex-col min-w-0 flex-1">
                        <div class="flex items-center gap-2 flex-wrap">
                          <span class="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[10px] font-bold uppercase">Module {{ mod.moduleNumber }}</span>
                          <span class="text-xs text-outline font-medium">{{ mod.lessons.length }} Lessons • {{ mod.estimatedHours }}h</span>
                        </div>
                        <h3 class="text-sm font-bold text-primary mt-1 group-hover:text-secondary transition-colors truncate">
                          {{ mod.title }}
                        </h3>
                        <div class="flex items-center gap-3 mt-1.5">
                          <div class="w-32 h-1.5 rounded-full bg-surface-container overflow-hidden">
                            <div class="h-full bg-on-tertiary-container rounded-full transition-all" [style.width.%]="getModuleProgressPercent(mod)"></div>
                          </div>
                          <span class="text-xs text-on-surface-variant font-semibold">{{ getModuleProgressPercent(mod) }}% Complete</span>
                        </div>
                      </div>
                    </div>
                    <div class="flex items-center gap-2 w-full md:w-auto shrink-0">
                      <label class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-outline-variant/60 bg-white text-xs font-semibold text-primary cursor-pointer">
                        <input
                          type="checkbox"
                          [checked]="isModuleCompleted(mod)"
                          (change)="toggleModuleComplete(mod, $any($event.target).checked)"
                          class="rounded border-outline-variant text-secondary focus:ring-secondary cursor-pointer"
                        />
                        <span>Completed</span>
                      </label>
                      <a routerLink="/portal/student/lesson" [queryParams]="{ courseId: mod.courseId }" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary-container text-xs font-bold transition-colors shadow-xs no-underline">
                        <span class="material-symbols-outlined text-base">play_circle</span>
                        <span>Open Module</span>
                      </a>
                    </div>
                  </div>
                } @empty {
                  <div class="p-6 rounded-2xl border border-dashed border-outline-variant text-center text-xs text-outline">
                    No active course modules loaded yet.
                  </div>
                }
              </div>
            </div>

            <!-- SECTION: TIMETABLE & UPCOMING INTERACTIVE SCHEDULE -->
            <div class="bg-surface-container-lowest rounded-2xl p-6 shadow-xs border border-outline-variant/60 flex flex-col gap-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span class="text-xs font-bold text-secondary uppercase tracking-wider">Weekly Rhythm</span>
                  <h2 class="text-xl font-bold text-primary">Upcoming Live Classes &amp; Clinics</h2>
                </div>
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant text-xs font-medium">
                    Timezone: Sri Lanka (SLST / UTC+5:30)
                  </span>
                </div>
              </div>

              <!-- Schedule Timeline Feed -->
              <div class="flex flex-col gap-3">
                <!-- Event 1: Today -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-surface-container-high/40 gap-3 border border-outline-variant/40">
                  <div class="flex items-center gap-4">
                    <div class="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-primary text-white text-center shrink-0 shadow-xs">
                      <span class="text-[10px] uppercase font-bold tracking-wider leading-none">Tue</span>
                      <span class="text-lg font-extrabold leading-none mt-1">21</span>
                    </div>
                    <div class="flex flex-col">
                      <div class="flex items-center gap-2">
                        <span class="text-xs text-secondary font-bold">4:30 PM – 6:00 PM SLST</span>
                        <span class="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-secondary/15 text-secondary">Today</span>
                      </div>
                      <h4 class="text-sm font-bold text-primary mt-0.5">Live Grammar Workshop: Dativ &amp; Akkusativ Mastery</h4>
                      <span class="text-xs text-outline">Language Lab Room 204 &amp; Zoom Broadcast • Instructor: Herr Lukas Weber</span>
                    </div>
                  </div>
                  <span class="inline-flex items-center gap-1.5 text-secondary text-xs font-bold self-end sm:self-center">
                    <span class="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
                    In 45 Mins
                  </span>
                </div>

                <!-- Event 2: Thursday -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-surface-container-low hover:bg-surface-container-high/30 transition-colors gap-3 border border-outline-variant/30">
                  <div class="flex items-center gap-4">
                    <div class="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-surface-container text-on-surface text-center shrink-0">
                      <span class="text-[10px] uppercase font-bold text-outline leading-none">Thu</span>
                      <span class="text-lg font-extrabold leading-none mt-1">23</span>
                    </div>
                    <div class="flex flex-col">
                      <span class="text-xs text-outline font-semibold">5:00 PM – 6:15 PM SLST</span>
                      <h4 class="text-sm font-bold text-primary mt-0.5">Audio Lingua Pronunciation Clinic: Fluent Intonation</h4>
                      <span class="text-xs text-outline">Online Interactive Speech Lab • Small Group Breakouts</span>
                    </div>
                  </div>
                  <button (click)="addToCalendar()" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary text-xs font-semibold transition-colors self-end sm:self-center cursor-pointer">
                    <span class="material-symbols-outlined text-sm">calendar_add_on</span>
                    <span>Add to GCal</span>
                  </button>
                </div>

                <!-- Event 3: Saturday -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-surface-container-low hover:bg-surface-container-high/30 transition-colors gap-3 border border-outline-variant/30">
                  <div class="flex items-center gap-4">
                    <div class="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-surface-container text-on-surface text-center shrink-0">
                      <span class="text-[10px] uppercase font-bold text-outline leading-none">Sat</span>
                      <span class="text-lg font-extrabold leading-none mt-1">25</span>
                    </div>
                    <div class="flex flex-col">
                      <span class="text-xs text-outline font-semibold">10:00 AM – 12:30 PM SLST</span>
                      <h4 class="text-sm font-bold text-primary mt-0.5">CEFR Diagnostic Mock Exam #2 (Reading &amp; Listening)</h4>
                      <span class="text-xs text-outline">Academy Main Exam Hall A • Proctored Remote Option Available</span>
                    </div>
                  </div>
                  <span class="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-xs font-bold self-end sm:self-center">
                    Mandatory Assessment
                  </span>
                </div>
              </div>
            </div>

            <!-- SECTION: FOUR-PILLAR LANGUAGE MASTERY (CEFR A1.2 RADAR) -->
            <div class="bg-surface-container-lowest rounded-2xl p-6 shadow-xs border border-outline-variant/60 flex flex-col gap-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span class="text-xs font-bold text-secondary uppercase tracking-wider">CEFR A1.2 Competency Breakdown</span>
                  <h2 class="text-xl font-bold text-primary">Four-Pillar Language Mastery</h2>
                </div>
                <span class="text-xs text-on-tertiary-container bg-tertiary-fixed-dim/30 px-3 py-1 rounded-full font-bold">
                  Current Tier: Strong Intermediate A1
                </span>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                <!-- Listening (Hören) -->
                <div class="p-4 rounded-xl bg-surface-container-low flex flex-col gap-2 border border-outline-variant/30">
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-bold uppercase text-outline">Hören (Listening)</span>
                    <span class="text-xs font-bold text-primary">92%</span>
                  </div>
                  <div class="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div class="h-full bg-on-tertiary-container rounded-full" style="width: 92%"></div>
                  </div>
                  <span class="text-[11px] text-on-surface-variant mt-1 leading-snug">Exceptional dialect comprehension</span>
                </div>

                <!-- Reading (Lesen) -->
                <div class="p-4 rounded-xl bg-surface-container-low flex flex-col gap-2 border border-outline-variant/30">
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-bold uppercase text-outline">Lesen (Reading)</span>
                    <span class="text-xs font-bold text-primary">88%</span>
                  </div>
                  <div class="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div class="h-full bg-on-tertiary-container rounded-full" style="width: 88%"></div>
                  </div>
                  <span class="text-[11px] text-on-surface-variant mt-1 leading-snug">Strong skimming &amp; scanning skills</span>
                </div>

                <!-- Writing (Schreiben) -->
                <div class="p-4 rounded-xl bg-surface-container-low flex flex-col gap-2 border border-outline-variant/30">
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-bold uppercase text-outline">Schreiben (Writing)</span>
                    <span class="text-xs font-bold text-secondary">80%</span>
                  </div>
                  <div class="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div class="h-full bg-secondary rounded-full" style="width: 80%"></div>
                  </div>
                  <span class="text-[11px] text-on-surface-variant mt-1 leading-snug">Review dative articles agreement</span>
                </div>

                <!-- Speaking (Sprechen) -->
                <div class="p-4 rounded-xl bg-surface-container-low flex flex-col gap-2 border border-outline-variant/30">
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-bold uppercase text-outline">Sprechen (Speaking)</span>
                    <span class="text-xs font-bold text-secondary">84%</span>
                  </div>
                  <div class="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div class="h-full bg-secondary rounded-full" style="width: 84%"></div>
                  </div>
                  <span class="text-[11px] text-on-surface-variant mt-1 leading-snug">Audio clinic recommended for umlauts</span>
                </div>
              </div>
            </div>

          </div>

          <!-- RIGHT COLUMN: ACTION CENTER, VAULT & TUTOR DESK (4 Cols) -->
          <div class="lg:col-span-4 flex flex-col gap-6" id="action-center">
            
            <!-- DEADLINES & TEST REGISTRY CARD -->
            <div class="bg-surface-container-lowest rounded-2xl p-6 shadow-xs border border-outline-variant/60 flex flex-col gap-4">
              <div class="flex items-center justify-between">
                <div>
                  <span class="text-xs font-bold text-secondary uppercase tracking-wider">Action Center</span>
                  <h3 class="text-lg font-bold text-primary">Deadlines &amp; Tests</h3>
                </div>
                <span class="material-symbols-outlined text-outline">event_upcoming</span>
              </div>

              <!-- Pending Deadlines List -->
              <div class="flex flex-col gap-3">
                @for (asg of pendingAssignmentsList; track asg.id) {
                  <div class="p-3.5 rounded-xl bg-surface-container-low flex flex-col gap-1.5 border border-outline-variant/40">
                    <div class="flex items-center justify-between">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-secondary-fixed text-on-secondary-fixed">
                        {{ asg.category || 'Assignment' }}
                      </span>
                      <span class="text-xs text-error font-bold flex items-center gap-1">
                        <span class="material-symbols-outlined text-xs">schedule</span> {{ asg.dueDateTime | date:'MMM d, h:mm a' }}
                      </span>
                    </div>
                    <h4 class="text-xs font-bold text-primary leading-snug">
                      {{ asg.title }}
                    </h4>
                    <div class="flex items-center justify-between text-outline text-xs pt-1">
                      <span class="flex items-center gap-1">
                        <span class="w-2 h-2 rounded-full bg-amber-500"></span> Pending Submission
                      </span>
                      <a routerLink="/portal/student/assignments" class="text-secondary hover:underline text-xs font-bold">Submit Solution →</a>
                    </div>
                  </div>
                }

                @for (quiz of pendingQuizzesList; track quiz.id) {
                  <div class="p-4 rounded-xl bg-primary-container text-white flex flex-col gap-1.5 shadow-xs">
                    <div class="flex items-center justify-between">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-secondary text-white">
                        Pending Quiz
                      </span>
                      <span class="text-xs text-secondary-fixed font-bold">
                        {{ $any(quiz).durationMinutes || quiz.timeLimitMinutes || 15 }} Mins
                      </span>
                    </div>
                    <h4 class="text-sm font-bold text-white mt-0.5">
                      {{ quiz.title }}
                    </h4>
                    <p class="text-xs text-slate-300">
                      {{ quiz.description || 'Complete quiz assessment from database syllabus.' }}
                    </p>
                    <div class="pt-1 flex justify-between items-center text-slate-300 text-xs">
                      <span>Pass Requirement: {{ quiz.passingScore }}%</span>
                      <a routerLink="/portal/student/quizzes" class="text-secondary-container hover:text-white font-bold underline">Attempt Quiz</a>
                    </div>
                  </div>
                }

                @if (pendingActionItemsCount === 0) {
                  <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center">
                    All assigned tasks and quizzes in the database are completed!
                  </div>
                }
              </div>

              <!-- Add Personal Reminder / Event Button -->
              <button (click)="openAddEventModal()" class="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 border-dashed border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary text-xs font-bold transition-colors cursor-pointer">
                <span class="material-symbols-outlined text-base">add_circle</span>
                <span>+ Add Personal Study Event / Reminder</span>
              </button>
            </div>

            <!-- QUICK ACADEMIC VAULT & REPOSITORIES -->
            <div class="bg-surface-container-lowest rounded-2xl p-6 shadow-xs border border-outline-variant/60 flex flex-col gap-4">
              <div class="flex items-center justify-between">
                <h3 class="text-base font-bold text-primary">Academic Vault</h3>
                <span class="material-symbols-outlined text-primary text-xl">folder_zip</span>
              </div>
              <div class="flex flex-col gap-2">
                <a (click)="downloadResource('A1_Handbook.pdf')" class="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-container-low transition-colors group cursor-pointer">
                  <div class="w-9 h-9 rounded-lg bg-error-container text-error flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-lg">download</span>
                  </div>
                  <div class="flex flex-col min-w-0">
                    <span class="text-xs text-primary font-bold group-hover:text-secondary transition-colors truncate">
                      German A1 Handbook &amp; Syllabus (PDF)
                    </span>
                    <span class="text-[11px] text-outline">Updated Spring 2025 • 8.4 MB</span>
                  </div>
                </a>

                <a routerLink="/portal/student/lesson" class="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-container-low transition-colors group">
                  <div class="w-9 h-9 rounded-lg bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-lg">mic</span>
                  </div>
                  <div class="flex flex-col min-w-0">
                    <span class="text-xs text-primary font-bold group-hover:text-secondary transition-colors truncate">
                      Lotus Audio Lingua Lab Station
                    </span>
                    <span class="text-[11px] text-outline">Native audio dialogs &amp; exercises</span>
                  </div>
                </a>

                <a routerLink="/portal/student/quizzes" class="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-container-low transition-colors group">
                  <div class="w-9 h-9 rounded-lg bg-tertiary-fixed-dim/30 text-tertiary-container flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-lg">library_books</span>
                  </div>
                  <div class="flex flex-col min-w-0">
                    <span class="text-xs text-primary font-bold group-hover:text-secondary transition-colors truncate">
                      Goethe &amp; TELC Mock Paper Vault
                    </span>
                    <span class="text-[11px] text-outline">12 Model tests with solutions</span>
                  </div>
                </a>
              </div>
            </div>

            <!-- TUTOR & ACADEMIC HELP DESK SPOTLIGHT -->
            <div class="bg-surface-container-lowest rounded-2xl p-6 shadow-xs border border-outline-variant/60 flex flex-col gap-4">
              <div class="flex items-center justify-between">
                <h3 class="text-base font-bold text-primary">Faculty Support</h3>
                <span class="material-symbols-outlined text-outline">support</span>
              </div>
              
              <!-- Lead Lecturer Info Card -->
              <div class="p-3 rounded-xl bg-surface-container-low flex items-center gap-3 border border-outline-variant/30">
                <div class="relative w-12 h-12 rounded-full overflow-hidden bg-primary-container shrink-0 border border-slate-200">
                  <img 
                    class="w-full h-full object-cover" 
                    alt="Herr Lukas Weber" 
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"
                  />
                </div>
                <div class="flex flex-col min-w-0 flex-1">
                  <span class="text-xs font-bold text-primary truncate">Herr Lukas Weber, M.A.</span>
                  <span class="text-[11px] text-outline truncate">Lead Lecturer • DaF Specialist</span>
                  <div class="flex items-center gap-1.5 mt-0.5">
                    <span class="w-2 h-2 rounded-full bg-on-tertiary-container"></span>
                    <span class="text-[11px] text-on-tertiary-container font-semibold">Available for Q&amp;A</span>
                  </div>
                </div>
              </div>

              <a 
                routerLink="/portal/student/live" 
                class="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-primary text-white hover:bg-primary-container text-xs font-bold transition-colors shadow-xs no-underline"
              >
                <span class="material-symbols-outlined text-base">forum</span>
                <span>Ask Tutor a Question</span>
              </a>

              <!-- Aluthgama Academy Registrar / WhatsApp Desk Hotline -->
              <div class="p-3.5 rounded-xl bg-tertiary-container text-tertiary-fixed flex flex-col gap-1 shadow-xs">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] uppercase font-bold text-tertiary-fixed-dim">Aluthgama IT &amp; Academic Desk</span>
                  <span class="material-symbols-outlined text-base text-tertiary-fixed">chat</span>
                </div>
                <div class="flex items-center justify-between pt-1">
                  <span class="text-sm font-bold text-white">+94 77 565 6700</span>
                  <a 
                    href="https://wa.me/94775656700" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    class="px-2.5 py-1 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold hover:bg-white transition-colors"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  `
})
export class StudentDashboardComponent {
  auth = inject(AuthService);
  lms = inject(LmsService);

  ngOnInit(): void {
    this.lms.syncAllWithBackend();
  }

  get studentFirstName(): string {
    const full = this.auth.currentUser()?.name || 'Student';
    return full.split(' ')[0] || 'Student';
  }

  get enrolledCourses() {
    const enrolled = new Set(this.auth.currentUser()?.enrolledCourseIds || []);
    return this.lms.courses().filter((c) => enrolled.size === 0 || enrolled.has(c.id));
  }

  get studentModules() {
    const enrolledIds = new Set(this.enrolledCourses.map((c) => c.id));
    return this.lms.modules().filter((m) => enrolledIds.size === 0 || enrolledIds.has(m.courseId));
  }

  isModuleCompleted(mod: any): boolean {
    const lessons = mod?.lessons || [];
    return lessons.length > 0 && lessons.every((l: any) => this.lms.isLessonCompletedForStudent(l.id));
  }

  getModuleProgressPercent(mod: any): number {
    const lessons = mod?.lessons || [];
    if (lessons.length === 0) return 0;
    const done = lessons.filter((l: any) => this.lms.isLessonCompletedForStudent(l.id)).length;
    return done === 0 ? 0 : Math.max(1, Math.min(100, Math.round((done / lessons.length) * 100)));
  }

  toggleModuleComplete(mod: any, completed: boolean): void {
    this.lms.toggleModuleCompletion(mod.id, completed);
  }

  get totalModulesCount(): number {
    return this.studentModules.length;
  }

  get completedModulesCount(): number {
    return this.studentModules.filter(
      (m) => (m.lessons || []).length > 0 && m.lessons.every((l) => this.lms.isLessonCompletedForStudent(l.id))
    ).length;
  }

  get remainingModulesCount(): number {
    return Math.max(0, this.totalModulesCount - this.completedModulesCount);
  }

  get overallCourseProgress(): number {
    const enrolled = this.enrolledCourses.map((c) => c.id);
    return this.lms.getStudentOverallCourseProgress(enrolled);
  }

  get attendanceSummary() {
    return this.lms.currentStudentAttendanceSummary();
  }

  get evaluatedScores(): number[] {
    const user = this.auth.currentUser();
    const subs = this.lms.submissions().filter(
      (s) => (!user || s.studentId === user.id || s.studentId === user.studentId) && typeof s.grade === 'number'
    );
    const attempts = this.lms.quizAttempts().filter(
      (qa) => !user || qa.studentId === user.id || qa.studentId === user.studentId
    );
    return [...subs.map((s) => Number(s.grade)), ...attempts.map((a) => Number(a.score))];
  }

  get evaluatedItemsCount(): number {
    return this.evaluatedScores.length;
  }

  get averageGradeScore(): number {
    const scores = this.evaluatedScores;
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((sum, n) => sum + n, 0) / scores.length);
  }

  get gradeStandingLabel(): string {
    const score = this.averageGradeScore;
    if (this.evaluatedItemsCount === 0) return 'No graded items yet';
    if (score >= 85) return 'Grade: Distinction (A)';
    if (score >= 70) return 'Grade: Merit (B)';
    if (score >= 50) return 'Grade: Pass (C)';
    return 'Needs Improvement';
  }

  get pendingAssignmentsList() {
    const user = this.auth.currentUser();
    const submittedIds = new Set(
      this.lms.submissions()
        .filter((s) => !user || s.studentId === user.id || s.studentId === user.studentId || s.studentUserId === user.id)
        .map((s) => s.assignmentId)
    );
    return this.lms.getAssignmentsForStudent(user).filter((a) => !submittedIds.has(a.id));
  }

  get pendingQuizzesList() {
    const user = this.auth.currentUser();
    const enrolled = new Set(user?.enrolledCourseIds || []);
    const attemptedIds = new Set(
      this.lms.quizAttempts()
        .filter((qa) => !user || qa.studentId === user.id || qa.studentId === user.studentId)
        .map((qa) => qa.quizId)
    );
    return this.lms.quizzes().filter(
      (q) => (enrolled.size === 0 || !q.courseId || enrolled.has(q.courseId)) && !attemptedIds.has(q.id)
    );
  }

  get pendingActionItemsCount(): number {
    return this.pendingAssignmentsList.length + this.pendingQuizzesList.length;
  }

  get nextLiveSessionTiming(): string {
    const enrolled = new Set(this.auth.currentUser()?.enrolledCourseIds || []);
    const cls = this.lms.classes().find((cl) => enrolled.size === 0 || enrolled.has(cl.courseId));
    return cls?.scheduleDescription || 'Check Class Timetable';
  }

  get studentMatriculationId(): string {
    const student = this.auth.currentUser();
    return student?.studentId || 'LA-2025-8841';
  }

  onImgErr(e: any): void {
    e.target.src = 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80';
  }

  downloadHandout(): void {
    alert('Downloading Lesson 06 Handout: Wechselpräpositionen_Grammar_Syllabus.pdf');
  }

  downloadResource(filename: string): void {
    alert(`Downloading ${filename} from Lotus Academy Academic Repository.`);
  }

  addToCalendar(): void {
    alert('Calendar event (.ics) dispatched to your connected Google Calendar.');
  }

  openAddEventModal(): void {
    const title = prompt('Enter Personal Study Reminder title:');
    if (title) {
      alert(`Reminder "${title}" scheduled on your personal study planner.`);
    }
  }
}
