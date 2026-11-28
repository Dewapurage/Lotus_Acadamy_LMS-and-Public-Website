import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PublicNavbarComponent } from './public-navbar.component';
import { PublicFooterComponent } from './public-footer.component';
import { GsapTilt3dDirective } from '../shared/gsap-tilt-3d.directive';
import { LmsService } from '../core/services/lms.service';
import { Course } from '../core/types/academic';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, GsapTilt3dDirective],
  template: `
    <div class="min-h-screen bg-surface font-sans text-on-surface antialiased selection:bg-secondary/15 selection:text-secondary">

      <!-- SECTION 1: SPACIOUS & AIRY HERO SECTION WITH INTERACTIVE PHOTO CAROUSEL -->
      <section class="py-16 sm:py-20 lg:py-24 bg-surface relative overflow-hidden">
        <!-- Soft ambient background grid accent -->
        <div class="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(#051339_1px,transparent_1px)] [background-size:24px_24px]"></div>
        
        <div class="relative z-10 max-w-6xl mx-auto px-6 sm:px-12 flex flex-col items-center text-center">

          <!-- Elegant Headline (GSAP target) -->
          <h1 class="hero-headline text-4xl sm:text-5xl lg:text-6xl font-extrabold text-primary tracking-tight leading-[1.15] max-w-4xl">
            Master Global Languages with <span class="text-secondary font-black">Confidence</span>
          </h1>

          <!-- Airier Subtext (GSAP target) -->
          <p class="hero-subtext mt-6 text-lg sm:text-xl text-on-surface-variant font-normal leading-relaxed max-w-2xl">
            Accredited international language skills, globally recognized certifications, and career-ready fluency at No. 188, Welipenna Road, Aluthgama — empowering Sri Lankan students to study and work worldwide.
          </p>

          <!-- Prominent, Uncluttered CTAs (GSAP target) -->
          <div class="hero-cta-group mt-8 sm:mt-10 flex flex-col sm:flex-row items-center gap-4">
            <a routerLink="/courses" class="hero-cta-btn w-full sm:w-auto px-8 py-3.5 rounded-lg bg-primary text-white font-semibold text-base shadow-sm hover:bg-primary-container hover:shadow-md transition-all duration-200 cursor-pointer">
              Explore Courses
            </a>
            <a href="#admissions" class="hero-cta-btn w-full sm:w-auto px-8 py-3.5 rounded-lg bg-white border border-outline-variant text-primary font-semibold text-base shadow-sm hover:bg-surface-container-low transition-all duration-200 cursor-pointer">
              Enroll Now!
            </a>
          </div>

          <!-- INTERACTIVE & AUTOMATED PHOTO CAROUSEL / SLIDESHOW (Initial Stitch UI Design) -->
          <div class="hero-showcase-container w-full max-w-5xl mt-12 sm:mt-14 relative group select-none" 
               (mouseenter)="pauseHeroCarousel()" 
               (mouseleave)="resumeHeroCarousel()">
            <!-- Main Carousel Frame -->
            <div class="relative w-full aspect-[16/9] sm:aspect-[21/9] md:aspect-[2.35/1] rounded-3xl overflow-hidden shadow-2xl border border-outline-variant/80 bg-primary-container">

              @for (slide of visibleHeroSlides; track slide.id; let i = $index) {
                <div [class.active]="currentHeroIdx === i" class="hero-gallery-slide absolute inset-0 w-full h-full">
                  <img [alt]="slide.title" class="w-full h-full object-cover object-center" [src]="slide.imageUrl" (error)="onImgErr($event, '/assets/images/banners/lotus-classroom-branded.jpg')">
                  <div class="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/20 to-transparent"></div>
                  <div class="absolute bottom-5 left-6 sm:bottom-7 sm:left-8 text-left max-w-md">
                    <span class="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold uppercase tracking-wider mb-1.5 border border-white/20">{{ slide.badge }}</span>
                    <h4 class="text-white text-base sm:text-lg font-bold">{{ slide.title }}</h4>
                    <p class="text-slate-200 text-xs sm:text-sm mt-0.5 line-clamp-1">{{ slide.subtitle }}</p>
                  </div>
                </div>
              }

              <!-- Left & Right Manual Control Arrows -->
              <button (click)="prevHeroSlide()" aria-label="Previous photo" class="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/80 hover:bg-white text-primary backdrop-blur-md shadow-lg flex items-center justify-center transition-all duration-200 opacity-90 group-hover:opacity-100 hover:scale-105 z-20 cursor-pointer">
                <span class="material-symbols-outlined text-xl sm:text-2xl">chevron_left</span>
              </button>
              <button (click)="nextHeroSlide()" aria-label="Next photo" class="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/80 hover:bg-white text-primary backdrop-blur-md shadow-lg flex items-center justify-center transition-all duration-200 opacity-90 group-hover:opacity-100 hover:scale-105 z-20 cursor-pointer">
                <span class="material-symbols-outlined text-xl sm:text-2xl">chevron_right</span>
              </button>

              <!-- Slide Indicators / Dots -->
              <div class="absolute bottom-5 sm:bottom-7 right-6 sm:right-8 flex items-center gap-2 z-20">
                @for (slide of visibleHeroSlides; track slide.id; let i = $index) {
                  <button
                    (click)="setHeroSlide(i)"
                    [class.w-7]="currentHeroIdx === i"
                    [class.w-2]="currentHeroIdx !== i"
                    [class.opacity-100]="currentHeroIdx === i"
                    [class.opacity-50]="currentHeroIdx !== i"
                    class="h-2 rounded-full transition-all duration-300 bg-white cursor-pointer"
                    [attr.aria-label]="'Slide ' + (i+1)">
                  </button>
                }
              </div>
            </div>
          </div>

          <!-- Clean Highlight Strip (4 Stat Badges with Animated Pass Rate - GSAP target) -->
          <div class="mt-14 grid grid-cols-2 md:grid-cols-4 gap-8 pt-10 border-t border-outline-variant/70 w-full max-w-4xl">
            <div class="stat-badge-item flex flex-col items-center">
              <span class="text-3xl font-bold text-primary">{{ animatedPassRate }}%</span>
              <span class="text-xs font-medium text-on-surface-variant uppercase tracking-wider mt-1">Exam Pass Rate</span>
            </div>
            <div class="stat-badge-item flex flex-col items-center">
              <span class="text-3xl font-bold text-primary">5 Core</span>
              <span class="text-xs font-medium text-on-surface-variant uppercase tracking-wider mt-1">Global Languages</span>
            </div>
            <div class="stat-badge-item flex flex-col items-center">
              <span class="text-3xl font-bold text-primary">1,400+</span>
              <span class="text-xs font-medium text-on-surface-variant uppercase tracking-wider mt-1">Certified Alumni</span>
            </div>
            <div class="stat-badge-item flex flex-col items-center">
              <span class="text-3xl font-bold text-primary">15 Max</span>
              <span class="text-xs font-medium text-on-surface-variant uppercase tracking-wider mt-1">Students Per Cohort</span>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 2: ACCREDITED LANGUAGE PROGRAMS CARDS -->
      <section class="py-24 bg-white border-y border-outline-variant/50" id="courses">
        <div class="max-w-6xl mx-auto px-6 sm:px-12">
          <div class="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
            <div>
              <span class="text-xs font-bold text-secondary uppercase tracking-widest">Targeted Academic Disciplines</span>
              <h2 class="text-3xl font-bold text-primary tracking-tight mt-1">Accredited Language Programs</h2>
            </div>
            <p class="text-sm text-on-surface-variant max-w-md">
              Standardized CEFR-aligned curricula delivered by certified native and Cambridge-trained lecturers.
            </p>
          </div>

          <!-- 6 Program Cards Grid with Representative Images -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <!-- English -->
            <div appGsapTilt3D class="course-card-item rounded-2xl bg-white border border-outline-variant/80 hover:border-slate-300 shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between overflow-hidden group">
              <div>
                <div class="h-44 relative overflow-hidden bg-slate-900">
                  <img
                    src="/api/v1/courses/course-eng-ielts/thumbnail"
                    alt="English Academic & OET"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    (error)="onImgErr($event, '/assets/images/courses/course-eng-ielts.png')"
                    loading="lazy"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-black/20"></div>
                  <div class="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                    <span class="text-xs font-bold text-white px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/20 flex items-center gap-1.5">
                      <span>🇬🇧</span>
                      <span>English</span>
                    </span>
                    <span class="text-xs font-bold text-secondary px-2.5 py-1 bg-white/95 backdrop-blur-md rounded-md shadow-xs">
                      IELTS • OET
                    </span>
                  </div>
                </div>

                <div class="p-6">
                  <h3 class="text-xl font-bold text-primary mb-2 group-hover:text-secondary transition-colors">
                    English Academic &amp; OET
                  </h3>
                  <p class="text-sm text-on-surface-variant leading-relaxed mb-4 line-clamp-2">
                    Targeted preparation for IELTS Academic Band 7.5+ and OET Medical Registration for healthcare professionals.
                  </p>
                  <div class="flex flex-wrap gap-2 mb-2">
                    <span class="text-xs px-2.5 py-1 rounded bg-surface text-on-surface border border-outline-variant/60 font-medium">
                      12 Weeks
                    </span>
                    <span class="text-xs px-2.5 py-1 rounded bg-surface text-on-surface border border-outline-variant/60 font-medium">
                      Exam Simulation
                    </span>
                  </div>
                </div>
              </div>
              <div class="p-6 pt-0">
                <button
                  type="button"
                  (click)="openSyllabus('course-eng-ielts')"
                  class="w-full py-2.5 rounded-xl bg-surface hover:bg-primary hover:text-white text-primary font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>View Syllabus</span>
                  <span class="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </div>
            </div>

            <!-- German -->
            <div appGsapTilt3D class="course-card-item rounded-2xl bg-white border border-outline-variant/80 hover:border-slate-300 shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between overflow-hidden group">
              <div>
                <div class="h-44 relative overflow-hidden bg-slate-900">
                  <img
                    src="/api/v1/courses/course-ger-intensive/thumbnail"
                    alt="German Goethe & Healthcare"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    (error)="onImgErr($event, '/assets/images/courses/course-ger-intensive.png')"
                    loading="lazy"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-black/20"></div>
                  <div class="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                    <span class="text-xs font-bold text-white px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/20 flex items-center gap-1.5">
                      <span>🇩🇪</span>
                      <span>German</span>
                    </span>
                    <span class="text-xs font-bold text-secondary px-2.5 py-1 bg-white/95 backdrop-blur-md rounded-md shadow-xs">
                      Goethe A1–B2
                    </span>
                  </div>
                </div>

                <div class="p-6">
                  <h3 class="text-xl font-bold text-primary mb-2 group-hover:text-secondary transition-colors">
                    German (Deutsch)
                  </h3>
                  <p class="text-sm text-on-surface-variant leading-relaxed mb-4 line-clamp-2">
                    Official pathway for German State Academy & Higher Education entry and fast-track Pflegekräfte nursing relocation visas.
                  </p>
                  <div class="flex flex-wrap gap-2 mb-2">
                    <span class="text-xs px-2.5 py-1 rounded bg-surface text-on-surface border border-outline-variant/60 font-medium">
                      16 Weeks
                    </span>
                    <span class="text-xs px-2.5 py-1 rounded bg-surface text-on-surface border border-outline-variant/60 font-medium">
                      DAAD Mentored
                    </span>
                  </div>
                </div>
              </div>
              <div class="p-6 pt-0">
                <button
                  type="button"
                  (click)="openSyllabus('course-ger-intensive')"
                  class="w-full py-2.5 rounded-xl bg-surface hover:bg-primary hover:text-white text-primary font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>View Syllabus</span>
                  <span class="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </div>
            </div>

            <!-- Japanese -->
            <div appGsapTilt3D class="course-card-item rounded-2xl bg-white border border-outline-variant/80 hover:border-slate-300 shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between overflow-hidden group">
              <div>
                <div class="h-44 relative overflow-hidden bg-slate-900">
                  <img
                    src="/api/v1/courses/course-jpn-jlpt/thumbnail"
                    alt="Japanese JLPT"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    (error)="onImgErr($event, '/assets/images/courses/course-jpn-jlpt.png')"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-black/20"></div>
                  <div class="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                    <span class="text-xs font-bold text-white px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/20 flex items-center gap-1.5">
                      <span>🇯🇵</span>
                      <span>Japanese</span>
                    </span>
                    <span class="text-xs font-bold text-secondary px-2.5 py-1 bg-white/95 backdrop-blur-md rounded-md shadow-xs">
                      JLPT N5–N2
                    </span>
                  </div>
                </div>

                <div class="p-6">
                  <h3 class="text-xl font-bold text-primary mb-2 group-hover:text-secondary transition-colors">
                    Japanese (Nihongo)
                  </h3>
                  <p class="text-sm text-on-surface-variant leading-relaxed mb-4 line-clamp-2">
                    Complete immersion with Kanji laboratories and SSW engineering worker interview coaching.
                  </p>
                  <div class="flex flex-wrap gap-2 mb-2">
                    <span class="text-xs px-2.5 py-1 rounded bg-surface text-on-surface border border-outline-variant/60 font-medium">
                      20 Weeks
                    </span>
                    <span class="text-xs px-2.5 py-1 rounded bg-surface text-on-surface border border-outline-variant/60 font-medium">
                      Native Sensei
                    </span>
                  </div>
                </div>
              </div>
              <div class="p-6 pt-0">
                <button
                  type="button"
                  (click)="openSyllabus('course-jpn-jlpt')"
                  class="w-full py-2.5 rounded-xl bg-surface hover:bg-primary hover:text-white text-primary font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>View Syllabus</span>
                  <span class="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </div>
            </div>

            <!-- French -->
            <div appGsapTilt3D class="course-card-item rounded-2xl bg-white border border-outline-variant/80 hover:border-slate-300 shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between overflow-hidden group">
              <div>
                <div class="h-44 relative overflow-hidden bg-slate-900">
                  <img
                    src="/api/v1/courses/course-1795700988015/thumbnail"
                    alt="French TCF & DELF"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    (error)="onImgErr($event, '/assets/images/courses/course-1795700988015.png')"
                    loading="lazy"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-black/20"></div>
                  <div class="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                    <span class="text-xs font-bold text-white px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/20 flex items-center gap-1.5">
                      <span>🇫🇷</span>
                      <span>French</span>
                    </span>
                    <span class="text-xs font-bold text-secondary px-2.5 py-1 bg-white/95 backdrop-blur-md rounded-md shadow-xs">
                      TCF &amp; DELF
                    </span>
                  </div>
                </div>

                <div class="p-6">
                  <h3 class="text-xl font-bold text-primary mb-2 group-hover:text-secondary transition-colors">
                    French (Français)
                  </h3>
                  <p class="text-sm text-on-surface-variant leading-relaxed mb-4 line-clamp-2">
                    Structured preparation for Canada Express Entry NCLC 7 points boost and Quebec immigration streams.
                  </p>
                  <div class="flex flex-wrap gap-2 mb-2">
                    <span class="text-xs px-2.5 py-1 rounded bg-surface text-on-surface border border-outline-variant/60 font-medium">
                      14 Weeks
                    </span>
                    <span class="text-xs px-2.5 py-1 rounded bg-surface text-on-surface border border-outline-variant/60 font-medium">
                      Oral Phonetics
                    </span>
                  </div>
                </div>
              </div>
              <div class="p-6 pt-0">
                <a routerLink="/courses" class="w-full py-2.5 rounded-xl bg-surface hover:bg-primary hover:text-white text-primary font-bold text-xs transition-colors flex items-center justify-center gap-1.5">
                  <span>View Syllabus</span>
                  <span class="material-symbols-outlined text-sm">arrow_forward</span>
                </a>
              </div>
            </div>

            <!-- Russian -->
            <div appGsapTilt3D class="course-card-item rounded-2xl bg-white border border-outline-variant/80 hover:border-slate-300 shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between overflow-hidden group">
              <div>
                <div class="h-44 relative overflow-hidden bg-slate-900">
                  <img
                    src="https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?auto=format&fit=crop&w=1200&q=80"
                    alt="Russian Language"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-black/20"></div>
                  <div class="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                    <span class="text-xs font-bold text-white px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/20 flex items-center gap-1.5">
                      <span>🇷🇺</span>
                      <span>Russian</span>
                    </span>
                    <span class="text-xs font-bold text-secondary px-2.5 py-1 bg-white/95 backdrop-blur-md rounded-md shadow-xs">
                      TORFL State
                    </span>
                  </div>
                </div>

                <div class="p-6">
                  <h3 class="text-xl font-bold text-primary mb-2 group-hover:text-secondary transition-colors">
                    Russian Language
                  </h3>
                  <p class="text-sm text-on-surface-variant leading-relaxed mb-4 line-clamp-2">
                    Specialized Cyrillic grammar and clinical vocabulary designed for MBBS medical scholars and aviation students.
                  </p>
                  <div class="flex flex-wrap gap-2 mb-2">
                    <span class="text-xs px-2.5 py-1 rounded bg-surface text-on-surface border border-outline-variant/60 font-medium">
                      12 Weeks
                    </span>
                    <span class="text-xs px-2.5 py-1 rounded bg-surface text-on-surface border border-outline-variant/60 font-medium">
                      Clinical Track
                    </span>
                  </div>
                </div>
              </div>
              <div class="p-6 pt-0">
                <a routerLink="/courses" class="w-full py-2.5 rounded-xl bg-surface hover:bg-primary hover:text-white text-primary font-bold text-xs transition-colors flex items-center justify-center gap-1.5">
                  <span>View Syllabus</span>
                  <span class="material-symbols-outlined text-sm">arrow_forward</span>
                </a>
              </div>
            </div>

            <!-- Auxiliary Programs -->
            <div appGsapTilt3D class="course-card-item rounded-2xl bg-primary text-white flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 group">
              <div>
                <div class="h-44 relative overflow-hidden bg-slate-950">
                  <img
                    src="https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80"
                    alt="Auxiliary Language Tracks"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out opacity-85"
                    loading="lazy"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-primary via-primary/50 to-black/30"></div>
                  <div class="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                    <span class="text-xs font-bold text-white px-2.5 py-1 bg-white/20 backdrop-blur-md rounded-lg border border-white/20 flex items-center gap-1.5">
                      <span>🇮🇹 🇰🇷 🇨🇳</span>
                      <span>Global</span>
                    </span>
                    <span class="text-xs font-bold text-tertiary-fixed px-2.5 py-1 bg-white/10 backdrop-blur-md rounded-md">
                      Specialized
                    </span>
                  </div>
                </div>

                <div class="p-6">
                  <h3 class="text-xl font-bold text-white mb-2">Auxiliary Programs</h3>
                  <p class="text-sm text-slate-300 leading-relaxed mb-4 line-clamp-2">
                    Fast-track diplomas including Italian (CILS), Korean (EPS-TOPIK), and Mandarin Chinese (HSK).
                  </p>
                  <div class="flex flex-wrap gap-2 mb-2">
                    <span class="text-xs px-2.5 py-1 rounded bg-white/10 text-white font-medium">Korean EPS</span>
                    <span class="text-xs px-2.5 py-1 rounded bg-white/10 text-white font-medium">Italian CILS</span>
                    <span class="text-xs px-2.5 py-1 rounded bg-white/10 text-white font-medium">Chinese HSK</span>
                  </div>
                </div>
              </div>
              <div class="p-6 pt-0">
                <a routerLink="/languages" class="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white text-white hover:text-primary font-bold text-xs transition-colors flex items-center justify-center gap-1.5">
                  <span>Inquire Auxiliary Tracks</span>
                  <span class="material-symbols-outlined text-sm">arrow_forward</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 3: REFINED ABOUT & CHAIRMAN'S PERSPECTIVE -->
      <section class="py-24 bg-surface" id="about">
        <div class="max-w-6xl mx-auto px-6 sm:px-12">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            <!-- Left Column: Key Institutional Pillars -->
            <div class="about-reveal-item lg:col-span-6 flex flex-col">
              <span class="text-xs font-bold text-secondary uppercase tracking-widest">Our Heritage</span>
              <h2 class="text-3xl font-bold text-primary tracking-tight mt-2 mb-6">
                Bridging Sri Lankan Scholars with Global Opportunities
              </h2>
              <p class="text-base text-on-surface-variant font-normal leading-relaxed mb-8">
                Founded at No. 188, Welipenna Road in Aluthgama under the conviction that <em>Knowledge is Power</em>, Lotus Academy provides rigorous, uncompromised regular classes and foreign language education with authentic testing standards.
              </p>
              
              <div class="space-y-5">
                <div class="flex items-start gap-4">
                  <div class="w-10 h-10 rounded-lg bg-white border border-outline-variant flex items-center justify-center shrink-0 text-primary shadow-xs">
                    <span class="material-symbols-outlined text-xl">verified</span>
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-primary">Accredited Exam Partner</h4>
                    <p class="text-xs text-on-surface-variant leading-relaxed">Direct partner alignment with British Council, Goethe-Institut, and Japan Foundation testing syllabi.</p>
                  </div>
                </div>

                <div class="flex items-start gap-4">
                  <div class="w-10 h-10 rounded-lg bg-white border border-outline-variant flex items-center justify-center shrink-0 text-primary shadow-xs">
                    <span class="material-symbols-outlined text-xl">school</span>
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-primary">Native &amp; Evaluator Faculty</h4>
                    <p class="text-xs text-on-surface-variant leading-relaxed">Instruction led exclusively by Cambridge CELTA trainers, DAAD scholars, and certified native examiners.</p>
                  </div>
                </div>

                <div class="flex items-start gap-4">
                  <div class="w-10 h-10 rounded-lg bg-white border border-outline-variant flex items-center justify-center shrink-0 text-primary shadow-xs">
                    <span class="material-symbols-outlined text-xl">headphones</span>
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-primary">Calibrated Audio Testing Labs</h4>
                    <p class="text-xs text-on-surface-variant leading-relaxed">High-fidelity acoustic phonetic testing stations mirroring real international exam centers.</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Column: Chairman's Perspective -->
            <div appGsapTilt3D class="about-reveal-item lg:col-span-6 bg-white rounded-2xl p-8 sm:p-10 border border-outline-variant shadow-sm flex flex-col justify-between">
              <div>
                <span class="material-symbols-outlined text-4xl text-secondary mb-4">format_quote</span>
                <p class="text-lg font-medium text-primary italic leading-relaxed mb-8">
                  "When a scholar masters a language, they shatter geographic barriers. Our duty is to ensure every Sri Lankan youth arrives overseas not as an outsider, but as an articulate scholar armed with certified credentials and supreme confidence."
                </p>
              </div>
              <div class="flex items-center gap-4 pt-6 border-t border-outline-variant/60">
                <img
                  alt="Ven. Beragama Sumana Thero"
                  class="w-16 h-16 rounded-full object-cover object-top shadow-md ring-2 ring-primary/20"
                  src="/assets/images/ven-beragama-sumana-thero.jpg"
                />
                <div class="flex flex-col">
                  <span class="text-base font-bold text-primary">Ven. Beragama Sumana Thero</span>
                  <span class="text-xs text-on-surface-variant font-medium">Founder &amp; Chief Patron</span>
                  <span class="text-[11px] font-semibold text-secondary">Lotus Academy Sri Lanka</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 4: DISTINGUISHED FACULTY PROFILES -->
      <section class="py-24 bg-white border-y border-outline-variant/50" id="faculty">
        <div class="max-w-6xl mx-auto px-6 sm:px-12">
          <div class="text-center max-w-2xl mx-auto mb-16">
            <span class="text-xs font-bold text-secondary uppercase tracking-widest">Academic Excellence · Aluthgama</span>
            <h2 class="text-3xl font-bold text-primary tracking-tight mt-1">Distinguished Faculty &amp; Instructors</h2>
            <p class="text-sm text-on-surface-variant mt-2">
              Learn under recognized native instructors and certified university educators conducting regular classes at Lotus Academy, Aluthgama.
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            @for (teacher of lms.teachers().slice(0, 8); track teacher.id) {
              <div appGsapTilt3D class="faculty-card-item rounded-xl overflow-hidden bg-surface border border-outline-variant/70 hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between">
                <div>
                  <div class="h-56 w-full relative overflow-hidden bg-slate-100">
                    <img [alt]="teacher.name" class="w-full h-full object-cover object-top" [src]="teacher.avatarUrl" (error)="onImgErr($event, teacher.remoteAvatarUrl || '')">
                    @if (teacher.badge) {
                      <span class="absolute bottom-2 left-2 bg-primary/90 text-white text-[11px] font-semibold px-2 py-0.5 rounded shadow-sm">{{ teacher.badge }}</span>
                    }
                    <span class="absolute top-2 right-2 bg-white/90 text-secondary text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">{{ teacher.language }}</span>
                  </div>
                  <div class="p-5">
                    <h4 class="font-bold text-primary text-base">{{ teacher.name }}</h4>
                    <p class="text-xs font-semibold text-secondary mt-0.5 line-clamp-1">{{ teacher.title }}</p>
                    <p class="text-xs text-on-surface-variant mt-2 font-medium line-clamp-1">{{ teacher.qualifications }}</p>
                    @if (teacher.stats) {
                      <p class="text-xs text-emerald-700 font-semibold mt-1">{{ teacher.stats }}</p>
                    }
                  </div>
                </div>
                <div class="p-5 pt-0">
                  <a routerLink="/languages" [queryParams]="{ lang: teacher.language, tab: 'courses' }" class="w-full py-2 rounded-lg bg-surface-container-low text-primary text-xs font-bold hover:bg-primary hover:text-white transition-colors block text-center no-underline border border-outline-variant/40">
                    View {{ teacher.language }} Classes
                  </a>
                </div>
              </div>
            }
          </div>

          <div class="mt-12 text-center">
            <a routerLink="/lecturers" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 shadow-sm transition-all no-underline">
              <span>Explore All Academy Lecturers</span>
              <span class="material-symbols-outlined text-sm">arrow_forward</span>
            </a>
          </div>
        </div>
      </section>

      <!-- SECTION 5: STREAMLINED ADMISSIONS RESERVATION CTA -->
      <section class="py-20 sm:py-24 bg-surface" id="admissions">
        <div class="max-w-4xl mx-auto px-6 sm:px-12">
          
          <!-- Streamlined Admissions Reservation Card (Enlarged & Centered) -->
          <div appGsapTilt3D class="placement-reveal-item bg-white p-8 sm:p-12 lg:p-14 rounded-3xl border border-outline-variant/80 shadow-lg">
            <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
              <span class="inline-block px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold uppercase tracking-widest mb-2 border border-secondary/20">
                March 2025 Admissions · Aluthgama Academy
              </span>
              <h2 class="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight mt-1">
                Reserve Your Academic Seat
              </h2>
              <p class="text-sm sm:text-base text-on-surface-variant mt-2 leading-relaxed">
                Classes are strictly capped at 15 scholars to maintain personalized instruction, individual phonetics labs, and active conversational feedback.
              </p>
            </div>

            <form (submit)="handleEnroll($event)" class="space-y-6">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label class="block text-xs font-bold text-primary uppercase tracking-wider mb-2">Full Name</label>
                  <input [(ngModel)]="enrollForm.name" name="name" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all shadow-xs" placeholder="e.g. Kasun Bandara" required type="text">
                </div>
                <div>
                  <label class="block text-xs font-bold text-primary uppercase tracking-wider mb-2">WhatsApp / Contact Mobile</label>
                  <input [(ngModel)]="enrollForm.mobile" name="mobile" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all shadow-xs" placeholder="+94 77 56 56 700" required type="tel">
                  <span class="text-[11px] text-slate-500 block mt-1">Official Admissions Hotline: +94 77 56 56 700 / +94 34 22 96 990</span>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label class="block text-xs font-bold text-primary uppercase tracking-wider mb-2">Language Discipline</label>
                  <div class="relative">
                    <select [(ngModel)]="enrollForm.discipline" name="discipline" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all appearance-none cursor-pointer shadow-xs">
                      <option>German (Goethe-Zertifikat A1-B2)</option>
                      <option>Japanese (JLPT N5-N2)</option>
                      <option>English (IELTS Academic / OET)</option>
                      <option>French (TCF Canada / DELF)</option>
                      <option>Russian (TORFL Medical)</option>
                      <option>Korean (EPS-TOPIK Track)</option>
                    </select>
                    <span class="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant text-lg">expand_more</span>
                  </div>
                </div>
                <div>
                  <label class="block text-xs font-bold text-primary uppercase tracking-wider mb-2">Preferred Schedule</label>
                  <div class="relative">
                    <select [(ngModel)]="enrollForm.schedule" name="schedule" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all appearance-none cursor-pointer shadow-xs">
                      <option>Weekend Intensive (Sat &amp; Sun)</option>
                      <option>Weekday Evening (Tues &amp; Thurs)</option>
                      <option>Weekday Morning (Full-time)</option>
                      <option>Global Live Virtual Hybrid</option>
                    </select>
                    <span class="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant text-lg">expand_more</span>
                  </div>
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-primary uppercase tracking-wider mb-2">Candidate Target / Notes (Optional)</label>
                <input [(ngModel)]="enrollForm.notes" name="notes" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all shadow-xs" placeholder="e.g. Preparing for German B2 Nursing Visa by September 2025" type="text">
              </div>

              <!-- Trust / Key Points Row -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 py-2 text-xs text-on-surface-variant">
                <div class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-secondary text-base">verified</span>
                  <span>Physical Classes in Aluthgama</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-secondary text-base">groups</span>
                  <span>15 Scholars Max per Batch</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-secondary text-base">verified</span>
                  <span>Gov &amp; Foreign Ministry Approved</span>
                </div>
              </div>

              <button class="w-full py-4 rounded-xl bg-primary text-white font-bold text-base hover:bg-primary-container shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer" type="submit">
                <span>Submit Application &amp; Hold Seat</span>
                <span class="material-symbols-outlined text-lg">send</span>
              </button>

              <div *ngIf="enrollSuccess" class="p-4 rounded-xl bg-emerald-50 text-emerald-900 text-sm font-bold flex items-center gap-2.5 border border-emerald-300 shadow-xs">
                <span class="material-symbols-outlined text-xl text-emerald-600">check_circle</span>
                <span>Inquiry received! An academic counselor will contact you via WhatsApp shortly to confirm your intake seat at our Aluthgama academy.</span>
              </div>
            </form>
          </div>

        </div>
      </section>

      <!-- Course Syllabus Modal -->
      <div *ngIf="selectedCourse" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
        <div class="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
          <div class="flex items-start justify-between pb-4 border-b border-outline-variant/50">
            <div>
              <span class="text-xs font-bold text-secondary uppercase tracking-wider">
                {{ selectedCourse.languageName }} • {{ selectedCourse.level }}
              </span>
              <h3 class="text-xl font-bold text-primary mt-1">{{ selectedCourse.name }}</h3>
              <p class="text-xs text-on-surface-variant mt-1">Code: {{ selectedCourse.code }}</p>
            </div>
            <button
              (click)="selectedCourse = null"
              class="p-1 rounded-lg text-on-surface-variant hover:text-primary cursor-pointer"
            >
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <div class="py-4 space-y-4">
            <div>
              <h4 class="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Description</h4>
              <p class="text-sm text-on-surface leading-relaxed">{{ selectedCourse.description }}</p>
            </div>

            <div>
              <h4 class="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Curriculum Objectives</h4>
              <ul class="space-y-1.5 text-xs text-on-surface-variant">
                <li *ngFor="let obj of selectedCourse.objectives" class="flex items-start gap-2">
                  <span class="material-symbols-outlined text-xs text-secondary mt-0.5">check_circle</span>
                  <span>{{ obj }}</span>
                </li>
              </ul>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-surface p-4 rounded-xl text-center border border-outline-variant/50">
              <div>
                <span class="text-[10px] text-on-surface-variant uppercase font-bold block">Duration</span>
                <span class="text-sm font-bold text-primary">{{ selectedCourse.durationWeeks }} Weeks</span>
              </div>
              <div>
                <span class="text-[10px] text-on-surface-variant uppercase font-bold block">Delivery</span>
                <span class="text-sm font-bold text-primary">{{ selectedCourse.classType }}</span>
              </div>
              <div>
                <span class="text-[10px] text-on-surface-variant uppercase font-bold block">Course Fee</span>
                <span class="text-sm font-bold text-secondary">Rs. {{ selectedCourse.courseFee.toLocaleString() }}</span>
              </div>
              <div>
                <span class="text-[10px] text-on-surface-variant uppercase font-bold block">Lecturer</span>
                <span class="text-xs font-bold text-primary truncate block mt-0.5">
                  {{ selectedCourse.assignedLecturerName.split(',')[0] }}
                </span>
              </div>
            </div>
          </div>

          <div class="pt-4 border-t border-outline-variant/50 flex items-center justify-end gap-3">
            <button
              (click)="selectedCourse = null"
              class="px-4 py-2 rounded-xl text-xs font-semibold text-on-surface-variant hover:bg-surface cursor-pointer"
            >
              Close
            </button>
            <a
              routerLink="/register"
              (click)="selectedCourse = null"
              class="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-bold shadow-sm inline-flex items-center gap-1.5"
            >
              <span>Apply for this Course</span>
              <span class="material-symbols-outlined text-xs">arrow_forward</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class HomePageComponent implements OnInit, OnDestroy, AfterViewInit {
  private el = inject(ElementRef);
  private platformId = inject(PLATFORM_ID);
  public lms = inject(LmsService);
  private ctx?: gsap.Context;

  // Selected course for syllabus modal
  selectedCourse: Course | null = null;


  // Hero photo showcase
  heroPhotoIdx = 0;
  private heroPhotoTimer: any;

  // Pass rate count-up animation
  animatedPassRate: string = '0.0';

  // Sample quiz state
  selectedQuizOption: string | null = null;
  quizFeedback: string | null = null;
  quizFeedbackCorrect: boolean = false;

  // Enrollment form
  enrollForm = {
    name: '',
    mobile: '',
    discipline: 'German (Goethe-Zertifikat A1-B2)',
    schedule: 'Weekend Intensive (Sat & Sun)',
    notes: ''
  };
  enrollSuccess: boolean = false;

  ngOnInit() {
    this.startHeroCarouselTimer();
    this.animatePassRate();
  }

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    this.ctx = gsap.context(() => {
      // 1. Hero Entrance Timeline with Staggered Elements
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.8 } });
      heroTl
        .from('.hero-headline', { y: 25, opacity: 0, duration: 0.8 }, '-=0.3')
        .from('.hero-subtext', { y: 20, opacity: 0, duration: 0.7 }, '-=0.5')
        .from('.hero-cta-btn', { y: 15, opacity: 0, stagger: 0.15, duration: 0.5 }, '-=0.4')
        .from('.hero-showcase-container', { y: 30, opacity: 0, duration: 0.9, ease: 'power2.out' }, '-=0.4')
        .from('.stat-badge-item', { y: 20, opacity: 0, stagger: 0.12, duration: 0.5 }, '-=0.5');

      // 2. ScrollTrigger Reveal: Accredited Course Cards (fromTo with clearProps to avoid inline style lock)
      gsap.fromTo('.course-card-item',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '#courses',
            start: 'top 85%',
            toggleActions: 'play none none none',
            once: true
          }
        }
      );

      // 3. ScrollTrigger Reveal: About Pillars and Chairman Quote
      gsap.fromTo('.about-reveal-item',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.15,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '#about',
            start: 'top 85%',
            toggleActions: 'play none none none',
            once: true
          }
        }
      );

      // 4. ScrollTrigger Reveal: Faculty Members
      gsap.fromTo('.faculty-card-item',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '#faculty',
            start: 'top 85%',
            toggleActions: 'play none none none',
            once: true
          }
        }
      );

      // 5. ScrollTrigger Reveal: Self Diagnostic & Admissions Form
      gsap.fromTo('.placement-reveal-item',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.15,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '#placement-test',
            start: 'top 85%',
            toggleActions: 'play none none none',
            once: true
          }
        }
      );

      // Ensure ScrollTrigger refreshes accurately after layout stabilizes
      setTimeout(() => {
        ScrollTrigger.refresh();
      }, 300);
    }, this.el.nativeElement);
  }

  openSyllabus(courseId: string) {
    const allCourses = this.lms.courses();
    const course = allCourses.find((c: Course) => c.id === courseId);
    if (course) {
      this.selectedCourse = course;
    } else {
      const byLang = allCourses.find((c: Course) =>
        courseId.includes('ger') ? c.languageName === 'German' :
        courseId.includes('eng') ? c.languageName === 'English' :
        courseId.includes('jpn') ? c.languageName === 'Japanese' :
        courseId.includes('fr') ? c.languageName === 'French' :
        courseId.includes('ru') ? c.languageName === 'Russian' : false
      );
      this.selectedCourse = byLang || allCourses[0] || null;
    }
  }

  ngOnDestroy() {
    if (this.heroPhotoTimer) clearInterval(this.heroPhotoTimer);
    this.ctx?.revert();
  }

  // Hero carousel methods
  private readonly defaultHeroSlides = [
    {
      id: 'hero-01',
      badge: 'Aluthgama Campus • Est. 2024',
      title: 'Lotus Academy Classroom Cohort',
      subtitle: 'Dedicated language immersion in Aluthgama (No. 188, Welipenna Road)',
      imageUrl: '/assets/images/banners/lotus-classroom-branded.jpg',
      isVisible: true,
      order: 1,
    },
    {
      id: 'hero-02',
      badge: 'Japanese JLPT Track',
      title: 'Live Script & Hiragana/Katakana Practice',
      subtitle: 'Structured writing drills for N5, N4 & Japan SSW pathways',
      imageUrl: '/assets/images/banners/lotus-classroom-japanese.jpg',
      isVisible: true,
      order: 2,
    },
    {
      id: 'hero-03',
      badge: 'Interactive Tuition • Small Groups',
      title: 'Focused Academic Coaching',
      subtitle: 'Personal mentor guidance with regular mock assessments',
      imageUrl: '/assets/images/banners/lotus-classroom-seminar.jpg',
      isVisible: true,
      order: 3,
    },
    {
      id: 'hero-04',
      badge: 'Exam Readiness • Goethe & JLPT',
      title: 'Weekly Class Test & Paper Workshops',
      subtitle: 'Timed past-paper training for confident international certification',
      imageUrl: '/assets/images/banners/lotus-classroom-exam-prep.jpg',
      isVisible: true,
      order: 4,
    },
  ];

  get visibleHeroSlides() {
    const customSlides = (this.lms.siteSettings().heroSlides || [])
      .filter((s) => s.isVisible !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return customSlides.length > 0 ? customSlides : this.defaultHeroSlides;
  }

  get currentHeroIdx(): number {
    const len = this.visibleHeroSlides.length;
    return len > 0 ? this.heroPhotoIdx % len : 0;
  }

  startHeroCarouselTimer() {
    this.heroPhotoTimer = setInterval(() => {
      const len = this.visibleHeroSlides.length || 1;
      this.heroPhotoIdx = (this.heroPhotoIdx + 1) % len;
    }, 5000);
  }

  pauseHeroCarousel() {
    if (this.heroPhotoTimer) {
      clearInterval(this.heroPhotoTimer);
      this.heroPhotoTimer = null;
    }
  }

  resumeHeroCarousel() {
    if (!this.heroPhotoTimer) {
      this.startHeroCarouselTimer();
    }
  }

  setHeroSlide(i: number) {
    this.heroPhotoIdx = i;
    this.pauseHeroCarousel();
    this.resumeHeroCarousel();
  }

  nextHeroSlide() {
    const len = this.visibleHeroSlides.length || 1;
    this.heroPhotoIdx = (this.heroPhotoIdx + 1) % len;
    this.pauseHeroCarousel();
    this.resumeHeroCarousel();
  }

  prevHeroSlide() {
    const len = this.visibleHeroSlides.length || 1;
    this.heroPhotoIdx = (this.heroPhotoIdx + len - 1) % len;
    this.pauseHeroCarousel();
    this.resumeHeroCarousel();
  }

  // 1000ms Count-up animation for 98.4%
  animatePassRate() {
    const targetVal = 98.4;
    const duration = 1000;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - (1 - progress) * (1 - progress);
      this.animatedPassRate = (targetVal * easeProgress).toFixed(1);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        this.animatedPassRate = targetVal.toFixed(1);
      }
    };

    requestAnimationFrame(step);
  }

  checkQuiz(isCorrect: boolean, option: string) {
    this.selectedQuizOption = option;
    this.quizFeedbackCorrect = isCorrect;
    if (isCorrect) {
      this.quizFeedback = 'Correct! (Third Conditional Structure - CEFR C1 Level)';
    } else {
      this.quizFeedback = 'Incorrect. "would have been" is required for past conditional.';
    }
  }

  handleEnroll(e: Event) {
    e.preventDefault();
    if (this.enrollForm.name && this.enrollForm.mobile) {
      this.enrollSuccess = true;
      setTimeout(() => {
        this.enrollForm = {
          name: '',
          mobile: '',
          discipline: 'German (Goethe-Zertifikat A1-B2)',
          schedule: 'Weekend Intensive (Sat & Sun)',
          notes: ''
        };
      }, 500);
    }
  }

  onImgErr(e: Event, fallback?: string) {
    const target = e.target as HTMLImageElement;
    const fallbackUrl = fallback || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80';
    if (target && target.src !== fallbackUrl) {
      target.src = fallbackUrl;
    }
  }
}
