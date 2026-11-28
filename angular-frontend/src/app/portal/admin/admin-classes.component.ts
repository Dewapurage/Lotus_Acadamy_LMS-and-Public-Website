import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LmsService } from '../../core/services/lms.service';
import { ClassCohort } from '../../core/types/academic';

@Component({
  selector: 'app-admin-classes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-classes-page">
      <div class="page-title-row">
        <div>
          <h1 class="page-title">Class Cohorts & Lecture Scheduling</h1>
          <p class="page-subtitle">Configure lecture cohorts, assign faculty leads, and manage Zoom / Physical rooms.</p>
        </div>
        <button class="btn btn-primary" (click)="isCreateCohortOpen = true">
          <span class="material-symbols-outlined">add_circle</span>
          Create New Cohort
        </button>
      </div>

      <!-- Cohorts Table -->
      <div class="table-container card">
        <table class="table">
          <thead>
            <tr>
              <th>Cohort Name & Code</th>
              <th>Program</th>
              <th>Start Date</th>
              <th>Assigned Lecturer</th>
              <th>Schedule</th>
              <th>Delivery / Room</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (cls of lms.classes(); track cls.id) {
              <tr>
                <td>
                  <strong>{{ cls.name }}</strong>
                  <div class="code-text">{{ cls.code }}</div>
                </td>
                <td><span class="badge badge-pink">{{ cls.courseName || cls.languageName }}</span></td>
                <td><strong>{{ cls.startDate || 'TBA' }}</strong></td>
                <td>{{ cls.lecturerName }}</td>
                <td>{{ cls.scheduleDescription || cls.schedule }}</td>
                <td>
                  <span class="badge badge-indigo">{{ cls.meetingPlatform }}</span>
                  <div class="room-text">{{ cls.roomName }}</div>
                </td>
                <td>
                  <span class="badge" [ngClass]="cls.status === 'active' ? 'badge-emerald' : 'badge-amber'">
                    {{ cls.status | uppercase }}
                  </span>
                </td>
                <td>
                  <button class="btn btn-outline btn-sm" (click)="toggleCohortStatus(cls)">
                    {{ cls.status === 'active' ? 'Conclude' : 'Activate' }}
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Create Cohort Modal -->
      @if (isCreateCohortOpen) {
        <div class="modal-backdrop" (click)="isCreateCohortOpen = false">
          <div class="modal-content card" (click)="$event.stopPropagation()">
            <h3 class="modal-title">Schedule New Class Cohort</h3>
            <p class="modal-desc">Create a classroom timetable block and assign lead faculty.</p>

            <form (ngSubmit)="saveCohort()" class="cohort-form">
              <div class="form-group">
                <label class="form-label">Target Program *</label>
                <select [(ngModel)]="newCohort.courseId" name="courseId" class="form-select">
                  @for (c of lms.courses(); track c.id) {
                    <option [value]="c.id">{{ c.name }}</option>
                  }
                </select>
              </div>

              <div class="grid grid-cols-2 form-grid">
                <div class="form-group">
                  <label class="form-label">Cohort Batch Name *</label>
                  <input type="text" [(ngModel)]="newCohort.name" name="name" required class="form-input" placeholder="e.g. Japanese JLPT N4 - Intensive Evening Batch" />
                </div>
                <div class="form-group">
                  <label class="form-label">Batch Start Date *</label>
                  <input type="date" [(ngModel)]="newCohort.startDate" name="startDate" required class="form-input" />
                </div>
              </div>

              <div class="grid grid-cols-2 form-grid">
                <div class="form-group">
                  <label class="form-label">Batch Code *</label>
                  <input type="text" [(ngModel)]="newCohort.code" name="code" required class="form-input" placeholder="JPN-N4-EV-02" />
                </div>
                <div class="form-group">
                  <label class="form-label">Language</label>
                  <select [(ngModel)]="newCohort.languageName" name="lang" class="form-select">
                    @for (l of lms.languages(); track l.id) {
                      <option [value]="l.name">{{ l.name }}</option>
                    }
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-2 form-grid">
                <div class="form-group">
                  <label class="form-label">Assigned Lecturer</label>
                  <input type="text" [(ngModel)]="newCohort.lecturerName" name="lecturer" class="form-input" placeholder="Sensei Kenji Tanaka" />
                </div>
                <div class="form-group">
                  <label class="form-label">Platform / Mode</label>
                  <select [(ngModel)]="newCohort.meetingPlatform" name="platform" class="form-select">
                    <option value="Zoom">Zoom Video Bridge</option>
                    <option value="Google Meet">Google Meet</option>
                    <option value="In-Person">Physical Aluthgama Hall 04</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Timetable Schedule Description</label>
                <input type="text" [(ngModel)]="newCohort.schedule" name="sched" class="form-input" placeholder="Mon, Wed, Fri (6:00 PM - 8:30 PM IST)" />
              </div>

              <div class="modal-actions">
                <button type="button" class="btn btn-secondary" (click)="isCreateCohortOpen = false">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="!newCohort.name || !newCohort.code">
                  Schedule Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-classes-page {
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
    .code-text, .room-text {
      font-size: 0.6875rem;
      color: var(--text-muted);
    }
    .cohort-form {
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
export class AdminClassesPageComponent {
  lms = inject(LmsService);

  isCreateCohortOpen = false;

  newCohort = {
    courseId: 'course-ger-intensive',
    name: '',
    code: '',
    startDate: '2027-01-18',
    languageName: 'German',
    lecturerName: 'Sensei Kenji Tanaka',
    meetingPlatform: 'Zoom' as const,
    schedule: 'Mon, Wed, Fri 6:00 PM - 8:30 PM',
    capacity: 25
  };

  saveCohort(): void {
    if (!this.newCohort.name || !this.newCohort.code) return;
    const course = this.lms.courses().find((c) => c.id === this.newCohort.courseId);
    const cohort: ClassCohort = {
      id: `class-${Date.now()}`,
      courseId: course?.id || this.newCohort.courseId || 'course-ger-intensive',
      courseName: course?.name || this.newCohort.name,
      languageName: course?.languageName || this.newCohort.languageName,
      name: this.newCohort.name,
      code: this.newCohort.code,
      startDate: this.newCohort.startDate,
      intakeLabel: this.newCohort.name,
      roomName: 'Live Zoom Room Alpha',
      lecturerId: course?.assignedLecturerId || 'user-teacher-kenji',
      lecturerName: this.newCohort.lecturerName,
      lecturerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      scheduleDescription: this.newCohort.schedule,
      meetingPlatform: this.newCohort.meetingPlatform,
      capacity: this.newCohort.capacity,
      studentIds: [],
      status: 'upcoming'
    };

    this.lms.addClassCohort(cohort);
    this.isCreateCohortOpen = false;
  }

  toggleCohortStatus(cls: ClassCohort): void {
    const next = cls.status === 'active' ? 'completed' : 'active';
    this.lms.updateClassCohort(cls.id, { status: next });
  }
}
