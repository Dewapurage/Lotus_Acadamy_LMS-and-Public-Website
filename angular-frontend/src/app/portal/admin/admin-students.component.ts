import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { LmsService } from '../../core/services/lms.service';
import { User } from '../../core/types/auth';

@Component({
  selector: 'app-admin-students',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-students-page">
      <div class="page-title-row">
        <div>
          <div class="page-badge">
            <span class="material-symbols-outlined text-xs">school</span>
            <span>Matriculation Ledger · Student Affairs</span>
          </div>
          <h1 class="page-title">Student Directory & Matriculation Ledger</h1>
          <p class="page-subtitle">Oversee registered candidates, linked guardians, account statuses, and attendance compliance.</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openRegisterModal()">
          <span class="material-symbols-outlined text-base">person_add</span>
          <span>Register Student &amp; Guardian</span>
        </button>
      </div>

      <!-- Search & Filters -->
      <div class="filter-card card">
        <div class="search-input-wrap">
          <span class="material-symbols-outlined icon">search</span>
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            placeholder="Search by student name, ID, or email..."
            class="form-input"
          />
        </div>

        <div class="filter-select-wrap">
          <select [(ngModel)]="statusFilter" class="form-select">
            <option value="all">All Account Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive / Deactivated</option>
          </select>
        </div>
      </div>

      <!-- Status / Error Banners -->
      @if (crudMessage) {
        <div style="padding:0.75rem 1rem;border-radius:0.75rem;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:0.82rem;font-weight:600;">
          {{ crudMessage }}
        </div>
      }
      @if (crudError) {
        <div style="padding:0.75rem 1rem;border-radius:0.75rem;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:0.82rem;font-weight:600;">
          {{ crudError }}
        </div>
      }

      <!-- Students Table -->
      <div class="table-container card">
        <table class="table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Full Name</th>
              <th>Email Address</th>
              <th>Linked Guardian</th>
              <th>Status</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (student of filteredStudents; track student.id) {
              <tr>
                <td><span class="stu-id">{{ student.studentId || 'STU-2026-REG' }}</span></td>
                <td><strong>{{ student.name }}</strong></td>
                <td>{{ student.email }}</td>
                <td>
                  <div style="font-size:0.8rem;font-weight:600;">{{ student.guardianName || 'Unlinked' }}</div>
                  <div style="font-size:0.72rem;color:#64748b;">{{ student.guardianEmail || 'No guardian email' }}</div>
                </td>
                <td>
                  <span class="badge" [ngClass]="student.status === 'active' ? 'badge-emerald' : 'badge-slate'">
                    {{ student.status | uppercase }}
                  </span>
                </td>
                <td>{{ student.joinedDate }}</td>
                <td>
                  <div class="action-buttons">
                    <button class="btn btn-outline btn-sm" (click)="openStudentModal(student)">
                      Details
                    </button>
                    <button class="btn btn-outline btn-sm" (click)="openEditModal(student)">
                      Edit
                    </button>
                    <button 
                      class="btn btn-sm" 
                      [ngClass]="student.status === 'active' ? 'btn-secondary' : 'btn-primary'"
                      (click)="toggleStudentStatus(student)"
                    >
                      {{ student.status === 'active' ? 'Deactivate' : 'Activate' }}
                    </button>
                    <button class="btn btn-danger btn-sm" (click)="deleteStudent(student)">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Student Details Modal -->
      @if (activeStudentModal) {
        <div class="modal-backdrop" (click)="activeStudentModal = null">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <div class="modal-icon-badge">
                <span class="material-symbols-outlined text-2xl text-secondary">badge</span>
              </div>
              <div>
                <h3 class="modal-title">Student Dossier: {{ activeStudentModal.name }}</h3>
                <p class="modal-desc">Official academic registry entry and matriculation record.</p>
              </div>
            </div>
            
            <div class="dossier-grid">
              <div class="dossier-item">
                <span class="dossier-label">Student ID:</span>
                <strong class="stu-id">{{ activeStudentModal.studentId || 'STU-2026-4891' }}</strong>
              </div>
              <div class="dossier-item">
                <span class="dossier-label">Official Email:</span>
                <span>{{ activeStudentModal.email }}</span>
              </div>
              <div class="dossier-item">
                <span class="dossier-label">Emergency Phone:</span>
                <span>{{ activeStudentModal.phone || '+94 77 123 4567' }}</span>
              </div>
              <div class="dossier-item">
                <span class="dossier-label">Enrolled Status:</span>
                <span class="badge badge-emerald">{{ activeStudentModal.status | uppercase }}</span>
              </div>
              <div class="dossier-item">
                <span class="dossier-label">Linked Guardian:</span>
                <span>{{ activeStudentModal.guardianName || 'Not specified' }}</span>
              </div>
              <div class="dossier-item">
                <span class="dossier-label">Guardian Email:</span>
                <span>{{ activeStudentModal.guardianEmail || 'Not specified' }}</span>
              </div>
            </div>

            <div class="modal-actions">
              <button class="btn btn-secondary" (click)="activeStudentModal = null">Close Dossier</button>
            </div>
          </div>
        </div>
      }

      <!-- Edit Student Modal (CRUD Update) -->
      @if (editingStudent) {
        <div class="modal-backdrop" (click)="editingStudent = null">
          <div class="modal-content" style="max-width: 620px;" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <div class="modal-icon-badge">
                <span class="material-symbols-outlined text-2xl text-secondary">edit</span>
              </div>
              <div>
                <h3 class="modal-title">Update Student Profile</h3>
                <p class="modal-desc">Modify student account details and linked guardian contact (guardian link required).</p>
              </div>
            </div>

            @if (editError) {
              <div style="padding:0.75rem 1rem;border-radius:0.75rem;background:#fef2f2;color:#b91c1c;font-size:0.8rem;font-weight:600;margin-bottom:1rem;">
                {{ editError }}
              </div>
            }

            <form (ngSubmit)="saveStudentUpdate()" style="display:flex;flex-direction:column;gap:0.875rem;">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
                <div>
                  <label class="dossier-label">Full Name *</label>
                  <input type="text" [(ngModel)]="editForm.name" name="editName" required class="form-input" />
                </div>
                <div>
                  <label class="dossier-label">Email Address *</label>
                  <input type="email" [(ngModel)]="editForm.email" name="editEmail" required class="form-input" />
                </div>
                <div>
                  <label class="dossier-label">Student ID *</label>
                  <input type="text" [(ngModel)]="editForm.studentId" name="editStudentId" required class="form-input" />
                </div>
                <div>
                  <label class="dossier-label">Phone</label>
                  <input type="tel" [(ngModel)]="editForm.phone" name="editPhone" class="form-input" />
                </div>
                <div>
                  <label class="dossier-label">Guardian Full Name *</label>
                  <input type="text" [(ngModel)]="editForm.guardianName" name="editGuardianName" required class="form-input" />
                </div>
                <div>
                  <label class="dossier-label">Guardian Email *</label>
                  <input type="email" [(ngModel)]="editForm.guardianEmail" name="editGuardianEmail" required class="form-input" />
                </div>
                <div>
                  <label class="dossier-label">Guardian Phone</label>
                  <input type="tel" [(ngModel)]="editForm.guardianPhone" name="editGuardianPhone" class="form-input" />
                </div>
                <div>
                  <label class="dossier-label">Account Status</label>
                  <select [(ngModel)]="editForm.status" name="editStatus" class="form-select">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div class="modal-actions" style="gap:0.75rem;margin-top:0.5rem;">
                <button type="button" class="btn btn-secondary" (click)="editingStudent = null">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="isSavingEdit">
                  {{ isSavingEdit ? 'Saving...' : 'Save Student Changes' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Admin Register Student + Linked Guardian Modal -->
      @if (showRegisterModal) {
        <div class="modal-backdrop" (click)="showRegisterModal = false">
          <div class="modal-content" style="max-width: 640px;" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <div class="modal-icon-badge">
                <span class="material-symbols-outlined text-2xl text-secondary">person_add</span>
              </div>
              <div>
                <h3 class="modal-title">Register Student &amp; Provision Guardian Access</h3>
                <p class="modal-desc">Creates linked Student and Guardian logins and dispatches credentials to both personal emails.</p>
              </div>
            </div>

            @if (regError) {
              <div style="padding:0.75rem 1rem;border-radius:0.75rem;background:#fef2f2;color:#b91c1c;font-size:0.8rem;font-weight:600;margin-bottom:1rem;">
                {{ regError }}
              </div>
            }

            @if (provisionedResult) {
              <div style="padding:1rem;border-radius:1rem;background:#ecfdf5;border:1px solid #a7f3d0;font-size:0.8rem;color:#065f46;margin-bottom:1rem;">
                <div style="font-weight:800;margin-bottom:0.5rem;">Accounts Provisioned &amp; Credentials Dispatched</div>
                <div><strong>Student ({{ provisionedResult.studentCredentials?.studentId }}):</strong> {{ provisionedResult.studentCredentials?.loginEmail }} · Temp Password: <code>{{ provisionedResult.studentCredentials?.tempPassword }}</code></div>
                <div style="margin-top:0.35rem;"><strong>Linked Guardian:</strong> {{ provisionedResult.guardianCredentials?.loginEmail }} · Temp Password: <code>{{ provisionedResult.guardianCredentials?.tempPassword }}</code></div>
                <div style="margin-top:0.5rem;font-size:0.72rem;color:#047857;">
                  Email status:
                  @for (d of provisionedResult.emailDispatches || []; track d.id) {
                    <span style="display:block;">• {{ d.toEmail }} → {{ d.deliveryStatus === 'sent' ? 'Sent via SMTP' : 'Dispatched to local outbox (configure SMTP_* in .env for live inbox delivery)' }}</span>
                  }
                </div>
              </div>
              <div class="modal-actions">
                <button class="btn btn-primary" (click)="showRegisterModal = false">Done</button>
              </div>
            } @else {
              <form (ngSubmit)="submitAdminRegistration()" style="display:flex;flex-direction:column;gap:0.875rem;">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
                  <div>
                    <label class="dossier-label">Student Full Name *</label>
                    <input type="text" [(ngModel)]="regForm.fullName" name="fullName" required class="form-input" placeholder="e.g. Arjuna Perera" />
                  </div>
                  <div>
                    <label class="dossier-label">Student Personal Email *</label>
                    <input type="email" [(ngModel)]="regForm.email" name="email" required class="form-input" placeholder="e.g. arjuna@gmail.com" />
                  </div>
                  <div>
                    <label class="dossier-label">Student Phone</label>
                    <input type="tel" [(ngModel)]="regForm.phone" name="phone" class="form-input" placeholder="+94 77 123 4567" />
                  </div>
                  <div>
                    <label class="dossier-label">Course Program *</label>
                    <select [(ngModel)]="regForm.courseId" name="courseId" required class="form-select">
                      @for (c of lms.courses(); track c.id) {
                        <option [value]="c.id">{{ c.name }}</option>
                      }
                    </select>
                  </div>
                  <div>
                    <label class="dossier-label">Batch / Cohort *</label>
                    <select [(ngModel)]="regForm.cohortId" name="cohortId" required class="form-select">
                      @for (cl of lms.classes(); track cl.id) {
                        <option [value]="cl.id">{{ cl.name }} ({{ cl.code }})</option>
                      }
                    </select>
                  </div>
                  <div>
                    <label class="dossier-label">Guardian Relationship</label>
                    <select [(ngModel)]="regForm.guardianRelation" name="guardianRelation" class="form-select">
                      <option value="Parent">Parent</option>
                      <option value="Mother">Mother</option>
                      <option value="Father">Father</option>
                      <option value="Legal Guardian">Legal Guardian</option>
                    </select>
                  </div>
                  <div>
                    <label class="dossier-label">Guardian Full Name *</label>
                    <input type="text" [(ngModel)]="regForm.guardianName" name="guardianName" required class="form-input" placeholder="e.g. Sumith Perera" />
                  </div>
                  <div>
                    <label class="dossier-label">Guardian Personal Email *</label>
                    <input type="email" [(ngModel)]="regForm.guardianEmail" name="guardianEmail" required class="form-input" placeholder="e.g. sumith@gmail.com" />
                  </div>
                </div>
                <div>
                  <label class="dossier-label">Guardian Phone</label>
                  <input type="tel" [(ngModel)]="regForm.guardianPhone" name="guardianPhone" class="form-input" placeholder="+94 71 889 4455" />
                </div>
                <div class="modal-actions" style="gap:0.75rem;margin-top:0.5rem;">
                  <button type="button" class="btn btn-secondary" (click)="showRegisterModal = false">Cancel</button>
                  <button type="submit" class="btn btn-primary" [disabled]="isProvisioning">
                    {{ isProvisioning ? 'Provisioning...' : 'Create Linked Student & Guardian' }}
                  </button>
                </div>
              </form>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-students-page {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }
    .page-title-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .page-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.725rem;
      font-weight: 700;
      color: #b61362;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 0.35rem;
      background: rgba(182, 19, 98, 0.08);
      padding: 0.2rem 0.65rem;
      border-radius: 9999px;
      border: 1px solid rgba(182, 19, 98, 0.2);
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
    .filter-card {
      padding: 1.25rem;
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 1.25rem;
    }
    .search-input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }
    .search-input-wrap .icon {
      position: absolute;
      left: 1rem;
      color: var(--text-muted);
    }
    .search-input-wrap .form-input {
      padding-left: 2.75rem;
    }
    .stu-id {
      font-family: monospace;
      color: var(--lotus-pink);
    }
    .action-buttons {
      display: flex;
      gap: 0.5rem;
    }
    .dossier-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.25rem;
      margin: 1.5rem 0;
    }
    .dossier-item {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      background: #f8fafc;
      padding: 0.875rem 1rem;
      border-radius: 0.75rem;
      border: 1px solid #e2e8f0;
    }
    .dossier-label {
      font-size: 0.72rem;
      font-weight: 800;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
    }
  `]
})
export class AdminStudentsPageComponent implements OnInit {
  auth = inject(AuthService);
  lms = inject(LmsService);

  searchQuery = '';
  statusFilter = 'all';
  activeStudentModal: User | null = null;
  showRegisterModal = false;
  isProvisioning = false;
  regError = '';
  provisionedResult: any = null;
  crudMessage = '';
  crudError = '';

  editingStudent: User | null = null;
  isSavingEdit = false;
  editError = '';
  editForm = {
    name: '',
    email: '',
    studentId: '',
    phone: '',
    guardianName: '',
    guardianEmail: '',
    guardianPhone: '',
    status: 'active' as 'active' | 'inactive'
  };

  ngOnInit(): void {
    this.auth.syncWithBackend();
  }

  regForm = {
    fullName: '',
    email: '',
    phone: '',
    courseId: '',
    cohortId: '',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    guardianRelation: 'Parent'
  };

  openRegisterModal(): void {
    this.showRegisterModal = true;
    this.regError = '';
    this.provisionedResult = null;
    this.regForm = {
      fullName: '',
      email: '',
      phone: '',
      courseId: this.lms.courses()[0]?.id || '',
      cohortId: this.lms.classes()[0]?.id || '',
      guardianName: '',
      guardianPhone: '',
      guardianEmail: '',
      guardianRelation: 'Parent'
    };
  }

  submitAdminRegistration(): void {
    this.regError = '';
    if (!this.regForm.fullName || !this.regForm.email || !this.regForm.guardianName || !this.regForm.guardianEmail) {
      this.regError = 'Student name, student personal email, guardian name, and guardian personal email are required.';
      return;
    }
    this.isProvisioning = true;
    this.lms.registerStudentWithGuardian({
      ...this.regForm,
      requireGuardian: true,
      generateSystemLoginEmail: true
    }).subscribe({
      next: (res) => {
        this.isProvisioning = false;
        this.provisionedResult = res;
      },
      error: (err) => {
        this.isProvisioning = false;
        this.regError = err?.error?.error || 'Failed to register student and guardian.';
      }
    });
  }

  get filteredStudents(): User[] {
    let list = this.auth.usersList().filter((u) => u.role === 'student');

    if (this.statusFilter !== 'all') {
      list = list.filter((u) => u.status === this.statusFilter);
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.studentId && u.studentId.toLowerCase().includes(q))
      );
    }

    return list;
  }

  toggleStudentStatus(student: User): void {
    const newStatus = student.status === 'active' ? 'inactive' : 'active';
    this.crudMessage = '';
    this.crudError = '';
    this.auth.updateUserAsync(student.id, { status: newStatus }).subscribe({
      next: () => {
        this.crudMessage = `Student ${student.name} is now ${newStatus.toUpperCase()}.`;
      },
      error: (err) => {
        this.crudError = err?.error?.error || 'Could not update student status.';
      }
    });
  }

  openEditModal(student: User): void {
    this.editingStudent = student;
    this.editError = '';
    this.editForm = {
      name: student.name || '',
      email: student.email || '',
      studentId: student.studentId || '',
      phone: student.phone || '',
      guardianName: student.guardianName || '',
      guardianEmail: student.guardianEmail || '',
      guardianPhone: student.guardianPhone || '',
      status: (student.status === 'inactive' ? 'inactive' : 'active') as 'active' | 'inactive'
    };
  }

  saveStudentUpdate(): void {
    if (!this.editingStudent) return;
    this.editError = '';
    if (!this.editForm.name.trim() || !this.editForm.email.trim()) {
      this.editError = 'Student full name and email are required.';
      return;
    }
    if (!this.editForm.guardianName.trim() || !this.editForm.guardianEmail.trim()) {
      this.editError = 'Guardian name and guardian email are mandatory for every student.';
      return;
    }

    this.isSavingEdit = true;
    this.auth.updateUserAsync(this.editingStudent.id, {
      name: this.editForm.name.trim(),
      email: this.editForm.email.trim().toLowerCase(),
      personalEmail: this.editForm.email.trim().toLowerCase(),
      studentId: this.editForm.studentId.trim(),
      phone: this.editForm.phone.trim(),
      guardianName: this.editForm.guardianName.trim(),
      guardianEmail: this.editForm.guardianEmail.trim().toLowerCase(),
      guardianPhone: this.editForm.guardianPhone.trim(),
      status: this.editForm.status
    }).subscribe({
      next: () => {
        this.isSavingEdit = false;
        this.crudMessage = `Updated student record for ${this.editForm.name.trim()}.`;
        this.editingStudent = null;
      },
      error: (err) => {
        this.isSavingEdit = false;
        this.editError = err?.error?.error || 'Failed to update student record.';
      }
    });
  }

  deleteStudent(student: User): void {
    if (typeof window !== 'undefined' && !window.confirm(`Permanently delete student "${student.name}" (${student.email})?`)) {
      return;
    }
    this.crudMessage = '';
    this.crudError = '';
    this.auth.deleteUser(student.id).subscribe({
      next: () => {
        this.crudMessage = `Deleted student "${student.name}" from database.`;
      },
      error: (err) => {
        this.crudError = err?.error?.error || 'Failed to delete student record.';
      }
    });
  }

  openStudentModal(student: User): void {
    this.activeStudentModal = student;
  }
}
