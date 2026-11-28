import { Component, OnInit, computed, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';
import { Quiz, QuizAttempt, QuizQuestion } from '../../core/types/academic';

@Component({
  selector: 'app-student-quizzes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col w-full pb-12 max-w-[1560px] mx-auto font-sans gap-8">
      <!-- Page Title -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-extrabold text-primary tracking-tight">Batch Assessments &amp; Quizzes</h1>
          <p class="text-sm text-on-surface-variant mt-1">
            Quizzes assigned to your batch, along with your saved history, marks, and lecturer feedback.
          </p>
        </div>
        <button
          type="button"
          (click)="refreshQuizzes()"
          class="px-4 py-2 rounded-xl border border-outline-variant bg-white hover:bg-surface-container-low text-xs font-bold text-primary inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <span class="material-symbols-outlined text-base">refresh</span>
          <span>Refresh Marks &amp; Quizzes</span>
        </button>
      </div>

      <!-- Quiz Catalog or Active Quiz Runner -->
      @if (!activeQuiz) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (quiz of visibleQuizzes(); track quiz.id) {
            @let latest = latestAttemptForQuiz(quiz.id);
            <div class="bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div>
                <div class="flex items-center justify-between gap-2 mb-4">
                  <span class="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
                    {{ quiz.questions.length }} Questions
                  </span>
                  <span class="flex items-center gap-1 text-xs font-semibold text-on-surface-variant">
                    <span class="material-symbols-outlined text-[16px]">timer</span>
                    {{ quiz.timeLimitMinutes }} Mins
                  </span>
                </div>

                @if (quiz.className || quiz.classId) {
                  <div class="mb-2">
                    <span class="px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary text-[10px] font-bold">
                      {{ quiz.className || quiz.classId }}
                    </span>
                  </div>
                }

                <h3 class="text-lg font-bold text-primary group-hover:text-secondary transition-colors mb-2">
                  {{ quiz.title }}
                </h3>
                <p class="text-xs text-on-surface-variant leading-relaxed mb-4">
                  {{ quiz.description }}
                </p>

                <!-- Student's Own Marks & Lecturer Feedback Directly On This Quiz Card -->
                @if (latest) {
                  <div class="mb-5 p-3.5 rounded-2xl border space-y-2" [ngClass]="latest.passed ? 'bg-emerald-50/70 border-emerald-200' : 'bg-amber-50/70 border-amber-200'">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-[11px] font-bold uppercase tracking-wider text-primary">
                        Your Result
                      </span>
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold" [ngClass]="latest.passed ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'">
                        {{ latest.score }}% • {{ latest.passed ? 'PASSED' : 'BELOW PASS MARK' }}
                      </span>
                    </div>
                    <div class="text-[11px] text-on-surface-variant flex items-center justify-between">
                      <span>{{ latest.correctCount ?? 0 }} / {{ latest.totalQuestions ?? quiz.questions.length }} correct</span>
                      <span>{{ latest.completedAt.split('T')[0] }}</span>
                    </div>
                    @if (latest.lecturerFeedback || latest.reviewedBy) {
                      <div class="pt-2 border-t border-outline-variant/40 text-xs">
                        <div class="text-[10px] font-bold uppercase text-secondary">Lecturer Feedback</div>
                        <p class="text-on-surface font-medium mt-0.5">
                          {{ latest.lecturerFeedback || 'Marks verified by lecturer.' }}
                        </p>
                        @if (latest.reviewedBy) {
                          <div class="text-[10px] text-on-surface-variant mt-0.5">
                            By {{ latest.reviewedBy }}@if (latest.reviewedAt) { • {{ latest.reviewedAt.split('T')[0] }} }
                          </div>
                        }
                      </div>
                    } @else {
                      <div class="pt-1.5 border-t border-outline-variant/40 text-[11px] text-on-surface-variant italic">
                        Auto-graded • Awaiting lecturer review &amp; remarks
                      </div>
                    }
                  </div>
                }
              </div>

              <div class="pt-4 border-t border-outline-variant/40 flex items-center justify-between gap-2 flex-wrap">
                <span class="text-xs text-on-surface-variant">
                  Pass Mark: <strong class="text-primary">{{ quiz.passingScore }}%</strong>
                </span>
                <div class="flex items-center gap-2">
                  @if (latest) {
                    <button (click)="openHistoryModal(latest)" class="px-3 py-2 rounded-xl border border-primary/20 bg-surface-container-low hover:bg-surface-container text-primary text-xs font-bold transition-all cursor-pointer">
                      History &amp; Feedback
                    </button>
                  }
                  <button (click)="startQuiz(quiz)" class="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-xs">
                    <span class="material-symbols-outlined text-[16px]">{{ latest ? 'replay' : 'play_arrow' }}</span>
                    <span>{{ latest ? 'Retake' : 'Start Test' }}</span>
                  </button>
                </div>
              </div>
            </div>
          }
        </div>

        <!-- Student Saved Quiz History & Feedback -->
        <div class="bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-lg font-bold text-primary">My Quiz History, Marks &amp; Lecturer Feedback</h2>
              <p class="text-xs text-on-surface-variant">
                Every quiz attempt you submit is saved here with your answers, marks, and lecturer remarks.
              </p>
            </div>
            <span class="text-xs font-bold text-primary bg-surface-container px-3 py-1 rounded-full">{{ myAttempts().length }} Attempt(s)</span>
          </div>

          @if (myAttempts().length === 0) {
            <p class="text-xs text-on-surface-variant py-4">You have not completed any batch quizzes yet.</p>
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="border-b border-outline-variant/60 text-on-surface-variant uppercase text-[11px]">
                    <th class="py-2.5 px-3">Quiz &amp; Batch</th>
                    <th class="py-2.5 px-3">Correct</th>
                    <th class="py-2.5 px-3">Marks</th>
                    <th class="py-2.5 px-3">Status</th>
                    <th class="py-2.5 px-3">Lecturer Feedback</th>
                    <th class="py-2.5 px-3">Submitted</th>
                    <th class="py-2.5 px-3">Details</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-outline-variant/40">
                  @for (att of myAttempts(); track att.id) {
                    <tr class="hover:bg-surface-container-low/50">
                      <td class="py-3 px-3">
                        <div class="font-bold text-primary">{{ att.quizTitle }}</div>
                        <div class="text-[10px] text-secondary font-semibold">{{ att.className || att.classId || 'Course Assessment' }}</div>
                      </td>
                      <td class="py-3 px-3">{{ att.correctCount ?? 0 }} / {{ att.totalQuestions ?? 0 }}</td>
                      <td class="py-3 px-3">
                        <span class="font-extrabold text-primary text-sm">{{ att.score }}%</span>
                        @if (att.lecturerAdjustedScore !== undefined) {
                          <div class="text-[10px] text-emerald-700 font-bold">Lecturer Verified</div>
                        }
                      </td>
                      <td class="py-3 px-3">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold" [ngClass]="att.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'">
                          {{ att.passed ? 'PASSED' : 'BELOW PASS MARK' }}
                        </span>
                      </td>
                      <td class="py-3 px-3 text-on-surface-variant max-w-xs">
                        <div class="font-medium text-on-surface">{{ att.lecturerFeedback || (att.reviewedAt ? 'Marks reviewed by lecturer' : 'Auto-graded (pending lecturer remarks)') }}</div>
                        @if (att.reviewedBy) {
                          <div class="text-[10px] text-secondary font-semibold">
                            Reviewed by {{ att.reviewedBy }}@if (att.reviewedAt) { • {{ att.reviewedAt.split('T')[0] }} }
                          </div>
                        }
                      </td>
                      <td class="py-3 px-3 text-slate-500">{{ att.completedAt.split('T')[0] }}</td>
                      <td class="py-3 px-3">
                        <button type="button" (click)="openHistoryModal(att)" class="px-3 py-1.5 rounded-lg bg-primary text-white text-[11px] font-bold cursor-pointer">
                          View History
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      } @else {
        <!-- Active Quiz Taking View -->
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-outline-variant/60 shadow-lg max-w-3xl mx-auto w-full flex flex-col gap-6">
          <div class="flex items-center justify-between pb-4 border-b border-outline-variant/40">
            <div>
              <span class="px-2.5 py-0.5 rounded-full bg-secondary text-white text-[10px] font-bold uppercase tracking-wider">
                Exam In Progress
              </span>
              <h2 class="text-xl font-bold text-primary mt-1">{{ activeQuiz.title }}</h2>
            </div>
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-container text-primary font-bold text-sm">
              <span class="material-symbols-outlined text-secondary">alarm</span>
              <span>{{ formatTime(remainingSeconds) }}</span>
            </div>
          </div>

          @if (!quizSubmitted) {
            <div class="flex flex-col gap-4">
              <div class="flex items-center justify-between text-xs font-bold text-on-surface-variant">
                <span>Question {{ currentQuestionIndex + 1 }} of {{ activeQuiz.questions.length }}</span>
                <span>Points: {{ currentQuestion.points || 10 }}</span>
              </div>

              <div class="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/50">
                <p class="text-sm font-semibold text-primary leading-relaxed">
                  {{ currentQuestion.questionText || currentQuestion.prompt }}
                </p>
              </div>

              <div class="space-y-2 mt-2">
                @for (opt of currentQuestion.options; track $index) {
                  <label class="flex items-center gap-3 p-3.5 rounded-xl border border-outline-variant/60 hover:bg-surface-container-low cursor-pointer transition-colors" [class.bg-surface-container]="selectedAnswers[currentQuestion.id] === $index">
                    <input
                      type="radio"
                      [name]="currentQuestion.id"
                      [value]="$index"
                      [(ngModel)]="selectedAnswers[currentQuestion.id]"
                      class="text-secondary focus:ring-secondary"
                    />
                    <span class="text-xs text-on-surface font-medium">{{ opt }}</span>
                  </label>
                }
              </div>

              <div class="flex items-center justify-between pt-6 border-t border-outline-variant/40 mt-4">
                <button
                  (click)="prevQuestion()"
                  [disabled]="currentQuestionIndex === 0"
                  class="px-4 py-2 rounded-xl text-xs font-bold text-primary border border-outline-variant disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>

                <div class="flex gap-2">
                  @if (currentQuestionIndex < activeQuiz.questions.length - 1) {
                    <button (click)="nextQuestion()" class="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container cursor-pointer">
                      Next Question
                    </button>
                  } @else {
                    <button (click)="submitQuiz()" class="px-6 py-2 rounded-xl bg-secondary text-white text-xs font-bold hover:bg-[#a01055] cursor-pointer shadow-sm">
                      Submit Exam
                    </button>
                  }
                </div>
              </div>
            </div>
          } @else {
            <div class="text-center py-8 flex flex-col items-center gap-4">
              <span class="material-symbols-outlined text-6xl" [class.text-emerald-600]="scorePercentage >= activeQuiz.passingScore" [class.text-red-500]="scorePercentage < activeQuiz.passingScore">
                {{ scorePercentage >= activeQuiz.passingScore ? 'check_circle' : 'cancel' }}
              </span>
              <h3 class="text-2xl font-bold text-primary">
                {{ scorePercentage >= activeQuiz.passingScore ? 'Assessment Passed!' : 'Assessment Submitted' }}
              </h3>
              <p class="text-sm text-on-surface-variant">
                You scored <strong class="text-primary text-lg">{{ scorePercentage }}%</strong> ({{ lastCorrectCount }}/{{ activeQuiz.questions.length }} correct • Passing mark: {{ activeQuiz.passingScore }}%)
              </p>
              <p class="text-xs text-on-surface-variant">
                Saved to your quiz history. Any updated marks or feedback from your lecturer will appear under this quiz and in your history.
              </p>
              <button (click)="exitQuiz()" class="mt-4 px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold cursor-pointer">
                Return to Assessment Catalog
              </button>
            </div>
          }
        </div>
      }

      <!-- Per-Attempt Quiz History & Lecturer Feedback Modal -->
      @if (selectedHistoryAttempt) {
        <div class="fixed inset-0 z-50 bg-primary/40 backdrop-blur-xs flex items-center justify-center p-4" (click)="selectedHistoryAttempt = null">
          <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-outline-variant/60 space-y-5" (click)="$event.stopPropagation()">
            <div class="flex items-start justify-between gap-4 border-b border-outline-variant/40 pb-4">
              <div>
                <span class="px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary text-[10px] font-bold uppercase">
                  Saved Quiz History &amp; Review
                </span>
                <h3 class="text-xl font-bold text-primary mt-1">{{ selectedHistoryAttempt.quizTitle }}</h3>
                <p class="text-xs text-on-surface-variant mt-0.5">
                  {{ selectedHistoryAttempt.className || selectedHistoryAttempt.classId || 'Course Assessment' }} • Submitted {{ selectedHistoryAttempt.completedAt.split('T')[0] }}
                </p>
              </div>
              <button type="button" (click)="selectedHistoryAttempt = null" class="p-1 text-outline hover:text-primary cursor-pointer">
                <span class="material-symbols-outlined">close</span>
              </button>
            </div>

            <!-- Student Mark & Lecturer Feedback Summary Banner -->
            <div class="p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-3 gap-4 items-center" [ngClass]="selectedHistoryAttempt.passed ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'">
              <div>
                <div class="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Final Marks</div>
                <div class="text-2xl font-extrabold text-primary">{{ selectedHistoryAttempt.score }}%</div>
                <div class="text-[11px] font-semibold" [ngClass]="selectedHistoryAttempt.passed ? 'text-emerald-700' : 'text-red-700'">
                  {{ selectedHistoryAttempt.passed ? 'PASSED' : 'BELOW PASS MARK' }} ({{ selectedHistoryAttempt.correctCount ?? 0 }}/{{ selectedHistoryAttempt.totalQuestions ?? 0 }} auto-matched)
                </div>
              </div>
              <div class="sm:col-span-2 sm:border-l border-outline-variant/40 sm:pl-4">
                <div class="text-[10px] font-bold uppercase tracking-wider text-secondary">Lecturer Marks &amp; Feedback</div>
                <p class="text-xs font-semibold text-primary mt-1">
                  {{ selectedHistoryAttempt.lecturerFeedback || (selectedHistoryAttempt.reviewedAt ? 'Marks confirmed by lecturer.' : 'Pending lecturer remarks.') }}
                </p>
                @if (selectedHistoryAttempt.reviewedBy) {
                  <div class="text-[11px] text-on-surface-variant mt-1">
                    Reviewed by <strong>{{ selectedHistoryAttempt.reviewedBy }}</strong>@if (selectedHistoryAttempt.reviewedAt) { on {{ selectedHistoryAttempt.reviewedAt.split('T')[0] }} }
                  </div>
                }
              </div>
            </div>

            <!-- Question-by-Question Answers Breakdown -->
            @if (selectedHistoryQuiz) {
              <div class="space-y-3">
                @for (q of selectedHistoryQuiz.questions; track q.id; let qi = $index) {
                  @let studentPick = selectedHistoryAttempt.answers?.[q.id];
                  @let correctPick = getCorrectOptionIndex(q);
                  <div class="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/50 space-y-2 text-xs">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-bold text-primary">Q{{ qi + 1 }}. {{ q.prompt || q.questionText }}</span>
                      @if (studentPick === correctPick) {
                        <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0">Correct</span>
                      } @else {
                        <span class="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold shrink-0">Incorrect</span>
                      }
                    </div>
                    <div class="grid grid-cols-1 gap-1.5">
                      @for (opt of q.options; track $index; let oi = $index) {
                        <div
                          class="px-3 py-1.5 rounded-lg border flex items-center justify-between"
                          [ngClass]="{
                            'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold': oi === correctPick,
                            'bg-red-50 border-red-300 text-red-800': studentPick === oi && oi !== correctPick,
                            'bg-white border-outline-variant/50': studentPick !== oi && oi !== correctPick
                          }"
                        >
                          <span>{{ opt }}</span>
                          @if (studentPick === oi) {
                            <span class="text-[10px] font-bold uppercase">Your Answer</span>
                          } @else if (oi === correctPick) {
                            <span class="text-[10px] font-bold uppercase text-emerald-700">Correct Answer</span>
                          }
                        </div>
                      }
                    </div>
                    @if (q.explanation) {
                      <div class="text-[11px] text-on-surface-variant bg-white px-3 py-2 rounded-lg border border-outline-variant/40">
                        <strong>Explanation:</strong> {{ q.explanation }}
                      </div>
                    }
                  </div>
                }
              </div>
            }

            <div class="flex justify-end pt-2 border-t border-outline-variant/40">
              <button type="button" (click)="selectedHistoryAttempt = null" class="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class StudentQuizzesPageComponent implements OnInit {
  lms = inject(LmsService);
  private auth = inject(AuthService);

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      if (user) {
        this.selectedHistoryAttempt = null;
        this.lms.loadQuizData();
      }
    });
  }

  ngOnInit(): void {
    this.lms.syncAllWithBackend();
    this.lms.loadQuizData();
  }

  activeQuiz: Quiz | null = null;
  currentQuestionIndex = 0;
  selectedAnswers: { [qId: string]: number } = {};
  remainingSeconds = 0;
  timerInterval: any;
  quizSubmitted = false;
  scorePercentage = 0;
  lastCorrectCount = 0;
  selectedHistoryAttempt: QuizAttempt | null = null;
  selectedHistoryQuiz: Quiz | null = null;

  readonly visibleQuizzes = computed(() => {
    const user = this.auth.currentUser();
    const allQuizzes = this.lms.quizzes();
    if (!user) return allQuizzes;
    const studentBatches = new Set([
      ...(user.assignedClassIds || []),
      ...this.lms.classes()
        .filter((c) => c.studentIds?.includes(user.id) || (user.studentId ? c.studentIds?.includes(user.studentId) : false))
        .map((c) => c.id)
    ]);
    const studentCourses = new Set(user.enrolledCourseIds || []);
    return allQuizzes.filter((q) => {
      if (q.classId) {
        if (studentBatches.size > 0) return studentBatches.has(q.classId);
        return studentCourses.size === 0 || studentCourses.has(q.courseId);
      }
      return studentCourses.size === 0 || studentCourses.has(q.courseId);
    });
  });

  readonly myAttempts = computed<QuizAttempt[]>(() => {
    const user = this.auth.currentUser();
    if (!user) return [];
    return this.lms.quizAttempts()
      .filter((a) => a.studentId === user.id || (user.studentId && a.studentId === user.studentId))
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  });

  get currentQuestion(): QuizQuestion {
    return this.activeQuiz!.questions[this.currentQuestionIndex];
  }

  latestAttemptForQuiz(quizId: string): QuizAttempt | null {
    return this.myAttempts().find((a) => a.quizId === quizId) || null;
  }

  refreshQuizzes(): void {
    this.lms.syncAllWithBackend();
    this.lms.loadQuizData();
  }

  openHistoryModal(attempt: QuizAttempt): void {
    this.selectedHistoryAttempt = attempt;
    this.selectedHistoryQuiz = this.lms.quizzes().find((q) => q.id === attempt.quizId) || null;
  }

  getCorrectOptionIndex(q: QuizQuestion): number {
    return typeof q.correctOptionIndex === 'number'
      ? q.correctOptionIndex
      : (q.correctAnswerIndex ?? 0);
  }

  startQuiz(quiz: Quiz) {
    this.activeQuiz = quiz;
    this.currentQuestionIndex = 0;
    this.selectedAnswers = {};
    this.quizSubmitted = false;
    this.remainingSeconds = quiz.timeLimitMinutes * 60;

    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      this.remainingSeconds--;
      if (this.remainingSeconds <= 0) {
        this.submitQuiz();
      }
    }, 1000);
  }

  nextQuestion() {
    if (this.currentQuestionIndex < this.activeQuiz!.questions.length - 1) {
      this.currentQuestionIndex++;
    }
  }

  prevQuestion() {
    if (this.currentQuestionIndex > 0) {
      this.currentQuestionIndex--;
    }
  }

  submitQuiz() {
    if (!this.activeQuiz || this.quizSubmitted) return;
    if (this.timerInterval) clearInterval(this.timerInterval);

    let correctCount = 0;
    this.activeQuiz.questions.forEach((q) => {
      const expected = this.getCorrectOptionIndex(q);
      if (Number(this.selectedAnswers[q.id]) === Number(expected)) {
        correctCount++;
      }
    });
    this.lastCorrectCount = correctCount;
    this.scorePercentage = this.activeQuiz.questions.length > 0
      ? Math.round((correctCount / this.activeQuiz.questions.length) * 100)
      : 0;
    this.quizSubmitted = true;

    this.lms.submitQuizAttempt(this.activeQuiz, this.selectedAnswers).subscribe({
      next: (saved) => {
        if (typeof saved?.score === 'number') {
          this.scorePercentage = saved.score;
          this.lastCorrectCount = saved.correctCount ?? correctCount;
        }
      },
      error: (err) => console.warn('Saved local score; backend quiz submit warning:', err?.message)
    });
  }

  exitQuiz() {
    this.activeQuiz = null;
    this.quizSubmitted = false;
  }

  formatTime(totalSec: number): string {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }
}
