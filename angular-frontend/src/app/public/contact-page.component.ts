import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LmsService } from '../core/services/lms.service';

interface FaqItem {
  question: string;
  answer: string;
  isOpen?: boolean;
}

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="contact-page container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <!-- Header -->
      <div class="text-center max-w-3xl mx-auto mb-14">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-pink-50 text-[#b61362] border border-pink-200 mb-3">
          INSTITUTIONAL DIRECTORY & ADMISSIONS
        </span>
        <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#051339] tracking-tight mb-4">
          Connect with Lotus Academy
        </h1>
        <p class="text-base sm:text-lg text-slate-600 leading-relaxed">
          Have inquiries regarding CEFR placement tests, upcoming cohort schedules, or study visa pathways? Our academic counselors and admissions deans are here to guide your journey.
        </p>
      </div>

      <!-- Main Layout: Academy Directory & Inquiry Form -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-20">
        <!-- Left: Academy Directory (5 cols) -->
        <div class="lg:col-span-5 flex flex-col gap-6">
          <!-- Aluthgama Academy Card -->
          <div class="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center gap-3 mb-4">
              <div class="w-12 h-12 rounded-xl bg-[#051339]/5 flex items-center justify-center text-[#b61362]">
                <span class="material-symbols-outlined text-2xl">location_city</span>
              </div>
              <div>
                <h3 class="text-xl font-bold text-[#051339]">Lotus Academy Head Office</h3>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-[#168a48] border border-emerald-200">
                  Bo Sewana Foundation
                </span>
              </div>
            </div>
            <p class="text-sm text-slate-600 mb-6 leading-relaxed">
              No. 188, Welipenna Road, Aluthgama, Sri Lanka.
            </p>
            <div class="space-y-3 pt-4 border-t border-slate-100 text-sm text-slate-700">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[#b61362] text-lg">call</span>
                <span class="font-medium">Hotline: <strong>+94 34 22 96 990</strong> | <strong>+94 77 56 56 700</strong></span>
              </div>
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[#168a48] text-lg">chat</span>
                <a href="https://wa.me/94775656700" target="_blank" rel="noopener noreferrer" class="font-medium text-[#168a48] hover:underline">
                  Official WhatsApp Desk: +94 77 56 56 700 →
                </a>
              </div>
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[#051339] text-lg">mail</span>
                <a href="mailto:bosewanafoundation@gmail.com" class="font-medium text-[#051339] hover:underline">
                  bosewanafoundation&#64;gmail.com
                </a>
              </div>
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-slate-400 text-lg">schedule</span>
                <span class="text-xs text-slate-500">Mon – Sat: 8:30 AM – 6:30 PM | Admissions Hotline Always Active</span>
              </div>
            </div>
          </div>

          <!-- Official Social Media & Community Channels -->
          <div class="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <h4 class="text-base font-bold text-[#051339] mb-1">Official Social Media &amp; Community</h4>
            <p class="text-xs text-slate-500 mb-4">Follow Lotus Academy and Bo Sewana Foundation for timetable notices, exam dates, and student showcases.</p>
            
            <div class="grid grid-cols-2 gap-3">
              <a 
                href="https://www.facebook.com/LotusAcademySL" 
                target="_blank" 
                rel="noopener noreferrer"
                class="p-3 rounded-xl bg-slate-50 hover:bg-[#1877F2]/10 border border-slate-200/60 hover:border-[#1877F2]/30 flex items-center gap-2.5 transition-all group no-underline"
              >
                <div class="w-8 h-8 rounded-lg bg-[#1877F2] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </div>
                <div class="overflow-hidden">
                  <span class="text-xs font-bold text-[#051339] group-hover:text-[#1877F2] block leading-tight">Facebook</span>
                  <span class="text-[10px] text-slate-500 truncate block">LotusAcademySL</span>
                </div>
              </a>

              <a 
                href="https://wa.me/94775656700" 
                target="_blank" 
                rel="noopener noreferrer"
                class="p-3 rounded-xl bg-slate-50 hover:bg-[#25D366]/10 border border-slate-200/60 hover:border-[#25D366]/30 flex items-center gap-2.5 transition-all group no-underline"
              >
                <div class="w-8 h-8 rounded-lg bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.275.072.376-.044c.101-.116.433-.506.549-.68.116-.174.232-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824zm-3.423-14.416c-6.627 0-12 5.373-12 12 0 2.158.57 4.184 1.564 5.938l-1.66 6.071 6.223-1.632c1.7 1.016 3.69 1.623 5.873 1.623 6.627 0 12-5.373 12-12s-5.373-12-12-12z"/></svg>
                </div>
                <div class="overflow-hidden">
                  <span class="text-xs font-bold text-[#051339] group-hover:text-[#25D366] block leading-tight">WhatsApp</span>
                  <span class="text-[10px] text-slate-500 truncate block">+94 77 56 56 700</span>
                </div>
              </a>

              <a 
                href="https://www.tiktok.com/@lotus.academy8" 
                target="_blank" 
                rel="noopener noreferrer"
                class="p-3 rounded-xl bg-slate-50 hover:bg-[#EE1D52]/10 border border-slate-200/60 hover:border-[#EE1D52]/30 flex items-center gap-2.5 transition-all group no-underline"
              >
                <div class="w-8 h-8 rounded-lg bg-[#000000] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298 0 .588.046.86.13V9.41a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3 15.69a6.34 6.34 0 0 0 10.82 4.48c.42-.42.76-.92 1.01-1.47V9.03a8.16 8.16 0 0 0 4.76 1.52v-3.4c0-.15 0-.31 0-.46z"/></svg>
                </div>
                <div class="overflow-hidden">
                  <span class="text-xs font-bold text-[#051339] group-hover:text-[#EE1D52] block leading-tight">TikTok</span>
                  <span class="text-[10px] text-slate-500 truncate block">&#64;lotus.academy8</span>
                </div>
              </a>

              <a 
                href="https://www.youtube.com/@bosewanafoundation4108" 
                target="_blank" 
                rel="noopener noreferrer"
                class="p-3 rounded-xl bg-slate-50 hover:bg-[#FF0000]/10 border border-slate-200/60 hover:border-[#FF0000]/30 flex items-center gap-2.5 transition-all group no-underline"
              >
                <div class="w-8 h-8 rounded-lg bg-[#FF0000] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </div>
                <div class="overflow-hidden">
                  <span class="text-xs font-bold text-[#051339] group-hover:text-[#FF0000] block leading-tight">YouTube</span>
                  <span class="text-[10px] text-slate-500 truncate block">Bo Sewana</span>
                </div>
              </a>
            </div>
          </div>

          <!-- Class Venue & Facilities Card -->
          <div class="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center gap-3 mb-4">
              <div class="w-12 h-12 rounded-xl bg-[#051339]/5 flex items-center justify-center text-[#051339]">
                <span class="material-symbols-outlined text-2xl">school</span>
              </div>
              <div>
                <h3 class="text-xl font-bold text-[#051339]">Class Venue &amp; Facilities</h3>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-indigo-50 text-[#051339] border border-indigo-200">
                  Aluthgama Academy
                </span>
              </div>
            </div>
            <p class="text-sm text-slate-600 mb-6 leading-relaxed">
              All physical classes, language laboratories, and exam preparations are conducted at our academy premises at No. 188, Welipenna Road, Aluthgama.
            </p>
            <div class="space-y-3 pt-4 border-t border-slate-100 text-sm text-slate-700">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[#b61362] text-lg">verified</span>
                <span class="font-medium">Government &amp; Foreign Ministry-Approved Certifications</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[#b61362] text-lg">door_front</span>
                <span class="font-medium">Air-Conditioned Modern Classrooms</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[#168a48] text-lg">headphones</span>
                <span class="font-medium">Acoustic Audio Lingua Testing Lab</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[#051339] text-lg">auto_stories</span>
                <span class="font-medium">CEFR Multilingual Reference Library</span>
              </div>
            </div>
          </div>

          <!-- Direct Registrar Hotline Notice -->
          <div class="bg-[#eff4ff] rounded-2xl p-6 border border-[#dce9ff] flex items-center gap-4">
            <div class="w-10 h-10 rounded-full bg-[#051339] text-white flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-xl">support_agent</span>
            </div>
            <div>
              <div class="text-xs font-bold uppercase text-[#051339] tracking-wider">Official Hotline &amp; WhatsApp</div>
              <div class="text-sm text-slate-700 font-semibold mt-0.5">+94 34 22 96 990 / +94 77 56 56 700</div>
            </div>
          </div>
        </div>

        <!-- Right: Inquiry Form (7 cols) -->
        <div class="lg:col-span-7 bg-white rounded-2xl p-8 sm:p-10 border border-slate-200/80 shadow-md">
          <div class="mb-8">
            <span class="text-xs font-bold uppercase tracking-wider text-[#b61362]">OFFICIAL ADMISSIONS DESK</span>
            <h3 class="text-2xl font-extrabold text-[#051339] mt-1 mb-2">Send an Academic Inquiry</h3>
            <p class="text-sm text-slate-600">
              Submit your inquiry below. An assigned academic faculty advisor will review your profile and respond within 24 working hours.
            </p>
          </div>

          @if (isSubmitted) {
            <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-5 mb-6 flex items-start gap-4">
              <span class="material-symbols-outlined text-[#168a48] text-2xl shrink-0">check_circle</span>
              <div>
                <strong class="text-[#051339] text-base block font-bold">Inquiry Dispatched Successfully!</strong>
                <p class="text-sm text-slate-600 mt-1">
                  Thank you, <strong>{{ formData.fullName }}</strong>. Official reference <strong>#LA-INQ-{{ inquiryRef }}</strong> has been logged in our admissions registry. A counselor will reach out via WhatsApp and Email.
                </p>
              </div>
            </div>
          }

          <form (ngSubmit)="submitInquiry()" class="space-y-5">
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Full Name *</label>
              <input 
                type="text" 
                [(ngModel)]="formData.fullName" 
                name="fullName" 
                required 
                placeholder="e.g. Kasun Chamara"
                class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#051339] focus:border-transparent transition-all"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Email Address *</label>
                <input 
                  type="email" 
                  [(ngModel)]="formData.email" 
                  name="email" 
                  required 
                  placeholder="kasun&#64;gmail.com"
                  class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#051339] focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">WhatsApp Mobile *</label>
                <input 
                  type="tel" 
                  [(ngModel)]="formData.phone" 
                  name="phone" 
                  required 
                  placeholder="+94 77 123 4567"
                  class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#051339] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Target Language</label>
                <select [(ngModel)]="formData.language" name="language" class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#051339] focus:border-transparent transition-all">
                  <option value="German">German (Goethe-Zertifikat A1-B2)</option>
                  <option value="Japanese">Japanese (JLPT N5-N2)</option>
                  <option value="Korean">Korean (EPS-TOPIK / KIIP)</option>
                  <option value="French">French (DELF A1-B2)</option>
                  <option value="English">IELTS Academic 7.5+</option>
                  <option value="Chinese">Mandarin Chinese (HSK)</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Study Mode Preference</label>
                <select [(ngModel)]="formData.studyMode" name="studyMode" class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#051339] focus:border-transparent transition-all">
                  <option value="Physical - Aluthgama">Physical Classes (No. 188, Welipenna Road, Aluthgama)</option>
                  
                  <option value="Online Live">Live Online Interactive</option>
                  <option value="Hybrid">Hybrid Flexible</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Message / Career Objective</label>
              <textarea 
                [(ngModel)]="formData.message" 
                name="message" 
                rows="4" 
                placeholder="Describe your goals, e.g. German Ausbildung visa requirements, JLPT exam deadlines, or academy admission targets..."
                class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#051339] focus:border-transparent transition-all resize-none"
              ></textarea>
            </div>

            <button 
              type="submit" 
              class="w-full py-3.5 px-6 rounded-xl bg-[#051339] hover:bg-[#1c284e] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50"
              [disabled]="!formData.fullName || !formData.email"
            >
              <span class="material-symbols-outlined text-lg">send</span>
              Submit Academic Inquiry
            </button>
          </form>
        </div>
      </div>

      <!-- FAQ Accordion Section -->
      <div class="max-w-4xl mx-auto">
        <div class="text-center mb-10">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-blue-50 text-[#051339] border border-blue-200 mb-2">
            FREQUENTLY ASKED QUESTIONS
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-[#051339]">Common Admissions Inquiries</h2>
        </div>

        <div class="space-y-4">
          @for (faq of faqs; track faq.question; let idx = $index) {
            <div class="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 transition-all hover:border-[#b61362]/40 shadow-sm cursor-pointer" (click)="toggleFaq(idx)">
              <div class="flex items-center justify-between gap-4">
                <h4 class="text-base sm:text-lg font-bold text-[#051339]">{{ faq.question }}</h4>
                <span class="material-symbols-outlined text-[#b61362] text-xl transition-transform duration-200" [class.rotate-180]="faq.isOpen">
                  keyboard_arrow_down
                </span>
              </div>
              @if (faq.isOpen) {
                <p class="text-sm text-slate-600 mt-4 pt-4 border-t border-slate-100 leading-relaxed">
                  {{ faq.answer }}
                </p>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class ContactPageComponent {
  formData = {
    fullName: '',
    email: '',
    phone: '',
    language: 'German',
    studyMode: 'Physical - Aluthgama',
    message: ''
  };

  isSubmitted = false;
  inquiryRef = Math.floor(1000 + Math.random() * 9000);

  faqs: FaqItem[] = [
    {
      question: 'How do I determine which CEFR or JLPT level I should enroll in?',
      answer: 'Complete beginners start at Level A1 (or JLPT N5). If you possess previous learning experience, our academic council conducts a complimentary 20-minute diagnostic oral and written evaluation to place you into the optimal cohort.',
      isOpen: true
    },
    {
      question: 'Are Lotus Academy diplomas accepted by the German Embassy and Japanese Immigration?',
      answer: 'Yes. Our curricula prepare students specifically for official external embassy-recognized examinations (such as Goethe-Zertifikat and JLPT). Furthermore, our internal course completion diplomas are accredited under TVEC Sri Lanka registration P01/0842.',
      isOpen: false
    },
    {
      question: 'Where are the physical classes held?',
      answer: 'Yes! Our hybrid dual-delivery model allows students to attend in-person academy lectures or tune in live via our Zoom classroom when traveling or unwell. All sessions are additionally recorded and accessible on the student portal.',
      isOpen: false
    },
    {
      question: 'What is the minimum attendance policy required to obtain a certificate?',
      answer: 'According to our Academic Regulations, students must maintain a minimum verified attendance rate of 80% to be eligible to sit for the final examination and receive the accredited completion certificate.',
      isOpen: false
    }
  ];

  submitInquiry(): void {
    if (!this.formData.fullName || !this.formData.email) return;
    this.isSubmitted = true;
  }

  toggleFaq(index: number): void {
    this.faqs[index].isOpen = !this.faqs[index].isOpen;
  }
}
