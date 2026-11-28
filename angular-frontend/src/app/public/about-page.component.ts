import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="py-12 px-6 sm:px-12 max-w-7xl mx-auto font-sans">
      
      <!-- Page Header -->
      <div class="text-center max-w-3xl mx-auto mb-16">
        <div class="w-20 h-20 mx-auto mb-5 rounded-full bg-white shadow-sm border border-slate-200 p-1 flex items-center justify-center overflow-hidden">
          <img src="/assets/images/lotus-crest.png" alt="Lotus Academy Official Crest" class="w-full h-full object-contain">
        </div>
        <span class="text-xs font-bold text-secondary uppercase tracking-widest">Our Heritage &amp; Pedagogy</span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight mt-1 mb-3">
          About Lotus Academy
        </h1>
        <p class="text-sm text-on-surface-variant leading-relaxed">
          Founded under the conviction that <em>Knowledge is Power</em>, Lotus Academy serves as Sri Lanka’s premier accredited academy conducting regular classes for international foreign language diplomas, exam delivery, and CEFR academic certifications.
        </p>
      </div>

      <!-- Chairman Perspective Banner (Stitch Heritage Section) -->
      <div class="bg-white rounded-3xl p-8 sm:p-12 border border-outline-variant/60 shadow-md mb-16">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          <!-- Left Column: Founder's Vision & Quote -->
          <div class="lg:col-span-7 flex flex-col justify-center">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold uppercase tracking-wider w-fit mb-4">
              <span class="material-symbols-outlined text-sm">auto_stories</span>
              <span>Founder's Message &amp; Vision</span>
            </div>
            <span class="material-symbols-outlined text-5xl text-secondary opacity-80 mb-2">format_quote</span>
            <p class="text-xl sm:text-2xl font-serif italic text-primary leading-relaxed">
              "When a scholar masters a language, they shatter geographic barriers. Our duty is to ensure every Sri Lankan youth arrives overseas not as an outsider, but as an articulate scholar armed with certified credentials and supreme confidence."
            </p>
            <p class="text-sm text-on-surface-variant mt-4 leading-relaxed font-sans">
              Founded under the visionary guidance and patronage of Ven. Beragama Sumana Thero, Lotus Academy empowers scholars with accredited language qualifications and regular classes in Aluthgama.
            </p>
          </div>

          <!-- Right Column: Monk & Founder Photo with Credentials Underneath -->
          <div class="lg:col-span-5 flex flex-col items-center text-center">
            <div class="w-56 h-56 sm:w-64 sm:h-64 rounded-3xl overflow-hidden shadow-xl ring-4 ring-primary/10 border-2 border-white bg-slate-100 mb-5 relative group">
              <img
                alt="Ven. Beragama Sumana Thero"
                class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                src="/assets/images/ven-beragama-sumana-thero.jpg"
              />
            </div>
            
            <!-- Under the Monk's Picture -->
            <div class="flex flex-col items-center">
              <h3 class="text-xl font-bold text-primary tracking-tight">Ven. Beragama Sumana Thero</h3>
              <span class="text-sm font-semibold text-secondary mt-1">Founder &amp; Chief Patron</span>
              <span class="text-xs font-medium text-on-surface-variant mt-0.5">Lotus Academy Sri Lanka</span>
            </div>
          </div>

        </div>
      </div>

      <!-- Institutional Pillars (Stitch 3 Pillars) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <div class="p-8 rounded-3xl bg-white border border-outline-variant/60 shadow-xs flex flex-col justify-between">
          <div>
            <div class="w-12 h-12 rounded-2xl bg-surface-container text-primary flex items-center justify-center mb-6">
              <span class="material-symbols-outlined text-2xl">verified</span>
            </div>
            <h3 class="text-lg font-bold text-primary mb-2">Accredited Exam Partner</h3>
            <p class="text-xs text-on-surface-variant leading-relaxed">
              Direct partner alignment with British Council IELTS, Goethe-Institut Germany, and Japan Foundation JLPT testing syllabi.
            </p>
          </div>
        </div>

        <div class="p-8 rounded-3xl bg-white border border-outline-variant/60 shadow-xs flex flex-col justify-between">
          <div>
            <div class="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center mb-6">
              <span class="material-symbols-outlined text-2xl">school</span>
            </div>
            <h3 class="text-lg font-bold text-primary mb-2">Native &amp; Evaluator Faculty</h3>
            <p class="text-xs text-on-surface-variant leading-relaxed">
              Instruction led exclusively by Cambridge CELTA trainers, DAAD scholars, and certified native examiners with high pass rate records.
            </p>
          </div>
        </div>

        <div class="p-8 rounded-3xl bg-white border border-outline-variant/60 shadow-xs flex flex-col justify-between">
          <div>
            <div class="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-6">
              <span class="material-symbols-outlined text-2xl">headphones</span>
            </div>
            <h3 class="text-lg font-bold text-primary mb-2">Calibrated Audio Labs</h3>
            <p class="text-xs text-on-surface-variant leading-relaxed">
              High-fidelity acoustic phonetic testing stations mirroring real international exam centers for IELTS, OET, and Goethe.
            </p>
          </div>
        </div>
      </div>

    </div>
  `
})
export class AboutPageComponent {}
