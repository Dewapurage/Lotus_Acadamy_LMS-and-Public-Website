import { Component, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';

interface StudentRosterRow {
  studentId: string;
  name: string;
  status: 'present' | 'absent' | 'late' | 'excused';
}

@Component({
  selector: 'app-teacher-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="teacher-attendance-page">
      <div class="page-title-row">
        <div>
          <h1 class="page-title">Session Attendance Register</h1>
          <p class="page-subtitle">Mark live attendance for enrolled cohorts to enforce the mandatory 80% certification policy.</p>
        </div>
        <button class="btn btn-primary" (click)="saveAttendanceRegister()">
          <span class="material-symbols-outlined">save</span>
          Save Attendance Register
        </button>
      </div>

      @if (saveSuccess) {
        <div class="alert-success card">
          <span class="material-symbols-outlined icon">check_circle</span>
          <div>
            <strong>Attendance Register Saved!</strong>
            <p>Session log has been processed and official credits added to all student ledgers.</p>
          </div>
        </div>
      }

      <!-- Cohort & Date Control Panel -->
      <div class="control-panel card">
        <div class="control-grid">
          <div class="form-group">
            <label class="form-label">Select Class Cohort</label>
            <select [(ngModel)]="selectedClassId" class="form-select">
              @for (c of authorizedClasses; track c.id) {
                <option [value]="c.id">{{ c.name }} ({{ c.languageName }})</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Session Date</label>
            <input type="date" [(ngModel)]="sessionDate" class="form-input" />
          </div>

          <div class="form-group">
            <label class="form-label">Lecture Session Topic</label>
            <input type="text" [(ngModel)]="sessionTopic" class="form-input" placeholder="e.g. Subordinate Clauses & Modal Particles" />
          </div>
        </div>

        <div class="bulk-actions">
          <button class="btn btn-secondary btn-sm" (click)="markAll('present')">
            Mark All Present
          </button>
          <button class="btn btn-secondary btn-sm" (click)="markAll('absent')">
            Reset to Absent
          </button>
        </div>
      </div>

      <!-- Roster Table -->
      <div class="table-container card">
        <table class="table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Full Name</th>
              <th>Attendance Status</th>
              <th>Current Action</th>
            </tr>
          </thead>
          <tbody>
            @for (student of roster; track student.studentId) {
              <tr>
                <td><span class="stu-id">{{ student.studentId }}</span></td>
                <td><strong>{{ student.name }}</strong></td>
                <td>
                  <span class="badge" [ngClass]="getBadgeClass(student.status)">
                    {{ student.status | uppercase }}
                  </span>
                </td>
                <td>
                  <div class="status-btn-group">
                    <button 
                      class="status-btn present" 
                      [class.active]="student.status === 'present'"
                      (click)="student.status = 'present'"
                    >
                      Present
                    </button>
                    <button 
                      class="status-btn late" 
                      [class.active]="student.status === 'late'"
                      (click)="student.status = 'late'"
                    >
                      Late
                    </button>
                    <button 
                      class="status-btn excused" 
                      [class.active]="student.status === 'excused'"
                      (click)="student.status = 'excused'"
                    >
                      Excused
                    </button>
                    <button 
                      class="status-btn absent" 
                      [class.active]="student.status === 'absent'"
                      (click)="student.status = 'absent'"
                    >
                      Absent
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .teacher-attendance-page {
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
    .control-panel {
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 1.25rem;
      box-shadow: 0 4px 20px -2px rgba(5, 19, 57, 0.05);
    }
    .control-grid {
      display: grid;
      grid-template-columns: 1.5fr 1fr 1.5fr;
      gap: 1.25rem;
    }
    .bulk-actions {
      display: flex;
      gap: 0.75rem;
      border-top: 1px solid #e2e8f0;
      padding-top: 1rem;
    }
    .alert-success {
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      padding: 1rem 1.25rem;
      border-radius: 1rem;
      display: flex;
      gap: 0.75rem;
      color: #065f46;
      font-size: 0.875rem;
      font-weight: 600;
    }
    .alert-success .icon {
      color: var(--lotus-emerald);
      font-size: 1.5rem;
    }
    .stu-id {
      font-family: monospace;
      color: var(--lotus-pink);
    }
    .status-btn-group {
      display: flex;
      gap: 0.35rem;
    }
    .status-btn {
      padding: 0.25rem 0.6rem;
      border-radius: 0.375rem;
      border: 1px solid var(--border-subtle);
      background: transparent;
      color: var(--text-muted);
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .status-btn:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.05);
    }
    .status-btn.present.active {
      background: rgba(16, 185, 129, 0.2);
      border-color: #10b981;
      color: #34d399;
    }
    .status-btn.late.active {
      background: rgba(245, 158, 11, 0.2);
      border-color: #f59e0b;
      color: #fbbf24;
    }
    .status-btn.excused.active {
      background: rgba(99, 102, 241, 0.2);
      border-color: #6366f1;
      color: #818cf8;
    }
    .status-btn.absent.active {
      background: rgba(239, 68, 68, 0.2);
      border-color: #ef4444;
      color: #f87171;
    }
    @media (max-width: 900px) {
      .control-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class TeacherAttendancePageComponent {
  lms = inject(LmsService);
  auth = inject(AuthService);

  selectedClassId = '';
  sessionDate = new Date().toISOString().split('T')[0];
  sessionTopic = 'Language Skills & Interactive Tutorial';
  saveSuccess = false;

  roster: StudentRosterRow[] = [
    { studentId: 'STU-2026-0042', name: 'A. K. Dinesh Silva', status: 'present' },
    { studentId: 'STU-2026-0118', name: 'Kasun Chamara Perera', status: 'present' },
    { studentId: 'STU-2026-0205', name: 'Nadeeka Wickramasinghe', status: 'late' },
    { studentId: 'STU-2026-0312', name: 'Sandun Jayawardena', status: 'present' },
    { studentId: 'STU-2026-0444', name: 'Thilini Gunasekara', status: 'excused' },
    { studentId: 'STU-2026-0520', name: 'Pradeep Senanayake', status: 'absent' }
  ];

  constructor() {
    effect(() => {
      const classes = this.authorizedClasses;
      if (classes.length > 0 && (!this.selectedClassId || !classes.some((c) => c.id === this.selectedClassId))) {
        this.selectedClassId = classes[0].id;
      }
    });
  }

  get authorizedClasses() {
    return this.lms.getAuthorizedClassesForLecturer();
  }

  markAll(status: 'present' | 'absent'): void {
    this.roster.forEach((s) => (s.status = status));
  }

  getBadgeClass(status: string): string {
    switch (status) {
      case 'present': return 'badge-emerald';
      case 'late': return 'badge-amber';
      case 'excused': return 'badge-indigo';
      case 'absent': return 'badge-pink';
      default: return 'badge-slate';
    }
  }

  saveAttendanceRegister(): void {
    const selectedClass =
      this.authorizedClasses.find((c) => c.id === this.selectedClassId) || this.authorizedClasses[0];
    const resolvedClassId = selectedClass?.id || this.selectedClassId;
    const resolvedClassName = selectedClass?.name || 'Assigned Language Cohort';

    for (const s of this.roster) {
      this.lms.recordAttendance({
        id: `att-${Date.now()}-${s.studentId}`,
        classId: resolvedClassId,
        className: resolvedClassName,
        studentId: s.studentId,
        studentName: s.name,
        date: this.sessionDate,
        status: s.status,
        sessionTopic: this.sessionTopic,
        hoursAttended: s.status === 'present' ? 1.5 : s.status === 'late' ? 1.0 : 0
      });
    }

    this.saveSuccess = true;
    setTimeout(() => {
      this.saveSuccess = false;
    }, 4000);
  }
}
