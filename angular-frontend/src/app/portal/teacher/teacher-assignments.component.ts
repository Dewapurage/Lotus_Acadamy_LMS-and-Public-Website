import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';
import { Assignment, AssignmentSubmission, ClassCohort, Course } from '../../core/types/academic';

@Component({
  selector: 'app-teacher-assignments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col gap-7 pb-12 max-w-[1440px] mx-auto font-sans">
      <!-- Page Header -->
      <div class="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span class="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold uppercase tracking-wider">
            Lecturer Coursework &amp; Evaluation
          </span>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight mt-1">
            Assignments &amp; Student Grading
          </h1>
          <p class="text-xs sm:text-sm text-slate-600 mt-1">
            Publish real coursework &amp; brief documents to batches in your teaching expertise, and grade each student's submission.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="px-3.5 py-2 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-bold text-primary">
            Authorized Batches: {{ authorizedBatches.length }}
          </div>
          <div class="px-3.5 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">
            Pending Grades: {{ pendingCount }}
          </div>
        </div>
      </div>

      <!-- View Switcher Tabs -->
      <div class="flex flex-wrap items-center gap-3">
        <button
          type="button"
          (click)="activeSection = 'manage'"
          class="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer border"
          [ngClass]="activeSection === 'manage'
            ? 'bg-primary text-white border-primary shadow-sm'
            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'"
        >
          Publish &amp; Manage Assignments ({{ scopedAssignments.length }})
        </button>
        <button
          type="button"
          (click)="activeSection = 'submissions'"
          class="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer border"
          [ngClass]="activeSection === 'submissions'
            ? 'bg-secondary text-white border-secondary shadow-sm'
            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'"
        >
          Student Submissions ({{ scopedSubmissions.length }})
          @if (pendingCount > 0) {
            <span class="ml-1.5 px-2 py-0.5 rounded-full bg-white/20 text-[11px]">{{ pendingCount }} pending</span>
          }
        </button>
      </div>

      <!-- SECTION 1: CREATE & MANAGE ASSIGNMENTS -->
      @if (activeSection === 'manage') {
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
          <!-- Create Assignment Form (5 Cols) -->
          <div class="xl:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
            <h2 class="text-lg font-extrabold text-primary mb-1">Create Batch Assignment</h2>
            <p class="text-xs text-slate-500 mb-5">
              Programs and batches below are scoped automatically to your expertise &amp; assigned teaching cohorts.
            </p>

            @if (authorizedBatches.length === 0) {
              <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                No class cohorts are currently assigned to your lecturer profile. Contact an Academic Admin to assign batches to your account.
              </div>
            } @else {
              <form (ngSubmit)="createAssignment()" class="flex flex-col gap-4">
                <div>
                  <label class="block text-xs font-bold text-primary mb-1.5">Assignment Title *</label>
                  <input
                    type="text"
                    [(ngModel)]="newTitle"
                    name="newTitle"
                    required
                    placeholder="e.g., Module 04 Coursework: Kanji Reading & Translation"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-primary"
                  />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-bold text-primary mb-1.5">Program *</label>
                    <select
                      [(ngModel)]="selectedCourseId"
                      (ngModelChange)="onProgramChange($event)"
                      name="selectedCourseId"
                      required
                      class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-primary"
                    >
                      @for (course of authorizedCourses; track course.id) {
                        <option [value]="course.id">{{ course.name }}</option>
                      }
                    </select>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-primary mb-1.5">Specific Batch *</label>
                    <select
                      [(ngModel)]="selectedClassId"
                      name="selectedClassId"
                      required
                      class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-primary"
                    >
                      @for (batch of batchesForSelectedCourse; track batch.id) {
                        <option [value]="batch.id">
                          {{ batch.name }} ({{ batch.startDate || batch.intakeLabel || batch.code }})
                        </option>
                      }
                    </select>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label class="block text-xs font-bold text-primary mb-1.5">Type *</label>
                    <select
                      [(ngModel)]="newCategory"
                      name="newCategory"
                      class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-primary"
                    >
                      <option value="coursework">Coursework</option>
                      <option value="exercise_sheet">Exercise Sheet</option>
                      <option value="essay">Written Essay</option>
                      <option value="case_study">Case Study</option>
                      <option value="project">Applied Project</option>
                      <option value="audio_recording">Audio / Oral</option>
                    </select>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-primary mb-1.5">Due Date *</label>
                    <input
                      type="date"
                      [(ngModel)]="newDueDate"
                      name="newDueDate"
                      required
                      class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-primary"
                    />
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-primary mb-1.5">Max Marks *</label>
                    <input
                      type="number"
                      [(ngModel)]="newTotalMarks"
                      name="newTotalMarks"
                      min="1"
                      max="100"
                      required
                      class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-bold text-primary mb-1.5">Summary / Overview</label>
                  <input
                    type="text"
                    [(ngModel)]="newDescription"
                    name="newDescription"
                    placeholder="Short overview of coursework scope and module focus"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-primary"
                  />
                </div>

                <div>
                  <label class="block text-xs font-bold text-primary mb-1.5">Instructions for Students</label>
                  <textarea
                    rows="3"
                    [(ngModel)]="newInstructions"
                    name="newInstructions"
                    placeholder="Describe required deliverable, formatting, and submission expectations..."
                    class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-primary"
                  ></textarea>
                </div>

                <div>
                  <label class="block text-xs font-bold text-primary mb-1.5">
                    Attach Assignment Brief / Document (PDF, DOCX, TXT, Image)
                  </label>
                  <label
                    class="flex flex-col items-center justify-center gap-1.5 p-4 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer text-center"
                  >
                    <span class="material-symbols-outlined text-2xl text-primary">upload_file</span>
                    @if (uploadedDocName) {
                      <span class="text-xs font-bold text-emerald-700">{{ uploadedDocName }}</span>
                      <span class="text-[11px] text-slate-500">Click to replace attached file</span>
                    } @else {
                      <span class="text-xs font-semibold text-slate-700">Choose assignment document to store in database</span>
                      <span class="text-[11px] text-slate-400">PDF, DOCX, TXT, PNG, JPG, ZIP (Max 15 MB)</span>
                    }
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.mp3,.wav,.zip"
                      (change)="onBriefFileSelected($event)"
                      class="hidden"
                    />
                  </label>
                  @if (uploadedDocName) {
                    <button
                      type="button"
                      (click)="clearBriefFile()"
                      class="mt-1.5 text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove attached file
                    </button>
                  }
                </div>

                @if (publishError) {
                  <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                    {{ publishError }}
                  </div>
                }
                @if (publishSuccess) {
                  <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                    {{ publishSuccess }}
                  </div>
                }

                <button
                  type="submit"
                  [disabled]="isPublishing || !newTitle.trim() || !selectedClassId"
                  class="w-full py-3 rounded-xl bg-primary text-white text-xs sm:text-sm font-bold hover:bg-primary-container disabled:opacity-50 transition-all cursor-pointer shadow-xs"
                >
                  {{ isPublishing ? 'Saving to PostgreSQL...' : 'Publish Assignment to Batch' }}
                </button>
              </form>
            }
          </div>

          <!-- Published Assignments List (7 Cols) -->
          <div class="xl:col-span-7 flex flex-col gap-4">
            <div class="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 class="text-lg font-extrabold text-primary">Published Batch Assignments</h2>
                <p class="text-xs text-slate-500">One assignment collects multiple student submissions (1-to-many).</p>
              </div>
              <select
                [(ngModel)]="assignmentBatchFilter"
                name="assignmentBatchFilter"
                class="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
              >
                <option value="all">All Authorized Batches</option>
                @for (batch of authorizedBatches; track batch.id) {
                  <option [value]="batch.id">{{ batch.name }}</option>
                }
              </select>
            </div>

            @if (filteredAssignmentsList.length === 0) {
              <div class="bg-white rounded-3xl p-8 border border-slate-200 text-center">
                <span class="material-symbols-outlined text-4xl text-slate-300">assignment_add</span>
                <h3 class="text-sm font-bold text-primary mt-2">No Assignments Published Yet</h3>
                <p class="text-xs text-slate-500 mt-1">
                  Use the form on the left to publish real coursework and study materials to one of your authorized batches.
                </p>
              </div>
            } @else {
              @for (asg of filteredAssignmentsList; track asg.id) {
                <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs flex flex-col gap-3">
                  <div class="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div class="flex flex-wrap items-center gap-2 mb-1.5">
                        <span class="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold uppercase">
                          {{ formatCategory(asg.category) }}
                        </span>
                        <span class="px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary text-[11px] font-bold">
                          {{ asg.className || asg.courseName }}
                        </span>
                        <span class="text-[11px] font-semibold text-slate-500">
                          Due: {{ asg.dueDate || asg.dueDateTime.split('T')[0] }} • {{ asg.totalMarks || 100 }} Marks
                        </span>
                      </div>
                      <h3 class="text-base font-extrabold text-primary">{{ asg.title }}</h3>
                      <p class="text-xs text-slate-600 mt-1">
                        {{ asg.instructions || asg.description || 'Complete and upload your coursework file before the deadline.' }}
                      </p>
                    </div>

                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        (click)="viewSubmissionsForAssignment(asg)"
                        class="px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 cursor-pointer"
                      >
                        Submissions ({{ getSubmissionCount(asg.id) }}) →
                      </button>
                      <button
                        type="button"
                        (click)="deleteAssignment(asg)"
                        class="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  @if (asg.documentName || asg.documentUrl) {
                    <div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span class="text-xs text-slate-500">
                        Lecturer Material: <strong class="text-slate-800">{{ asg.documentName || 'Assignment_Brief.pdf' }}</strong>
                      </span>
                      <button
                        type="button"
                        (click)="openAssignmentDocument(asg)"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-primary text-xs font-bold cursor-pointer"
                      >
                        <span class="material-symbols-outlined text-sm">download</span>
                        <span>Open Document</span>
                      </button>
                    </div>
                  }
                </div>
              }
            }
          </div>
        </div>
      }

      <!-- SECTION 2: STUDENT SUBMISSIONS & GRADING -->
      @if (activeSection === 'submissions') {
        <div class="flex flex-col gap-5">
          <!-- Filters Bar -->
          <div class="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                (click)="filterTab = 'all'"
                class="px-4 py-2 rounded-full text-xs font-bold border cursor-pointer"
                [ngClass]="filterTab === 'all' ? 'bg-primary text-white border-primary' : 'bg-slate-50 text-slate-700 border-slate-200'"
              >
                All ({{ assignmentFilteredSubmissions.length }})
              </button>
              <button
                type="button"
                (click)="filterTab = 'pending'"
                class="px-4 py-2 rounded-full text-xs font-bold border cursor-pointer"
                [ngClass]="filterTab === 'pending' ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-50 text-slate-700 border-slate-200'"
              >
                Pending Evaluation ({{ pendingForSelectedAssignment }})
              </button>
              <button
                type="button"
                (click)="filterTab = 'graded'"
                class="px-4 py-2 rounded-full text-xs font-bold border cursor-pointer"
                [ngClass]="filterTab === 'graded' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200'"
              >
                Graded ({{ gradedForSelectedAssignment }})
              </button>
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <label class="text-xs font-bold text-primary">Filter by Assignment:</label>
              <select
                [(ngModel)]="selectedAssignmentFilter"
                name="selectedAssignmentFilter"
                class="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 max-w-xs"
              >
                <option value="all">All Authorized Assignments ({{ scopedSubmissions.length }})</option>
                @for (asg of scopedAssignments; track asg.id) {
                  <option [value]="asg.id">
                    {{ asg.title }} — {{ asg.className || asg.courseName }} ({{ getSubmissionCount(asg.id) }})
                  </option>
                }
              </select>
            </div>
          </div>

          <!-- Submissions Table -->
          @if (filteredSubmissions.length === 0) {
            <div class="bg-white rounded-3xl p-10 border border-slate-200 text-center">
              <span class="material-symbols-outlined text-4xl text-slate-300">inbox</span>
              <h3 class="text-sm font-bold text-primary mt-2">No Student Submissions Found</h3>
              <p class="text-xs text-slate-500 mt-1">
                Student uploads for your batch assignments will appear here once students submit their coursework.
              </p>
            </div>
          } @else {
            <div class="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-500">
                    <th class="py-3.5 px-5">Student</th>
                    <th class="py-3.5 px-4">Assignment &amp; Batch</th>
                    <th class="py-3.5 px-4">Submitted</th>
                    <th class="py-3.5 px-4">Uploaded Solution</th>
                    <th class="py-3.5 px-4">Status</th>
                    <th class="py-3.5 px-4">Marks</th>
                    <th class="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs sm:text-sm">
                  @for (sub of filteredSubmissions; track sub.id) {
                    <tr class="hover:bg-slate-50/70">
                      <td class="py-4 px-5">
                        <div class="font-bold text-primary">{{ sub.studentName }}</div>
                        @if (sub.studentEmail) {
                          <div class="text-[11px] text-slate-500">{{ sub.studentEmail }}</div>
                        }
                      </td>
                      <td class="py-4 px-4">
                        <div class="font-bold text-slate-800">{{ sub.assignmentTitle || 'Assignment' }}</div>
                        <div class="text-[11px] text-slate-500">{{ sub.className || sub.courseName || 'Batch Coursework' }}</div>
                      </td>
                      <td class="py-4 px-4 text-xs text-slate-600">
                        {{ (sub.submissionDate || '').split('T')[0] || '—' }}
                      </td>
                      <td class="py-4 px-4">
                        @if (sub.fileUrl || sub.fileName) {
                          <button
                            type="button"
                            (click)="openSubmissionDocument(sub)"
                            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold cursor-pointer"
                          >
                            <span class="material-symbols-outlined text-sm">description</span>
                            <span class="truncate max-w-[180px]">{{ sub.fileName || 'Submission_File.pdf' }}</span>
                          </button>
                        } @else {
                          <span class="text-xs text-slate-400">Written text only</span>
                        }
                      </td>
                      <td class="py-4 px-4">
                        <span
                          class="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase"
                          [ngClass]="sub.status === 'graded'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'"
                        >
                          {{ sub.status }}
                        </span>
                      </td>
                      <td class="py-4 px-4">
                        @if (sub.status === 'graded') {
                          <span class="font-extrabold text-emerald-700">
                            {{ sub.marksAwarded ?? sub.grade }} / {{ getAssignmentMaxMarks(sub.assignmentId) }}
                            @if (sub.letterGrade) {
                              ({{ sub.letterGrade }})
                            }
                          </span>
                        } @else {
                          <span class="text-xs text-slate-400">Unassessed</span>
                        }
                      </td>
                      <td class="py-4 px-5 text-right">
                        <button
                          type="button"
                          (click)="openGradingModal(sub)"
                          class="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container cursor-pointer"
                        >
                          {{ sub.status === 'graded' ? 'Edit Grade' : 'Evaluate' }}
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

      <!-- Grading Modal (High Contrast Light Card) -->
      @if (activeGradingSub) {
        <div
          class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          (click)="activeGradingSub = null"
        >
          <div
            class="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 flex flex-col gap-4"
            (click)="$event.stopPropagation()"
          >
            <div class="flex items-start justify-between gap-4">
              <div>
                <span class="px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary text-[11px] font-bold uppercase">
                  Submission Evaluation
                </span>
                <h3 class="text-xl font-extrabold text-primary mt-1.5">Evaluate Student Submission</h3>
              </div>
              <button
                type="button"
                (click)="activeGradingSub = null"
                class="p-1.5 rounded-full text-slate-400 hover:text-primary cursor-pointer"
              >
                <span class="material-symbols-outlined">close</span>
              </button>
            </div>

            <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs flex flex-col gap-1.5 text-slate-700">
              <div>Student: <strong class="text-primary">{{ activeGradingSub.studentName }}</strong></div>
              <div>Assignment: <strong class="text-primary">{{ activeGradingSub.assignmentTitle }}</strong></div>
              <div>Batch: <strong class="text-primary">{{ activeGradingSub.className || activeGradingSub.courseName || 'Assigned Batch' }}</strong></div>
              <div class="flex items-center justify-between pt-1">
                <span>Attached Solution: <strong>{{ activeGradingSub.fileName || 'No file' }}</strong></span>
                @if (activeGradingSub.fileUrl || activeGradingSub.fileName) {
                  <button
                    type="button"
                    (click)="openSubmissionDocument(activeGradingSub)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary text-white text-[11px] font-bold cursor-pointer"
                  >
                    <span class="material-symbols-outlined text-xs">download</span>
                    <span>Inspect File</span>
                  </button>
                }
              </div>
            </div>

            @if (activeGradingSub.content || activeGradingSub.notes) {
              <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <span class="text-[11px] font-extrabold uppercase text-slate-500">Student Submission Notes</span>
                <p class="text-xs text-slate-800 mt-1 italic">
                  "{{ activeGradingSub.content || activeGradingSub.notes }}"
                </p>
              </div>
            }

            <form (ngSubmit)="handleSaveGrade()" class="flex flex-col gap-4">
              <div>
                <label class="block text-xs font-bold text-primary mb-1">
                  Marks Awarded (0 – {{ getAssignmentMaxMarks(activeGradingSub.assignmentId) }}) *
                </label>
                <input
                  type="number"
                  [(ngModel)]="gradeScore"
                  name="score"
                  min="0"
                  [max]="getAssignmentMaxMarks(activeGradingSub.assignmentId)"
                  required
                  class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:bg-white focus:border-primary"
                />
              </div>

              <div class="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span>Computed Letter Grade:</span>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  {{ computedGradeLetter }}
                </span>
              </div>

              <div>
                <label class="block text-xs font-bold text-primary mb-1">Lecturer Feedback &amp; Remarks *</label>
                <textarea
                  [(ngModel)]="feedbackComment"
                  name="feedback"
                  rows="3"
                  required
                  class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-primary"
                  placeholder="Provide specific academic feedback on accuracy, structure, and areas for improvement..."
                ></textarea>
              </div>

              @if (gradingError) {
                <div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {{ gradingError }}
                </div>
              }

              <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  (click)="activeGradingSub = null"
                  class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  [disabled]="isSavingGrade"
                  class="px-5 py-2.5 rounded-xl bg-secondary text-white text-xs font-bold hover:bg-[#a01055] disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {{ isSavingGrade ? 'Saving...' : 'Save & Issue Grade' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
})
export class TeacherAssignmentsPageComponent implements OnInit {
  lms = inject(LmsService);
  auth = inject(AuthService);

  activeSection: 'manage' | 'submissions' = 'manage';
  filterTab: 'all' | 'pending' | 'graded' = 'all';
  assignmentBatchFilter = 'all';
  selectedAssignmentFilter = 'all';

  // Create assignment form state
  newTitle = '';
  selectedCourseId = '';
  selectedClassId = '';
  newCategory: Assignment['category'] = 'coursework';
  newDueDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  newTotalMarks = 100;
  newDescription = '';
  newInstructions = '';
  uploadedDocName = '';
  uploadedDocMime = '';
  uploadedDocData = '';
  isPublishing = false;
  publishError = '';
  publishSuccess = '';

  // Grading modal state
  activeGradingSub: AssignmentSubmission | null = null;
  gradeScore = 85;
  feedbackComment = '';
  isSavingGrade = false;
  gradingError = '';

  ngOnInit(): void {
    this.lms.syncAllWithBackend();
    this.ensureDefaultSelection();
  }

  get authorizedBatches(): ClassCohort[] {
    return this.lms.getAuthorizedClassesForLecturer();
  }

  get authorizedCourses(): Course[] {
    const courseIds = new Set(this.authorizedBatches.map((b) => b.courseId));
    return this.lms.courses().filter((c) => courseIds.has(c.id));
  }

  get batchesForSelectedCourse(): ClassCohort[] {
    this.ensureDefaultSelection();
    return this.authorizedBatches.filter((b) => b.courseId === this.selectedCourseId);
  }

  private ensureDefaultSelection(): void {
    const courses = this.authorizedCourses;
    if (courses.length === 0) return;
    if (!courses.some((c) => c.id === this.selectedCourseId)) {
      this.selectedCourseId = courses[0].id;
    }
    const matchingBatches = this.authorizedBatches.filter((b) => b.courseId === this.selectedCourseId);
    if (matchingBatches.length > 0 && !matchingBatches.some((b) => b.id === this.selectedClassId)) {
      this.selectedClassId = matchingBatches[0].id;
    }
  }

  onProgramChange(courseId: string): void {
    this.selectedCourseId = courseId;
    const matchingBatches = this.authorizedBatches.filter((b) => b.courseId === courseId);
    this.selectedClassId = matchingBatches[0]?.id || '';
  }

  get scopedAssignments(): Assignment[] {
    const authBatchIds = new Set(this.authorizedBatches.map((b) => b.id));
    const authCourseIds = new Set(this.authorizedCourses.map((c) => c.id));
    const userId = this.auth.currentUser()?.id;
    return this.lms.assignments().filter((a) =>
      a.classId ? authBatchIds.has(a.classId) : authCourseIds.has(a.courseId) || a.lecturerId === userId
    );
  }

  get filteredAssignmentsList(): Assignment[] {
    if (this.assignmentBatchFilter === 'all') return this.scopedAssignments;
    return this.scopedAssignments.filter((a) => a.classId === this.assignmentBatchFilter);
  }

  get scopedSubmissions(): AssignmentSubmission[] {
    const asgIds = new Set(this.scopedAssignments.map((a) => a.id));
    return this.lms.submissions().filter((s) => asgIds.has(s.assignmentId));
  }

  get assignmentFilteredSubmissions(): AssignmentSubmission[] {
    if (this.selectedAssignmentFilter === 'all') return this.scopedSubmissions;
    return this.scopedSubmissions.filter((s) => s.assignmentId === this.selectedAssignmentFilter);
  }

  get pendingCount(): number {
    return this.scopedSubmissions.filter((s) => s.status !== 'graded').length;
  }

  get pendingForSelectedAssignment(): number {
    return this.assignmentFilteredSubmissions.filter((s) => s.status !== 'graded').length;
  }

  get gradedForSelectedAssignment(): number {
    return this.assignmentFilteredSubmissions.filter((s) => s.status === 'graded').length;
  }

  get filteredSubmissions(): AssignmentSubmission[] {
    const list = this.assignmentFilteredSubmissions;
    if (this.filterTab === 'pending') return list.filter((s) => s.status !== 'graded');
    if (this.filterTab === 'graded') return list.filter((s) => s.status === 'graded');
    return list;
  }

  getSubmissionCount(assignmentId: string): number {
    return this.scopedSubmissions.filter((s) => s.assignmentId === assignmentId).length;
  }

  getAssignmentMaxMarks(assignmentId: string): number {
    const asg = this.lms.assignments().find((a) => a.id === assignmentId);
    return asg?.totalMarks || asg?.maxScore || 100;
  }

  get computedGradeLetter(): string {
    const maxMarks = this.activeGradingSub ? this.getAssignmentMaxMarks(this.activeGradingSub.assignmentId) : 100;
    const pct = maxMarks > 0 ? Math.round((Number(this.gradeScore || 0) / maxMarks) * 100) : 0;
    if (pct >= 85) return 'Grade A (Distinction)';
    if (pct >= 70) return 'Grade B (Merit)';
    if (pct >= 50) return 'Grade C (Pass)';
    return 'Grade F (Fail)';
  }

  formatCategory(cat?: string): string {
    return (cat || 'coursework').replace(/_/g, ' ');
  }

  onBriefFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      this.publishError = 'Selected document exceeds 15 MB limit.';
      return;
    }
    this.publishError = '';
    this.uploadedDocName = file.name;
    this.uploadedDocMime = file.type || 'application/octet-stream';
    const reader = new FileReader();
    reader.onload = () => {
      this.uploadedDocData = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  }

  clearBriefFile(): void {
    this.uploadedDocName = '';
    this.uploadedDocMime = '';
    this.uploadedDocData = '';
  }

  createAssignment(): void {
    if (!this.newTitle.trim() || !this.selectedClassId) {
      this.publishError = 'Please provide an assignment title and select your batch.';
      return;
    }
    this.publishError = '';
    this.publishSuccess = '';
    this.isPublishing = true;

    const batch = this.authorizedBatches.find((b) => b.id === this.selectedClassId);
    const courseId = batch?.courseId || this.selectedCourseId;

    this.lms
      .createAssignmentAsync({
        title: this.newTitle.trim(),
        courseId,
        classId: this.selectedClassId,
        category: this.newCategory,
        dueDateTime: `${this.newDueDate}T23:59:00.000Z`,
        dueDate: this.newDueDate,
        totalMarks: Number(this.newTotalMarks) || 100,
        description: this.newDescription.trim(),
        instructions: this.newInstructions.trim() || this.newDescription.trim(),
        documentName: this.uploadedDocName || undefined,
        documentMimeType: this.uploadedDocMime || undefined,
        documentData: this.uploadedDocData || undefined,
      })
      .subscribe({
        next: (created) => {
          this.isPublishing = false;
          this.publishSuccess = `Published "${created.title}" to ${created.className || 'batch'} and saved to PostgreSQL.`;
          this.newTitle = '';
          this.newDescription = '';
          this.newInstructions = '';
          this.clearBriefFile();
        },
        error: (err) => {
          this.isPublishing = false;
          this.publishError = err?.error?.error || 'Could not publish assignment to database.';
        },
      });
  }

  deleteAssignment(asg: Assignment): void {
    if (!confirm(`Delete "${asg.title}" and all linked student submissions?`)) return;
    this.lms.deleteAssignmentAsync(asg.id).subscribe({
      error: (err) => {
        this.publishError = err?.error?.error || 'Could not delete assignment.';
      },
    });
  }

  viewSubmissionsForAssignment(asg: Assignment): void {
    this.selectedAssignmentFilter = asg.id;
    this.filterTab = 'all';
    this.activeSection = 'submissions';
  }

  openAssignmentDocument(asg: Assignment): void {
    this.lms.downloadAssignmentDocument(asg.id, asg.documentName).subscribe({
      error: (err) => alert(err?.error?.error || 'Could not download assignment brief document.'),
    });
  }

  openSubmissionDocument(sub: AssignmentSubmission): void {
    this.lms.downloadSubmissionDocument(sub.id, sub.fileName).subscribe({
      error: (err) => alert(err?.error?.error || 'Could not download student submission file.'),
    });
  }

  openGradingModal(sub: AssignmentSubmission): void {
    this.activeGradingSub = sub;
    this.gradingError = '';
    this.gradeScore = sub.marksAwarded ?? sub.grade ?? 85;
    this.feedbackComment =
      sub.feedbackComment || sub.feedback || 'Well structured submission meeting coursework criteria.';
  }

  handleSaveGrade(): void {
    if (!this.activeGradingSub) return;
    this.isSavingGrade = true;
    this.gradingError = '';
    this.lms
      .gradeSubmissionAsync(
        this.activeGradingSub.id,
        Number(this.gradeScore),
        this.feedbackComment.trim(),
        this.auth.currentUser()?.name || 'Faculty Lecturer'
      )
      .subscribe({
        next: () => {
          this.isSavingGrade = false;
          this.activeGradingSub = null;
        },
        error: (err) => {
          this.isSavingGrade = false;
          this.gradingError = err?.error?.error || 'Could not save grade.';
        },
      });
  }
}
