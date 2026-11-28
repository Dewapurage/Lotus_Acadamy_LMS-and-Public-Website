import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-parent-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col w-full pb-12 max-w-[1560px] mx-auto font-sans gap-6">
      <!-- Linked Child Selector (shown strictly for this parent's linked students) -->
      @if (linkedWards().length > 1) {
        <div class="flex flex-wrap items-center gap-2 bg-white px-4 py-3 rounded-2xl border border-outline-variant/60 shadow-xs">
          <span class="text-xs font-bold text-on-surface-variant uppercase tracking-wider mr-2">Linked Students:</span>
          @for (ward of linkedWards(); track ward.student.id) {
            <button
              type="button"
              (click)="selectedWardId.set(ward.student.id)"
              [class.bg-primary]="activeWard()?.student?.id === ward.student.id"
              [class.text-white]="activeWard()?.student?.id === ward.student.id"
              [class.bg-surface-container-low]="activeWard()?.student?.id !== ward.student.id"
              [class.text-primary]="activeWard()?.student?.id !== ward.student.id"
              class="px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              {{ ward.student.name }} ({{ ward.student.studentId }})
            </button>
          }
        </div>
      }

      @if (!activeWard()) {
        <div class="bg-white rounded-3xl p-8 border border-outline-variant/60 shadow-xs text-center space-y-2">
          <span class="material-symbols-outlined text-4xl text-secondary">family_restroom</span>
          <h2 class="text-xl font-bold text-primary">No Students Linked to This Guardian Account</h2>
          <p class="text-xs text-on-surface-variant max-w-md mx-auto">
            Only students explicitly linked to <strong>{{ auth.currentUser()?.email }}</strong> during registration are displayed here. Contact the Academic Registrar to link a student.
          </p>
        </div>
      } @else {
        <!-- Guardian Welcome Header -->
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-outline-variant/60 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">
              Guardian &amp; Sponsor Portal
            </span>
            <h1 class="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight mt-1">
              Student Progress: {{ activeWard()!.student.name }}
            </h1>
            <p class="text-xs text-on-surface-variant mt-1">
              Student ID: <strong class="text-primary">{{ activeWard()!.student.studentId }}</strong>
              • Email: <strong class="text-primary">{{ activeWard()!.student.email }}</strong>
              @if (activeWard()!.student.enrolledCourses?.length) {
                • Enrolled: <strong class="text-secondary">{{ activeWard()!.student.enrolledCourses.join(', ') }}</strong>
              }
            </p>
          </div>

          <div class="flex flex-col md:text-right bg-surface-container-low p-3.5 rounded-2xl border border-outline-variant/50">
            <span class="text-xs font-bold text-primary">{{ auth.currentUser()?.name }}</span>
            <span class="text-[11px] text-on-surface-variant">{{ auth.currentUser()?.email }}</span>
            <span class="text-[10px] text-emerald-700 font-semibold mt-0.5">
              Linked Children: {{ linkedWards().length }} • Contact: {{ auth.currentUser()?.phone || 'Verified' }}
            </span>
          </div>
        </div>

        <!-- Academic Standing KPIs -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
              <span>Verified Attendance</span>
              <span class="material-symbols-outlined text-emerald-600">fact_check</span>
            </div>
            <div class="my-3">
              <span class="text-3xl font-extrabold text-emerald-700">{{ activeWard()!.academicOverview.attendanceRate }}%</span>
              <span class="text-xs text-slate-400 block mt-0.5">Minimum Required: 80%</span>
            </div>
            <span class="text-[11px] font-bold" [ngClass]="activeWard()!.academicOverview.attendanceRate >= 80 ? 'text-emerald-700' : 'text-red-600'">
              {{ activeWard()!.academicOverview.attendanceRate >= 80 ? 'Compliant for Exams' : 'Attendance Warning' }}
            </span>
          </div>

          <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
              <span>Overall Marks Average</span>
              <span class="material-symbols-outlined text-secondary">workspace_premium</span>
            </div>
            <div class="my-3">
              <span class="text-3xl font-extrabold text-primary">{{ activeWard()!.academicOverview.overallGrade }}%</span>
              <span class="text-xs text-secondary font-bold block mt-0.5">Grade: {{ activeWard()!.academicOverview.letterGrade }}</span>
            </div>
            <span class="text-[11px] font-bold text-primary">Assignments &amp; Quizzes</span>
          </div>

          <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
              <span>Quizzes Completed</span>
              <span class="material-symbols-outlined text-amber-500">quiz</span>
            </div>
            <div class="my-3">
              <span class="text-3xl font-extrabold text-amber-600">{{ activeWard()!.quizAttempts.length }}</span>
              <span class="text-xs text-slate-400 block mt-0.5">Recorded Batch Assessments</span>
            </div>
            <span class="text-[11px] font-bold text-amber-600">Live Backend Scores</span>
          </div>

          <div class="bg-white rounded-2xl p-5 border border-outline-variant/60 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between text-xs text-on-surface-variant font-medium">
              <span>Tuition Status</span>
              <span class="material-symbols-outlined text-blue-600">receipt_long</span>
            </div>
            <div class="my-3">
              <span class="text-3xl font-extrabold text-primary">{{ activeWard()!.financialLedger.paymentStatus }}</span>
              <span class="text-xs text-slate-400 block mt-0.5">Enrolled Courses: {{ activeWard()!.academicOverview.enrolledCoursesCount }}</span>
            </div>
            <span class="text-[11px] font-bold text-blue-600">Balance: LKR {{ activeWard()!.financialLedger.outstandingBalanceLkr }}</span>
          </div>
        </div>

        <!-- Detail Panels: Quiz Marks & Assignment Marks -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Quiz Scores & Lecturer Remarks -->
          <div class="bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs flex flex-col gap-4">
            <div class="flex items-center justify-between pb-3 border-b border-outline-variant/40">
              <h3 class="text-base font-bold text-primary">Batch Quiz Marks &amp; Lecturer Remarks</h3>
              <span class="text-xs text-secondary font-bold">{{ activeWard()!.quizAttempts.length }} Attempt(s)</span>
            </div>

            @if (activeWard()!.quizAttempts.length === 0) {
              <p class="text-xs text-on-surface-variant py-4">No quiz attempts recorded yet for {{ activeWard()!.student.name }}.</p>
            } @else {
              <div class="divide-y divide-outline-variant/40">
                @for (att of activeWard()!.quizAttempts; track att.id) {
                  <div class="py-3 flex flex-col gap-1">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold text-primary">{{ att.quizTitle }}</span>
                      <span class="text-xs font-extrabold" [ngClass]="att.passed ? 'text-emerald-700' : 'text-red-600'">
                        {{ att.score }}% ({{ att.passed ? 'Passed' : 'Needs Improvement' }})
                      </span>
                    </div>
                    @if (att.lecturerFeedback) {
                      <p class="text-xs text-on-surface-variant italic">"{{ att.lecturerFeedback }}"</p>
                    }
                    <span class="text-[10px] text-slate-400">
                      Correct: {{ att.correctCount ?? 0 }}/{{ att.totalQuestions ?? 0 }} • {{ att.completedAt.split('T')[0] }}
                    </span>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Assignment Submissions & Attendance History -->
          <div class="bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs flex flex-col gap-4">
            <div class="flex items-center justify-between pb-3 border-b border-outline-variant/40">
              <h3 class="text-base font-bold text-primary">Assignment Evaluations &amp; Attendance</h3>
              <span class="text-xs text-on-surface-variant font-medium">Latest Records</span>
            </div>

            @if (activeWard()!.recentSubmissions.length === 0 && activeWard()!.attendanceHistory.length === 0) {
              <p class="text-xs text-on-surface-variant py-4">No assignment grades or attendance logs recorded yet.</p>
            } @else {
              <div class="divide-y divide-outline-variant/40">
                @for (sub of activeWard()!.recentSubmissions; track sub.id) {
                  <div class="py-3 flex flex-col gap-1">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold text-primary">{{ sub.assignmentTitle || 'Course Assignment' }}</span>
                      <span class="text-xs font-bold text-emerald-700">
                        {{ sub.status === 'graded' ? (sub.marksAwarded + ' / 100') : 'Pending Grading' }}
                      </span>
                    </div>
                    @if (sub.feedbackComment) {
                      <p class="text-xs text-on-surface-variant italic leading-relaxed">"{{ sub.feedbackComment }}"</p>
                    }
                    <span class="text-[10px] text-slate-400">Evaluated by {{ sub.gradedBy || 'Faculty Examiner' }}</span>
                  </div>
                }
                @for (att of activeWard()!.attendanceHistory.slice(0, 4); track att.id) {
                  <div class="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <span class="font-semibold text-primary">{{ att.sessionTopic }}</span>
                      <span class="text-[10px] text-slate-400 block">{{ att.className }} • {{ att.date }}</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
                      [ngClass]="att.status === 'present' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'">
                      {{ att.status }}
                    </span>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class ParentDashboardComponent implements OnInit {
  auth = inject(AuthService);
  lms = inject(LmsService);
  private api = inject(ApiService);

  selectedWardId = signal<string>('');
  private backendWards = signal<any[] | null>(null);

  readonly linkedWards = computed(() => {
    const backend = this.backendWards();
    if (backend) return backend;

    const parent = this.auth.currentUser();
    if (!parent) return [];

    const allUsers = this.auth.usersList();
    const explicitIds = new Set(parent.linkedStudentIds || []);
    const matchedStudents = allUsers.filter(
      (u) =>
        u.role === 'student' &&
        (explicitIds.has(u.id) ||
          (u.studentId && explicitIds.has(u.studentId)) ||
          (u.guardianEmail &&
            (u.guardianEmail.toLowerCase() === parent.email.toLowerCase() ||
              (parent.personalEmail && u.guardianEmail.toLowerCase() === parent.personalEmail.toLowerCase()))))
    );

    return matchedStudents
      .map((stu) => {
        const attendance = this.lms.attendanceRecords().filter((a) => a.studentId === stu.id || a.studentId === stu.studentId);
        const submissions = this.lms.submissions().filter((s) => s.studentId === stu.id || s.studentId === stu.studentId);
        const quizAttempts = this.lms.quizAttempts().filter((q) => q.studentId === stu.id || q.studentId === stu.studentId);

        const total = attendance.length;
        const present = attendance.filter((a) => a.status === 'present' || a.status === 'late').length;
        const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 100;

        const subScores = submissions.filter((s) => typeof s.marksAwarded === 'number').map((s) => s.marksAwarded!);
        const qScores = quizAttempts.map((q) => q.score);
        const allScores = [...subScores, ...qScores];
        const overallGrade = allScores.length > 0 ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;
        const letterGrade = allScores.length === 0 ? 'N/A' : overallGrade >= 85 ? 'A' : overallGrade >= 70 ? 'B' : overallGrade >= 50 ? 'C' : 'F';

        return {
          student: {
            id: stu.id,
            name: stu.name,
            studentId: stu.studentId || stu.id,
            email: stu.email,
            enrolledCourses: (stu.enrolledCourseIds || []).map((cid) => this.lms.courses().find((c) => c.id === cid)?.name).filter(Boolean)
          },
          academicOverview: {
            attendanceRate,
            overallGrade,
            letterGrade,
            enrolledCoursesCount: stu.enrolledCourseIds?.length || 0,
            completedQuizzesCount: quizAttempts.length
          },
          attendanceHistory: attendance,
          recentSubmissions: submissions,
          quizAttempts,
          financialLedger: {
            outstandingBalanceLkr: 0,
            paymentStatus: 'Cleared'
          }
        };
      });
  });

  readonly activeWard = computed(() => {
    const wards = this.linkedWards();
    if (wards.length === 0) return null;
    const picked = this.selectedWardId();
    return wards.find((w: any) => w.student.id === picked) || wards[0];
  });

  constructor() {
    effect(() => {
      const parent = this.auth.currentUser();
      const key = parent?.id || parent?.email;
      if (key) {
        this.fetchBackendWards(key);
      }
    });
  }

  ngOnInit(): void {
    const parent = this.auth.currentUser();
    const key = parent?.id || parent?.email;
    if (key) {
      this.fetchBackendWards(key);
    }
  }

  private fetchBackendWards(parentKey: string): void {
    this.api.getParentWardOverview(parentKey).subscribe({
      next: (res) => {
        if (res?.linkedStudents) {
          this.backendWards.set(res.linkedStudents);
        }
      },
      error: (err) => console.warn('Parent ward endpoint fallback to local sync:', err?.message)
    });
  }
}
