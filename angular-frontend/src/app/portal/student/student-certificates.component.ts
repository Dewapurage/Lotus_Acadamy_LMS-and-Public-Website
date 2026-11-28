import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';
import { Certificate } from '../../core/types/academic';

@Component({
  selector: 'app-student-certificates',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col w-full pb-12 max-w-[1560px] mx-auto font-sans">

      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-extrabold text-primary tracking-tight">Digital Accredited Certificates</h1>
          <p class="text-sm text-on-surface-variant mt-1">
            Official completion credentials issued exclusively by the Academic Registrar (Admin) after completing course requirements.
          </p>
        </div>
        <button
          type="button"
          (click)="lms.loadCertificates()"
          class="px-4 py-2 rounded-xl border border-outline-variant bg-white text-xs font-bold text-primary hover:bg-surface-container-low transition-colors inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <span class="material-symbols-outlined text-base">refresh</span>
          <span>Refresh Credentials</span>
        </button>
      </div>

      @if (myCertificates().length === 0) {
        <div class="bg-white rounded-3xl p-10 border border-outline-variant/60 shadow-xs text-center max-w-2xl mx-auto space-y-4">
          <div class="w-16 h-16 rounded-2xl bg-surface-container-low text-primary flex items-center justify-center mx-auto border border-outline-variant/60">
            <span class="material-symbols-outlined text-3xl">workspace_premium</span>
          </div>
          <div>
            <h2 class="text-xl font-extrabold text-primary">No Certifications Issued Yet</h2>
            <p class="text-sm text-on-surface-variant mt-2 leading-relaxed">
              Your accredited certificates will appear here only once an <strong>Administrator</strong> verifies your course completion,
              mandatory <strong>80% attendance</strong>, and passing exam grade (<strong>50%+</strong>) and officially issues your credential.
            </p>
          </div>
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-low text-xs font-semibold text-primary border border-outline-variant/50">
            <span>Student ID:</span>
            <span class="font-mono font-bold text-secondary">{{ auth.currentUser()?.studentId || auth.currentUser()?.id }}</span>
          </div>
        </div>
      } @else {
        <!-- Certificates Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (cert of myCertificates(); track cert.id) {
            <div (click)="openCertificate(cert)" class="bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer">
              <div>
                <div class="flex items-center justify-between mb-4">
                  <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">
                    Admin Issued Credential
                  </span>
                  <span class="text-xs font-mono text-outline font-medium">{{ cert.certificateNumber }}</span>
                </div>

                <span class="text-xs font-bold text-secondary uppercase tracking-widest block mb-1">
                  {{ cert.language }} • {{ cert.level }}
                </span>

                <h3 class="text-lg font-bold text-primary group-hover:text-secondary transition-colors mb-2">
                  {{ cert.courseName }}
                </h3>

                <div class="text-xs text-on-surface-variant mb-1">
                  Conferred upon: <strong class="text-primary">{{ cert.studentName }}</strong>
                </div>

                <div class="text-xs font-bold text-emerald-700">
                  Grade: {{ cert.gradeAchieved }}
                </div>
              </div>

              <div class="mt-6 pt-4 border-t border-outline-variant/40 flex items-center justify-between text-xs">
                <span class="text-slate-400">Issued: {{ cert.issueDate }}</span>
                <button (click)="$event.stopPropagation(); openCertificate(cert)" class="px-4 py-1.5 rounded-xl bg-primary text-white font-bold hover:bg-primary-container transition-all flex items-center gap-1 cursor-pointer">
                  <span class="material-symbols-outlined text-sm">visibility</span>
                  <span>View Diploma</span>
                </button>
              </div>
            </div>
          }
        </div>
      }

      <!-- Printable Certificate Modal -->
      @if (activeCertModal) {
        <div class="fixed inset-0 bg-primary/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto" (click)="activeCertModal = null">
          <div class="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-10 shadow-2xl border border-outline-variant/80 my-8 flex flex-col gap-6" (click)="$event.stopPropagation()">

            <div class="flex items-center justify-between pb-3 border-b border-outline-variant/50">
              <span class="text-xs font-bold text-secondary uppercase tracking-wider">Authentic Academic Credential</span>
              <div class="flex items-center gap-3">
                <button (click)="printCertificate()" class="px-3.5 py-1.5 rounded-xl bg-primary text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                  <span class="material-symbols-outlined text-sm">print</span>
                  <span>Print Document</span>
                </button>
                <button (click)="activeCertModal = null" class="p-1 rounded-lg text-slate-400 hover:text-primary cursor-pointer">
                  <span class="material-symbols-outlined">close</span>
                </button>
              </div>
            </div>

            <!-- Authentic Certificate Frame -->
            <div id="printable-area" class="border-8 border-double border-[#1c284e]/20 bg-[#faf8f5] p-8 sm:p-12 text-center rounded-2xl relative shadow-inner">
              <div class="flex flex-col items-center">
                <img src="/assets/images/lotus-crest.png" alt="Lotus Academy Official Seal" class="w-20 h-20 sm:w-24 sm:h-24 object-contain mb-3 drop-shadow-sm">
                <h2 class="text-2xl font-extrabold text-primary tracking-widest uppercase">Lotus Academy</h2>
                <span class="text-xs font-semibold text-secondary uppercase tracking-widest">Academy School of International Languages</span>

                <div class="my-6 w-24 h-0.5 bg-secondary mx-auto"></div>

                <p class="text-xs uppercase tracking-widest text-on-surface-variant">This is to officially certify that</p>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-primary my-2 font-serif italic">{{ activeCertModal.studentName }}</h3>
                <p class="text-xs text-on-surface-variant max-w-md mx-auto leading-relaxed">
                  has satisfactorily fulfilled all academic lectures, lab oral testing, and CEFR curriculum requirements for
                </p>

                <h4 class="text-xl font-bold text-secondary my-3">{{ activeCertModal.courseName }}</h4>
                <div class="inline-block px-4 py-1 rounded-full bg-white border border-outline-variant/60 font-bold text-xs text-primary mb-6 shadow-xs">
                  CEFR Classification: {{ activeCertModal.level }} • Final Mark: {{ activeCertModal.gradeAchieved }}
                </div>

                <div class="w-full grid grid-cols-2 gap-8 pt-6 border-t border-[#1c284e]/10 text-xs text-on-surface-variant">
                  <div class="flex flex-col items-center">
                    <span class="font-bold text-primary font-serif">{{ activeCertModal.authorizedSignature || 'Academic Registrar' }}</span>
                    <span class="text-[11px] text-slate-400">Authorized Issuing Administrator</span>
                  </div>
                  <div class="flex flex-col items-center">
                    <span class="font-bold text-primary font-serif">{{ activeCertModal.issueDate }}</span>
                    <span class="text-[11px] text-slate-400">Official Date of Issue</span>
                  </div>
                </div>

                <div class="mt-6 text-[10px] text-slate-400 font-mono">
                  Certificate ID: {{ activeCertModal.certificateNumber }} • Verification Hash: {{ activeCertModal.verificationCode }}
                </div>
              </div>
            </div>

          </div>
        </div>
      }

    </div>
  `
})
export class StudentCertificatesPageComponent implements OnInit {
  lms = inject(LmsService);
  auth = inject(AuthService);
  activeCertModal: Certificate | null = null;

  readonly myCertificates = computed<Certificate[]>(() => {
    const user = this.auth.currentUser();
    if (!user) return [];
    const ids = new Set(
      [user.id, user.studentId]
        .filter((v): v is string => Boolean(v && v.trim()))
        .map((v) => v.trim().toLowerCase())
    );
    return this.lms.certificates().filter((cert) => {
      if (cert.isIssued === false) return false;
      const certSid = (cert.studentId || '').trim().toLowerCase();
      const certUid = (cert.studentUserId || '').trim().toLowerCase();
      return (Boolean(certSid) && ids.has(certSid)) || (Boolean(certUid) && ids.has(certUid));
    });
  });

  ngOnInit(): void {
    this.lms.loadCertificates();
  }

  openCertificate(cert: Certificate) {
    this.activeCertModal = cert;
  }

  printCertificate() {
    window.print();
  }
}
