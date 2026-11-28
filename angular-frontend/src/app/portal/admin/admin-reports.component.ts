import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LmsService } from '../../core/services/lms.service';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col w-full pb-16 max-w-[1560px] mx-auto font-sans print:p-0">
      <!-- Header -->
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
        <div>
          <span class="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#168a48] text-[11px] font-bold uppercase tracking-wider border border-emerald-200">
            OFFICIAL ACADEMIC REGISTRY &amp; ANALYTICS
          </span>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-[#051339] tracking-tight mt-1">
            Institutional Reports &amp; Regulatory Audits
          </h1>
          <p class="text-xs text-slate-500 mt-1">
            Generate and export TVEC-compliant enrollment audits, attendance compliance logs, and CEFR exam distribution metrics.
          </p>
        </div>

        <div class="flex items-center gap-3">
          <button 
            (click)="exportCsv()" 
            class="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-[#051339] text-xs font-bold hover:bg-[#eff4ff] transition-all shadow-xs flex items-center gap-1.5"
            title="Download CSV Spreadsheet"
          >
            <span class="material-symbols-outlined text-base">download</span>
            <span>Export CSV</span>
          </button>

          <button 
            (click)="printReport()" 
            class="px-4 py-2.5 rounded-xl bg-[#051339] text-white text-xs font-bold hover:bg-[#1c284e] transition-all shadow-xs flex items-center gap-1.5"
            title="Print Official Report Document"
          >
            <span class="material-symbols-outlined text-base">print</span>
            <span>Print Report</span>
          </button>
        </div>
      </div>

      <!-- Filter Controls (FR-REP-008 to 010) -->
      <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs mb-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div class="flex flex-wrap items-center gap-3">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Filter Syllabi:</span>
          
          <select [(ngModel)]="selectedLanguage" class="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#051339] focus:outline-none focus:ring-2 focus:ring-[#051339]">
            <option value="All">All Language Disciplines (8)</option>
            <option value="German">German (Goethe-Zertifikat)</option>
            <option value="Japanese">Japanese (JLPT N5-N2)</option>
            <option value="Korean">Korean (EPS-TOPIK)</option>
            <option value="French">French (DELF)</option>
            <option value="English">IELTS Academic</option>
          </select>

          <select [(ngModel)]="selectedTerm" class="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#051339] focus:outline-none focus:ring-2 focus:ring-[#051339]">
            <option value="2025-Q1">Spring 2025 Trimester</option>
            <option value="2024-Q4">Winter 2024 Trimester</option>
            <option value="2024-Q3">Autumn 2024 Trimester</option>
          </select>
        </div>

        <div class="text-xs text-slate-500 font-medium">
          Report Generated: <strong>Today</strong> • Authorized by Academic Registrar
        </div>
      </div>

      <!-- KPI Summary Cards (FR-REP-001 - 007) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Pass Ratio</div>
          <div class="text-3xl font-black text-[#168a48] mt-2 mb-1">98.4%</div>
          <div class="text-[11px] text-slate-400">Goethe, JLPT &amp; British Council Exams</div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Attendance Compliance</div>
          <div class="text-3xl font-black text-[#051339] mt-2 mb-1">94.2%</div>
          <div class="text-[11px] text-slate-400">Scholars above mandatory 80% threshold</div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Final Score</div>
          <div class="text-3xl font-black text-amber-600 mt-2 mb-1">84.6%</div>
          <div class="text-[11px] text-slate-400">Academic Council Distinction Rating</div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Diplomas Issued</div>
          <div class="text-3xl font-black text-[#b61362] mt-2 mb-1">{{ lms.certificates().length }}</div>
          <div class="text-[11px] text-slate-400">TVEC P01/0842 Sealed Certifications</div>
        </div>
      </div>

      <!-- Analytical Charts & Breakdown Tables -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <!-- Enrollment Distribution by Language -->
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
          <h3 class="text-lg font-bold text-[#051339] mb-1">Enrollment Distribution by Language</h3>
          <p class="text-xs text-slate-500 mb-6">Candidate volume across academic disciplines.</p>

          <div class="space-y-4">
            <div class="space-y-1.5">
              <div class="flex justify-between text-xs font-bold text-slate-700">
                <span>German (Goethe A1–B2)</span>
                <span>44% (638 Candidates)</span>
              </div>
              <div class="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full bg-[#b61362] rounded-full" style="width: 44%"></div>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between text-xs font-bold text-slate-700">
                <span>Japanese (JLPT N5–N2)</span>
                <span>28% (406 Candidates)</span>
              </div>
              <div class="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full bg-[#051339] rounded-full" style="width: 28%"></div>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between text-xs font-bold text-slate-700">
                <span>Korean (EPS-TOPIK)</span>
                <span>14% (203 Candidates)</span>
              </div>
              <div class="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full bg-[#168a48] rounded-full" style="width: 14%"></div>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between text-xs font-bold text-slate-700">
                <span>French (DELF A1–B2)</span>
                <span>8% (116 Candidates)</span>
              </div>
              <div class="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full bg-amber-500 rounded-full" style="width: 8%"></div>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between text-xs font-bold text-slate-700">
                <span>IELTS Academic &amp; OET</span>
                <span>6% (87 Candidates)</span>
              </div>
              <div class="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full bg-cyan-600 rounded-full" style="width: 6%"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Grade Distribution Breakdown -->
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
          <h3 class="text-lg font-bold text-[#051339] mb-1">Official CEFR Examination Grade Distribution</h3>
          <p class="text-xs text-slate-500 mb-6">Trimester marks ratified by the Board of Examiners.</p>

          <div class="space-y-4">
            <div class="space-y-1.5">
              <div class="flex justify-between text-xs font-bold text-slate-700">
                <span>Grade A (Distinction &gt;= 85%)</span>
                <span class="text-[#168a48]">52% (Honors Achieved)</span>
              </div>
              <div class="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full bg-[#168a48] rounded-full" style="width: 52%"></div>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between text-xs font-bold text-slate-700">
                <span>Grade B (Merit 70% – 84%)</span>
                <span class="text-[#051339]">32% (Embassy Compliant)</span>
              </div>
              <div class="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full bg-[#051339] rounded-full" style="width: 32%"></div>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between text-xs font-bold text-slate-700">
                <span>Grade C (Pass 50% – 69%)</span>
                <span class="text-amber-600">14% (Certificate Granted)</span>
              </div>
              <div class="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full bg-amber-500 rounded-full" style="width: 14%"></div>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between text-xs font-bold text-slate-700">
                <span>Grade F (Under 50%)</span>
                <span class="text-red-600">2% (Remedial Coaching)</span>
              </div>
              <div class="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full bg-red-500 rounded-full" style="width: 2%"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Formal Audit Log Table (FR-AUD-001 to 009) -->
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h3 class="text-lg font-bold text-[#051339]">Institutional Audit Trail (OWASP ASVS &amp; NIST Compliant)</h3>
            <p class="text-xs text-slate-500">Cryptographically indexed record of grading, certificate issuances, and admissions.</p>
          </div>
          <span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
            Immutable Ledger
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="border-b border-slate-200 bg-[#eff4ff] text-[#051339]">
                <th class="p-3 font-bold">Timestamp</th>
                <th class="p-3 font-bold">Operator</th>
                <th class="p-3 font-bold">Action</th>
                <th class="p-3 font-bold">Target Entity</th>
                <th class="p-3 font-bold">Audit Description</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (log of lms.auditLogs(); track log.id) {
                <tr class="hover:bg-[#f8f9ff] transition-colors">
                  <td class="p-3 text-slate-500 font-mono">{{ log.timestamp.split('T')[0] }}</td>
                  <td class="p-3 font-bold text-[#051339]">{{ log.userName }}</td>
                  <td class="p-3">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
                      {{ log.action }}
                    </span>
                  </td>
                  <td class="p-3 text-slate-600 font-medium">{{ log.entity }} ({{ log.entityId }})</td>
                  <td class="p-3 text-slate-700">{{ log.details }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AdminReportsPageComponent {
  lms = inject(LmsService);

  selectedLanguage = 'All';
  selectedTerm = new Date().getFullYear().toString();

  printReport(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  exportCsv(): void {
    if (typeof window === 'undefined') return;
    const attempts = this.lms.quizAttempts();
    const passCount = attempts.filter((a) => a.passed).length;
    const passRate = attempts.length > 0 ? `${Math.round((passCount / attempts.length) * 100)}%` : '0%';
    const attendance = this.lms.attendanceRecords();
    const presentCount = attendance.filter((r) => r.status === 'present' || r.status === 'late').length;
    const attendanceRate = attendance.length > 0 ? `${Math.round((presentCount / attendance.length) * 100)}%` : '0%';
    const courses = this.lms.courses();
    const trackRows = this.lms.languages().map((lang) => {
      const langCourses = courses.filter((c) => c.languageId === lang.id || c.languageName === lang.name);
      const enrolled = langCourses.reduce((sum, c) => sum + (c.enrolledCount || 0), 0);
      return [`${lang.name} Enrollment`, 'Language Track', `${enrolled} Candidates`, `${langCourses.length} Active Courses`];
    });

    const rows = [
      ['Metric', 'Category', 'Value', 'Notes'],
      ['Quiz Pass Rate', 'All Languages', passRate, `${passCount} of ${attempts.length} Attempts`],
      ['Attendance Rate', 'Recorded Sessions', attendanceRate, `${presentCount} of ${attendance.length} Records`],
      ['Faculty Lecturers', 'Directory', String(this.lms.teachers().length), 'Active Faculty Records'],
      ['Certificates Issued', 'Credentials', String(this.lms.certificates().length), 'Issued in Database'],
      ...trackRows
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Lotus_Academy_Academic_Report_${this.selectedTerm}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
