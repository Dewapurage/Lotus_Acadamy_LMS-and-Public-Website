import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LmsService } from '../../core/services/lms.service';
import { ClassCohort } from '../../core/types/academic';

@Component({
  selector: 'app-teacher-classes',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="teacher-classes-page">
      <div class="page-title-row">
        <div>
          <h1 class="page-title">Assigned Cohorts & Classes</h1>
          <p class="page-subtitle">Manage class schedules, launch live video rooms, and monitor student rosters.</p>
        </div>
      </div>

      <div class="classes-grid">
        @for (cls of lms.getAuthorizedClassesForLecturer(); track cls.id) {
          <div class="class-card card">
            <div class="class-card-header">
              <span class="badge badge-pink">{{ cls.languageName }}</span>
              <span class="badge badge-slate">{{ cls.meetingPlatform }}</span>
            </div>

            <h3 class="class-title">{{ cls.name }}</h3>
            <div class="class-code">Batch Code: {{ cls.code }}</div>

            <div class="class-info-block">
              <div class="info-row">
                <span class="material-symbols-outlined icon">schedule</span>
                <span>{{ cls.scheduleDescription || cls.schedule || 'Sat & Sun 8:30 AM - 1:30 PM' }}</span>
              </div>
              <div class="info-row">
                <span class="material-symbols-outlined icon">room</span>
                <span>Location / Link: {{ cls.roomName || 'Zoom Room Central' }}</span>
              </div>
              <div class="info-row">
                <span class="material-symbols-outlined icon">groups</span>
                <span>Capacity: {{ cls.capacity }} Students</span>
              </div>
            </div>

            <div class="card-actions">
              <a routerLink="/portal/teacher/attendance" class="btn btn-outline btn-sm">
                Mark Attendance
              </a>
              <a routerLink="/portal/teacher/quizzes" [queryParams]="{ classId: cls.id }" class="btn btn-outline btn-sm">
                Materials &amp; Quizzes
              </a>
              <button class="btn btn-primary btn-sm" (click)="launchSession(cls)">
                <span class="material-symbols-outlined">videocam</span>
                Start Live Lecture
              </button>
            </div>
          </div>
        } @empty {
          <div class="card" style="grid-column: 1 / -1; text-align: center; padding: 2.5rem;">
            <p class="page-subtitle">No active cohorts are assigned to your teaching department yet.</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .teacher-classes-page {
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
    .classes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 1.75rem;
    }
    .class-card {
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 1.25rem;
      box-shadow: 0 4px 20px -2px rgba(5, 19, 57, 0.05);
    }
    .class-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .class-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: #051339;
      margin: 0;
    }
    .class-code {
      font-size: 0.75rem;
      font-family: monospace;
      color: var(--text-muted);
    }
    .class-info-block {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-subtle);
      border-radius: 0.5rem;
      padding: 1rem;
    }
    .info-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.8125rem;
      color: var(--text-secondary);
    }
    .info-row .icon {
      font-size: 1rem;
      color: var(--lotus-pink);
    }
    .card-actions {
      display: flex;
      gap: 0.75rem;
      margin-top: auto;
      border-top: 1px solid var(--border-subtle);
      padding-top: 1rem;
    }
    .card-actions .btn {
      flex: 1;
    }
  `]
})
export class TeacherClassesPageComponent {
  lms = inject(LmsService);

  launchSession(cls: ClassCohort): void {
    alert(`Starting live broadcast for ${cls.name}... Launching Zoom SDK video bridge.`);
  }
}
