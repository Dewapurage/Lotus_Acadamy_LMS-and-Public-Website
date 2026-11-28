import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LmsService } from '../../core/services/lms.service';
import { Course } from '../../core/types/academic';

@Component({
  selector: 'app-admin-courses',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-courses-page">
      <div class="page-title-row">
        <div>
          <h1 class="page-title">Curriculum & Course Management</h1>
          <p class="page-subtitle">Configure language programs, tuition fee structures, cohort capacities, and academic modules.</p>
        </div>
        <button class="btn btn-primary" (click)="isCreateModalOpen = true">
          <span class="material-symbols-outlined">add_circle</span>
          Create New Course
        </button>
      </div>

      <!-- Courses Table -->
      <div class="table-container card">
        <table class="table">
          <thead>
            <tr>
              <th>Course Name & Code</th>
              <th>Language & Level</th>
              <th>Tuition Fee (LKR)</th>
              <th>Duration</th>
              <th>Delivery</th>
              <th>Capacity</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (c of lms.courses(); track c.id) {
              <tr>
                <td>
                  <strong>{{ c.name }}</strong>
                  <div class="code-text">{{ c.code }}</div>
                </td>
                <td>
                  <span class="badge badge-pink">{{ c.languageName }}</span>
                  <span class="badge badge-indigo">{{ c.level }}</span>
                </td>
                <td>
                  <strong>LKR {{ (c.courseFee || 75000).toLocaleString() }}</strong>
                </td>
                <td>{{ c.durationWeeks }} Weeks</td>
                <td><span class="badge badge-slate">{{ c.classType }}</span></td>
                <td>{{ c.enrolledCount }} / {{ c.maxCapacity || 30 }}</td>
                <td>
                  <span class="badge" [ngClass]="c.status === 'active' ? 'badge-emerald' : 'badge-slate'">
                    {{ c.status | uppercase }}
                  </span>
                </td>
                <td>
                  <div class="actions-group">
                    <button class="btn btn-outline btn-sm" (click)="toggleCourseStatus(c)">
                      {{ c.status === 'active' ? 'Archive' : 'Activate' }}
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Create Course Modal -->
      @if (isCreateModalOpen) {
        <div class="modal-backdrop" (click)="isCreateModalOpen = false">
          <div class="modal-content card" (click)="$event.stopPropagation()">
            <h3 class="modal-title">Create Academic Course</h3>
            <p class="modal-desc">Define a new certified language curriculum for student enrollment.</p>

            <form (ngSubmit)="saveNewCourse()" class="course-form">
              <div class="form-group">
                <label class="form-label">Course Title *</label>
                <input type="text" [(ngModel)]="newCourse.name" name="name" required class="form-input" placeholder="e.g. Spanish DELE B1 Intensive Diplomat" />
              </div>

              <div class="grid grid-cols-2 form-grid">
                <div class="form-group">
                  <label class="form-label">Course Code *</label>
                  <input type="text" [(ngModel)]="newCourse.code" name="code" required class="form-input" placeholder="SPA-B1-2026" />
                </div>
                <div class="form-group">
                  <label class="form-label">Language</label>
                  <select [(ngModel)]="newCourse.languageName" name="language" class="form-select">
                    @for (lang of lms.languages(); track lang.id) {
                      <option [value]="lang.name">{{ lang.name }}</option>
                    }
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-2 form-grid">
                <div class="form-group">
                  <label class="form-label">CEFR Level</label>
                  <input type="text" [(ngModel)]="newCourse.level" name="level" class="form-input" placeholder="B1 Intermediate" />
                </div>
                <div class="form-group">
                  <label class="form-label">Delivery Mode</label>
                  <select [(ngModel)]="newCourse.classType" name="classType" class="form-select">
                    <option value="Online">Online Interactive</option>
                    <option value="Physical">Physical Academy</option>
                    <option value="Hybrid">Hybrid Cohort</option>
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-2 form-grid">
                <div class="form-group">
                  <label class="form-label">Course Tuition Fee (LKR) *</label>
                  <input type="number" [(ngModel)]="newCourse.courseFee" name="fee" required class="form-input" />
                </div>
                <div class="form-group">
                  <label class="form-label">Duration (Weeks)</label>
                  <input type="number" [(ngModel)]="newCourse.durationWeeks" name="duration" class="form-input" />
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Course Description</label>
                <textarea [(ngModel)]="newCourse.description" name="desc" rows="3" class="form-textarea" placeholder="Provide syllabus overview..."></textarea>
              </div>

              <div class="modal-actions">
                <button type="button" class="btn btn-secondary" (click)="isCreateModalOpen = false">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="!newCourse.name || !newCourse.code">
                  Save & Publish Course
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-courses-page {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }
    .page-title-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .page-title {
      font-size: 2rem;
      font-weight: 800;
      color: #051339;
      letter-spacing: -0.025em;
      margin: 0 0 0.35rem 0;
    }
    .page-subtitle {
      font-size: 0.9375rem;
      color: #475569;
      margin: 0;
    }
    .code-text {
      font-size: 0.6875rem;
      font-family: monospace;
      color: var(--text-muted);
    }
    .course-form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      margin-top: 1rem;
    }
    .form-grid {
      gap: 1.25rem;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      border-top: 1px solid var(--border-subtle);
      padding-top: 1rem;
    }
  `]
})
export class AdminCoursesPageComponent {
  lms = inject(LmsService);

  isCreateModalOpen = false;

  newCourse = {
    name: '',
    code: '',
    languageName: 'German',
    level: 'B1',
    classType: 'Online' as const,
    courseFee: 75000,
    registrationFee: 2500,
    durationWeeks: 16,
    maxCapacity: 30,
    description: 'Comprehensive language training program aligned with official embassy exams.'
  };

  saveNewCourse(): void {
    if (!this.newCourse.name || !this.newCourse.code) return;
    const courseId = `course-${Date.now()}`;
    const course: Course = {
      id: courseId,
      name: this.newCourse.name,
      code: this.newCourse.code,
      languageId: 'lang-ger',
      languageName: this.newCourse.languageName,
      level: this.newCourse.level,
      category: 'Flagship',
      description: this.newCourse.description,
      objectives: ['Master professional conversation', 'Pass official CEFR exam with distinction'],
      thumbnail: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
      bgGradient: 'from-pink-900 to-indigo-950',
      courseFee: this.newCourse.courseFee,
      registrationFee: this.newCourse.registrationFee,
      durationWeeks: this.newCourse.durationWeeks,
      startDate: new Date().toISOString().split('T')[0],
      endDate: '2026-08-30',
      classType: this.newCourse.classType,
      maxCapacity: this.newCourse.maxCapacity,
      enrolledCount: 1,
      assignedLecturerId: 'user-teacher-anja',
      assignedLecturerName: 'Dr. Anja Weber',
      status: 'active',
      hasCertificate: true,
      totalModulesCount: 4
    };

    this.lms.addCourse(course);
    this.isCreateModalOpen = false;
  }

  toggleCourseStatus(course: Course): void {
    const next = course.status === 'active' ? 'archived' : 'active';
    this.lms.updateCourse(course.id, { status: next });
  }
}
