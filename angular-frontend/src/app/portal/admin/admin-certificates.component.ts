import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';
import { Course } from '../../core/types/academic';
import { User } from '../../core/types/auth';

@Component({
  selector: 'app-admin-certificates',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-certificates-page">
      <div class="page-title-row">
        <div>
          <h1 class="page-title">Certificate Issuance &amp; Validation Engine</h1>
          <p class="page-subtitle">
            Admin-only credential issuance backed by the database certifications table. Enforces minimum 80% attendance and 50% passing exam grade before issuing.
          </p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" (click)="refreshData()">
          <span class="material-symbols-outlined text-sm">refresh</span>
          <span>Refresh Records</span>
        </button>
      </div>

      <!-- Policy Engine Verification Banner -->
      <div class="policy-box card">
        <span class="material-symbols-outlined policy-icon">policy</span>
        <div class="policy-text">
          <strong>Academic Accreditation Standard (Admin-Only Issuance):</strong>
          <span>Only an Administrator can issue or revoke certifications. A minimum verified attendance rate of 80% and a passing grade of 50% are mandatory.</span>
        </div>
      </div>

      <div class="grid grid-cols-2 main-layout">
        <!-- Certificate Issuance Form -->
        <div class="issuance-form-card card">
          <h3 class="form-title">Issue Official Completion Diploma</h3>

          @if (errorMessage) {
            <div class="error-banner">
              <span class="material-symbols-outlined">error</span>
              <span>{{ errorMessage }}</span>
            </div>
          }

          @if (needsAdminReauth) {
            <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:0.75rem;padding:1rem;display:flex;flex-direction:column;gap:0.65rem;">
              <div style="font-size:0.8125rem;font-weight:700;color:#92400e;">
                Confirm Admin Session ({{ auth.currentUser()?.email }})
              </div>
              <div style="font-size:0.75rem;color:#78350f;">
                Your session token needs refresh before issuing certificates. Enter your admin password to authorize and proceed immediately:
              </div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <input
                  type="password"
                  [(ngModel)]="reauthPassword"
                  [ngModelOptions]="{ standalone: true }"
                  placeholder="Enter admin password"
                  class="form-input"
                  style="flex:1;min-width:180px;padding:0.5rem 0.75rem;font-size:0.8rem;"
                />
                <button
                  type="button"
                  (click)="reverifyAdminAndRetry()"
                  [disabled]="isReauthenticating || !reauthPassword"
                  class="btn btn-primary btn-sm"
                >
                  {{ isReauthenticating ? 'Verifying...' : 'Authorize & Issue' }}
                </button>
              </div>
            </div>
          }

          @if (successMessage) {
            <div class="success-banner">
              <span class="material-symbols-outlined">check_circle</span>
              <span>{{ successMessage }}</span>
            </div>
          }

          <form (ngSubmit)="handleIssueCertificate()" class="issuance-form">
            <div class="form-group">
              <label class="form-label">Select Registered Student *</label>
              <select
                [(ngModel)]="selectedStudentUserId"
                (ngModelChange)="onStudentSelected($event)"
                name="selectedStudentUserId"
                required
                class="form-select"
              >
                <option value="">-- Choose a student from database --</option>
                @for (stu of studentsList(); track stu.id) {
                  <option [value]="stu.id">
                    {{ stu.name }} — {{ stu.studentId || stu.id }} ({{ stu.email }})
                  </option>
                }
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Student Full Name *</label>
                <input type="text" [(ngModel)]="studentName" name="name" required class="form-input" placeholder="Select a student above" />
              </div>

              <div class="form-group">
                <label class="form-label">Student ID *</label>
                <input type="text" [(ngModel)]="studentId" name="stuId" required class="form-input" placeholder="STU-2026-XXXX" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Select Course *</label>
              <select
                [(ngModel)]="selectedCourseId"
                (ngModelChange)="onCourseSelected($event)"
                name="selectedCourseId"
                required
                class="form-select"
              >
                <option value="">-- Choose a course --</option>
                @for (crs of availableCourses(); track crs.id) {
                  <option [value]="crs.id">
                    {{ isStudentEnrolledIn(crs.id) ? '[Enrolled] ' : '' }}{{ crs.name }} ({{ crs.languageName }} • {{ crs.level }})
                  </option>
                }
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Language</label>
                <input type="text" [(ngModel)]="language" name="lang" class="form-input" placeholder="German / Japanese / French" />
              </div>

              <div class="form-group">
                <label class="form-label">CEFR / Track Level</label>
                <input type="text" [(ngModel)]="level" name="lvl" class="form-input" placeholder="A1 / B2 / N3" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Verified Attendance Rate (%) *</label>
                <input type="number" [(ngModel)]="attendanceRate" name="att" min="0" max="100" required class="form-input" />
              </div>

              <div class="form-group">
                <label class="form-label">Overall Exam Score (%) *</label>
                <input type="number" [(ngModel)]="overallGrade" name="grade" min="0" max="100" required class="form-input" />
              </div>
            </div>

            <button type="submit" [disabled]="isIssuing" class="btn btn-primary btn-lg submit-btn">
              <span class="material-symbols-outlined">workspace_premium</span>
              <span>{{ isIssuing ? 'Issuing Certification...' : 'Validate & Issue Certificate' }}</span>
            </button>
          </form>
        </div>

        <!-- Recently Issued Certificates List -->
        <div class="issued-certs-card card">
          <h3 class="form-title">Issued Certifications Database ({{ lms.certificates().length }})</h3>
          <p class="card-desc">Only admin-issued credentials stored in the database certifications table appear to students.</p>

          @if (lms.certificates().length === 0) {
            <div style="padding:2rem;text-align:center;color:#64748b;font-size:0.85rem;background:#f8fafc;border-radius:0.75rem;border:1px dashed #cbd5e1;">
              No certifications have been issued yet. Select an eligible student and course on the left to issue one.
            </div>
          } @else {
            <div class="certs-list">
              @for (cert of lms.certificates(); track cert.id) {
                <div class="cert-item-row">
                  <div class="cert-details">
                    <div class="cert-recipient">{{ cert.studentName }} <span class="cert-sid">({{ cert.studentId }})</span></div>
                    <div class="cert-course">{{ cert.courseName }} ({{ cert.level }})</div>
                    <div class="cert-hash-line">
                      {{ cert.certificateNumber }} • {{ cert.gradeAchieved }} • Hash: {{ cert.verificationCode }}
                    </div>
                    @if (cert.issuedByName) {
                      <div class="cert-hash-line">Issued by Admin: {{ cert.issuedByName }}</div>
                    }
                  </div>
                  <div class="cert-status-col">
                    <span class="badge badge-emerald">ISSUED</span>
                    <span class="cert-date">{{ cert.issueDate }}</span>
                    <button
                      type="button"
                      class="btn btn-danger btn-sm"
                      style="padding:0.2rem 0.55rem;font-size:0.7rem;"
                      (click)="requestRevoke(cert)"
                    >
                      Revoke
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>

      @if (pendingRevokeCert) {
        <div class="modal-backdrop" (click)="cancelRevoke()">
          <div class="modal-content" style="max-width:440px;" (click)="$event.stopPropagation()">
            <h3 class="modal-title" style="color:#b91c1c;">Confirm Certificate Revocation</h3>
            <p class="modal-desc" style="margin:0.65rem 0 1rem;">
              Are you sure you want to permanently revoke <strong>{{ pendingRevokeCert.certificateNumber }}</strong> for
              <strong>{{ pendingRevokeCert.studentName }}</strong> ({{ pendingRevokeCert.courseName }})?
            </p>
            <div style="display:flex;justify-content:flex-end;gap:0.65rem;">
              <button type="button" class="btn btn-outline btn-sm" (click)="cancelRevoke()">Cancel</button>
              <button type="button" class="btn btn-danger btn-sm" (click)="confirmRevoke()">Yes, Revoke Certificate</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-certificates-page {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }
    .page-title-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1rem;
      flex-wrap: wrap;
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
    .policy-box {
      padding: 1.25rem 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 1rem;
    }
    .policy-icon {
      font-size: 2rem;
      color: #2563eb;
    }
    .policy-text {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      font-size: 0.875rem;
      color: #334155;
    }
    .policy-text strong {
      color: #051339;
    }
    .main-layout {
      gap: 2rem;
    }
    .issuance-form-card, .issued-certs-card {
      padding: 2rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 1.25rem;
      box-shadow: 0 4px 20px -2px rgba(5, 19, 57, 0.05);
    }
    .form-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: #051339;
      margin: 0;
    }
    .card-desc {
      font-size: 0.8125rem;
      color: var(--text-muted);
      margin: 0;
    }
    .error-banner {
      background: #fef2f2;
      border: 1px solid #fecaca;
      padding: 0.75rem 1rem;
      border-radius: 0.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #991b1b;
      font-size: 0.8125rem;
      font-weight: 600;
    }
    .success-banner {
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      padding: 0.75rem 1rem;
      border-radius: 0.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #065f46;
      font-size: 0.8125rem;
      font-weight: 600;
    }
    .issuance-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .submit-btn {
      margin-top: 0.5rem;
    }
    .certs-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      max-height: 520px;
      overflow-y: auto;
    }
    .cert-item-row {
      padding: 1rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 0.75rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }
    .cert-details {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }
    .cert-recipient {
      font-size: 0.9375rem;
      font-weight: 800;
      color: #051339;
    }
    .cert-sid {
      font-size: 0.75rem;
      font-weight: 600;
      color: #64748b;
    }
    .cert-course {
      font-size: 0.8125rem;
      color: #b61362;
      font-weight: 600;
    }
    .cert-hash-line {
      font-size: 0.6875rem;
      font-family: monospace;
      color: var(--text-muted);
    }
    .cert-status-col {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.35rem;
      flex-shrink: 0;
    }
    .cert-date {
      font-size: 0.6875rem;
      color: var(--text-muted);
    }
    @media (max-width: 900px) {
      .main-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class AdminCertificatesPageComponent implements OnInit {
  lms = inject(LmsService);
  auth = inject(AuthService);

  selectedStudentUserId = '';
  selectedCourseId = '';
  studentName = '';
  studentId = '';
  language = '';
  level = '';
  courseName = '';
  attendanceRate = 85;
  overallGrade = 75;

  isIssuing = false;
  errorMessage = '';
  successMessage = '';
  needsAdminReauth = false;
  reauthPassword = '';
  isReauthenticating = false;
  pendingRevokeCert: any = null;
  private pendingIssueRetry = false;

  readonly studentsList = computed<User[]>(() =>
    this.auth.usersList().filter((u) => u.role === 'student')
  );

  readonly selectedStudent = computed<User | undefined>(() =>
    this.studentsList().find((u) => u.id === this.selectedStudentUserId)
  );

  readonly availableCourses = computed<Course[]>(() => {
    const enrolled = new Set(this.selectedStudent()?.enrolledCourseIds || []);
    return [...this.lms.courses()].sort((a, b) => {
      const aIn = enrolled.has(a.id) ? 0 : 1;
      const bIn = enrolled.has(b.id) ? 0 : 1;
      return aIn - bIn;
    });
  });

  ngOnInit(): void {
    this.refreshData();
    if (this.auth.userRole() === 'admin' && !this.auth.hasMatchingAuthToken()) {
      this.needsAdminReauth = true;
    }
  }

  refreshData(): void {
    this.auth.syncWithBackend();
    this.lms.syncAllWithBackend();
    this.lms.loadCertificates();
  }

  isStudentEnrolledIn(courseId: string): boolean {
    return (this.selectedStudent()?.enrolledCourseIds || []).includes(courseId);
  }

  onStudentSelected(userId: string): void {
    const stu = this.studentsList().find((u) => u.id === userId);
    if (!stu) {
      this.studentName = '';
      this.studentId = '';
      return;
    }
    this.studentName = stu.name;
    this.studentId = stu.studentId || stu.id;

    // Auto-select the student's first enrolled course if available
    const firstCourseId = stu.enrolledCourseIds?.[0];
    if (firstCourseId) {
      this.selectedCourseId = firstCourseId;
      this.onCourseSelected(firstCourseId);
    }

    // Suggest attendance and score from recorded student data if present
    const matchesStu = (sid: string) => sid === stu.id || (stu.studentId && sid === stu.studentId);
    const att = this.lms.attendanceRecords().filter((a) => matchesStu(a.studentId));
    if (att.length > 0) {
      const present = att.filter((a) => a.status === 'present' || a.status === 'late').length;
      this.attendanceRate = Math.round((present / att.length) * 100);
    }

    const subScores = this.lms.submissions()
      .filter((s) => matchesStu(s.studentId) && typeof s.marksAwarded === 'number')
      .map((s) => Number(s.marksAwarded));
    const quizScores = this.lms.quizAttempts()
      .filter((q) => matchesStu(q.studentId))
      .map((q) => Number(q.score));
    const allScores = [...subScores, ...quizScores];
    if (allScores.length > 0) {
      this.overallGrade = Math.round(allScores.reduce((sum, n) => sum + n, 0) / allScores.length);
    }
  }

  onCourseSelected(courseId: string): void {
    const course = this.lms.courses().find((c) => c.id === courseId);
    if (!course) {
      this.courseName = '';
      return;
    }
    this.courseName = course.name;
    this.language = course.languageName || '';
    this.level = course.level || '';
  }

  handleIssueCertificate(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.auth.userRole() !== 'admin') {
      this.errorMessage = 'Forbidden: Only an Administrator can issue certifications.';
      return;
    }

    if (!this.studentId.trim() || !this.studentName.trim() || !this.courseName.trim()) {
      this.errorMessage = 'Please select a student and a course before issuing a certification.';
      return;
    }

    if (this.attendanceRate < 80) {
      this.errorMessage = `Certificate Denied: Attendance rate of ${this.attendanceRate}% does not satisfy the mandatory 80% qualification criteria.`;
      return;
    }

    if (this.overallGrade < 50) {
      this.errorMessage = `Certificate Denied: Overall exam score of ${this.overallGrade}% is below the minimum passing threshold (50%).`;
      return;
    }

    this.isIssuing = true;
    this.needsAdminReauth = false;
    this.lms.issueCertificateAsync({
      studentName: this.studentName.trim(),
      studentId: this.studentId.trim(),
      courseId: this.selectedCourseId || undefined,
      courseName: this.courseName.trim(),
      language: this.language.trim() || 'Modern Language',
      level: this.level.trim() || 'Core',
      attendanceRate: Number(this.attendanceRate),
      overallGrade: Number(this.overallGrade)
    }).subscribe({
      next: (cert) => {
        this.isIssuing = false;
        this.pendingIssueRetry = false;
        this.successMessage = `Certificate ${cert.certificateNumber} issued to ${cert.studentName} (Hash: ${cert.verificationCode}).`;
      },
      error: (err) => {
        this.isIssuing = false;
        if (err?.status === 401 || err?.status === 403) {
          this.needsAdminReauth = true;
          this.pendingIssueRetry = true;
        }
        this.errorMessage = err?.error?.error || 'Could not issue certification. Verify you are signed in as Admin.';
      }
    });
  }

  reverifyAdminAndRetry(): void {
    const email = this.auth.currentUser()?.email;
    if (!email || !this.reauthPassword) return;
    this.isReauthenticating = true;
    this.errorMessage = '';
    this.auth.apiLogin(email, this.reauthPassword).subscribe({
      next: () => {
        this.isReauthenticating = false;
        this.reauthPassword = '';
        this.needsAdminReauth = false;
        if (this.pendingIssueRetry && this.studentId.trim() && this.courseName.trim()) {
          this.handleIssueCertificate();
        }
      },
      error: (err) => {
        this.isReauthenticating = false;
        this.errorMessage = err?.error?.error || 'Admin password verification failed.';
      }
    });
  }

  requestRevoke(cert: any): void {
    this.pendingRevokeCert = cert;
  }

  cancelRevoke(): void {
    this.pendingRevokeCert = null;
  }

  confirmRevoke(): void {
    if (!this.pendingRevokeCert) return;
    const certId = this.pendingRevokeCert.id;
    this.pendingRevokeCert = null;
    this.revoke(certId);
  }

  revoke(certId: string): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.lms.revokeCertificate(certId).subscribe({
      next: () => {
        this.successMessage = 'Certification revoked and removed from student portal.';
      },
      error: (err) => {
        if (err?.status === 401 || err?.status === 403) {
          this.needsAdminReauth = true;
        }
        this.errorMessage = err?.error?.error || 'Failed to revoke certification.';
      }
    });
  }
}
