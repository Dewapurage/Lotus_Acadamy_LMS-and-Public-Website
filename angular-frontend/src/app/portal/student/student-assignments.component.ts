import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';
import { Assignment, AssignmentSubmission, Quiz } from '../../core/types/academic';

interface StudentAssignmentItem {
  assignment: Assignment;
  submission?: AssignmentSubmission;
  status: 'pending' | 'submitted' | 'graded';
}

@Component({
  selector: 'app-student-assignments',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="flex flex-col w-full pb-16 max-w-7xl mx-auto font-sans">
      <!-- TOP BAR -->
      <div class="pt-2 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/50 mb-6">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">My Batch Assignments</h1>
          <p class="text-xs font-bold text-secondary mt-1">
            {{ enrolledProgramLabel }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <div class="relative">
            <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg">search</span>
            <input
              [(ngModel)]="searchKeyword"
              placeholder="Search batch assignments..."
              type="text"
              class="pl-10 pr-4 py-2.5 bg-white border border-outline-variant/60 shadow-xs rounded-2xl text-xs font-medium text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary/20 w-56 sm:w-64 outline-none"
            />
          </div>

          <div class="flex items-center gap-3 pl-2 border-l border-outline-variant/60">
            <div class="text-right hidden sm:block">
              <p class="text-xs font-bold text-primary leading-none">{{ currentStudentName }}</p>
              <p class="text-[11px] font-semibold text-secondary mt-1">{{ enrolledBatchBadge }}</p>
            </div>
            <img
              [alt]="currentStudentName"
              class="w-10 h-10 rounded-2xl object-cover ring-2 ring-secondary/20 shadow-xs"
              [src]="auth.currentUser()?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'"
              (error)="onImgErr($event)"
            />
          </div>
        </div>
      </div>

      <!-- Filter Pills -->
      <div class="flex flex-wrap items-center gap-2.5 mb-6">
        <button
          type="button"
          (click)="statusFilter = 'all'"
          class="px-4 py-2 rounded-full text-xs font-bold border cursor-pointer"
          [ngClass]="statusFilter === 'all' ? 'bg-primary text-white border-primary' : 'bg-white text-slate-700 border-slate-200'"
        >
          All Assignments ({{ assignmentItems.length }})
        </button>
        <button
          type="button"
          (click)="statusFilter = 'pending'"
          class="px-4 py-2 rounded-full text-xs font-bold border cursor-pointer"
          [ngClass]="statusFilter === 'pending' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200'"
        >
          Pending Upload ({{ pendingTasksCount }})
        </button>
        <button
          type="button"
          (click)="statusFilter = 'submitted'"
          class="px-4 py-2 rounded-full text-xs font-bold border cursor-pointer"
          [ngClass]="statusFilter === 'submitted' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200'"
        >
          Submitted &amp; Graded ({{ completedCount }})
        </button>
      </div>

      <!-- 2-COLUMN DASHBOARD -->
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <!-- LEFT COLUMN: ENROLLED BATCH ASSIGNMENTS (7 Cols) -->
        <section class="xl:col-span-7 flex flex-col gap-4">
          @if (filteredItems.length === 0) {
            <div class="bg-white rounded-3xl p-10 border border-outline-variant/60 shadow-xs text-center">
              <span class="material-symbols-outlined text-4xl text-slate-300">assignment</span>
              <h3 class="text-base font-bold text-primary mt-3">No Batch Assignments Available</h3>
              <p class="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Only assignments published by your lecturer for your enrolled program and batch appear here.
              </p>
            </div>
          } @else {
            @for (item of filteredItems; track item.assignment.id; let idx = $index) {
              <div class="bg-white rounded-3xl border border-outline-variant/60 shadow-xs overflow-hidden flex flex-col">
                <!-- Accent Header -->
                <div
                  class="px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3"
                  [ngClass]="getHeaderGradient(item.status, idx)"
                >
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                      <span class="material-symbols-outlined text-xl">
                        {{ item.status === 'graded' ? 'verified' : item.status === 'submitted' ? 'task_alt' : 'assignment' }}
                      </span>
                    </div>
                    <div>
                      <div class="text-[11px] font-bold uppercase tracking-wider text-white/85">
                        {{ formatCategory(item.assignment.category) }} • {{ item.assignment.className || item.assignment.courseName }}
                      </div>
                      <h2 class="text-base font-extrabold leading-snug">{{ item.assignment.title }}</h2>
                    </div>
                  </div>
                  <div class="bg-white text-slate-900 rounded-2xl px-3 py-1.5 text-center shrink-0">
                    @if (item.status === 'graded' && item.submission) {
                      <div class="text-sm font-extrabold">
                        {{ item.submission.marksAwarded ?? item.submission.grade }}/{{ item.assignment.totalMarks || 100 }}
                      </div>
                      <div class="text-[10px] font-bold text-emerald-700">
                        {{ item.submission.letterGrade || 'Graded' }}
                      </div>
                    } @else if (item.status === 'submitted') {
                      <div class="text-xs font-extrabold text-blue-700">Sent</div>
                      <div class="text-[10px] font-semibold text-slate-500">Under Review</div>
                    } @else {
                      <div class="text-sm font-extrabold">{{ item.assignment.totalMarks || 100 }}</div>
                      <div class="text-[10px] font-semibold text-slate-500">Max Marks</div>
                    }
                  </div>
                </div>

                <!-- Card Body -->
                <div class="p-6 flex flex-col gap-4">
                  <div class="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-semibold">
                    <span>Program: <strong class="text-primary">{{ item.assignment.courseName }}</strong></span>
                    @if (item.assignment.lecturerName) {
                      <span>Lecturer: <strong class="text-primary">{{ item.assignment.lecturerName }}</strong></span>
                    }
                    <span>Due: <strong class="text-secondary">{{ item.assignment.dueDate || item.assignment.dueDateTime.split('T')[0] }}</strong></span>
                  </div>

                  <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {{ item.assignment.instructions || item.assignment.description || 'Review the coursework brief below and upload your completed solution file.' }}
                  </p>

                  <!-- Lecturer Material Download -->
                  @if (item.assignment.documentName || item.assignment.documentUrl) {
                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div class="flex items-center gap-2.5 text-xs">
                        <span class="material-symbols-outlined text-primary">menu_book</span>
                        <div>
                          <div class="font-bold text-primary">Assignment Brief Document</div>
                          <div class="text-[11px] text-slate-500">{{ item.assignment.documentName || 'Coursework_Brief.pdf' }}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        (click)="openBriefDocument(item.assignment)"
                        class="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-primary text-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <span class="material-symbols-outlined text-sm">download</span>
                        <span>Read / Download Brief</span>
                      </button>
                    </div>
                  }

                  <!-- Student's Existing Submission & Grade -->
                  @if (item.submission) {
                    <div
                      class="p-4 rounded-2xl border flex flex-col gap-2"
                      [ngClass]="item.status === 'graded' ? 'bg-emerald-50 border-emerald-200' : 'bg-blue-50 border-blue-200'"
                    >
                      <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span class="font-extrabold" [ngClass]="item.status === 'graded' ? 'text-emerald-900' : 'text-blue-900'">
                          Submitted on {{ (item.submission.submissionDate || '').split('T')[0] }}
                        </span>
                        @if (item.submission.fileName || item.submission.fileUrl) {
                          <button
                            type="button"
                            (click)="openMySubmissionFile(item.submission)"
                            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-primary text-[11px] font-bold hover:border-primary cursor-pointer"
                          >
                            <span class="material-symbols-outlined text-xs">attach_file</span>
                            <span>{{ item.submission.fileName }}</span>
                          </button>
                        }
                      </div>

                      @if (item.submission.feedbackComment || item.submission.feedback) {
                        <p class="text-xs text-emerald-900">
                          <strong>Lecturer Feedback:</strong> {{ item.submission.feedbackComment || item.submission.feedback }}
                        </p>
                      }
                    </div>
                  }

                  <!-- Action Footer -->
                  <div class="flex items-center justify-end gap-3 pt-1">
                    @if (item.status !== 'graded') {
                      <button
                        type="button"
                        (click)="openSubmitModal(item.assignment, item.submission)"
                        class="px-4 py-2.5 rounded-xl bg-secondary text-white text-xs font-bold hover:bg-[#a01055] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <span class="material-symbols-outlined text-sm">cloud_upload</span>
                        <span>{{ item.submission ? 'Replace Submitted File' : 'Upload Solution Document' }}</span>
                      </button>
                    }
                  </div>
                </div>
              </div>
            }
          }
        </section>

        <!-- RIGHT COLUMN: REAL SUBMISSIONS SUMMARY & BATCH QUIZZES (5 Cols) -->
        <section class="xl:col-span-5 flex flex-col gap-6">
          <!-- KPI Summary Card -->
          <div class="bg-white rounded-3xl p-6 shadow-xs border border-outline-variant/60">
            <h2 class="text-base font-bold text-primary mb-4">Submission Summary</h2>
            <div class="grid grid-cols-2 gap-3">
              <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div class="text-[11px] font-bold uppercase text-slate-500">Assigned to My Batch</div>
                <div class="text-2xl font-extrabold text-primary mt-1">{{ assignmentItems.length }}</div>
              </div>
              <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                <div class="text-[11px] font-bold uppercase text-amber-800">Pending Upload</div>
                <div class="text-2xl font-extrabold text-amber-700 mt-1">{{ pendingTasksCount }}</div>
              </div>
              <div class="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
                <div class="text-[11px] font-bold uppercase text-blue-800">Submitted Files</div>
                <div class="text-2xl font-extrabold text-blue-700 mt-1">{{ completedCount }}</div>
              </div>
              <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div class="text-[11px] font-bold uppercase text-emerald-800">Evaluated Grades</div>
                <div class="text-2xl font-extrabold text-emerald-700 mt-1">{{ gradedCount }}</div>
              </div>
            </div>
          </div>

          <!-- Real Submitted & Graded Feed -->
          <div class="bg-white rounded-3xl p-6 shadow-xs border border-outline-variant/60 flex flex-col gap-4">
            <h2 class="text-base font-bold text-primary">My Submissions &amp; Marks</h2>
            @if (mySubmissions.length === 0) {
              <p class="text-xs text-slate-500">
                You have not uploaded any assignment solutions yet. Open any pending task on the left to submit your document.
              </p>
            } @else {
              <div class="flex flex-col gap-3">
                @for (sub of mySubmissions; track sub.id) {
                  <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                    <div class="min-w-0">
                      <div class="text-xs font-bold text-primary truncate">{{ sub.assignmentTitle || 'Assignment' }}</div>
                      <div class="text-[11px] text-slate-500 mt-0.5 truncate">
                        {{ sub.fileName || 'Uploaded Document' }} • {{ (sub.submissionDate || '').split('T')[0] }}
                      </div>
                    </div>
                    <div class="text-right shrink-0">
                      @if (sub.status === 'graded') {
                        <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                          {{ sub.marksAwarded ?? sub.grade }} pts ({{ sub.letterGrade || 'Graded' }})
                        </span>
                      } @else {
                        <span class="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                          Submitted
                        </span>
                      }
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Batch Quizzes Link Card (Real Data Only) -->
          @if (batchQuizzes.length > 0) {
            <div class="bg-white rounded-3xl p-6 shadow-xs border border-outline-variant/60 flex flex-col gap-3">
              <div class="flex items-center justify-between">
                <h2 class="text-base font-bold text-primary">Batch Quizzes ({{ batchQuizzes.length }})</h2>
                <a routerLink="/portal/student/quizzes" class="text-xs font-bold text-secondary hover:underline">
                  Open Quizzes →
                </a>
              </div>
              @for (q of batchQuizzes; track q.id) {
                <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <span class="font-bold text-slate-800 truncate">{{ q.title }}</span>
                  <span class="text-[11px] text-slate-500 shrink-0">{{ q.passingScore }}% pass</span>
                </div>
              }
            </div>
          }
        </section>
      </div>

      <!-- Real File Upload Submission Modal -->
      @if (activeAssignment) {
        <div
          class="fixed inset-0 z-50 bg-primary/40 backdrop-blur-xs flex items-center justify-center p-4"
          (click)="activeAssignment = null"
        >
          <div
            class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-outline-variant/60 flex flex-col gap-5"
            (click)="$event.stopPropagation()"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <span class="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold uppercase">
                  Submit to Lecturer
                </span>
                <h3 class="text-xl font-bold text-primary mt-2">{{ activeAssignment.title }}</h3>
                <p class="text-xs text-outline mt-0.5">
                  {{ activeAssignment.courseName }} • {{ activeAssignment.className || 'Assigned Batch' }}
                </p>
              </div>
              <button
                type="button"
                (click)="activeAssignment = null"
                class="p-1 rounded-full text-outline hover:text-primary cursor-pointer"
              >
                <span class="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            <!-- Real File Input Dropzone -->
            <div>
              <label class="block text-xs font-bold text-primary mb-1.5">Upload Completed Assignment Document *</label>
              <label
                class="border-2 border-dashed border-outline-variant hover:border-primary rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-2 bg-surface-container-low transition-colors cursor-pointer"
              >
                <span class="material-symbols-outlined text-4xl text-primary">cloud_upload</span>
                @if (selectedFileName) {
                  <span class="text-xs font-bold text-emerald-700">{{ selectedFileName }}</span>
                  <span class="text-[11px] text-slate-500">Ready to upload to PostgreSQL • Click to choose a different file</span>
                } @else {
                  <span class="text-xs font-bold text-primary">Click to browse and attach your assignment file</span>
                  <span class="text-[11px] text-outline">Supported: PDF, DOC, DOCX, TXT, PNG, JPG, MP3, WAV, ZIP (Max 15MB)</span>
                }
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.mp3,.wav,.zip"
                  (change)="onSubmissionFileSelected($event)"
                  class="hidden"
                />
              </label>
            </div>

            <div>
              <label class="block text-xs font-semibold text-primary mb-1">Notes / Written Answer for Lecturer</label>
              <textarea
                rows="3"
                [(ngModel)]="submissionComments"
                name="submissionComments"
                placeholder="Add any explanation or written notes for your lecturer..."
                class="w-full px-3 py-2 bg-surface-container-low text-xs rounded-xl border border-outline-variant/60 outline-none focus:ring-2 focus:ring-primary/20"
              ></textarea>
            </div>

            @if (submitError) {
              <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {{ submitError }}
              </div>
            }

            <div class="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/40">
              <button
                type="button"
                (click)="activeAssignment = null"
                class="px-4 py-2 text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                [disabled]="isSubmitting || (!selectedFileData && !submissionComments.trim())"
                (click)="submitAssignment()"
                class="px-5 py-2.5 rounded-xl bg-secondary text-white text-xs font-bold hover:bg-secondary-container disabled:opacity-50 shadow-xs cursor-pointer"
              >
                {{ isSubmitting ? 'Uploading...' : 'Submit Assignment' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class StudentAssignmentsComponent implements OnInit {
  auth = inject(AuthService);
  lms = inject(LmsService);

  searchKeyword = '';
  statusFilter: 'all' | 'pending' | 'submitted' = 'all';

  activeAssignment: Assignment | null = null;
  submissionComments = '';
  selectedFileName = '';
  selectedFileMime = '';
  selectedFileData = '';
  isSubmitting = false;
  submitError = '';

  ngOnInit(): void {
    this.lms.syncAllWithBackend();
  }

  get currentStudentName(): string {
    return this.auth.currentUser()?.name || 'Student';
  }

  get enrolledProgramLabel(): string {
    const scope = this.lms.getStudentEnrollmentScope();
    const courseNames = this.lms
      .courses()
      .filter((c) => scope.courseIds.has(c.id))
      .map((c) => c.name);
    const batchNames = this.lms
      .classes()
      .filter((cl) => scope.classIds.has(cl.id))
      .map((cl) => cl.name);
    if (courseNames.length === 0) return 'Enrolled Course & Batch Scope';
    return `${courseNames.join(', ')}${batchNames.length ? ' · ' + batchNames.join(', ') : ''}`;
  }

  get enrolledBatchBadge(): string {
    const scope = this.lms.getStudentEnrollmentScope();
    const batch = this.lms.classes().find((cl) => scope.classIds.has(cl.id));
    if (batch) return batch.name;
    const course = this.lms.courses().find((c) => scope.courseIds.has(c.id));
    return course?.name || 'Enrolled Student';
  }

  get mySubmissions(): AssignmentSubmission[] {
    const user = this.auth.currentUser();
    return this.lms
      .submissions()
      .filter((s) => !user || s.studentId === user.id || s.studentId === user.studentId || s.studentUserId === user.id);
  }

  get assignmentItems(): StudentAssignmentItem[] {
    const subMap = new Map(this.mySubmissions.map((s) => [s.assignmentId, s]));
    return this.lms.getAssignmentsForStudent().map((assignment) => {
      const submission = subMap.get(assignment.id);
      const isGraded = submission?.status === 'graded' || typeof submission?.grade === 'number';
      const status: StudentAssignmentItem['status'] = isGraded ? 'graded' : submission ? 'submitted' : 'pending';
      return { assignment, submission, status };
    });
  }

  get filteredItems(): StudentAssignmentItem[] {
    let list = this.assignmentItems;
    if (this.statusFilter === 'pending') {
      list = list.filter((item) => item.status === 'pending');
    } else if (this.statusFilter === 'submitted') {
      list = list.filter((item) => item.status === 'submitted' || item.status === 'graded');
    }
    const q = this.searchKeyword.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.assignment.title.toLowerCase().includes(q) ||
        (item.assignment.description || '').toLowerCase().includes(q) ||
        (item.assignment.className || '').toLowerCase().includes(q) ||
        (item.assignment.courseName || '').toLowerCase().includes(q)
    );
  }

  get pendingTasksCount(): number {
    return this.assignmentItems.filter((item) => item.status === 'pending').length;
  }

  get completedCount(): number {
    return this.assignmentItems.filter((item) => item.status !== 'pending').length;
  }

  get gradedCount(): number {
    return this.assignmentItems.filter((item) => item.status === 'graded').length;
  }

  get batchQuizzes(): Quiz[] {
    const scope = this.lms.getStudentEnrollmentScope();
    return this.lms
      .quizzes()
      .filter((q) => (!q.courseId || scope.courseIds.has(q.courseId)) && (!q.classId || scope.classIds.has(q.classId)));
  }

  getHeaderGradient(status: StudentAssignmentItem['status'], idx: number): string {
    if (status === 'graded') return 'bg-gradient-to-r from-emerald-600 to-teal-500';
    if (status === 'submitted') return 'bg-gradient-to-r from-blue-600 to-indigo-500';
    const gradients = [
      'bg-gradient-to-r from-[#051339] to-[#1e3a8a]',
      'bg-gradient-to-r from-[#b61362] to-rose-500',
      'bg-gradient-to-r from-violet-600 to-purple-500',
    ];
    return gradients[idx % gradients.length];
  }

  formatCategory(cat?: string): string {
    return (cat || 'coursework').replace(/_/g, ' ');
  }

  openBriefDocument(asg: Assignment): void {
    this.lms.downloadAssignmentDocument(asg.id, asg.documentName).subscribe({
      error: (err) => alert(err?.error?.error || 'Could not download assignment brief document.'),
    });
  }

  openMySubmissionFile(sub: AssignmentSubmission): void {
    this.lms.downloadSubmissionDocument(sub.id, sub.fileName).subscribe({
      error: (err) => alert(err?.error?.error || 'Could not download your submitted file.'),
    });
  }

  onSubmissionFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      this.submitError = 'File exceeds maximum 15 MB size limit.';
      return;
    }
    this.submitError = '';
    this.selectedFileName = file.name;
    this.selectedFileMime = file.type || 'application/octet-stream';
    const reader = new FileReader();
    reader.onload = () => {
      this.selectedFileData = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  }

  openSubmitModal(assignment: Assignment, existing?: AssignmentSubmission): void {
    this.activeAssignment = assignment;
    this.submissionComments = existing?.notes || existing?.content || '';
    this.selectedFileName = '';
    this.selectedFileMime = '';
    this.selectedFileData = '';
    this.submitError = '';
  }

  submitAssignment(): void {
    if (!this.activeAssignment) return;
    if (!this.selectedFileData && !this.submissionComments.trim()) {
      this.submitError = 'Please attach your assignment document or enter written notes.';
      return;
    }
    this.isSubmitting = true;
    this.submitError = '';
    this.lms
      .submitAssignmentAsync({
        assignmentId: this.activeAssignment.id,
        assignmentTitle: this.activeAssignment.title,
        notes: this.submissionComments.trim(),
        content: this.submissionComments.trim(),
        fileName: this.selectedFileName || undefined,
        fileMimeType: this.selectedFileMime || undefined,
        fileData: this.selectedFileData || undefined,
      })
      .subscribe({
        next: () => {
          this.isSubmitting = false;
          this.activeAssignment = null;
          this.submissionComments = '';
          this.selectedFileName = '';
          this.selectedFileMime = '';
          this.selectedFileData = '';
        },
        error: (err) => {
          this.isSubmitting = false;
          this.submitError = err?.error?.error || 'Could not upload assignment submission.';
        },
      });
  }

  onImgErr(e: any): void {
    e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';
  }
}

export { StudentAssignmentsComponent as StudentAssignmentsPageComponent };
