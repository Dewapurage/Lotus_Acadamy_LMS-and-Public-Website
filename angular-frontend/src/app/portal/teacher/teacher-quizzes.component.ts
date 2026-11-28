import { Component, OnInit, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';
import { Quiz, QuizAttempt, QuizQuestion, BatchMaterial } from '../../core/types/academic';

@Component({
  selector: 'app-teacher-quizzes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col gap-6 max-w-[1560px] mx-auto pb-12 font-sans">
      <!-- Page Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">Batch Materials, Quizzes &amp; Marks Review</h1>
          <p class="text-xs sm:text-sm text-on-surface-variant mt-1">
            Publish lecture materials and quizzes to a specific batch, and review each student's answers and marks.
          </p>
        </div>

        <!-- Batch Scope Filter -->
        <div class="flex flex-col gap-1 min-w-[260px]">
          <label class="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Target Batch / Cohort</label>
          <select
            [(ngModel)]="selectedClassId"
            class="px-3.5 py-2.5 rounded-xl bg-white border border-outline-variant text-xs font-semibold text-primary focus:ring-2 focus:ring-primary/20 outline-none"
          >
            <option value="">All My Batches</option>
            @for (cls of availableClasses; track cls.id) {
              <option [value]="cls.id">{{ cls.name }} ({{ cls.code }})</option>
            }
          </select>
        </div>
      </div>

      <!-- Status Toast -->
      @if (statusMessage) {
        <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-lg">check_circle</span>
            <span>{{ statusMessage }}</span>
          </div>
          <button type="button" (click)="statusMessage = ''" class="text-emerald-700 hover:text-emerald-900 font-bold">Dismiss</button>
        </div>
      }

      <!-- Navigation Tabs -->
      <div class="flex flex-wrap gap-2 border-b border-outline-variant/60 pb-3">
        <button
          type="button"
          (click)="activeTab = 'materials'"
          [class.bg-primary]="activeTab === 'materials'"
          [class.text-white]="activeTab === 'materials'"
          [class.bg-white]="activeTab !== 'materials'"
          [class.text-primary]="activeTab !== 'materials'"
          class="px-4 py-2 rounded-xl text-xs font-bold border border-outline-variant/60 transition-all cursor-pointer flex items-center gap-2"
        >
          <span class="material-symbols-outlined text-base">folder_open</span>
          <span>Lecture Materials ({{ filteredMaterials.length }})</span>
        </button>

        <button
          type="button"
          (click)="activeTab = 'quizzes'"
          [class.bg-primary]="activeTab === 'quizzes'"
          [class.text-white]="activeTab === 'quizzes'"
          [class.bg-white]="activeTab !== 'quizzes'"
          [class.text-primary]="activeTab !== 'quizzes'"
          class="px-4 py-2 rounded-xl text-xs font-bold border border-outline-variant/60 transition-all cursor-pointer flex items-center gap-2"
        >
          <span class="material-symbols-outlined text-base">quiz</span>
          <span>Batch Quizzes ({{ filteredQuizzes.length }})</span>
        </button>

        <button
          type="button"
          (click)="activeTab = 'review'"
          [class.bg-primary]="activeTab === 'review'"
          [class.text-white]="activeTab === 'review'"
          [class.bg-white]="activeTab !== 'review'"
          [class.text-primary]="activeTab !== 'review'"
          class="px-4 py-2 rounded-xl text-xs font-bold border border-outline-variant/60 transition-all cursor-pointer flex items-center gap-2"
        >
          <span class="material-symbols-outlined text-base">fact_check</span>
          <span>Student Quiz Answers &amp; Marks ({{ filteredAttempts.length }})</span>
        </button>
      </div>

      <!-- TAB 1: UPLOAD & MANAGE BATCH LECTURE MATERIALS -->
      @if (activeTab === 'materials') {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-5 bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs space-y-4">
            <h2 class="text-lg font-bold text-primary">Upload Lecture Material to Batch</h2>

            <div>
              <label class="block text-xs font-bold text-primary mb-1">Batch / Cohort *</label>
              <select [(ngModel)]="materialForm.classId" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-xs text-on-surface">
                @for (cls of availableClasses; track cls.id) {
                  <option [value]="cls.id">{{ cls.name }} ({{ cls.code }})</option>
                }
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-primary mb-1">Material Title *</label>
              <input type="text" [(ngModel)]="materialForm.title" placeholder="e.g. Week 04 Grammar Slides & Audio" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-xs" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-primary mb-1">Format</label>
                <select [(ngModel)]="materialForm.materialType" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-xs">
                  <option value="PDF">PDF Handout</option>
                  <option value="VIDEO">Video Recording</option>
                  <option value="AUDIO">Audio Drill</option>
                  <option value="SLIDES">Slide Deck</option>
                  <option value="LINK">External Resource</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-primary mb-1">Attach File (optional)</label>
                <input type="file" (change)="onMaterialFileSelected($event)" class="w-full text-[11px] text-on-surface-variant py-1.5" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-primary mb-1">Material URL or File Reference *</label>
              <input type="text" [(ngModel)]="materialForm.fileUrl" placeholder="https://... or uploaded file reference" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-xs" />
            </div>

            <div>
              <label class="block text-xs font-bold text-primary mb-1">Study Notes / Description</label>
              <textarea [(ngModel)]="materialForm.description" rows="2" placeholder="Instructions for students in this batch..." class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-xs"></textarea>
            </div>

            <button
              type="button"
              (click)="publishMaterial()"
              [disabled]="!materialForm.classId || !materialForm.title || !materialForm.fileUrl"
              class="w-full py-2.5 rounded-xl bg-secondary hover:bg-[#a01055] disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition-all"
            >
              Publish Material to Batch
            </button>
          </div>

          <div class="lg:col-span-7 bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs space-y-4">
            <h2 class="text-lg font-bold text-primary">Published Batch Materials</h2>
            @if (filteredMaterials.length === 0) {
              <p class="text-xs text-on-surface-variant py-6 text-center">No lecture materials uploaded for this batch yet.</p>
            } @else {
              <div class="space-y-3">
                @for (mat of filteredMaterials; track mat.id) {
                  <div class="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/50 flex items-start justify-between gap-4">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2 mb-1">
                        <span class="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">{{ mat.materialType }}</span>
                        <span class="text-[11px] font-semibold text-secondary truncate">{{ mat.className || mat.classId }}</span>
                      </div>
                      <h3 class="text-sm font-bold text-primary">{{ mat.title }}</h3>
                      @if (mat.description) {
                        <p class="text-xs text-on-surface-variant mt-0.5">{{ mat.description }}</p>
                      }
                      <div class="text-[11px] text-slate-500 mt-1.5 flex flex-wrap gap-3">
                        <span>Uploaded by {{ mat.uploadedByName || 'Lecturer' }}</span>
                        <span>•</span>
                        <span>{{ mat.uploadedAt.split('T')[0] }}</span>
                      </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                      <a [href]="mat.fileUrl" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg bg-white border border-outline-variant text-xs font-bold text-primary hover:bg-surface-container no-underline">
                        Open
                      </a>
                      <button type="button" (click)="deleteMaterial(mat.id)" class="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer" title="Delete material">
                        <span class="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      }

      <!-- TAB 2: CREATE & UPLOAD BATCH QUIZZES -->
      @if (activeTab === 'quizzes') {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-7 bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-bold text-primary">Create &amp; Upload Batch Quiz</h2>
              <button type="button" (click)="showJsonImport = !showJsonImport" class="text-xs font-bold text-secondary hover:underline cursor-pointer">
                {{ showJsonImport ? 'Use Question Builder' : 'Import Questions JSON' }}
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-primary mb-1">Target Batch *</label>
                <select [(ngModel)]="quizForm.classId" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-xs">
                  @for (cls of availableClasses; track cls.id) {
                    <option [value]="cls.id">{{ cls.name }} ({{ cls.code }})</option>
                  }
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-primary mb-1">Quiz Title *</label>
                <input type="text" [(ngModel)]="quizForm.title" placeholder="e.g. Modul 06 Prepositions Checkpoint" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-xs" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="sm:col-span-1">
                <label class="block text-xs font-bold text-primary mb-1">Time Limit (mins)</label>
                <input type="number" [(ngModel)]="quizForm.timeLimitMinutes" min="5" max="180" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-xs" />
              </div>
              <div class="sm:col-span-1">
                <label class="block text-xs font-bold text-primary mb-1">Passing Mark (%)</label>
                <input type="number" [(ngModel)]="quizForm.passingScore" min="10" max="100" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-xs" />
              </div>
              <div class="sm:col-span-1 flex items-end">
                <span class="text-xs text-on-surface-variant pb-2">Questions: <strong class="text-primary">{{ quizQuestions.length }}</strong></span>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-primary mb-1">Description</label>
              <input type="text" [(ngModel)]="quizForm.description" placeholder="Brief instructions for batch students..." class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-xs" />
            </div>

            @if (showJsonImport) {
              <div class="space-y-2 p-4 rounded-2xl bg-surface-container-low border border-outline-variant/60">
                <label class="block text-xs font-bold text-primary">Paste Questions JSON Array</label>
                <textarea [(ngModel)]="jsonImportText" rows="5" class="w-full p-3 rounded-xl bg-white border border-outline-variant text-xs font-mono" placeholder='[{"prompt":"Question?","options":["A","B","C","D"],"correctOptionIndex":0,"explanation":"Why"}]'></textarea>
                <button type="button" (click)="importQuestionsJson()" class="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold cursor-pointer">
                  Load JSON Questions
                </button>
              </div>
            } @else {
              <div class="space-y-3">
                @for (q of quizQuestions; track q.id; let qi = $index) {
                  <div class="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/60 space-y-2.5">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold text-primary">Question {{ qi + 1 }}</span>
                      @if (quizQuestions.length > 1) {
                        <button type="button" (click)="removeQuestion(qi)" class="text-xs font-bold text-red-600 cursor-pointer">Remove</button>
                      }
                    </div>
                    <input type="text" [(ngModel)]="q.prompt" placeholder="Enter question prompt..." class="w-full px-3 py-2 rounded-xl bg-white border border-outline-variant text-xs" />
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      @for (opt of q.options; track $index; let oi = $index) {
                        <div class="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-outline-variant/70">
                          <input type="radio" [name]="'correct-' + q.id" [value]="oi" [(ngModel)]="q.correctOptionIndex" class="text-secondary" />
                          <input type="text" [(ngModel)]="q.options[oi]" [placeholder]="'Option ' + (oi + 1)" class="w-full text-xs outline-none" />
                        </div>
                      }
                    </div>
                    <input type="text" [(ngModel)]="q.explanation" placeholder="Explanation shown during answer review (optional)" class="w-full px-3 py-1.5 rounded-xl bg-white border border-outline-variant text-[11px]" />
                  </div>
                }
                <button type="button" (click)="addQuestion()" class="px-4 py-2 rounded-xl bg-surface-container text-primary text-xs font-bold hover:bg-surface-container-high cursor-pointer">
                  + Add Question
                </button>
              </div>
            }

            <button
              type="button"
              (click)="publishQuiz()"
              [disabled]="!quizForm.classId || !quizForm.title || quizQuestions.length === 0"
              class="w-full py-3 rounded-xl bg-primary hover:bg-primary-container disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition-all"
            >
              Publish Quiz to Selected Batch
            </button>
          </div>

          <div class="lg:col-span-5 bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs space-y-4">
            <h2 class="text-lg font-bold text-primary">Published Quizzes</h2>
            <div class="space-y-3">
              @for (quiz of filteredQuizzes; track quiz.id) {
                <div class="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/50 flex flex-col gap-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary text-[10px] font-bold">
                      {{ quiz.className || (quiz.classId ? quiz.classId : 'All Batches') }}
                    </span>
                    <button type="button" (click)="deleteQuiz(quiz.id)" class="text-red-600 hover:text-red-800 text-xs font-bold cursor-pointer">Delete</button>
                  </div>
                  <h3 class="text-sm font-bold text-primary">{{ quiz.title }}</h3>
                  <div class="text-[11px] text-on-surface-variant flex gap-3">
                    <span>{{ quiz.questions.length }} Questions</span>
                    <span>•</span>
                    <span>{{ quiz.timeLimitMinutes }} mins</span>
                    <span>•</span>
                    <span>Pass: {{ quiz.passingScore }}%</span>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- TAB 3: REVIEW STUDENT QUIZ ANSWERS & MARKS -->
      @if (activeTab === 'review') {
        <div class="bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 class="text-lg font-bold text-primary">Batch Student Quiz Submissions</h2>
              <p class="text-xs text-on-surface-variant">Inspect per-question student answers, override auto-graded marks if needed, and record feedback.</p>
            </div>
            <select [(ngModel)]="filterQuizId" class="px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant text-xs font-semibold text-primary">
              <option value="">All Quizzes</option>
              @for (q of filteredQuizzes; track q.id) {
                <option [value]="q.id">{{ q.title }}</option>
              }
            </select>
          </div>

          @if (filteredAttempts.length === 0) {
            <p class="text-xs text-on-surface-variant py-8 text-center">No student quiz submissions recorded for this selection yet.</p>
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="border-b border-outline-variant/60 text-on-surface-variant uppercase text-[11px]">
                    <th class="py-3 px-3">Student</th>
                    <th class="py-3 px-3">Quiz</th>
                    <th class="py-3 px-3">Batch</th>
                    <th class="py-3 px-3">Correct</th>
                    <th class="py-3 px-3">Marks</th>
                    <th class="py-3 px-3">Result</th>
                    <th class="py-3 px-3">Lecturer Feedback</th>
                    <th class="py-3 px-3">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-outline-variant/40">
                  @for (att of filteredAttempts; track att.id) {
                    <tr>
                      <td class="py-3 px-3 font-bold text-primary">{{ att.studentName || att.studentId }}</td>
                      <td class="py-3 px-3">{{ att.quizTitle }}</td>
                      <td class="py-3 px-3 text-on-surface-variant">{{ att.className || att.classId || 'Global' }}</td>
                      <td class="py-3 px-3">{{ att.correctCount ?? 0 }} / {{ att.totalQuestions ?? 0 }}</td>
                      <td class="py-3 px-3 font-extrabold text-primary">{{ att.score }}%</td>
                      <td class="py-3 px-3">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold" [ngClass]="att.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'">
                          {{ att.passed ? 'PASSED' : 'NEEDS REVIEW' }}
                        </span>
                      </td>
                      <td class="py-3 px-3 max-w-[240px]">
                        @if (att.lecturerFeedback || att.reviewedAt) {
                          <div class="text-on-surface font-medium truncate" [title]="att.lecturerFeedback || 'Reviewed'">
                            {{ att.lecturerFeedback || 'Marks verified' }}
                          </div>
                          @if (att.reviewedBy) {
                            <div class="text-[10px] text-secondary font-semibold">Sent by {{ att.reviewedBy }}</div>
                          }
                        } @else {
                          <span class="text-slate-400 italic">Awaiting feedback</span>
                        }
                      </td>
                      <td class="py-3 px-3">
                        <button type="button" (click)="openReviewModal(att)" class="px-3 py-1.5 rounded-lg bg-primary text-white font-bold text-[11px] cursor-pointer">
                          Review Answers &amp; Mark
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      }

      <!-- Answer Review & Mark Adjustment Modal -->
      @if (activeAttempt) {
        <div class="fixed inset-0 z-50 bg-primary/40 backdrop-blur-xs flex items-center justify-center p-4" (click)="activeAttempt = null">
          <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-outline-variant/60 space-y-5" (click)="$event.stopPropagation()">
            <div class="flex items-start justify-between gap-4 border-b border-outline-variant/40 pb-4">
              <div>
                <h3 class="text-xl font-bold text-primary">Review Quiz Answers: {{ activeAttempt.studentName || activeAttempt.studentId }}</h3>
                <p class="text-xs text-on-surface-variant mt-0.5">{{ activeAttempt.quizTitle }} • Submitted {{ activeAttempt.completedAt.split('T')[0] }}</p>
              </div>
              <button type="button" (click)="activeAttempt = null" class="p-1 text-outline hover:text-primary cursor-pointer">
                <span class="material-symbols-outlined">close</span>
              </button>
            </div>

            @if (activeAttemptQuiz) {
              <div class="space-y-3">
                @for (q of activeAttemptQuiz.questions; track q.id; let qi = $index) {
                  <div class="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/50 space-y-2 text-xs">
                    <div class="font-bold text-primary">Q{{ qi + 1 }}. {{ q.prompt || q.questionText }}</div>
                    <div class="grid grid-cols-1 gap-1.5">
                      @for (opt of q.options; track $index; let oi = $index) {
                        <div
                          class="px-3 py-1.5 rounded-lg border flex items-center justify-between"
                          [ngClass]="{
                            'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold': oi === getCorrectOptionIndex(q),
                            'bg-red-50 border-red-300 text-red-800': activeAttempt.answers?.[q.id] === oi && oi !== getCorrectOptionIndex(q),
                            'bg-white border-outline-variant/50': activeAttempt.answers?.[q.id] !== oi && oi !== getCorrectOptionIndex(q)
                          }"
                        >
                          <span>{{ opt }}</span>
                          @if (activeAttempt.answers?.[q.id] === oi) {
                            <span class="text-[10px] font-bold uppercase">Student Selected</span>
                          } @else if (oi === getCorrectOptionIndex(q)) {
                            <span class="text-[10px] font-bold uppercase text-emerald-700">Correct Answer</span>
                          }
                        </div>
                      }
                    </div>
                  </div>
                }
              </div>
            }

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-outline-variant/40">
              <div>
                <label class="block text-xs font-bold text-primary mb-1">Final Marks (0 – 100)</label>
                <input type="number" [(ngModel)]="reviewScore" min="0" max="100" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-sm font-bold" />
              </div>
              <div class="sm:col-span-2">
                <label class="block text-xs font-bold text-primary mb-1">Lecturer Remarks</label>
                <input type="text" [(ngModel)]="reviewFeedback" placeholder="Feedback on student quiz performance..." class="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-xs" />
              </div>
            </div>

            @if (reviewError) {
              <div class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <span class="material-symbols-outlined text-base shrink-0">error</span>
                <span>{{ reviewError }}</span>
              </div>
            }

            <div class="flex justify-end gap-3">
              <button type="button" (click)="activeAttempt = null; reviewError = ''" class="px-4 py-2 rounded-xl border border-outline-variant text-xs font-bold text-primary cursor-pointer">Cancel</button>
              <button type="button" [disabled]="isSavingReview" (click)="saveAttemptReview()" class="px-5 py-2 rounded-xl bg-secondary text-white text-xs font-bold cursor-pointer disabled:opacity-50">
                {{ isSavingReview ? 'Saving...' : 'Save Marks & Feedback' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class TeacherQuizzesPageComponent implements OnInit {
  lms = inject(LmsService);
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);

  activeTab: 'materials' | 'quizzes' | 'review' = 'materials';
  selectedClassId = '';
  filterQuizId = '';
  statusMessage = '';
  showJsonImport = false;
  jsonImportText = '';

  materialForm = {
    classId: '',
    title: '',
    materialType: 'PDF' as BatchMaterial['materialType'],
    fileUrl: '',
    fileName: '',
    description: ''
  };

  quizForm = {
    classId: '',
    title: '',
    description: '',
    timeLimitMinutes: 20,
    passingScore: 60
  };

  quizQuestions: QuizQuestion[] = [this.newBlankQuestion(1)];

  activeAttempt: QuizAttempt | null = null;
  activeAttemptQuiz: Quiz | null = null;
  reviewScore = 0;
  reviewFeedback = '';
  reviewError = '';
  isSavingReview = false;

  constructor() {
    effect(() => {
      const classes = this.lms.classes();
      if (classes.length > 0 && !this.selectedClassId) {
        this.materialForm.classId = this.materialForm.classId || classes[0].id;
        this.quizForm.classId = this.quizForm.classId || classes[0].id;
      }
    });
  }

  get availableClasses() {
    return this.lms.classes();
  }

  get filteredMaterials() {
    const list = this.lms.materials();
    return this.selectedClassId ? list.filter((m) => m.classId === this.selectedClassId) : list;
  }

  get filteredQuizzes() {
    const list = this.lms.quizzes();
    return this.selectedClassId ? list.filter((q) => !q.classId || q.classId === this.selectedClassId) : list;
  }

  get filteredAttempts() {
    let list = this.lms.quizAttempts();
    if (this.selectedClassId) {
      list = list.filter((a) => !a.classId || a.classId === this.selectedClassId);
    }
    if (this.filterQuizId) {
      list = list.filter((a) => a.quizId === this.filterQuizId);
    }
    return list;
  }

  ngOnInit(): void {
    this.lms.loadQuizData();
    const classes = this.lms.classes();
    this.route.queryParams.subscribe((params) => {
      const cid = params['classId'];
      if (cid) {
        this.selectedClassId = cid;
        this.materialForm.classId = cid;
        this.quizForm.classId = cid;
      } else if (classes.length > 0) {
        this.materialForm.classId = this.materialForm.classId || classes[0].id;
        this.quizForm.classId = this.quizForm.classId || classes[0].id;
      }
      if (params['tab'] === 'quizzes' || params['tab'] === 'review') {
        this.activeTab = params['tab'];
      }
    });
  }

  newBlankQuestion(num: number): QuizQuestion {
    return {
      id: `q-${Date.now()}-${num}`,
      prompt: '',
      options: ['', '', '', ''],
      correctOptionIndex: 0,
      points: 10,
      explanation: ''
    };
  }

  addQuestion(): void {
    this.quizQuestions.push(this.newBlankQuestion(this.quizQuestions.length + 1));
  }

  removeQuestion(index: number): void {
    this.quizQuestions.splice(index, 1);
  }

  onMaterialFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) return;
    this.materialForm.fileName = file.name;
    if (!this.materialForm.title) {
      this.materialForm.title = file.name.replace(/\.[^.]+$/, '');
    }
    this.materialForm.fileUrl = `https://lotusacademy.lk/uploads/materials/${encodeURIComponent(file.name)}`;
  }

  publishMaterial(): void {
    const cls = this.lms.classes().find((c) => c.id === this.materialForm.classId);
    this.lms.uploadBatchMaterial({
      classId: this.materialForm.classId,
      className: cls?.name,
      courseId: cls?.courseId || 'course-ger-intensive',
      title: this.materialForm.title,
      description: this.materialForm.description,
      materialType: this.materialForm.materialType,
      fileUrl: this.materialForm.fileUrl,
      fileName: this.materialForm.fileName || this.materialForm.title
    }).subscribe({
      next: () => {
        this.statusMessage = `Published "${this.materialForm.title}" to batch ${cls?.name || this.materialForm.classId}.`;
        this.materialForm.title = '';
        this.materialForm.fileUrl = '';
        this.materialForm.fileName = '';
        this.materialForm.description = '';
      }
    });
  }

  deleteMaterial(id: string): void {
    this.lms.deleteBatchMaterial(id);
  }

  importQuestionsJson(): void {
    try {
      const parsed = JSON.parse(this.jsonImportText);
      if (Array.isArray(parsed) && parsed.length > 0) {
        this.quizQuestions = parsed.map((q, idx) => ({
          id: q.id || `q-${Date.now()}-${idx + 1}`,
          prompt: q.prompt || q.questionText || '',
          options: Array.isArray(q.options) ? q.options : ['', '', '', ''],
          correctOptionIndex: Number(q.correctOptionIndex ?? q.correctAnswerIndex ?? 0),
          points: Number(q.points || 10),
          explanation: q.explanation || ''
        }));
        this.showJsonImport = false;
        this.statusMessage = `Imported ${this.quizQuestions.length} questions from JSON.`;
      }
    } catch {
      this.statusMessage = 'Invalid JSON format. Please provide an array of question objects.';
    }
  }

  publishQuiz(): void {
    const validQuestions = this.quizQuestions.filter((q) => q.prompt.trim().length > 0);
    if (validQuestions.length === 0) return;
    const cls = this.lms.classes().find((c) => c.id === this.quizForm.classId);
    const studentCount = cls?.studentIds?.length ?? 0;
    const quizTitle = this.quizForm.title;
    this.lms.createBatchQuiz({
      classId: this.quizForm.classId,
      className: cls?.name,
      courseId: cls?.courseId || 'course-ger-intensive',
      title: quizTitle,
      description: this.quizForm.description || `Assessment for ${cls?.name || 'Batch'}`,
      timeLimitMinutes: this.quizForm.timeLimitMinutes,
      passingScore: this.quizForm.passingScore,
      totalQuestions: validQuestions.length,
      questions: validQuestions,
      isPublished: true
    }).subscribe({
      next: () => {
        this.statusMessage = `Quiz "${quizTitle}" published to batch ${cls?.name || this.quizForm.classId} (${studentCount} student(s) in batch).`;
        this.quizForm.title = '';
        this.quizForm.description = '';
        this.quizQuestions = [this.newBlankQuestion(1)];
      }
    });
  }

  deleteQuiz(id: string): void {
    this.lms.deleteBatchQuiz(id);
  }

  getCorrectOptionIndex(q: QuizQuestion): number {
    return typeof q.correctOptionIndex === 'number'
      ? q.correctOptionIndex
      : (q.correctAnswerIndex ?? 0);
  }

  openReviewModal(attempt: QuizAttempt): void {
    this.activeAttempt = attempt;
    this.activeAttemptQuiz = this.lms.quizzes().find((q) => q.id === attempt.quizId) || null;
    this.reviewScore = attempt.score;
    this.reviewFeedback = attempt.lecturerFeedback || '';
    this.reviewError = '';
  }

  saveAttemptReview(): void {
    if (!this.activeAttempt) return;
    this.reviewError = '';
    const numericScore = Number(this.reviewScore);
    if (this.reviewScore === null || this.reviewScore === undefined || Number.isNaN(numericScore) || numericScore < 0 || numericScore > 100) {
      this.reviewError = 'Please enter a valid mark between 0 and 100.';
      return;
    }

    const studentName = this.activeAttempt.studentName || this.activeAttempt.studentId;
    this.isSavingReview = true;
    this.lms.reviewQuizAttempt(this.activeAttempt.id, numericScore, this.reviewFeedback).subscribe({
      next: () => {
        this.isSavingReview = false;
        this.statusMessage = `Updated quiz score (${numericScore}%) and sent feedback to ${studentName}.`;
        this.activeAttempt = null;
      },
      error: (err) => {
        this.isSavingReview = false;
        this.reviewError = err?.error?.error || err?.error?.message || `Failed to save quiz review (HTTP ${err?.status || 'error'}).`;
      }
    });
  }
}
