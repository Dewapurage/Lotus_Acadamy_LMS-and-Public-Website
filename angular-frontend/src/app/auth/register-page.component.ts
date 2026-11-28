import { Component, OnInit, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { LmsService } from '../core/services/lms.service';
import { Course, ClassCohort, RegistrationApplication } from '../core/types/academic';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-surface font-sans text-on-surface antialiased flex flex-col justify-between">

      <!-- Clean Header with Back Navigation -->
      <header class="w-full px-4 sm:px-8 py-4 bg-white border-b border-outline-variant/60">
        <div class="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <a routerLink="/" class="flex items-center gap-2.5 no-underline group">
            <div class="w-9 h-9 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center p-0.5 overflow-hidden">
              <img alt="Lotus Academy Crest" class="w-full h-full object-contain" src="/assets/images/lotus-crest.png">
            </div>
            <div>
              <div class="text-sm font-bold text-primary tracking-tight leading-tight">LOTUS ACADEMY</div>
              <div class="text-[10px] font-semibold text-on-surface-variant tracking-wider uppercase">Student Enrollment</div>
            </div>
          </a>

          <div class="flex items-center gap-3">
            <a
              routerLink="/"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary text-xs font-bold border border-outline-variant/60 transition-colors no-underline"
            >
              <span class="material-symbols-outlined text-base">arrow_back</span>
              <span>Back to Website</span>
            </a>

            <a
              routerLink="/login"
              class="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-secondary hover:bg-secondary-fixed/40 text-xs font-bold transition-colors no-underline"
            >
              <span>Sign In</span>
            </a>
          </div>
        </div>
      </header>

      <!-- Centered Clean Enrollment Form -->
      <main class="w-full px-4 sm:px-6 py-8 flex-grow">
        <div class="max-w-2xl mx-auto">

          @if (isSubmitted && submittedApp) {
            <div class="bg-white rounded-3xl p-6 sm:p-8 border border-outline-variant/60 shadow-lg text-center space-y-5">
              <div class="w-14 h-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
                <span class="material-symbols-outlined text-3xl">pending_actions</span>
              </div>

              <div>
                <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold uppercase tracking-wider">
                  Pending Admin Verification
                </span>
                <h1 class="text-2xl font-extrabold text-primary mt-3">
                  Application Submitted, {{ studentReg.callingName || studentReg.fullName }}
                </h1>
                <p class="text-xs sm:text-sm text-on-surface-variant mt-2 leading-relaxed">
                  Our Academic Registrar will manually review your uploaded NIC/Passport and payment receipt.
                  Once approved (or if an update or rejection notice is issued), we will email your personal address
                  <strong class="text-primary">{{ submittedApp.personalEmail }}</strong>
                  with your LMS portal login credentials.
                </p>
              </div>

              <div class="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/60 text-left space-y-2 text-xs">
                <div class="flex justify-between gap-4">
                  <span class="text-on-surface-variant">Application ID:</span>
                  <span class="font-mono font-bold text-primary">{{ submittedApp.id }}</span>
                </div>
                <div class="flex justify-between gap-4">
                  <span class="text-on-surface-variant">Program:</span>
                  <span class="font-bold text-primary text-right">{{ submittedApp.courseName }}</span>
                </div>
                <div class="flex justify-between gap-4">
                  <span class="text-on-surface-variant">Selected Batch:</span>
                  <span class="font-semibold text-primary text-right">
                    {{ submittedApp.cohortName }}
                    @if (submittedApp.batchStartDate) {
                      (Starts {{ submittedApp.batchStartDate }})
                    }
                  </span>
                </div>
                <div class="flex justify-between gap-4">
                  <span class="text-on-surface-variant">Linked Guardian:</span>
                  <span class="font-semibold text-primary text-right">{{ submittedApp.guardianName }} ({{ submittedApp.guardianEmail }})</span>
                </div>
                <div class="flex justify-between gap-4">
                  <span class="text-on-surface-variant">NIC / Passport File:</span>
                  <span class="font-mono text-emerald-700">{{ submittedApp.nicDocumentName || 'Attached' }}</span>
                </div>
                <div class="flex justify-between gap-4">
                  <span class="text-on-surface-variant">Payment Receipt File:</span>
                  <span class="font-mono text-emerald-700">{{ submittedApp.paymentReceiptName || 'Attached' }}</span>
                </div>
              </div>

              <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  routerLink="/"
                  class="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-all no-underline inline-flex items-center gap-1.5"
                >
                  <span class="material-symbols-outlined text-base">arrow_back</span>
                  <span>Return to Public Website</span>
                </a>
                <a
                  routerLink="/courses"
                  class="px-5 py-2.5 rounded-xl bg-surface-container-low text-primary text-xs font-bold hover:bg-surface-container transition-all no-underline border border-outline-variant/60"
                >
                  Browse Programs
                </a>
              </div>
            </div>
          } @else {

            <div class="bg-white rounded-3xl p-6 sm:p-8 border border-outline-variant/60 shadow-sm space-y-6">
              <div class="border-b border-outline-variant/40 pb-4">
                <h1 class="text-xl sm:text-2xl font-extrabold text-primary tracking-tight">
                  Student Course Registration
                </h1>
                <p class="text-xs text-on-surface-variant mt-1">
                  Complete your personal details, select a scheduled batch, link a parent or guardian, and upload your NIC &amp; payment receipt for verification.
                </p>
              </div>

              @if (submitError) {
                <div class="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold space-y-2">
                  <div class="flex items-start gap-2">
                    <span class="material-symbols-outlined text-base shrink-0 mt-0.5">error</span>
                    <span>{{ submitError }}</span>
                  </div>
                  @if (submitDuplicateAction) {
                    <div class="flex flex-wrap items-center gap-2 pl-6 pt-1">
                      <a routerLink="/login" [queryParams]="{ email: studentReg.personalEmail }" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#051339] text-white text-[11px] font-bold hover:bg-[#1c284e] no-underline">
                        <span class="material-symbols-outlined text-xs">login</span>
                        <span>Sign In Instead</span>
                      </a>
                      <a routerLink="/login" [queryParams]="{ forgot: '1', email: studentReg.personalEmail }" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-red-300 text-red-700 text-[11px] font-bold hover:bg-red-100 no-underline">
                        <span class="material-symbols-outlined text-xs">lock_reset</span>
                        <span>Forgot Password?</span>
                      </a>
                    </div>
                  }
                </div>
              }

              <!-- Clean 4-Step Indicator -->
              <div class="grid grid-cols-4 gap-2 pb-5 border-b border-outline-variant/40">
                @for (step of wizardSteps; track step.num) {
                  <button
                    type="button"
                    (click)="step.num < currentStep ? currentStep = step.num : null"
                    class="flex flex-col items-center text-center gap-1.5 cursor-pointer bg-transparent border-0 p-0"
                  >
                    <div
                      [class.bg-primary]="currentStep >= step.num && step.num < 4"
                      [class.bg-secondary]="currentStep === 4 && step.num === 4"
                      [class.text-white]="currentStep >= step.num"
                      [class.ring-2]="currentStep === step.num"
                      [class.ring-primary]="currentStep === step.num && step.num < 4"
                      [class.ring-secondary]="currentStep === 4 && step.num === 4"
                      class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all bg-surface-container text-on-surface-variant"
                    >
                      {{ step.num }}
                    </div>
                    <span
                      class="text-[11px] font-bold"
                      [class.text-primary]="currentStep >= step.num && step.num < 4"
                      [class.text-secondary]="currentStep === 4 && step.num === 4"
                      [class.text-on-surface-variant]="currentStep < step.num"
                    >
                      {{ step.label }}
                    </span>
                  </button>
                }
              </div>

              <!-- STEP 1: Personal Details -->
              @if (currentStep === 1) {
                <div class="space-y-4">
                  <div>
                    <h2 class="text-base font-bold text-primary">1. Personal Details</h2>
                    <p class="text-xs text-on-surface-variant">We use your personal email to send admission updates and your generated Lotus LMS login account.</p>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-primary mb-1">Full Legal Name (as per NIC / Passport) *</label>
                    <input
                      type="text"
                      [(ngModel)]="studentReg.fullName"
                      placeholder="e.g. Arjun Dinesh Perera"
                      class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                    />
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-bold text-primary mb-1">Calling Name *</label>
                      <input
                        type="text"
                        [(ngModel)]="studentReg.callingName"
                        placeholder="e.g. Arjun"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      />
                    </div>

                    <div>
                      <label class="block text-xs font-bold text-primary mb-1">NIC or Passport Number *</label>
                      <input
                        type="text"
                        [(ngModel)]="studentReg.nicPassport"
                        placeholder="e.g. 200123456789 or N9876543"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      />
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-bold text-primary mb-1">Date of Birth *</label>
                      <input
                        type="date"
                        [(ngModel)]="studentReg.dob"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      />
                    </div>

                    <div>
                      <label class="block text-xs font-bold text-primary mb-1">Gender</label>
                      <select
                        [(ngModel)]="studentReg.gender"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Prefer not to say</option>
                      </select>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-bold text-primary mb-1">Personal Email Address *</label>
                      <input
                        type="email"
                        [(ngModel)]="studentReg.personalEmail"
                        placeholder="e.g. arjun&#64;gmail.com"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      />
                    </div>

                    <div>
                      <label class="block text-xs font-bold text-primary mb-1">WhatsApp Mobile Contact *</label>
                      <input
                        type="tel"
                        [(ngModel)]="studentReg.phone"
                        placeholder="+94 77 123 4567"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-primary mb-1">Residential Address</label>
                    <input
                      type="text"
                      [(ngModel)]="studentReg.address"
                      placeholder="e.g. No. 188, Welipenna Road, Aluthgama"
                      class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                    />
                  </div>

                  <div class="pt-3 flex items-center justify-end">
                    <button
                      type="button"
                      [disabled]="!studentReg.fullName.trim() || !studentReg.callingName.trim() || !studentReg.nicPassport.trim() || !studentReg.dob || !studentReg.personalEmail.trim() || !studentReg.phone.trim()"
                      (click)="currentStep = 2"
                      class="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>Next: Program &amp; Batch</span>
                      <span class="material-symbols-outlined text-base">arrow_forward</span>
                    </button>
                  </div>
                </div>
              }

              <!-- STEP 2: Program & Scheduled Batch -->
              @if (currentStep === 2) {
                <div class="space-y-4">
                  <div>
                    <h2 class="text-base font-bold text-primary">2. Program &amp; Scheduled Batch</h2>
                    <p class="text-xs text-on-surface-variant">Choose your language program and an upcoming intake batch with its official start date.</p>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-primary mb-1">Select Program *</label>
                    <select
                      [(ngModel)]="studentReg.courseId"
                      (ngModelChange)="onCourseSelected()"
                      class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer font-medium"
                    >
                      @for (c of availableCoursesForRegistration; track c.id) {
                        <option [value]="c.id">
                          {{ c.name }} ({{ c.languageName }} • {{ c.level }}) — LKR {{ (c.courseFee || 75000).toLocaleString() }}
                        </option>
                      }
                    </select>
                  </div>

                  @if (selectedCourseObj) {
                    <div class="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/60 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <div class="font-bold text-primary">{{ selectedCourseObj.name }}</div>
                        <div class="text-[11px] text-on-surface-variant mt-0.5">
                          {{ selectedCourseObj.durationWeeks }} Weeks • Lecturer: {{ selectedCourseObj.assignedLecturerName }}
                        </div>
                      </div>
                      <div class="text-right shrink-0">
                        <span class="text-[10px] text-on-surface-variant uppercase block">Course Fee</span>
                        <span class="font-extrabold text-primary">LKR {{ (selectedCourseObj.courseFee || 75000).toLocaleString() }}</span>
                      </div>
                    </div>
                  }

                  <div>
                    <div class="flex items-center justify-between gap-2 mb-1">
                      <label class="block text-xs font-bold text-primary">Select Upcoming Intake Batch &amp; Start Date *</label>
                      <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Future intakes after {{ todayDateStr }}
                      </span>
                    </div>
                    @if (availableBatchesForCourse.length > 0) {
                      <select
                        [(ngModel)]="studentReg.cohortId"
                        (ngModelChange)="onBatchSelected()"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer font-medium"
                      >
                        @for (batch of availableBatchesForCourse; track batch.id) {
                          <option [value]="batch.id">
                            {{ batch.name }} — Starts {{ batch.startDate }} ({{ batch.scheduleDescription }})
                          </option>
                        }
                      </select>
                    } @else {
                      <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                        No upcoming future batches are scheduled after {{ todayDateStr }} for this program yet. Please choose another program or contact admissions.
                      </div>
                    }
                  </div>

                  @if (selectedBatchObj) {
                    <div class="p-3.5 rounded-2xl bg-primary/5 border border-primary/15 text-xs space-y-1">
                      <div class="flex items-center justify-between">
                        <span class="font-bold text-primary">{{ selectedBatchObj.intakeLabel || selectedBatchObj.code }}</span>
                        <span class="px-2 py-0.5 rounded-full bg-white text-primary font-bold text-[10px] border border-outline-variant/60">
                          Start Date: {{ selectedBatchObj.startDate || 'TBA' }}
                        </span>
                      </div>
                      <div class="text-[11px] text-on-surface-variant">
                        Schedule: {{ selectedBatchObj.scheduleDescription }} • {{ selectedBatchObj.roomName }}
                      </div>
                    </div>
                  }

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-bold text-primary mb-1">Delivery Mode</label>
                      <select
                        [(ngModel)]="studentReg.studyMode"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                      >
                        <option value="Physical - Aluthgama">Physical Classes (Aluthgama Campus)</option>
                        <option value="Online">Live Interactive Online (Zoom)</option>
                        <option value="Hybrid">Hybrid Flexible Delivery</option>
                      </select>
                    </div>

                    <div>
                      <label class="block text-xs font-bold text-primary mb-1">Study Purpose</label>
                      <select
                        [(ngModel)]="studentReg.purpose"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                      >
                        <option value="Employment Abroad (Germany Ausbildung / Skilled Worker)">Employment Abroad (Germany / Skilled Worker)</option>
                        <option value="Japan SSW / Tokutei Ginou Skilled Worker Visa">Japan SSW / Skilled Worker Visa</option>
                        <option value="Higher Education & Diploma Studies">Higher Education &amp; Diploma Studies</option>
                        <option value="Healthcare Licensure (Nursing)">Healthcare Licensure (Nursing)</option>
                        <option value="General Fluency & Career Advancement">General Fluency &amp; Career Advancement</option>
                      </select>
                    </div>
                  </div>

                  <div class="pt-3 flex items-center justify-between">
                    <button
                      type="button"
                      (click)="currentStep = 1"
                      class="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface text-xs font-bold hover:bg-surface-container transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <span class="material-symbols-outlined text-base">arrow_back</span>
                      <span>Back</span>
                    </button>

                    <button
                      type="button"
                      [disabled]="!studentReg.courseId || !studentReg.cohortId"
                      (click)="currentStep = 3"
                      class="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <span>Next: Parent / Guardian</span>
                      <span class="material-symbols-outlined text-base">arrow_forward</span>
                    </button>
                  </div>
                </div>
              }

              <!-- STEP 3: Parent / Guardian Details -->
              @if (currentStep === 3) {
                <div class="space-y-4">
                  <div>
                    <h2 class="text-base font-bold text-primary">3. Parent / Guardian Details</h2>
                    <p class="text-xs text-on-surface-variant">
                      A linked Parent/Guardian receives their own Guardian Portal credentials to view attendance, quiz marks, and fee status.
                    </p>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-primary mb-1">Parent / Guardian Full Name *</label>
                    <input
                      type="text"
                      [(ngModel)]="studentReg.guardianName"
                      placeholder="e.g. Sumith Perera"
                      class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                    />
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-bold text-primary mb-1">Relationship to Student</label>
                      <select
                        [(ngModel)]="studentReg.guardianRelation"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                      >
                        <option value="Mother">Mother</option>
                        <option value="Father">Father</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Legal Guardian">Legal Guardian</option>
                        <option value="Employer Sponsor">Employer / Sponsor</option>
                      </select>
                    </div>

                    <div>
                      <label class="block text-xs font-bold text-primary mb-1">Guardian Mobile Contact *</label>
                      <input
                        type="tel"
                        [(ngModel)]="studentReg.guardianPhone"
                        placeholder="+94 71 889 4455"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-primary mb-1">Guardian Personal Email *</label>
                    <input
                      type="email"
                      [(ngModel)]="studentReg.guardianEmail"
                      placeholder="e.g. sumith&#64;gmail.com"
                      class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-4 py-2.5 outline-none border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                    />
                  </div>

                  <div class="pt-3 flex items-center justify-between">
                    <button
                      type="button"
                      (click)="currentStep = 2"
                      class="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface text-xs font-bold hover:bg-surface-container transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <span class="material-symbols-outlined text-base">arrow_back</span>
                      <span>Back</span>
                    </button>

                    <button
                      type="button"
                      [disabled]="!studentReg.guardianName.trim() || !studentReg.guardianPhone.trim() || !studentReg.guardianEmail.trim()"
                      (click)="currentStep = 4"
                      class="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Next: Upload Documents &amp; Payment</span>
                      <span class="material-symbols-outlined text-base">arrow_forward</span>
                    </button>
                  </div>
                </div>
              }

              <!-- STEP 4: Document Upload & Payment Verification -->
              @if (currentStep === 4) {
                <div class="space-y-5">
                  <div>
                    <h2 class="text-base font-bold text-primary">4. Documents &amp; Payment Verification</h2>
                    <p class="text-xs text-on-surface-variant">
                      Upload a clear photo or PDF of your NIC/Passport and your Admission Fee payment receipt for Registrar approval.
                    </p>
                  </div>

                  <!-- Fee Summary -->
                  <div class="rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 space-y-2 text-xs">
                    <div class="flex justify-between text-on-surface-variant">
                      <span>Registration &amp; Admission Fee (Non-refundable)</span>
                      <span class="font-bold text-primary">LKR {{ (selectedCourseObj?.registrationFee || 5000).toLocaleString() }}</span>
                    </div>
                    <div class="flex justify-between text-on-surface-variant">
                      <span>Program Tuition Fee ({{ selectedCourseObj?.name }})</span>
                      <span class="font-bold text-primary">LKR {{ (selectedCourseObj?.courseFee || 65000).toLocaleString() }}</span>
                    </div>
                    <div class="pt-2 border-t border-outline-variant/50 flex justify-between items-center font-extrabold text-primary">
                      <span>Deposit Accounts (Aluthgama Branch)</span>
                      <span class="font-mono text-[11px]">BOC: 892019482 • ComBank: 1002948201</span>
                    </div>
                  </div>

                  <!-- Settlement Method & Slip Ref -->
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label class="block font-bold text-primary mb-1">Payment Method</label>
                      <select
                        [(ngModel)]="paymentMethod"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-3.5 py-2.5 outline-none border border-outline-variant focus:border-primary"
                      >
                        <option value="slip">Bank Deposit / Online Transfer Slip</option>
                        <option value="card">Card Payment Receipt</option>
                      </select>
                    </div>
                    <div>
                      <label class="block font-bold text-primary mb-1">Receipt / Reference No.</label>
                      <input
                        type="text"
                        [(ngModel)]="bankSlipRef"
                        placeholder="e.g. BOC-TXN-984128"
                        class="w-full bg-surface-container-low focus:bg-white text-on-surface text-xs rounded-xl px-3.5 py-2.5 outline-none border border-outline-variant focus:border-primary"
                      />
                    </div>
                  </div>

                  <!-- Required File Upload 1: NIC / Passport -->
                  <div class="p-4 rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/50 space-y-2">
                    <div class="flex items-center justify-between">
                      <label class="text-xs font-bold text-primary flex items-center gap-1.5">
                        <span class="material-symbols-outlined text-base text-secondary">badge</span>
                        <span>NIC or Passport Copy (Image / PDF) *</span>
                      </label>
                      @if (nicDocumentName) {
                        <span class="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                          <span class="material-symbols-outlined text-sm">check_circle</span>
                          {{ nicDocumentName }}
                        </span>
                      }
                    </div>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      (change)="onDocumentSelected($event, 'nic')"
                      class="block w-full text-xs text-on-surface-variant file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-primary file:text-white hover:file:bg-primary-container cursor-pointer"
                    />
                  </div>

                  <!-- Required File Upload 2: Payment Receipt -->
                  <div class="p-4 rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/50 space-y-2">
                    <div class="flex items-center justify-between">
                      <label class="text-xs font-bold text-primary flex items-center gap-1.5">
                        <span class="material-symbols-outlined text-base text-secondary">receipt_long</span>
                        <span>Payment Receipt / Bank Slip (Image / PDF) *</span>
                      </label>
                      @if (paymentReceiptName) {
                        <span class="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                          <span class="material-symbols-outlined text-sm">check_circle</span>
                          {{ paymentReceiptName }}
                        </span>
                      }
                    </div>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      (change)="onDocumentSelected($event, 'receipt')"
                      class="block w-full text-xs text-on-surface-variant file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-secondary file:text-white hover:file:bg-[#a01055] cursor-pointer"
                    />
                  </div>

                  <!-- Agreement -->
                  <label class="flex items-start gap-2.5 p-3 rounded-xl bg-surface-container-low border border-outline-variant/50 cursor-pointer">
                    <input type="checkbox" [(ngModel)]="agreedToRegulations" class="w-4 h-4 rounded text-secondary mt-0.5 cursor-pointer">
                    <span class="text-xs text-on-surface-variant leading-relaxed">
                      I confirm my details, NIC/Passport copy, and payment receipt are genuine, and agree to the mandatory <strong class="text-primary">80% attendance requirement</strong>.
                    </span>
                  </label>

                  <div class="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      (click)="currentStep = 3"
                      class="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface text-xs font-bold hover:bg-surface-container transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <span class="material-symbols-outlined text-base">arrow_back</span>
                      <span>Back</span>
                    </button>

                    <button
                      type="button"
                      [disabled]="!agreedToRegulations || !nicDocumentName || !paymentReceiptName || isSubmitting"
                      (click)="submitApplication()"
                      class="px-6 py-3 rounded-xl bg-secondary text-white text-xs font-bold hover:bg-[#a01055] transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span class="material-symbols-outlined text-base">verified</span>
                      <span>{{ isSubmitting ? 'Submitting Application...' : 'Submit for Admin Verification' }}</span>
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </main>

      <!-- Clean Footer -->
      <footer class="w-full py-4 px-6 text-center text-xs text-on-surface-variant border-t border-outline-variant/50 bg-white">
        <div class="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <span>© 2026 Lotus Academy of Languages, Aluthgama</span>
          <a routerLink="/" class="text-primary font-semibold hover:underline no-underline">Back to Website</a>
        </div>
      </footer>
    </div>
  `
})
export class RegisterPageComponent implements OnInit {
  lms = inject(LmsService);
  private route = inject(ActivatedRoute);

  readonly wizardSteps = [
    { num: 1, label: 'Personal' },
    { num: 2, label: 'Program & Batch' },
    { num: 3, label: 'Guardian' },
    { num: 4, label: 'Docs & Payment' }
  ];

  currentStep = 1;
  isSubmitting = false;
  isSubmitted = false;
  submitError = '';
  submitDuplicateAction = false;
  submittedApp: RegistrationApplication | null = null;

  studentReg = {
    fullName: '',
    callingName: '',
    nicPassport: '',
    dob: '2002-05-14',
    gender: 'male',
    personalEmail: '',
    phone: '',
    address: '',
    courseId: '',
    cohortId: '',
    studyMode: 'Physical - Aluthgama',
    intakeBatch: '',
    purpose: 'Employment Abroad (Germany Ausbildung / Skilled Worker)',
    guardianName: '',
    guardianRelation: 'Mother',
    guardianPhone: '',
    guardianEmail: ''
  };

  selectedCourseObj: Course | null = null;
  selectedBatchObj: ClassCohort | null = null;
  paymentMethod: 'slip' | 'card' = 'slip';
  bankSlipRef = '';
  nicDocumentName = '';
  nicDocumentDataUrl = '';
  paymentReceiptName = '';
  paymentReceiptDataUrl = '';
  agreedToRegulations = true;

  requestedCourseId = '';

  constructor() {
    effect(() => {
      const courses = this.availableCoursesForRegistration;
      const classes = this.lms.classes();
      if (courses.length > 0 && (!this.studentReg.courseId || !courses.some((c) => c.id === this.studentReg.courseId))) {
        const match = this.requestedCourseId
          ? courses.find((c) => c.id === this.requestedCourseId)
          : courses[0];
        if (match) {
          this.studentReg.courseId = match.id;
          this.onCourseSelected();
        }
      } else if (classes.length > 0 && this.studentReg.courseId && !this.studentReg.cohortId) {
        this.onCourseSelected();
      }
    });
  }

  get todayDateStr(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private isFutureBatch(batch: ClassCohort): boolean {
    if (!batch.startDate) return false;
    if (batch.status === 'completed' || batch.status === 'cancelled') return false;
    return batch.startDate > this.todayDateStr;
  }

  get availableCoursesForRegistration(): Course[] {
    const activeCourses = this.lms.courses().filter((c) => c.status !== 'archived');
    const withFutureBatches = activeCourses.filter(
      (c) => this.lms.classes().some((cl) => cl.courseId === c.id && this.isFutureBatch(cl))
    );
    return withFutureBatches.length > 0 ? withFutureBatches : activeCourses;
  }

  get availableBatchesForCourse(): ClassCohort[] {
    return this.lms
      .classes()
      .filter((cl) => cl.courseId === this.studentReg.courseId && this.isFutureBatch(cl))
      .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.requestedCourseId = params['courseId'] || '';
      const courses = this.availableCoursesForRegistration;
      const match = this.requestedCourseId
        ? (courses.find((c) => c.id === this.requestedCourseId) || this.lms.courses().find((c) => c.id === this.requestedCourseId))
        : courses[0];
      if (match) {
        this.studentReg.courseId = match.id;
        this.onCourseSelected();
      }
    });
  }

  onCourseSelected(): void {
    const found = this.lms.courses().find((c) => c.id === this.studentReg.courseId) || null;
    this.selectedCourseObj = found;
    const batches = this.availableBatchesForCourse;
    if (batches.length > 0) {
      this.studentReg.cohortId = batches[0].id;
      this.onBatchSelected();
    } else {
      this.studentReg.cohortId = '';
      this.selectedBatchObj = null;
    }
  }

  onBatchSelected(): void {
    const batch = this.lms.classes().find((cl) => cl.id === this.studentReg.cohortId) || null;
    this.selectedBatchObj = batch;
    this.studentReg.intakeBatch = batch?.intakeLabel || batch?.name || '';
  }

  onDocumentSelected(event: Event, kind: 'nic' | 'receipt'): void {
    this.submitError = '';
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      this.submitError = `"${file.name}" exceeds the 4 MB limit. Please upload a smaller image or PDF.`;
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (kind === 'nic') {
        this.nicDocumentName = file.name;
        this.nicDocumentDataUrl = result;
      } else {
        this.paymentReceiptName = file.name;
        this.paymentReceiptDataUrl = result;
      }
    };
    reader.readAsDataURL(file);
  }

  submitApplication(): void {
    this.submitError = '';
    this.submitDuplicateAction = false;
    if (!this.studentReg.fullName.trim() || !this.studentReg.nicPassport.trim() || !this.studentReg.personalEmail.trim()) {
      this.submitError = 'Please complete your Full Legal Name, NIC / Passport Number, and Personal Email in Step 1.';
      return;
    }
    if (!this.studentReg.courseId || !this.studentReg.cohortId) {
      this.submitError = 'Please select a Program and Intake Batch in Step 2.';
      return;
    }
    if (!this.studentReg.guardianName.trim() || !this.studentReg.guardianEmail.trim()) {
      this.submitError = 'Parent / Guardian name and personal email are required in Step 3.';
      return;
    }
    if (!this.nicDocumentDataUrl || !this.paymentReceiptDataUrl) {
      this.submitError = 'Please attach both your NIC/Passport copy and your payment receipt.';
      return;
    }

    this.isSubmitting = true;
    this.lms.submitRegistrationApplication({
      fullName: this.studentReg.fullName.trim(),
      callingName: this.studentReg.callingName.trim(),
      nicPassport: this.studentReg.nicPassport.trim(),
      dob: this.studentReg.dob,
      gender: this.studentReg.gender,
      email: this.studentReg.personalEmail.trim(),
      personalEmail: this.studentReg.personalEmail.trim(),
      phone: this.studentReg.phone.trim(),
      address: this.studentReg.address.trim(),
      courseId: this.studentReg.courseId,
      cohortId: this.studentReg.cohortId,
      studyMode: this.studentReg.studyMode,
      intakeBatch: this.studentReg.intakeBatch,
      purpose: this.studentReg.purpose,
      guardianName: this.studentReg.guardianName.trim(),
      guardianRelation: this.studentReg.guardianRelation,
      guardianPhone: this.studentReg.guardianPhone.trim(),
      guardianEmail: this.studentReg.guardianEmail.trim(),
      paymentMethod: this.paymentMethod,
      bankSlipRef: this.bankSlipRef.trim(),
      nicDocumentName: this.nicDocumentName,
      nicDocumentDataUrl: this.nicDocumentDataUrl,
      paymentReceiptName: this.paymentReceiptName,
      paymentReceiptDataUrl: this.paymentReceiptDataUrl,
      requireGuardian: true,
      requiresAdminApproval: true
    }).subscribe({
      next: (created) => {
        this.isSubmitting = false;
        this.submittedApp = created;
        this.isSubmitted = true;
      },
      error: (err) => {
        this.isSubmitting = false;
        this.submitDuplicateAction =
          err?.status === 409 || String(err?.error?.code || '').startsWith('DUPLICATE_');
        if (err?.error?.error) {
          this.submitError = err.error.error;
        } else if (err?.error?.message) {
          this.submitError = err.error.message;
        } else if (err?.status === 413) {
          this.submitError = 'Uploaded documents exceed the server size limit. Please upload smaller files.';
        } else if (err?.status === 0) {
          this.submitError = 'Unable to reach the backend API server on port 3000. Please check the server status.';
        } else if (err?.status === 404) {
          this.submitError = 'Registration API endpoint was not found on the running backend server.';
        } else {
          this.submitError = `Could not submit application (HTTP ${err?.status || 'error'}). Please check your details and try again.`;
        }
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    });
  }
}
