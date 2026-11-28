import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-public-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- CLEAN INSTITUTIONAL FOOTER -->
    <footer class="bg-primary text-white pt-16 pb-12 border-t border-primary-container">
      <div class="max-w-6xl mx-auto px-6 sm:px-12">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12 pb-12 border-b border-white/10">
          <div class="md:col-span-2 flex flex-col items-start gap-4">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-full bg-white flex items-center justify-center p-0.5 shadow-md border border-white/30 overflow-hidden shrink-0">
                <img alt="Lotus Academy Crest" class="w-full h-full object-contain" src="/assets/images/lotus-crest.png">
              </div>
              <div class="flex flex-col">
                <span class="text-lg font-bold tracking-tight text-white leading-tight">Lotus Academy</span>
                <span class="text-[10px] font-semibold text-secondary-container tracking-wider uppercase">School of Languages · Bo Sewana Foundation</span>
              </div>
            </div>
            <p class="text-sm text-slate-300 max-w-sm leading-relaxed">
              Sri Lanka's premier accredited language academy conducting regular classes at No. 188, Welipenna Road, Aluthgama. We provide government and foreign ministry-approved certifications recognized worldwide.
            </p>
            <div class="text-xs text-slate-400 space-y-1.5 mt-2">
              <p class="flex items-center gap-2"><span class="material-symbols-outlined text-[16px]">pin_drop</span> No. 188, Welipenna Road, Aluthgama, Sri Lanka</p>
              <p class="flex items-center gap-2"><span class="material-symbols-outlined text-[16px]">schedule</span> Mon – Sat: 08:30 AM – 06:30 PM IST</p>
              <p class="flex items-center gap-2"><span class="material-symbols-outlined text-[16px]">call</span> Hotline: +94 34 22 96 990 | +94 77 56 56 700</p>
              <p class="flex items-center gap-2"><span class="material-symbols-outlined text-[16px]">mail</span> bosewanafoundation&#64;gmail.com</p>
            </div>

            <!-- Official Social Media Channels -->
            <div class="pt-3 flex items-center gap-3">
              <a 
                href="https://www.facebook.com/LotusAcademySL" 
                target="_blank" 
                rel="noopener noreferrer" 
                class="w-8 h-8 rounded-full bg-white/10 hover:bg-[#1877F2] text-white flex items-center justify-center transition-all duration-300 shadow-xs" 
                title="Follow Lotus Academy on Facebook"
              >
                <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>

              <a 
                href="https://wa.me/94775656700" 
                target="_blank" 
                rel="noopener noreferrer" 
                class="w-8 h-8 rounded-full bg-white/10 hover:bg-[#25D366] text-white flex items-center justify-center transition-all duration-300 shadow-xs" 
                title="Chat on WhatsApp (+94 77 56 56 700)"
              >
                <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.275.072.376-.044c.101-.116.433-.506.549-.68.116-.174.232-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824zm-3.423-14.416c-6.627 0-12 5.373-12 12 0 2.158.57 4.184 1.564 5.938l-1.66 6.071 6.223-1.632c1.7 1.016 3.69 1.623 5.873 1.623 6.627 0 12-5.373 12-12s-5.373-12-12-12z"/></svg>
              </a>

              <a 
                href="https://www.tiktok.com/@lotus.academy8" 
                target="_blank" 
                rel="noopener noreferrer" 
                class="w-8 h-8 rounded-full bg-white/10 hover:bg-[#EE1D52] text-white flex items-center justify-center transition-all duration-300 shadow-xs" 
                title="Follow Lotus Academy on TikTok (@lotus.academy8)"
              >
                <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298 0 .588.046.86.13V9.41a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3 15.69a6.34 6.34 0 0 0 10.82 4.48c.42-.42.76-.92 1.01-1.47V9.03a8.16 8.16 0 0 0 4.76 1.52v-3.4c0-.15 0-.31 0-.46z"/></svg>
              </a>

              <a 
                href="https://www.youtube.com/@bosewanafoundation4108" 
                target="_blank" 
                rel="noopener noreferrer" 
                class="w-8 h-8 rounded-full bg-white/10 hover:bg-[#FF0000] text-white flex items-center justify-center transition-all duration-300 shadow-xs" 
                title="Subscribe to Bo Sewana Foundation YouTube"
              >
                <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              </a>

              <a 
                href="https://www.bosewanafoundation.com/" 
                target="_blank" 
                rel="noopener noreferrer" 
                class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold transition-all duration-300 ml-1 inline-flex items-center gap-1"
                title="Visit Bo Sewana Foundation Portal"
              >
                <span class="material-symbols-outlined text-[14px]">language</span>
                <span>Bo Sewana</span>
              </a>
            </div>
          </div>

          <div>
            <h5 class="text-sm font-bold text-white mb-4">Core Disciplines</h5>
            <ul class="text-xs text-slate-300 space-y-2.5">
              <li><a routerLink="/languages" class="hover:text-white transition-colors">English (IELTS / OET)</a></li>
              <li><a routerLink="/languages" class="hover:text-white transition-colors">German (Goethe A1-B2)</a></li>
              <li><a routerLink="/languages" class="hover:text-white transition-colors">Japanese (JLPT N5-N2)</a></li>
              <li><a routerLink="/languages" class="hover:text-white transition-colors">French (DELF / TCF)</a></li>
              <li><a routerLink="/languages" class="hover:text-white transition-colors">Russian (TORFL Medical)</a></li>
              <li><a routerLink="/languages" class="hover:text-white transition-colors">Korean &amp; Italian Tracks</a></li>
            </ul>
          </div>

          <div>
            <h5 class="text-sm font-bold text-white mb-4">Admissions &amp; LMS</h5>
            <ul class="text-xs text-slate-300 space-y-2.5">
              <li><a routerLink="/register" class="hover:text-white transition-colors">Reserve Intake Seat</a></li>
              <li><a routerLink="/languages" class="hover:text-white transition-colors">Courses &amp; Batches</a></li>
              <li><a routerLink="/lecturers" class="hover:text-white transition-colors">Lecturers Directory</a></li>
              <li><a routerLink="/login" class="hover:text-white transition-colors">Student Portal Login</a></li>
              <li><a routerLink="/about" class="hover:text-white transition-colors">Institutional Accreditations</a></li>
              <li><a routerLink="/gallery" class="hover:text-white transition-colors">Academy Gallery</a></li>
            </ul>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <span>© 2025 Lotus Academy. All rights reserved. Knowledge is Power.</span>
          <div class="flex gap-6">
            <a routerLink="/about" class="hover:text-slate-200 transition-colors">Privacy Policy</a>
            <a routerLink="/about" class="hover:text-slate-200 transition-colors">Examination By-laws</a>
            <a routerLink="/about" class="hover:text-slate-200 transition-colors">Terms of Enrollment</a>
          </div>
        </div>
      </div>
    </footer>
  `
})
export class PublicFooterComponent {}
