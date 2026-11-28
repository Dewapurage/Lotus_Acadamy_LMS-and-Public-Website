import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';

interface AttendanceCourseCard {
  id: string;
  gradientClass: string;
  icon: string;
  title: string;
  subtitle: string;
  score: string;
  gradeBadge: string;
  progressWidth: string;
  actionText: string;
  isDarkText?: boolean;
}

@Component({
  selector: 'app-student-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="flex flex-col w-full pb-16 max-w-7xl mx-auto font-sans">
      
      <!-- TOP BAR (Date, Action + Button, Search, Profile) -->
      <div class="pt-2 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/50 mb-6">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">Attendance &amp; Grades</h1>
          <p class="text-xs font-bold text-secondary mt-1">October 24th, 2025 · Academic Term A2</p>
        </div>

        <div class="flex items-center gap-4">
          <!-- Search input -->
          <div class="relative hidden md:block">
            <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg">search</span>
            <input 
              [(ngModel)]="searchKeyword"
              placeholder="Search records..." 
              type="text"
              class="pl-10 pr-4 py-2.5 bg-white border border-outline-variant/60 shadow-xs rounded-2xl text-xs font-medium text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary/20 w-52 sm:w-60 outline-none"
            />
          </div>

          <!-- Dark Navy '+' Action Button (Request Absence) -->
          <button 
            (click)="isExcuseModalOpen = true"
            aria-label="Request absence or submit record" 
            class="w-11 h-11 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20 hover:bg-primary-container transition-transform active:scale-95 cursor-pointer" 
            title="Request Absence or Submit Leave Slip"
          >
            <span class="material-symbols-outlined text-2xl">add</span>
          </button>

          <!-- Notification Bell -->
          <button 
            aria-label="Notifications" 
            class="w-11 h-11 rounded-2xl bg-white border border-outline-variant/60 flex items-center justify-center text-on-surface-variant hover:text-primary shadow-xs transition-colors relative cursor-pointer"
          >
            <span class="material-symbols-outlined text-[20px]">notifications</span>
            <span class="w-2 h-2 rounded-full bg-secondary absolute top-3 right-3 ring-2 ring-white"></span>
          </button>

          <!-- Student Profile Badge -->
          <div class="flex items-center gap-3 pl-2 border-l border-outline-variant/60">
            <div class="text-right hidden sm:block">
              <p class="text-xs font-bold text-primary leading-none">{{ currentStudentName }}</p>
              <p class="text-[11px] font-semibold text-secondary mt-1">German Intensive • A1–B2</p>
            </div>
            <img 
              alt="Dinesh Silva" 
              class="w-10 h-10 rounded-2xl object-cover ring-2 ring-secondary/20 shadow-xs" 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
              (error)="onImgErr($event)"
            />
          </div>
        </div>
      </div>

      <!-- MAIN CONTENT 2-COLUMN GRID (Matching Stitch Reference Layout Exactly) -->
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        <!-- LEFT COLUMN: COURSE PERFORMANCE CARDS (5 Cols on XL) -->
        <section class="xl:col-span-5 flex flex-col gap-4">
          <!-- Section Header with Pagination & Indicator Dots -->
          <div class="flex items-center justify-between pb-1">
            <div class="flex items-center gap-3">
              <span class="text-base font-bold text-primary">Course Performance</span>
              <div class="flex items-center gap-1.5 text-outline">
                <button aria-label="Previous courses" (click)="prevPage()" class="w-6 h-6 rounded-full hover:bg-slate-200 flex items-center justify-center text-xs transition-colors cursor-pointer">
                  <span class="material-symbols-outlined text-[14px]">chevron_left</span>
                </button>
                <button aria-label="Next courses" (click)="nextPage()" class="w-6 h-6 rounded-full hover:bg-slate-200 flex items-center justify-center text-xs transition-colors cursor-pointer">
                  <span class="material-symbols-outlined text-[14px]">chevron_right</span>
                </button>
              </div>
            </div>
            
            <!-- Pagination Indicator Dots -->
            <div class="flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full" [ngClass]="currentPage === 0 ? 'bg-primary' : 'bg-slate-300'"></span>
              <span class="w-2.5 h-2.5 rounded-full" [ngClass]="currentPage === 1 ? 'bg-primary' : 'bg-slate-300'"></span>
            </div>
          </div>

          <!-- PERFORMANCE CARDS LIST -->
          @for (card of displayCards; track card.id) {
            <div 
              class="relative rounded-[28px] p-6 shadow-lg flex flex-col justify-between transition-transform hover:-translate-y-0.5 duration-200"
              [ngClass]="card.gradientClass"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="flex items-start gap-4">
                  <div 
                    class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border"
                    [ngClass]="card.isDarkText ? 'bg-black/10 border-black/10 text-slate-900' : 'bg-white/20 border-white/20 text-white'"
                  >
                    <span class="material-symbols-outlined text-2xl">{{ card.icon }}</span>
                  </div>
                  <div>
                    <h2 
                      class="text-base font-bold tracking-tight leading-snug"
                      [ngClass]="card.isDarkText ? 'text-slate-900' : 'text-white'"
                    >
                      {{ card.title }}
                    </h2>
                    <p 
                      class="text-xs mt-1"
                      [ngClass]="card.isDarkText ? 'text-slate-800/80' : 'text-white/90'"
                    >
                      {{ card.subtitle }}
                    </p>
                  </div>
                </div>

                <!-- Badge Pill -->
                <div class="bg-white text-slate-900 rounded-2xl px-3 py-2 text-center min-w-[58px] shadow-xs shrink-0">
                  <div class="text-base font-extrabold leading-none">{{ card.score }}</div>
                  <div class="text-[10px] font-semibold text-slate-400 mt-0.5">{{ card.gradeBadge }}</div>
                </div>
              </div>

              <!-- Slider Bar & Action -->
              <div class="mt-6 flex items-center justify-between gap-4">
                <div 
                  class="flex-1 h-1.5 rounded-full overflow-hidden"
                  [ngClass]="card.isDarkText ? 'bg-black/15' : 'bg-white/25'"
                >
                  <div 
                    class="h-full rounded-full"
                    [ngClass]="card.isDarkText ? 'bg-slate-900' : 'bg-white'"
                    [style.width]="card.progressWidth"
                  ></div>
                </div>
                <button 
                  (click)="viewCourseDetails(card)" 
                  class="text-xs font-bold tracking-wide hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                  [ngClass]="card.isDarkText ? 'text-slate-900' : 'text-white'"
                >
                  <span>{{ card.actionText }}</span>
                  <span class="text-sm">→</span>
                </button>
              </div>
            </div>
          }

        </section>

        <!-- RIGHT COLUMN: METRICS & WEEKLY ATTENDANCE REGISTER (7 Cols on XL) -->
        <section class="xl:col-span-7 flex flex-col gap-8">
          
          <!-- TOP SECTION: PERFORMANCE SUMMARY / OVERALL METRICS -->
          <div class="flex flex-col gap-4">
            <div class="flex items-center justify-between">
              <h2 class="text-base font-bold text-primary">Overall Metrics</h2>
              <span class="text-xs font-bold px-3 py-1 rounded-full" [ngClass]="attendanceSummary.compliant ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'">
                {{ attendanceSummary.total > 0 ? (attendanceSummary.compliant ? '80% Policy: Exam Qualified' : '80% Policy: Below Minimum') + ' (' + attendanceSummary.percentage + '%)' : '0 Attendance Sessions Recorded' }}
              </span>
            </div>

            <div class="bg-white rounded-[32px] p-6 shadow-xs border border-outline-variant/60 flex flex-col gap-5">
              
              <!-- Metric Row 1: Attendance Rate -->
              <div class="flex items-center justify-between gap-4 py-1">
                <div class="flex items-center gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500 shrink-0">
                    <span class="material-symbols-outlined text-2xl">check_circle</span>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-primary leading-snug">Total Attendance Rate</h3>
                    <p class="text-xs text-outline mt-0.5 line-clamp-1">{{ attendanceSummary.present + attendanceSummary.late }} of {{ attendanceSummary.total }} lectures attended (Min. 80% needed)</p>
                  </div>
                </div>
                <div class="relative w-12 h-12 shrink-0 flex items-center justify-center">
                  <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path class="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="3"></path>
                    <path class="text-rose-500" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" [attr.stroke-dasharray]="attendanceSummary.percentage + ', 100'" stroke-linecap="round" stroke-width="3"></path>
                  </svg>
                  <span class="absolute text-[11px] font-bold text-slate-700">{{ attendanceSummary.percentage }}%</span>
                </div>
              </div>

              <div class="h-px bg-slate-100 w-full"></div>

              <!-- Metric Row 2: Academic GPA -->
              <div class="flex items-center justify-between gap-4 py-1">
                <div class="flex items-center gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                    <span class="material-symbols-outlined text-2xl">school</span>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-primary leading-snug">Cumulative GPA Score</h3>
                    <p class="text-xs text-outline mt-0.5 line-clamp-1">Rank 3 of 28 • Cohort Top 5%</p>
                  </div>
                </div>
                <div class="relative w-12 h-12 shrink-0 flex items-center justify-center">
                  <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path class="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="3"></path>
                    <path class="text-blue-600" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-dasharray="92, 100" stroke-linecap="round" stroke-width="3"></path>
                  </svg>
                  <span class="absolute text-[11px] font-bold text-slate-700">92%</span>
                </div>
              </div>

              <div class="h-px bg-slate-100 w-full"></div>

              <!-- Metric Row 3: Passed Assessments -->
              <div class="flex items-center justify-between gap-4 py-1">
                <div class="flex items-center gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                    <span class="material-symbols-outlined text-2xl">quiz</span>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-primary leading-snug">Tests &amp; Oral Drills</h3>
                    <p class="text-xs text-outline mt-0.5 line-clamp-1">14 of 15 modular drills passed</p>
                  </div>
                </div>
                <div class="relative w-12 h-12 shrink-0 flex items-center justify-center">
                  <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path class="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="3"></path>
                    <path class="text-purple-600" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-dasharray="93, 100" stroke-linecap="round" stroke-width="3"></path>
                  </svg>
                  <span class="absolute text-[11px] font-bold text-slate-700">93%</span>
                </div>
              </div>

            </div>
          </div>

          <!-- BOTTOM SECTION: WEEKLY ATTENDANCE REGISTER (Planning style Gantt) -->
          <div class="flex flex-col gap-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <h2 class="text-base font-bold text-primary">Attendance Tracking</h2>
                <div class="flex items-center gap-1 text-outline">
                  <button aria-label="Previous week" class="w-5 h-5 rounded-full hover:bg-slate-200 flex items-center justify-center text-xs">
                    <span class="material-symbols-outlined text-[13px]">chevron_left</span>
                  </button>
                  <button aria-label="Next week" class="w-5 h-5 rounded-full hover:bg-slate-200 flex items-center justify-center text-xs">
                    <span class="material-symbols-outlined text-[13px]">chevron_right</span>
                  </button>
                </div>
              </div>

              <!-- Schedule Tabs -->
              <div class="flex items-center gap-4 text-xs font-semibold">
                <span class="text-primary border-b-2 border-primary pb-0.5 cursor-pointer font-bold">This week</span>
                <span class="text-slate-400 hover:text-slate-600 cursor-pointer">Next week</span>
                <span class="text-slate-400 hover:text-slate-600 cursor-pointer">This Month</span>
                <span class="text-slate-400 hover:text-slate-600 cursor-pointer hidden sm:inline">This Year</span>
              </div>
            </div>

            <!-- Timeline Grid Container -->
            <div class="bg-white rounded-[32px] p-6 shadow-xs border border-outline-variant/60 flex flex-col gap-4">
              <!-- Day Column Headers -->
              <div class="grid grid-cols-6 text-center text-xs font-bold text-slate-400 pb-2 border-b border-slate-100">
                <div>M</div>
                <div>T</div>
                <div>W</div>
                <div>Th</div>
                <div>Fr</div>
                <div>Sa</div>
              </div>

              <!-- Gantt Timeline Bars -->
              <div class="relative py-2 flex flex-col gap-4 text-[10px] text-slate-300">
                <!-- Background Column Guides -->
                <div class="grid grid-cols-6 h-full absolute inset-0 pointer-events-none opacity-40">
                  <div class="border-r border-slate-100"></div>
                  <div class="border-r border-slate-100"></div>
                  <div class="border-r border-slate-100"></div>
                  <div class="border-r border-slate-100"></div>
                  <div class="border-r border-slate-100"></div>
                  <div></div>
                </div>

                <!-- Row 1: Green Bar (Grammar Session - Attended) -->
                <div class="relative h-6 flex items-center">
                  <div class="absolute left-[16%] w-[34%] h-2.5 rounded-full bg-emerald-400/90 shadow-xs flex items-center justify-end pr-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-white"></span>
                  </div>
                </div>

                <!-- Row 2: Yellow Extended Bar with Note -->
                <div class="relative h-9 flex items-center">
                  <div class="absolute left-[10%] w-[85%] h-2.5 rounded-full bg-amber-400 shadow-xs"></div>
                  <div class="absolute left-[45%] -translate-x-1/2 -top-1 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-2xl shadow-md border border-slate-200 text-slate-800 text-[11px] font-semibold flex items-center gap-1.5 z-10 whitespace-nowrap">
                    <span class="material-symbols-outlined text-[14px] text-emerald-600">verified</span>
                    <span>100% Present in Week 07 Live Sessions</span>
                  </div>
                </div>

                <!-- Row 3: Purple Bar (Phonetics Lab) -->
                <div class="relative h-6 flex items-center">
                  <div class="absolute left-[50%] w-[33%] h-2.5 rounded-full bg-purple-400"></div>
                </div>

                <!-- Row 4: Coral Bar (Excused Session) -->
                <div class="relative h-6 flex items-center">
                  <div class="absolute left-[66%] w-[16%] h-2 rounded-full bg-rose-400/60" title="Excused Absence"></div>
                </div>
              </div>

              <!-- Footer Certificate & Legal Verification CTA -->
              <div class="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div class="flex items-center gap-2 text-slate-600">
                  <span class="material-symbols-outlined text-emerald-600 text-base">verified_user</span>
                  <span>German Embassy Visa Compliance: <strong>Approved</strong></span>
                </div>
                <a 
                  routerLink="/portal/student/certificates" 
                  class="text-secondary font-bold hover:underline flex items-center gap-1 no-underline"
                >
                  <span>Download Verified CEFR Certificate</span>
                  <span class="material-symbols-outlined text-sm">arrow_forward</span>
                </a>
              </div>
            </div>
          </div>

        </section>

      </div>

      <!-- Submit Excuse Modal -->
      @if (isExcuseModalOpen) {
        <div class="fixed inset-0 z-50 bg-primary/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-outline-variant/60 flex flex-col gap-5">
            <div class="flex items-start justify-between">
              <div>
                <span class="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold uppercase">
                  Academic Registrar
                </span>
                <h3 class="text-xl font-bold text-primary mt-2">Submit Absence Excuse Slip</h3>
                <p class="text-xs text-outline mt-0.5">Applies for 80% mandatory attendance policy calculation</p>
              </div>
              <button (click)="isExcuseModalOpen = false" class="p-1 rounded-full text-outline hover:text-primary cursor-pointer">
                <span class="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            <div class="space-y-4">
              <div>
                <label class="block text-xs font-semibold text-primary mb-1">Missed Session / Date</label>
                <input type="date" class="w-full px-3 py-2 bg-surface-container-low text-xs rounded-xl border border-outline-variant/60 outline-none" />
              </div>

              <div>
                <label class="block text-xs font-semibold text-primary mb-1">Reason for Absence</label>
                <select class="w-full px-3 py-2 bg-surface-container-low text-xs rounded-xl border border-outline-variant/60 outline-none">
                  <option>Medical Emergency / Illness (Doctor's Note Attached)</option>
                  <option>Official Academy / Hospital Duty</option>
                  <option>Family Bereavement / Unforeseen Circumstance</option>
                  <option>Visa / Embassy Interview Appointment</option>
                </select>
              </div>

              <div class="border-2 border-dashed border-outline-variant hover:border-primary rounded-2xl p-5 text-center flex flex-col items-center justify-center gap-2 bg-surface-container-low transition-colors cursor-pointer">
                <span class="material-symbols-outlined text-3xl text-primary">attach_file</span>
                <span class="text-xs font-bold text-primary">Upload Medical Certificate or Letter</span>
                <span class="text-[11px] text-outline">PDF or JPEG (Max 10MB)</span>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/40">
              <button (click)="isExcuseModalOpen = false" class="px-4 py-2 text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer">
                Cancel
              </button>
              <button (click)="submitExcuseSlip()" class="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container shadow-xs cursor-pointer">
                Submit for Approval
              </button>
            </div>
          </div>
        </div>
      }

    </div>
  `
})
export class StudentAttendanceComponent {
  auth = inject(AuthService);
  lms = inject(LmsService);

  searchKeyword = '';
  currentPage = 0;
  isExcuseModalOpen = false;

  ngOnInit(): void {
    this.lms.syncAllWithBackend();
  }

  get attendanceSummary() {
    return this.lms.currentStudentAttendanceSummary();
  }

  get averageGradePercent(): number {
    const user = this.auth.currentUser();
    const subs = this.lms.submissions().filter(
      (s) => (!user || s.studentId === user.id || s.studentId === user.studentId) && typeof s.grade === 'number'
    );
    const attempts = this.lms.quizAttempts().filter(
      (qa) => !user || qa.studentId === user.id || qa.studentId === user.studentId
    );
    const scores = [...subs.map((s) => Number(s.grade)), ...attempts.map((a) => Number(a.score))];
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((sum, n) => sum + n, 0) / scores.length);
  }

  get cards(): AttendanceCourseCard[] {
    const user = this.auth.currentUser();
    const enrolled = new Set(user?.enrolledCourseIds || []);
    const records = this.lms.attendanceRecords().filter(
      (r) => !user || r.studentId === user.id || r.studentId === user.studentId
    );
    const courses = this.lms.courses().filter((c) => enrolled.size === 0 || enrolled.has(c.id));
    const classes = this.lms.classes();
    const gradients = [
      'bg-gradient-to-r from-blue-600 to-blue-500 shadow-blue-500/20 text-white',
      'bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-purple-500/20 text-white',
      'bg-gradient-to-r from-amber-400 to-yellow-500 shadow-amber-400/20 text-slate-900',
      'bg-gradient-to-r from-rose-500 to-red-500 shadow-rose-500/20 text-white',
    ];

    return courses.map((course, idx) => {
      const courseClassIds = new Set(classes.filter((cl) => cl.courseId === course.id).map((cl) => cl.id));
      const courseAtt = records.filter((r) => (r as any).courseId === course.id || courseClassIds.has(r.classId));
      const present = courseAtt.filter((r) => r.status === 'present' || r.status === 'late').length;
      const pct = courseAtt.length > 0 ? Math.round((present / courseAtt.length) * 100) : 0;
      const courseProgress = this.lms.getCourseProgressPercent(course.id);
      const grad = gradients[idx % gradients.length];
      return {
        id: course.id,
        gradientClass: grad,
        icon: idx === 2 ? 'verified' : 'menu_book',
        title: course.name,
        subtitle:
          courseAtt.length > 0
            ? `Attendance: ${pct}% • ${present}/${courseAtt.length} Recorded Sessions`
            : `No attendance sessions recorded yet • Progress: ${courseProgress}%`,
        score: courseAtt.length > 0 ? `${pct}%` : `${courseProgress}%`,
        gradeBadge: courseAtt.length === 0 ? 'No Sessions' : pct >= 80 ? '80% Compliant' : 'Below 80%',
        progressWidth: `${courseAtt.length > 0 ? pct : courseProgress}%`,
        actionText: 'View Details',
        isDarkText: idx % gradients.length === 2,
      };
    });
  }

  get displayCards(): AttendanceCourseCard[] {
    if (!this.searchKeyword.trim()) return this.cards;
    const q = this.searchKeyword.toLowerCase().trim();
    return this.cards.filter(c => c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q));
  }

  get currentStudentName(): string {
    return this.auth.currentUser()?.name || 'Student';
  }

  prevPage(): void {
    this.currentPage = Math.max(0, this.currentPage - 1);
  }

  nextPage(): void {
    this.currentPage = Math.min(1, this.currentPage + 1);
  }

  viewCourseDetails(card: AttendanceCourseCard): void {
    alert(`Course record: ${card.title}\n${card.subtitle}\nStatus: ${card.gradeBadge}`);
  }

  submitExcuseSlip(): void {
    alert('Excuse slip submitted to Registrar Office for review and attendance adjustment.');
    this.isExcuseModalOpen = false;
  }

  onImgErr(e: any): void {
    e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';
  }
}

export { StudentAttendanceComponent as StudentAttendancePageComponent };
