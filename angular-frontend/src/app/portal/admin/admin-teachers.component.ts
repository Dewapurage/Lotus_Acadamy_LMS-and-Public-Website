import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { LmsService } from '../../core/services/lms.service';
import { Lecturer } from '../../core/types/academic';
import { User } from '../../core/types/auth';

interface FacultyCardItem {
  id: string;
  teacherId?: string;
  userId?: string;
  name: string;
  title: string;
  language: string;
  department: string;
  email: string;
  personalEmail?: string;
  phone?: string;
  qualifications?: string;
  bio?: string;
  badge?: string;
  avatarUrl?: string;
  status: string;
  joinedDate?: string;
  lecturerRecord?: Lecturer;
  userRecord?: User;
}

@Component({
  selector: 'app-admin-teachers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-teachers-page">
      <!-- Page Header Row -->
      <div class="page-title-row">
        <div>
          <div class="page-badge">
            <span class="material-symbols-outlined text-xs">shield_person</span>
            <span>Academic Council · Faculty Directory</span>
          </div>
          <h1 class="page-title">Faculty & Lecturer Management</h1>
          <p class="page-subtitle">Appoint language lecturers with profile photos, assign any of the 8 language schools, auto-generate &#64;lotusacademy.lk credentials, and dispatch onboarding emails.</p>
        </div>
        <button class="btn btn-primary" (click)="openAddModal()">
          <span class="material-symbols-outlined text-lg">person_add</span>
          <span>Appoint New Lecturer</span>
        </button>
      </div>

      @if (actionStatus) {
        <div class="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-base text-emerald-700 shrink-0">check_circle</span>
            <span>{{ actionStatus }}</span>
          </div>
          <button type="button" (click)="actionStatus = ''" class="text-emerald-700 hover:text-emerald-950 cursor-pointer">
            <span class="material-symbols-outlined text-base">close</span>
          </button>
        </div>
      }

      @if (actionError) {
        <div class="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-base shrink-0">error</span>
            <span>{{ actionError }}</span>
          </div>
          <button type="button" (click)="actionError = ''" class="text-red-700 hover:text-red-950 cursor-pointer">
            <span class="material-symbols-outlined text-base">close</span>
          </button>
        </div>
      }

      @if (lastOnboardResult) {
        <div class="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-5 shadow-xs space-y-3">
          <div class="flex items-start justify-between gap-4">
            <div class="flex items-center gap-2.5">
              <span class="material-symbols-outlined text-emerald-700 text-2xl">verified_user</span>
              <div>
                <h3 class="text-sm font-extrabold text-emerald-950 m-0">Lecturer Account &amp; Credentials Provisioned</h3>
                <p class="text-xs text-emerald-800 m-0">
                  {{ lastOnboardResult.teacher.name }} ({{ lastOnboardResult.teacher.language }}) is now active in PostgreSQL &amp; Public Faculty Directory.
                </p>
              </div>
            </div>
            <button type="button" (click)="lastOnboardResult = null" class="text-emerald-700 hover:text-emerald-950 cursor-pointer">
              <span class="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div class="rounded-xl bg-white p-3 border border-emerald-200/80">
              <div class="text-[10px] font-bold uppercase text-slate-500">Generated LMS Login Email</div>
              <div class="font-bold text-[#051339] mt-0.5 select-all">{{ lastOnboardResult.credentials.loginEmail }}</div>
            </div>
            <div class="rounded-xl bg-white p-3 border border-emerald-200/80">
              <div class="text-[10px] font-bold uppercase text-slate-500">
                {{ lastOnboardResult.credentials.isTemporaryPassword ? 'Temporary Password' : 'Initial Password' }}
              </div>
              <div class="font-bold text-[#b61362] mt-0.5 select-all">{{ lastOnboardResult.credentials.tempPassword }}</div>
            </div>
            <div class="rounded-xl bg-white p-3 border border-emerald-200/80">
              <div class="text-[10px] font-bold uppercase text-slate-500">Email Dispatch to Personal Inbox</div>
              <div class="mt-0.5 flex items-center gap-1.5 font-bold"
                   [class.text-emerald-700]="lastOnboardResult.emailDispatch?.deliveryStatus === 'sent'"
                   [class.text-amber-700]="lastOnboardResult.emailDispatch?.deliveryStatus !== 'sent'">
                <span>{{ lastOnboardResult.credentials.personalEmail }}</span>
                <span class="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] uppercase">
                  {{ lastOnboardResult.emailDispatch?.deliveryStatus === 'sent' ? 'SENT' : 'QUEUED (NO SMTP)' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Teachers Grid -->
      <div class="teachers-grid">
        @for (teacher of facultyDirectory; track teacher.id) {
          <div class="teacher-card">
            <div class="card-top">
              <div class="avatar-circle overflow-hidden">
                @if (teacher.avatarUrl) {
                  <img [src]="teacher.avatarUrl" class="w-full h-full object-cover object-top" [alt]="teacher.name" />
                } @else {
                  {{ teacher.name[0] }}
                }
              </div>
              <div class="teacher-info">
                <h3 class="teacher-name">{{ teacher.name }}</h3>
                <div class="text-xs font-semibold text-slate-600">{{ teacher.title }}</div>
                <span class="badge badge-indigo self-start">{{ teacher.language || 'Language Studies' }}</span>
              </div>
            </div>

            <div class="teacher-details">
              <div class="detail-row">
                <span class="material-symbols-outlined icon">verified_user</span>
                <span class="detail-text" title="LMS Login Email">{{ teacher.email }}</span>
              </div>
              @if (teacher.personalEmail && teacher.personalEmail !== teacher.email) {
                <div class="detail-row">
                  <span class="material-symbols-outlined icon">mail</span>
                  <span class="detail-text" title="Personal Email">Personal: {{ teacher.personalEmail }}</span>
                </div>
              }
              <div class="detail-row">
                <span class="material-symbols-outlined icon">school</span>
                <span class="detail-text">{{ teacher.department }}</span>
              </div>
              @if (teacher.qualifications) {
                <div class="detail-row">
                  <span class="material-symbols-outlined icon">workspace_premium</span>
                  <span class="detail-text">{{ teacher.qualifications }}</span>
                </div>
              }
              @if (teacher.joinedDate) {
                <div class="detail-row">
                  <span class="material-symbols-outlined icon">calendar_today</span>
                  <span class="detail-text">Joined: {{ teacher.joinedDate }}</span>
                </div>
              }
            </div>

            <div class="card-footer">
              <span class="badge" [ngClass]="teacher.status === 'active' ? 'badge-emerald' : 'badge-slate'">
                <span class="status-dot"></span>
                {{ teacher.status | uppercase }}
              </span>
              <div class="flex items-center gap-2">
                <button type="button" class="btn btn-outline btn-sm" (click)="openEditModal(teacher)">
                  <span class="material-symbols-outlined text-sm">edit</span>
                  <span>Edit Profile</span>
                </button>
                <button type="button" class="btn btn-danger-outline btn-sm" (click)="openDeleteModal(teacher)">
                  <span class="material-symbols-outlined text-sm">delete</span>
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Appoint Lecturer Modal -->
      @if (isAddTeacherModalOpen) {
        <div class="modal-backdrop" (click)="closeAddModal()">
          <div class="modal-content" style="max-width: 640px; max-height: 92vh; overflow-y: auto;" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <div class="modal-icon-badge">
                <span class="material-symbols-outlined text-2xl text-secondary">person_add</span>
              </div>
              <div>
                <h3 class="modal-title">Appoint New Faculty Member</h3>
                <p class="modal-desc">Create the lecturer's &#64;lotusacademy.lk LMS account, upload their portrait photo, and email portal credentials.</p>
              </div>
            </div>

            @if (formError) {
              <div class="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <span class="material-symbols-outlined text-base shrink-0">error</span>
                <span>{{ formError }}</span>
              </div>
            }

            <form (ngSubmit)="saveNewTeacher()" class="teacher-form space-y-4">
              <!-- Photo Upload Row -->
              <div class="flex items-center gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div class="w-16 h-16 rounded-2xl bg-[#051339] text-white flex items-center justify-center overflow-hidden shrink-0 border border-slate-300">
                  @if (createForm.avatarData) {
                    <img [src]="createForm.avatarData" alt="Preview" class="w-full h-full object-cover object-top" />
                  } @else {
                    <span class="material-symbols-outlined text-2xl">photo_camera</span>
                  }
                </div>
                <div class="flex-1 min-w-0">
                  <label class="form-label mb-1 block">Lecturer Portrait Photo (Optional)</label>
                  <input type="file" accept="image/*" (change)="onPhotoSelected($event, 'create')" class="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#051339] file:text-white hover:file:bg-[#1c284e] cursor-pointer" />
                  @if (createForm.avatarData) {
                    <button type="button" (click)="createForm.avatarData = ''" class="text-[11px] font-bold text-red-600 hover:underline mt-1 cursor-pointer block">Remove photo</button>
                  }
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div class="form-group">
                  <label class="form-label">Lecturer Full Name *</label>
                  <input type="text" [(ngModel)]="createForm.name" name="name" required class="form-input" placeholder="e.g. Sampath Gamage" />
                </div>

                <div class="form-group">
                  <label class="form-label">Language Department *</label>
                  <select [(ngModel)]="createForm.language" name="language" required class="form-input">
                    @for (lang of languageOptions; track lang) {
                      <option [value]="lang">{{ lang }} Language School</option>
                    }
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div class="form-group">
                  <label class="form-label">Lecturer Personal Email *</label>
                  <input type="email" [(ngModel)]="createForm.personalEmail" name="personalEmail" required class="form-input" placeholder="sampath@gmail.com" />
                  <p class="text-[11px] text-slate-500 mt-1">
                    LMS Login Auto-Generated: <strong class="text-[#051339]">{{ previewLmsEmail }}</strong>
                  </p>
                </div>

                <div class="form-group">
                  <label class="form-label">Contact Phone</label>
                  <input type="text" [(ngModel)]="createForm.phone" name="phone" class="form-input" placeholder="+94 77 123 4567" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div class="form-group">
                  <label class="form-label">Academic Title / Designation</label>
                  <input type="text" [(ngModel)]="createForm.title" name="title" class="form-input" [placeholder]="'Lecturer in ' + createForm.language + ' Language'" />
                </div>

                <div class="form-group">
                  <label class="form-label">Qualifications &amp; Certifications</label>
                  <input type="text" [(ngModel)]="createForm.qualifications" name="qualifications" class="form-input" placeholder="e.g. Goethe C2 / JLPT N1 Certified" />
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Portfolio Bio (Shown on Public Faculty Page)</label>
                <textarea [(ngModel)]="createForm.bio" name="bio" rows="2" class="form-input" placeholder="Brief summary of teaching experience and exam preparation focus..."></textarea>
              </div>

              <!-- Password Setup Options -->
              <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div class="text-xs font-extrabold uppercase tracking-wider text-[#051339]">Password &amp; Credential Delivery</div>
                <div class="space-y-2 text-xs">
                  <label class="flex items-start gap-2.5 cursor-pointer">
                    <input type="radio" name="passwordMode" value="auto" [(ngModel)]="createForm.passwordMode" class="mt-0.5" />
                    <div>
                      <div class="font-bold text-[#051339]">Auto-generate temporary password &amp; email to lecturer (Recommended)</div>
                      <div class="text-[11px] text-slate-500">Creates a secure temporary password and emails the new &#64;lotusacademy.lk login + temporary password to their personal email.</div>
                    </div>
                  </label>
                  <label class="flex items-start gap-2.5 cursor-pointer">
                    <input type="radio" name="passwordMode" value="manual" [(ngModel)]="createForm.passwordMode" class="mt-0.5" />
                    <div>
                      <div class="font-bold text-[#051339]">Set initial password manually</div>
                      <div class="text-[11px] text-slate-500">Choose a password (min 8 characters) directly for the lecturer account.</div>
                    </div>
                  </label>
                </div>

                @if (createForm.passwordMode === 'manual') {
                  <div class="pt-1">
                    <label class="form-label">Initial Password (min 8 chars) *</label>
                    <input type="password" [(ngModel)]="createForm.password" name="manualPassword" minlength="8" class="form-input" placeholder="Enter at least 8 characters" />
                  </div>
                }

                <label class="flex items-center gap-2 text-xs font-semibold text-slate-700 pt-1 cursor-pointer">
                  <input type="checkbox" [(ngModel)]="createForm.sendCredentialEmail" name="sendEmail" />
                  <span>Send &#64;lotusacademy.lk email and password to lecturer's personal email</span>
                </label>
              </div>

              <div class="modal-actions pt-2">
                <button type="button" class="btn btn-secondary" (click)="closeAddModal()">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="isSubmitting || !createForm.name.trim() || !createForm.personalEmail.trim()">
                  <span class="material-symbols-outlined text-sm">verified</span>
                  <span>{{ isSubmitting ? 'Provisioning...' : 'Save & Provision Lecturer' }}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Edit Lecturer Modal -->
      @if (isEditModalOpen) {
        <div class="modal-backdrop" (click)="isEditModalOpen = false">
          <div class="modal-content" style="max-width: 600px; max-height: 92vh; overflow-y: auto;" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <div class="modal-icon-badge">
                <span class="material-symbols-outlined text-2xl text-secondary">edit_square</span>
              </div>
              <div>
                <h3 class="modal-title">Edit Lecturer Profile</h3>
                <p class="modal-desc">Update portrait photo, language department, portfolio details, or status.</p>
              </div>
            </div>

            <form (ngSubmit)="saveEditedTeacher()" class="teacher-form space-y-4">
              <div class="flex items-center gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div class="w-14 h-14 rounded-2xl bg-[#051339] text-white flex items-center justify-center overflow-hidden shrink-0">
                  @if (editForm.avatarData || editForm.avatarUrl) {
                    <img [src]="editForm.avatarData || editForm.avatarUrl" alt="Portrait" class="w-full h-full object-cover object-top" />
                  } @else {
                    <span class="material-symbols-outlined">person</span>
                  }
                </div>
                <div class="flex-1">
                  <label class="form-label mb-1 block">Update Portrait Photo</label>
                  <input type="file" accept="image/*" (change)="onPhotoSelected($event, 'edit')" class="text-xs text-slate-600 cursor-pointer" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div class="form-group">
                  <label class="form-label">Full Name *</label>
                  <input type="text" [(ngModel)]="editForm.name" name="editName" required class="form-input" />
                </div>
                <div class="form-group">
                  <label class="form-label">Language Department *</label>
                  <select [(ngModel)]="editForm.language" name="editLang" required class="form-input">
                    @for (lang of languageOptions; track lang) {
                      <option [value]="lang">{{ lang }} Language School</option>
                    }
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div class="form-group">
                  <label class="form-label">Personal Email</label>
                  <input type="email" [(ngModel)]="editForm.personalEmail" name="editPersonalEmail" class="form-input" />
                </div>
                <div class="form-group">
                  <label class="form-label">Phone</label>
                  <input type="text" [(ngModel)]="editForm.phone" name="editPhone" class="form-input" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div class="form-group">
                  <label class="form-label">Academic Title</label>
                  <input type="text" [(ngModel)]="editForm.title" name="editTitle" class="form-input" />
                </div>
                <div class="form-group">
                  <label class="form-label">Account Status</label>
                  <select [(ngModel)]="editForm.status" name="editStatus" class="form-input">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Qualifications</label>
                <input type="text" [(ngModel)]="editForm.qualifications" name="editQual" class="form-input" />
              </div>

              <div class="form-group">
                <label class="form-label">Portfolio Biography</label>
                <textarea [(ngModel)]="editForm.bio" name="editBio" rows="2" class="form-input"></textarea>
              </div>

              <div class="modal-actions pt-2">
                <button type="button" class="btn btn-secondary" (click)="isEditModalOpen = false">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="isSavingEdit || !editForm.name.trim()">
                  <span>{{ isSavingEdit ? 'Saving...' : 'Save Changes' }}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Delete Lecturer Confirmation Modal -->
      @if (isDeleteModalOpen && deletingItem) {
        <div class="modal-backdrop" (click)="closeDeleteModal()">
          <div class="modal-content" style="max-width: 480px;" (click)="$event.stopPropagation()">
            <div class="modal-header" style="margin-bottom: 1.1rem; padding-bottom: 1rem;">
              <div class="modal-icon-badge" style="background: rgba(220, 38, 38, 0.08); border-color: rgba(220, 38, 38, 0.25);">
                <span class="material-symbols-outlined text-2xl text-red-600">delete_forever</span>
              </div>
              <div>
                <h3 class="modal-title">Delete Lecturer Profile</h3>
                <p class="modal-desc">Permanent removal from database, LMS portal, and public website.</p>
              </div>
            </div>

            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3.5 mb-4">
              <div class="w-12 h-12 rounded-xl bg-[#051339] text-white flex items-center justify-center font-bold overflow-hidden shrink-0">
                @if (deletingItem.avatarUrl) {
                  <img [src]="deletingItem.avatarUrl" [alt]="deletingItem.name" class="w-full h-full object-cover object-top" />
                } @else {
                  {{ deletingItem.name[0] }}
                }
              </div>
              <div class="min-w-0">
                <div class="font-bold text-[#051339] text-sm truncate">{{ deletingItem.name }}</div>
                <div class="text-xs text-slate-600 truncate">{{ deletingItem.email || deletingItem.department }}</div>
              </div>
            </div>

            <p class="text-xs text-slate-600 leading-relaxed mb-4">
              Removing <strong>{{ deletingItem.name }}</strong> will delete their lecturer login account and hide their card from the public Lecturers tab immediately.
            </p>

            @if (deleteError) {
              <div class="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <span class="material-symbols-outlined text-base shrink-0">error</span>
                <span>{{ deleteError }}</span>
              </div>
            }

            <div class="modal-actions pt-2">
              <button type="button" class="btn btn-secondary" [disabled]="isDeleting" (click)="closeDeleteModal()">Cancel</button>
              <button type="button" class="btn btn-danger" [disabled]="isDeleting" (click)="confirmDeleteTeacher()">
                <span class="material-symbols-outlined text-sm">delete</span>
                <span>{{ isDeleting ? 'Deleting...' : 'Delete Lecturer' }}</span>
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-teachers-page {
      display: flex;
      flex-direction: column;
      gap: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }
    .page-title-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1.5rem;
      flex-wrap: wrap;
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
      line-height: 1.2;
    }
    .page-subtitle {
      font-size: 0.9375rem;
      color: #475569;
      margin: 0;
      max-width: 680px;
      line-height: 1.5;
    }
    .teachers-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 1.75rem;
    }
    .teacher-card {
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 1.35rem;
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      box-shadow: 0 4px 20px -2px rgba(5, 19, 57, 0.05);
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      position: relative;
    }
    .teacher-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 16px 32px -4px rgba(5, 19, 57, 0.12), 0 4px 12px -2px rgba(182, 19, 98, 0.08);
      border-color: #b61362;
    }
    .card-top {
      display: flex;
      align-items: center;
      gap: 1.15rem;
    }
    .avatar-circle {
      width: 56px;
      height: 56px;
      border-radius: 1rem;
      background: linear-gradient(135deg, #051339 0%, #b61362 100%);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1.35rem;
      box-shadow: 0 6px 16px rgba(182, 19, 98, 0.25);
      flex-shrink: 0;
    }
    .teacher-info {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .teacher-name {
      font-size: 1.18rem;
      font-weight: 800;
      color: #051339;
      margin: 0;
      letter-spacing: -0.015em;
      line-height: 1.25;
    }
    .teacher-details {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 0.875rem;
      padding: 1.1rem;
    }
    .detail-row {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      font-size: 0.85rem;
      color: #334155;
    }
    .detail-row .icon {
      font-size: 1.1rem;
      color: #b61362;
      flex-shrink: 0;
    }
    .detail-text {
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #f1f5f9;
      padding-top: 1.15rem;
      margin-top: auto;
    }
    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
      display: inline-block;
      margin-right: 0.25rem;
    }
    .badge-slate {
      background: #f1f5f9;
      color: #64748b;
      border: 1px solid #cbd5e1;
    }

    /* Modal Styling */
    .modal-header {
      display: flex;
      align-items: center;
      gap: 1.15rem;
      margin-bottom: 1.75rem;
      padding-bottom: 1.25rem;
      border-bottom: 1px solid #f1f5f9;
    }
    .modal-icon-badge {
      width: 52px;
      height: 52px;
      border-radius: 1rem;
      background: rgba(182, 19, 98, 0.08);
      border: 1.5px solid rgba(182, 19, 98, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .teacher-form {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .input-with-icon {
      position: relative;
      display: flex;
      align-items: center;
    }
    .input-icon {
      position: absolute;
      left: 1rem;
      font-size: 1.15rem;
      color: #94a3b8;
      pointer-events: none;
    }
    .form-input.has-icon {
      padding-left: 2.75rem;
    }
    .btn-danger-outline {
      background: #ffffff;
      color: #dc2626;
      border: 1.5px solid #fecaca;
    }
    .btn-danger-outline:hover {
      background: #fef2f2;
      border-color: #ef4444;
      color: #b91c1c;
    }
    .btn-danger {
      background: #dc2626;
      color: #ffffff;
      border: 1.5px solid #dc2626;
    }
    .btn-danger:hover {
      background: #b91c1c;
      border-color: #b91c1c;
    }
  `]
})
export class AdminTeachersPageComponent {
  auth = inject(AuthService);
  lms = inject(LmsService);

  private readonly fallbackLanguages = [
    'English',
    'German',
    'Japanese',
    'French',
    'Russian',
    'Italian',
    'Korean',
    'Chinese',
  ];

  isAddTeacherModalOpen = false;
  isEditModalOpen = false;
  isDeleteModalOpen = false;
  isSubmitting = false;
  isSavingEdit = false;
  isDeleting = false;
  formError = '';
  deleteError = '';
  actionStatus = '';
  actionError = '';
  deletingItem: FacultyCardItem | null = null;

  lastOnboardResult: {
    teacher: Lecturer;
    credentials: {
      loginEmail: string;
      personalEmail: string;
      tempPassword: string;
      isTemporaryPassword: boolean;
    };
    emailDispatch?: any;
  } | null = null;

  createForm = {
    name: '',
    personalEmail: '',
    phone: '',
    language: 'German',
    title: '',
    qualifications: '',
    bio: '',
    avatarData: '',
    passwordMode: 'auto' as 'auto' | 'manual',
    password: '',
    sendCredentialEmail: true,
  };

  editingItem: FacultyCardItem | null = null;
  editForm = {
    name: '',
    language: 'German',
    personalEmail: '',
    phone: '',
    title: '',
    qualifications: '',
    bio: '',
    avatarUrl: '',
    avatarData: '',
    status: 'active' as 'active' | 'inactive',
  };

  get languageOptions(): string[] {
    const langs = this.lms.languages().map((l) => l.name);
    return langs.length > 0 ? langs : this.fallbackLanguages;
  }

  get previewLmsEmail(): string {
    const slug =
      this.createForm.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .join('.') || 'lecturer';
    return `${slug}@lotusacademy.lk`;
  }

  get facultyDirectory(): FacultyCardItem[] {
    const users = this.auth.usersList().filter((u) => u.role === 'teacher');
    const lecturers = this.lms.teachers();
    const matchedUserIds = new Set<string>();
    const result: FacultyCardItem[] = [];

    for (const lec of lecturers) {
      const user = users.find(
        (u) =>
          (lec.userId && u.id === lec.userId) ||
          (lec.email && u.email.toLowerCase() === lec.email.toLowerCase()) ||
          u.name.toLowerCase() === lec.name.toLowerCase()
      );
      if (user) matchedUserIds.add(user.id);
      result.push({
        id: lec.id,
        teacherId: lec.id,
        userId: user?.id || lec.userId,
        name: lec.name,
        title: lec.title || `Lecturer in ${lec.language}`,
        language: lec.language,
        department: user?.department || `${lec.language} Language School`,
        email: lec.email || user?.email || '',
        personalEmail: lec.personalEmail || user?.personalEmail,
        phone: lec.phone || user?.phone,
        qualifications: lec.qualifications,
        bio: lec.bio,
        badge: lec.badge,
        avatarUrl: lec.avatarUrl || user?.avatar,
        status: lec.status || user?.status || 'active',
        joinedDate: user?.joinedDate,
        lecturerRecord: lec,
        userRecord: user,
      });
    }

    for (const user of users) {
      if (matchedUserIds.has(user.id)) continue;
      result.push({
        id: user.id,
        userId: user.id,
        name: user.name,
        title: user.department || 'Faculty Lecturer',
        language: user.department?.replace(/\s*Language School$/i, '') || 'Modern Languages',
        department: user.department || 'Department of Modern Languages',
        email: user.email,
        personalEmail: user.personalEmail,
        phone: user.phone,
        avatarUrl: user.avatar,
        status: user.status,
        joinedDate: user.joinedDate,
        userRecord: user,
      });
    }

    return result;
  }

  openAddModal(): void {
    this.formError = '';
    this.createForm = {
      name: '',
      personalEmail: '',
      phone: '',
      language: this.languageOptions[0] || 'German',
      title: '',
      qualifications: '',
      bio: '',
      avatarData: '',
      passwordMode: 'auto',
      password: '',
      sendCredentialEmail: true,
    };
    this.isAddTeacherModalOpen = true;
  }

  closeAddModal(): void {
    this.isAddTeacherModalOpen = false;
  }

  async onPhotoSelected(event: Event, mode: 'create' | 'edit'): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await this.lms.resizeImageFile(file, 480, 0.85);
      if (mode === 'create') {
        this.createForm.avatarData = dataUrl;
      } else {
        this.editForm.avatarData = dataUrl;
      }
    } catch (err: any) {
      this.formError = err?.message || 'Could not process the uploaded image.';
    }
  }

  saveNewTeacher(): void {
    this.formError = '';
    if (!this.createForm.name.trim() || !this.createForm.personalEmail.trim()) {
      this.formError = 'Lecturer full name and personal email are required.';
      return;
    }
    if (this.createForm.passwordMode === 'manual' && this.createForm.password.length < 8) {
      this.formError = 'Manual password must be at least 8 characters long.';
      return;
    }

    this.isSubmitting = true;
    this.lms
      .onboardTeacher({
        name: this.createForm.name.trim(),
        personalEmail: this.createForm.personalEmail.trim(),
        phone: this.createForm.phone.trim(),
        language: this.createForm.language,
        title: this.createForm.title.trim() || `Lecturer in ${this.createForm.language} Language`,
        qualifications: this.createForm.qualifications.trim(),
        bio: this.createForm.bio.trim(),
        avatarData: this.createForm.avatarData || undefined,
        passwordMode: this.createForm.passwordMode,
        password: this.createForm.passwordMode === 'manual' ? this.createForm.password : undefined,
        sendCredentialEmail: this.createForm.sendCredentialEmail,
      })
      .subscribe({
        next: (res) => {
          this.isSubmitting = false;
          this.lastOnboardResult = res;
          this.isAddTeacherModalOpen = false;
        },
        error: (err) => {
          this.isSubmitting = false;
          this.formError = err?.error?.error || 'Could not appoint lecturer. Please verify details and try again.';
        },
      });
  }

  openEditModal(item: FacultyCardItem): void {
    this.editingItem = item;
    this.editForm = {
      name: item.name,
      language:
        this.languageOptions.find((l) => item.language?.toLowerCase().includes(l.toLowerCase())) ||
        this.languageOptions[0] ||
        'German',
      personalEmail: item.personalEmail || '',
      phone: item.phone || '',
      title: item.title || '',
      qualifications: item.qualifications || '',
      bio: item.bio || '',
      avatarUrl: item.avatarUrl || '',
      avatarData: '',
      status: item.status === 'inactive' ? 'inactive' : 'active',
    };
    this.isEditModalOpen = true;
  }

  saveEditedTeacher(): void {
    if (!this.editingItem || !this.editForm.name.trim()) return;
    if (!this.editingItem.teacherId) {
      if (this.editingItem.userId) {
        this.auth.updateUser(this.editingItem.userId, {
          name: this.editForm.name.trim(),
          phone: this.editForm.phone.trim(),
          personalEmail: this.editForm.personalEmail.trim(),
          department: `${this.editForm.language} Language School`,
          status: this.editForm.status,
        });
      }
      this.lms.addTeacher({
        name: this.editForm.name.trim(),
        email: this.editingItem.email,
        personalEmail: this.editForm.personalEmail.trim(),
        userId: this.editingItem.userId,
        language: this.editForm.language,
        title: this.editForm.title.trim(),
        qualifications: this.editForm.qualifications.trim(),
        bio: this.editForm.bio.trim(),
        phone: this.editForm.phone.trim(),
        ...(this.editForm.avatarData ? { avatarData: this.editForm.avatarData } : {}),
        status: this.editForm.status,
      });
      this.isEditModalOpen = false;
      return;
    }

    this.isSavingEdit = true;
    this.lms
      .updateTeacher(this.editingItem.teacherId, {
        name: this.editForm.name.trim(),
        language: this.editForm.language,
        personalEmail: this.editForm.personalEmail.trim(),
        phone: this.editForm.phone.trim(),
        title: this.editForm.title.trim(),
        qualifications: this.editForm.qualifications.trim(),
        bio: this.editForm.bio.trim(),
        status: this.editForm.status,
        ...(this.editForm.avatarData ? { avatarData: this.editForm.avatarData } : {}),
      })
      .subscribe({
        next: () => {
          this.isSavingEdit = false;
          this.isEditModalOpen = false;
        },
        error: () => {
          this.isSavingEdit = false;
          this.isEditModalOpen = false;
        },
      });
  }

  openDeleteModal(item: FacultyCardItem): void {
    this.deletingItem = item;
    this.deleteError = '';
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal(): void {
    if (this.isDeleting) return;
    this.isDeleteModalOpen = false;
    this.deletingItem = null;
    this.deleteError = '';
  }

  confirmDeleteTeacher(): void {
    if (!this.deletingItem || this.isDeleting) return;
    const item = this.deletingItem;
    const targetId = item.teacherId || item.id;
    this.isDeleting = true;
    this.deleteError = '';
    this.actionError = '';

    this.lms.deleteTeacher(targetId, item.userId).subscribe({
      next: () => {
        this.isDeleting = false;
        this.isDeleteModalOpen = false;
        this.deletingItem = null;
        this.actionStatus = `${item.name} has been deleted from the database and public Lecturers directory.`;
        this.auth.syncWithBackend();
      },
      error: (err) => {
        this.isDeleting = false;
        this.deleteError = err?.error?.error || 'Could not delete this lecturer from the database. Please try again.';
      },
    });
  }
}
