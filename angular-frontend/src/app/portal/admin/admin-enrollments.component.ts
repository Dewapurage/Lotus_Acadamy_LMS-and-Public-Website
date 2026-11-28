import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LmsService } from '../../core/services/lms.service';
import { ApiService } from '../../core/services/api.service';
import { EmailDispatchLog, RegistrationApplication } from '../../core/types/academic';

@Component({
  selector: 'app-admin-enrollments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-enrollments-page">
      <div class="page-title-row">
        <div>
          <h1 class="page-title">Intake Admissions &amp; Document Verification</h1>
          <p class="page-subtitle">
            Review student personal details, verify NIC/Passport &amp; payment receipts, approve to issue LMS login credentials, or decline with feedback emailed to the applicant.
          </p>
        </div>
        <button class="btn btn-outline btn-sm" (click)="lms.loadRegistrations()">
          <span class="material-symbols-outlined text-sm">refresh</span>
          <span>Refresh Queue</span>
        </button>
      </div>

      <!-- Filter Tabs -->
      <div class="filter-bar">
        @for (tab of filterTabs; track tab) {
          <button
            type="button"
            class="filter-pill"
            [class.active]="statusFilter === tab"
            (click)="statusFilter = tab"
          >
            <span>{{ tab }}</span>
            <span class="pill-count">{{ countByStatus(tab) }}</span>
          </button>
        }
      </div>

      @if (smtpChecked && !smtpConfigured) {
        <div class="status-banner warning">
          <span class="material-symbols-outlined text-base">warning</span>
          <span>
            Live email delivery is not configured on the backend. Approvals and rejections still save accounts,
            but emails to student &amp; guardian inboxes are queued locally until <code>RESEND_API_KEY</code> or SMTP credentials (<code>SMTP_HOST</code>, <code>SMTP_USER</code>, <code>SMTP_PASS</code>) are set in <code>.env.local</code>.
          </span>
        </div>
      }

      @if (actionMessage) {
        <div class="status-banner success">
          <span class="material-symbols-outlined text-base">check_circle</span>
          <span>{{ actionMessage }}</span>
        </div>
      }

      @if (actionError) {
        <div class="status-banner error">
          <span class="material-symbols-outlined text-base">error</span>
          <span>{{ actionError }}</span>
        </div>
      }

      <div class="table-container card">
        @if (filteredApplications.length === 0) {
          <div style="padding:2.5rem;text-align:center;color:#64748b;font-size:0.875rem;">
            No {{ statusFilter === 'All' ? '' : statusFilter.toLowerCase() + ' ' }}enrollment applications found.
          </div>
        } @else {
          <table class="table">
            <thead>
              <tr>
                <th>Applicant &amp; Personal Email</th>
                <th>Program &amp; Scheduled Batch</th>
                <th>Parent / Guardian</th>
                <th>Documents Uploaded</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (app of filteredApplications; track app.id) {
                <tr>
                  <td>
                    <strong>{{ app.fullName }}</strong>
                    <div class="sub-line">{{ app.personalEmail || app.email }} • NIC: {{ app.nicPassport || 'N/A' }}</div>
                    @if (app.systemLoginEmail) {
                      <div class="sub-line" style="color:#047857;">LMS Login: {{ app.systemLoginEmail }}</div>
                    }
                  </td>
                  <td>
                    <span class="badge badge-pink">{{ app.courseName }}</span>
                    <div class="sub-line">
                      {{ app.cohortName || app.cohortId }}
                      @if (app.batchStartDate) {
                        · Starts {{ app.batchStartDate }}
                      }
                    </div>
                  </td>
                  <td>
                    <strong>{{ app.guardianName || '—' }}</strong>
                    <div class="sub-line">{{ app.guardianEmail || '—' }}</div>
                  </td>
                  <td>
                    <div class="doc-chips">
                      <span class="doc-chip" [class.present]="!!app.nicDocumentName">
                        {{ app.nicDocumentName ? 'NIC Attached' : 'No NIC File' }}
                      </span>
                      <span class="doc-chip" [class.present]="!!app.paymentReceiptName">
                        {{ app.paymentReceiptName ? 'Receipt Attached' : 'No Receipt File' }}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span class="badge" [ngClass]="getBadgeClass(app.status)">
                      {{ app.status | uppercase }}
                    </span>
                  </td>
                  <td>
                    <button class="btn btn-primary btn-sm" (click)="openReviewModal(app)">
                      <span class="material-symbols-outlined text-sm">visibility</span>
                      <span>{{ app.status === 'Pending' ? 'Verify & Decide' : 'View Record' }}</span>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>

      <!-- Verification & Decision Modal -->
      @if (selectedApp) {
        <div class="modal-backdrop" (click)="closeModal()">
          <div class="modal-content modal-lg" (click)="$event.stopPropagation()">
            <div class="modal-header-row">
              <div>
                <h3 class="modal-title">Manual Verification — {{ selectedApp.fullName }}</h3>
                <p class="modal-desc">
                  Application {{ selectedApp.id }} • Submitted {{ (selectedApp.submittedAt || selectedApp.registeredAt || '') | slice:0:10 }}
                </p>
              </div>
              <button type="button" class="btn btn-outline btn-sm" (click)="closeModal()">Close</button>
            </div>

            <div class="review-grid">
              <div class="review-box">
                <div class="box-title">Student Details</div>
                <div class="kv"><span>Full Name:</span><strong>{{ selectedApp.fullName }}</strong></div>
                <div class="kv"><span>Calling Name:</span><span>{{ selectedApp.callingName || '—' }}</span></div>
                <div class="kv"><span>NIC / Passport:</span><strong>{{ selectedApp.nicPassport || '—' }}</strong></div>
                <div class="kv"><span>Personal Email:</span><strong>{{ selectedApp.personalEmail || selectedApp.email }}</strong></div>
                <div class="kv"><span>Phone:</span><span>{{ selectedApp.phone || '—' }}</span></div>
                <div class="kv"><span>Address:</span><span>{{ selectedApp.address || '—' }}</span></div>
              </div>

              <div class="review-box">
                <div class="box-title">Program, Batch &amp; Guardian</div>
                <div class="kv"><span>Program:</span><strong>{{ selectedApp.courseName }}</strong></div>
                <div class="kv"><span>Batch:</span><span>{{ selectedApp.cohortName || selectedApp.cohortId }}</span></div>
                <div class="kv"><span>Batch Start Date:</span><strong>{{ selectedApp.batchStartDate || 'TBA' }}</strong></div>
                <div class="kv"><span>Guardian:</span><strong>{{ selectedApp.guardianName || '—' }} ({{ selectedApp.guardianRelation || 'Guardian' }})</strong></div>
                <div class="kv"><span>Guardian Email:</span><span>{{ selectedApp.guardianEmail || '—' }}</span></div>
                <div class="kv"><span>Guardian Phone:</span><span>{{ selectedApp.guardianPhone || '—' }}</span></div>
              </div>
            </div>

            <!-- Uploaded Documents Verification -->
            <div class="docs-section">
              <div class="box-title">Submitted Verification Documents</div>
              <div class="docs-grid">
                <div class="doc-card">
                  <div class="doc-header">
                    <strong>NIC / Passport Document</strong>
                    <span>{{ selectedApp.nicDocumentName || 'Not uploaded' }}</span>
                  </div>
                  @if (selectedApp.nicDocumentDataUrl && isImageDataUrl(selectedApp.nicDocumentDataUrl)) {
                    <img [src]="selectedApp.nicDocumentDataUrl" alt="NIC Copy" class="doc-preview-img" />
                  } @else if (selectedApp.nicDocumentDataUrl) {
                    <a [href]="selectedApp.nicDocumentDataUrl" [download]="selectedApp.nicDocumentName || 'nic-document.pdf'" class="btn btn-outline btn-sm">
                      Download Uploaded File
                    </a>
                  }
                </div>

                <div class="doc-card">
                  <div class="doc-header">
                    <strong>Payment Receipt ({{ selectedApp.paymentMethod }})</strong>
                    <span>{{ selectedApp.paymentReceiptName || selectedApp.bankSlipRef || 'Not uploaded' }}</span>
                  </div>
                  @if (selectedApp.bankSlipRef) {
                    <div class="sub-line" style="margin-bottom:0.5rem;">Ref No: <strong>{{ selectedApp.bankSlipRef }}</strong></div>
                  }
                  @if (selectedApp.paymentReceiptDataUrl && isImageDataUrl(selectedApp.paymentReceiptDataUrl)) {
                    <img [src]="selectedApp.paymentReceiptDataUrl" alt="Payment Receipt" class="doc-preview-img" />
                  } @else if (selectedApp.paymentReceiptDataUrl) {
                    <a [href]="selectedApp.paymentReceiptDataUrl" [download]="selectedApp.paymentReceiptName || 'payment-receipt.pdf'" class="btn btn-outline btn-sm">
                      Download Uploaded Receipt
                    </a>
                  }
                </div>
              </div>
            </div>

            <!-- Provisioned Credentials Display on Approval -->
            @if (selectedApp.status === 'Approved' && selectedApp.studentCredentials) {
              <div class="decision-box approved">
                <div class="box-title" style="color:#065f46;">Approved &amp; Accounts Provisioned</div>
                <div>Student LMS Login Email: <code>{{ selectedApp.studentCredentials.loginEmail }}</code> • Temp Password: <code>{{ selectedApp.studentCredentials.tempPassword }}</code></div>
                @if (selectedApp.guardianCredentials) {
                  <div>Guardian LMS Login Email: <code>{{ selectedApp.guardianCredentials.loginEmail }}</code> • Temp Password: <code>{{ selectedApp.guardianCredentials.tempPassword }}</code></div>
                }
              </div>
            }

            @if (selectedApp.status === 'Rejected') {
              <div class="decision-box rejected">
                <div class="box-title" style="color:#991b1b;">Application Declined</div>
                <div>Reason: <strong>{{ selectedApp.rejectionReason }}</strong></div>
              </div>
            }

            @if (selectedApp.status !== 'Pending') {
              <div class="review-box">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.55rem;">
                  <span class="box-title" style="margin:0;">Student &amp; Guardian Email Delivery Status</span>
                  <button
                    type="button"
                    class="btn btn-outline btn-sm"
                    [disabled]="isProcessing"
                    (click)="resendSelectedEmails()"
                  >
                    <span class="material-symbols-outlined text-sm">forward_to_inbox</span>
                    <span>{{ isProcessing ? 'Sending...' : 'Resend Student & Guardian Emails' }}</span>
                  </button>
                </div>

                @if (!selectedApp.emailDispatches || selectedApp.emailDispatches.length === 0) {
                  <div class="sub-line">No email dispatch logs recorded yet.</div>
                } @else {
                  <div style="display:flex;flex-direction:column;gap:0.45rem;">
                    @for (mail of selectedApp.emailDispatches; track mail.id) {
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;background:#fff;border:1px solid #e2e8f0;border-radius:0.6rem;padding:0.55rem 0.75rem;font-size:0.78rem;">
                        <div>
                          <strong>{{ mail.recipientRole === 'parent' ? 'Guardian' : 'Student' }}:</strong>
                          <span> {{ mail.toEmail }}</span>
                          @if (mail.deliveryError) {
                            <div style="font-size:0.7rem;color:#b45309;margin-top:0.15rem;">{{ mail.deliveryError }}</div>
                          }
                        </div>
                        <span
                          class="badge"
                          [ngClass]="mail.deliveryStatus === 'sent' ? 'badge-emerald' : (mail.deliveryStatus === 'failed' ? 'badge-pink' : 'badge-amber')"
                        >
                          {{ mail.deliveryStatus === 'sent' ? 'SENT' : (mail.deliveryStatus === 'failed' ? 'FAILED' : 'QUEUED (NO SMTP)') }}
                        </span>
                      </div>
                    }
                  </div>
                }
              </div>
            }

            @if (selectedApp.status === 'Pending') {
              <div class="decision-panel">
                <label class="box-title" for="reject-reason">Rejection Reason (sent to applicant's personal email if declined)</label>
                <textarea
                  id="reject-reason"
                  rows="2"
                  [(ngModel)]="rejectionReason"
                  placeholder="e.g. Uploaded NIC photo is blurry or payment slip amount/reference does not match."
                  class="reject-textarea"
                ></textarea>

                <div class="modal-actions-row">
                  <button
                    type="button"
                    class="btn btn-danger"
                    [disabled]="isProcessing"
                    (click)="rejectSelected()"
                  >
                    {{ isProcessing ? 'Sending...' : 'Reject & Email Reason' }}
                  </button>

                  <button
                    type="button"
                    class="btn btn-primary"
                    [disabled]="isProcessing"
                    (click)="approveSelected()"
                  >
                    {{ isProcessing ? 'Approving...' : 'Approve & Send LMS Credentials' }}
                  </button>
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-enrollments-page { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-title-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 1rem; flex-wrap: wrap; }
    .page-title { font-size: 1.85rem; font-weight: 800; color: #051339; letter-spacing: -0.025em; margin: 0 0 0.35rem 0; }
    .page-subtitle { font-size: 0.9rem; color: #475569; margin: 0; max-width: 760px; }
    .filter-bar { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .filter-pill { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.45rem 0.9rem; border-radius: 9999px; border: 1px solid #cbd5e1; background: #fff; font-size: 0.78rem; font-weight: 700; color: #334155; cursor: pointer; }
    .filter-pill.active { background: #051339; color: #fff; border-color: #051339; }
    .pill-count { padding: 0.1rem 0.45rem; border-radius: 9999px; background: rgba(148, 163, 184, 0.25); font-size: 0.7rem; }
    .sub-line { font-size: 0.72rem; color: #64748b; margin-top: 0.2rem; }
    .doc-chips { display: flex; flex-direction: column; gap: 0.25rem; }
    .doc-chip { font-size: 0.7rem; font-weight: 700; padding: 0.15rem 0.5rem; border-radius: 0.4rem; background: #fef2f2; color: #b91c1c; width: fit-content; }
    .doc-chip.present { background: #ecfdf5; color: #047857; }
    .status-banner { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem; border-radius: 0.75rem; font-size: 0.82rem; font-weight: 600; }
    .status-banner.success { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; }
    .status-banner.warning { background: #fffbeb; border: 1px solid #fde68a; color: #92400e; }
    .status-banner.error { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
    .modal-lg { max-width: 820px; width: 95%; max-height: 90vh; overflow-y: auto; display: flex; flex-direction: column; gap: 1.25rem; }
    .modal-header-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.75rem; }
    .review-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
    .review-box, .docs-section, .decision-panel { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.9rem; padding: 1rem; }
    .box-title { font-size: 0.78rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #051339; margin-bottom: 0.55rem; display: block; }
    .kv { display: flex; justify-content: space-between; gap: 0.75rem; font-size: 0.8rem; padding: 0.22rem 0; border-bottom: 1px dashed #e2e8f0; }
    .docs-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
    .doc-card { background: #fff; border: 1px solid #cbd5e1; border-radius: 0.75rem; padding: 0.75rem; }
    .doc-header { display: flex; justify-content: space-between; gap: 0.5rem; font-size: 0.78rem; margin-bottom: 0.5rem; }
    .doc-preview-img { width: 100%; max-height: 220px; object-fit: contain; border-radius: 0.5rem; border: 1px solid #e2e8f0; background: #f1f5f9; }
    .decision-box { padding: 0.9rem 1rem; border-radius: 0.85rem; font-size: 0.8rem; }
    .decision-box.approved { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; }
    .decision-box.rejected { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
    .reject-textarea { width: 100%; border-radius: 0.65rem; border: 1px solid #cbd5e1; padding: 0.6rem; font-size: 0.8rem; background: #fff; margin-bottom: 0.75rem; }
    .modal-actions-row { display: flex; justify-content: flex-end; gap: 0.75rem; flex-wrap: wrap; }
  `]
})
export class AdminEnrollmentsPageComponent implements OnInit {
  lms = inject(LmsService);
  private api = inject(ApiService);

  readonly filterTabs: ('All' | 'Pending' | 'Approved' | 'Rejected')[] = ['All', 'Pending', 'Approved', 'Rejected'];
  statusFilter: 'All' | 'Pending' | 'Approved' | 'Rejected' = 'All';

  selectedApp: RegistrationApplication | null = null;
  rejectionReason = '';
  isProcessing = false;
  actionMessage = '';
  actionError = '';
  smtpChecked = false;
  smtpConfigured = false;

  ngOnInit(): void {
    this.lms.loadRegistrations();
    this.api.getEmailStatus().subscribe({
      next: (status) => {
        this.smtpChecked = true;
        this.smtpConfigured = Boolean(status?.configured);
      },
      error: () => {
        this.smtpChecked = false;
      }
    });
  }

  get filteredApplications(): RegistrationApplication[] {
    const all = this.lms.registrations();
    if (this.statusFilter === 'All') return all;
    return all.filter((a) => a.status === this.statusFilter);
  }

  countByStatus(tab: 'All' | 'Pending' | 'Approved' | 'Rejected'): number {
    const all = this.lms.registrations();
    return tab === 'All' ? all.length : all.filter((a) => a.status === tab).length;
  }

  getBadgeClass(status: string): string {
    switch (status) {
      case 'Approved': return 'badge-emerald';
      case 'Pending': return 'badge-amber';
      case 'Rejected': return 'badge-pink';
      default: return 'badge-slate';
    }
  }

  openReviewModal(app: RegistrationApplication): void {
    this.selectedApp = app;
    this.rejectionReason = app.rejectionReason || '';
    this.actionError = '';
  }

  closeModal(): void {
    this.selectedApp = null;
    this.isProcessing = false;
  }

  isImageDataUrl(url: string): boolean {
    return url.startsWith('data:image/');
  }

  private summarizeDispatches(actionLabel: string, updated: RegistrationApplication): void {
    const dispatches: EmailDispatchLog[] = updated.emailDispatches || [];
    const sent = dispatches.filter((d) => d.deliveryStatus === 'sent');
    const unsent = dispatches.filter((d) => d.deliveryStatus !== 'sent');

    if (dispatches.length > 0 && unsent.length === 0) {
      this.actionMessage = `${actionLabel} ${updated.fullName}. Emails delivered to ${sent.map((s) => s.toEmail).join(' and ')}.`;
      this.actionError = '';
    } else if (unsent.length > 0) {
      const reason = unsent[0].deliveryError || 'SMTP delivery failed or not configured.';
      this.actionMessage = `${actionLabel} ${updated.fullName}.`;
      this.actionError = `Email could not be delivered to ${unsent.map((u) => u.toEmail).join(', ')} (${reason})`;
    } else {
      this.actionMessage = `${actionLabel} ${updated.fullName}.`;
    }
  }

  approveSelected(): void {
    if (!this.selectedApp) return;
    this.isProcessing = true;
    this.actionError = '';
    this.actionMessage = '';
    this.lms.approveRegistrationApplication(this.selectedApp.id).subscribe({
      next: (updated) => {
        this.isProcessing = false;
        this.selectedApp = updated;
        this.summarizeDispatches('Approved', updated);
      },
      error: (err) => {
        this.isProcessing = false;
        this.actionError = err?.error?.error || 'Could not approve application.';
      }
    });
  }

  rejectSelected(): void {
    if (!this.selectedApp) return;
    const reason =
      this.rejectionReason.trim() ||
      'Submitted NIC/Passport or payment receipt documents could not be verified. Please contact the admissions office.';
    this.isProcessing = true;
    this.actionError = '';
    this.actionMessage = '';
    this.lms.rejectRegistrationApplication(this.selectedApp.id, reason).subscribe({
      next: (updated) => {
        this.isProcessing = false;
        this.selectedApp = updated;
        this.summarizeDispatches('Declined', updated);
      },
      error: (err) => {
        this.isProcessing = false;
        this.actionError = err?.error?.error || 'Could not reject application.';
      }
    });
  }

  resendSelectedEmails(): void {
    if (!this.selectedApp) return;
    this.isProcessing = true;
    this.actionError = '';
    this.actionMessage = '';
    this.lms.resendRegistrationEmail(this.selectedApp.id).subscribe({
      next: (updated) => {
        this.isProcessing = false;
        this.selectedApp = updated;
        this.summarizeDispatches('Re-dispatched notification for', updated);
      },
      error: (err) => {
        this.isProcessing = false;
        this.actionError = err?.error?.error || 'Could not resend notification emails.';
      }
    });
  }
}
