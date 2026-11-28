import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { LmsService } from '../core/services/lms.service';
import { Course } from '../core/types/academic';
import { GsapTilt3dDirective } from '../shared/gsap-tilt-3d.directive';

@Component({
  selector: 'app-courses-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, GsapTilt3dDirective],
  template: `
    <div class="py-12 px-6 sm:px-12 max-w-7xl mx-auto font-sans">
      
      <!-- Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <span class="text-xs font-bold text-secondary uppercase tracking-widest">Academic Prospectus</span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight mt-1 mb-3">
          Explore Courses &amp; Certification Batches
        </h1>
        <p class="text-sm text-on-surface-variant leading-relaxed">
          Official preparatory courses for JLPT, Goethe, TOPIK, and IELTS. Choose between intensive physical academy lectures or interactive live online cohorts.
        </p>
      </div>

      <!-- Filters & Search Toolbar -->
      <div class="bg-white rounded-3xl p-6 border border-outline-variant/60 shadow-xs mb-10 flex flex-wrap items-center justify-between gap-4">
        <div class="relative flex-1 min-w-[240px] max-w-md">
          <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg">search</span>
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            placeholder="Search by course name, language, or level..."
            class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50 text-xs text-on-surface focus:outline-none focus:bg-white focus:border-primary transition-all"
          />
        </div>

        <div class="flex flex-wrap items-center gap-3 text-xs">
          <select [(ngModel)]="selectedLanguageFilter" class="px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50 text-primary font-semibold focus:outline-none cursor-pointer">
            <option value="All">All Languages</option>
            @for (lang of lms.languages(); track lang.id) {
              <option [value]="lang.name">{{ lang.name }}</option>
            }
          </select>

          <select [(ngModel)]="selectedFormatFilter" class="px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50 text-primary font-semibold focus:outline-none cursor-pointer">
            <option value="All">All Delivery Modes</option>
            <option value="Online">Online Interactive</option>
            <option value="Physical">Physical Academy</option>
            <option value="Hybrid">Hybrid Cohort</option>
          </select>
        </div>
      </div>

      <!-- Courses Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        @for (course of filteredCourses; track course.id) {
          <div appGsapTilt3D class="bg-white rounded-3xl overflow-hidden border border-outline-variant/60 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between group">
            <div>
              <!-- Top Banner Header (Dynamic Course Thumbnail from DB) -->
              <div class="h-44 bg-primary-container relative p-5 flex flex-col justify-between text-white overflow-hidden">
                @if (course.thumbnail) {
                  <img [src]="course.thumbnail" [alt]="course.name" class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div class="absolute inset-0 bg-gradient-to-t from-[#051339]/85 via-[#051339]/25 to-[#051339]/35 pointer-events-none"></div>
                } @else {
                  <div class="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-secondary/20 pointer-events-none"></div>
                }
                <div class="flex items-center justify-between z-10">
                  <span class="px-2.5 py-0.5 rounded-full bg-white/25 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider">
                    {{ course.level }}
                  </span>
                  <span class="px-2 py-0.5 rounded-full bg-black/30 backdrop-blur-xs text-[11px] font-semibold text-white">{{ course.classType }}</span>
                </div>
                <div class="z-10">
                  <span class="text-xs font-bold text-white/95 uppercase tracking-wide">{{ course.languageName || 'Modern Language' }}</span>
                </div>
              </div>

              <!-- Card Body -->
              <div class="p-6 flex flex-col gap-3">
                <h3 class="text-base font-bold text-primary group-hover:text-secondary transition-colors line-clamp-2 leading-snug">
                  {{ course.name }}
                </h3>
                <p class="text-xs text-on-surface-variant line-clamp-3 leading-relaxed">
                  {{ course.description }}
                </p>

                <div class="space-y-1.5 pt-2 text-xs text-on-surface-variant">
                  <div class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-[16px] text-primary">schedule</span>
                    <span>Duration: <strong>{{ course.durationWeeks }} Weeks</strong> ({{ course.totalHours || (course.durationWeeks * 4) }} Total Hrs)</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-[16px] text-secondary">co_present</span>
                    <span>Lecturer: <strong>{{ course.assignedLecturerName }}</strong></span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Card Footer -->
            <div class="p-6 pt-3 border-t border-outline-variant/40 flex items-center justify-between">
              <div>
                <span class="text-[10px] text-slate-400 uppercase font-semibold block">Tuition Fee</span>
                <span class="text-base font-extrabold text-primary">LKR {{ (course.feeLkr || course.courseFee).toLocaleString() }}</span>
              </div>
              <a routerLink="/register" [queryParams]="{ courseId: course.id }" class="px-5 py-2 rounded-xl bg-secondary text-white text-xs font-bold hover:bg-[#a01055] transition-all shadow-xs no-underline">
                Enroll Now
              </a>
            </div>
          </div>
        }
      </div>

    </div>
  `
})
export class CoursesPageComponent implements OnInit {
  lms = inject(LmsService);
  route = inject(ActivatedRoute);

  searchQuery = '';
  selectedLanguageFilter = 'All';
  selectedFormatFilter = 'All';

  ngOnInit() {
    this.lms.loadCatalogFromDb();
    this.route.queryParams.subscribe(params => {
      if (params['lang']) {
        this.selectedLanguageFilter = params['lang'];
      }
    });
  }

  get filteredCourses(): Course[] {
    return this.lms.courses().filter(course => {
      const matchSearch = !this.searchQuery || 
        course.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        course.level.toLowerCase().includes(this.searchQuery.toLowerCase());
      
      const matchLang = this.selectedLanguageFilter === 'All' || course.languageName === this.selectedLanguageFilter;
      const matchFormat = this.selectedFormatFilter === 'All' || course.classType.includes(this.selectedFormatFilter);

      return matchSearch && matchLang && matchFormat;
    });
  }
}
