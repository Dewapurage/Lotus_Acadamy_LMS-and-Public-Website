import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LmsService } from '../core/services/lms.service';
import { Lecturer } from '../core/types/academic';
import { GsapTilt3dDirective } from '../shared/gsap-tilt-3d.directive';

@Component({
  selector: 'app-lecturers-page',
  standalone: true,
  imports: [CommonModule, RouterModule, GsapTilt3dDirective],
  template: `
    <div class="py-12 px-6 sm:px-12 max-w-7xl mx-auto font-sans">
      
      <!-- Page Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <span class="text-xs font-bold text-secondary uppercase tracking-widest">Academic Excellence · Aluthgama</span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight mt-1 mb-3">
          Distinguished Faculty &amp; Language Instructors
        </h1>
        <p class="text-sm text-on-surface-variant leading-relaxed">
          Learn under certified educators and language specialists from leading national universities, conducting regular classes and examination preparation at Lotus Academy, Aluthgama.
        </p>

        <!-- Language Filter Pills -->
        <div class="flex flex-wrap items-center justify-center gap-2 mt-8">
          <button 
            type="button"
            (click)="selectedLanguage.set('All')"
            [class.bg-primary]="selectedLanguage() === 'All'"
            [class.text-white]="selectedLanguage() === 'All'"
            [class.bg-surface-container-low]="selectedLanguage() !== 'All'"
            [class.text-primary]="selectedLanguage() !== 'All'"
            class="px-4 py-1.5 rounded-full text-xs font-semibold border border-outline-variant/60 hover:bg-primary hover:text-white transition-all cursor-pointer">
            All Faculty ({{ lms.teachers().length }})
          </button>
          @for (lang of filterLanguages; track lang) {
            <button 
              type="button"
              (click)="selectedLanguage.set(lang)"
              [class.bg-primary]="selectedLanguage() === lang"
              [class.text-white]="selectedLanguage() === lang"
              [class.bg-surface-container-low]="selectedLanguage() !== lang"
              [class.text-primary]="selectedLanguage() !== lang"
              class="px-4 py-1.5 rounded-full text-xs font-semibold border border-outline-variant/60 hover:bg-primary hover:text-white transition-all cursor-pointer">
              {{ lang }}
            </button>
          }
        </div>
      </div>

      <!-- Faculty Grid (Dynamically rendered from Lotus Academy Database) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        @for (teacher of filteredTeachers(); track teacher.id) {
          <div appGsapTilt3D class="rounded-2xl overflow-hidden bg-white border border-outline-variant/70 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <!-- Photo Container with Fallback Error Handling -->
              <div class="h-64 w-full relative overflow-hidden bg-slate-100">
                <img 
                  [alt]="teacher.name" 
                  class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" 
                  [src]="teacher.avatarUrl" 
                  (error)="onImgErr($event, teacher.remoteAvatarUrl || '')">
                
                @if (teacher.badge) {
                  <span class="absolute bottom-2.5 left-2.5 bg-primary/90 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded shadow-sm">
                    {{ teacher.badge }}
                  </span>
                }

                <span class="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-xs text-secondary text-[10px] font-bold px-2 py-0.5 rounded shadow-sm border border-secondary/20">
                  {{ teacher.language }}
                </span>
              </div>

              <!-- Teacher Details -->
              <div class="p-5">
                <h4 class="font-bold text-primary text-base group-hover:text-secondary transition-colors">
                  {{ teacher.name }}
                </h4>
                <p class="text-xs font-semibold text-secondary mt-0.5 line-clamp-1">
                  {{ teacher.title }}
                </p>

                <!-- Academic Qualifications -->
                <div class="mt-2.5 flex items-start gap-1.5 text-xs text-on-surface-variant font-medium">
                  <span class="material-symbols-outlined text-[15px] text-primary shrink-0 mt-0.5">school</span>
                  <span class="line-clamp-2">{{ teacher.qualifications }}</span>
                </div>

                <!-- Stats / Success Metric -->
                @if (teacher.stats) {
                  <div class="mt-2 flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                    <span class="material-symbols-outlined text-[15px]">verified</span>
                    <span>{{ teacher.stats }}</span>
                  </div>
                }

                <!-- Bio -->
                <p class="text-[11px] text-slate-500 mt-2.5 leading-relaxed line-clamp-3">
                  {{ teacher.bio }}
                </p>
              </div>
            </div>

            <div class="p-5 pt-0">
              <a routerLink="/languages" [queryParams]="{ lang: teacher.language, tab: 'courses' }" class="w-full py-2.5 rounded-xl bg-surface-container-low text-primary text-xs font-bold hover:bg-primary hover:text-white transition-all block text-center no-underline border border-outline-variant/40 hover:border-transparent">
                View {{ teacher.language }} Classes
              </a>
            </div>
          </div>
        }
      </div>

      <!-- Bottom Advisory Card -->
      <div class="rounded-2xl p-8 bg-surface-container-low border border-outline-variant/60 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div>
          <h3 class="text-lg font-bold text-primary">Interested in Joining the Lotus Academy Faculty?</h3>
          <p class="text-xs text-on-surface-variant mt-1 max-w-xl leading-relaxed">
            We are always looking for certified examiners and university graduates for in-person regular classes in Aluthgama.
          </p>
        </div>
        <a routerLink="/contact" class="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-sm hover:bg-primary/90 transition-all no-underline shrink-0">
          Contact Academic Registrar
        </a>
      </div>

    </div>
  `
})
export class LecturersPageComponent {
  lms = inject(LmsService);

  selectedLanguage = signal<string>('All');

  get filterLanguages(): string[] {
    const langs = new Set<string>(this.lms.languages().map((l) => l.name));
    for (const t of this.lms.teachers()) {
      if (t.language) langs.add(t.language);
    }
    const ordered = Array.from(langs);
    return ordered.length > 0 ? ordered : ['Japanese', 'German', 'Russian', 'English'];
  }

  readonly filteredTeachers = computed(() => {
    const all = this.lms.teachers().filter((t) => t.status !== 'inactive');
    const lang = this.selectedLanguage();
    if (lang === 'All') return all;
    return all.filter((t) => t.language.toLowerCase().includes(lang.toLowerCase()));
  });

  onImgErr(event: Event, fallbackUrl?: string): void {
    const target = event.target as HTMLImageElement;
    if (fallbackUrl && target.src !== fallbackUrl) {
      target.src = fallbackUrl;
    } else {
      target.src = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80';
    }
  }
}
