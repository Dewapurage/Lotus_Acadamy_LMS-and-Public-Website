import { Component, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { LmsService } from '../../core/services/lms.service';
import { Announcement } from '../../core/types/academic';
import { GalleryItem, HeroSlide, SiteSettings } from '../../core/types/cms';

@Component({
  selector: 'app-admin-cms',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="flex flex-col w-full pb-16 max-w-[1560px] mx-auto font-sans">
      <!-- Header -->
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span class="px-2.5 py-0.5 rounded-full bg-pink-50 text-[#b61362] text-[11px] font-bold uppercase tracking-wider border border-pink-200">
            NOTICES &amp; INSTITUTIONAL DIRECTORY
          </span>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-[#051339] tracking-tight mt-1">
            Advisories, Noticeboard &amp; Academy Info
          </h1>
          <p class="text-xs text-slate-500 mt-1">
            Publish official academy advisories and self-manage official institution details, contacts, and bursar bank accounts without developer changes.
          </p>
        </div>

        <div class="flex items-center gap-3">
          <a routerLink="/" target="_blank" class="px-4 py-2.5 rounded-xl bg-[#051339] text-white text-xs font-bold hover:bg-[#1c284e] transition-all shadow-xs flex items-center gap-1.5 no-underline">
            <span class="material-symbols-outlined text-base">visibility</span>
            <span>Preview Public Site</span>
          </a>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-200 pb-3">
        <button 
          (click)="activeTab = 'notices'" 
          class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          [class.bg-[#051339]]="activeTab === 'notices'"
          [class.text-white]="activeTab === 'notices'"
          [class.bg-white]="activeTab !== 'notices'"
          [class.text-slate-600]="activeTab !== 'notices'"
        >
          <span class="material-symbols-outlined text-sm">campaign</span>
          <span>Advisories &amp; Noticeboard ({{ lms.announcements().length }})</span>
        </button>

        <button 
          (click)="activeTab = 'gallery'" 
          class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          [class.bg-[#051339]]="activeTab === 'gallery'"
          [class.text-white]="activeTab === 'gallery'"
          [class.bg-white]="activeTab !== 'gallery'"
          [class.text-slate-600]="activeTab !== 'gallery'"
        >
          <span class="material-symbols-outlined text-sm">photo_library</span>
          <span>Gallery Event Cards ({{ lms.galleryItems().length }})</span>
        </button>

        <button 
          (click)="activeTab = 'banners'" 
          class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          [class.bg-[#051339]]="activeTab === 'banners'"
          [class.text-white]="activeTab === 'banners'"
          [class.bg-white]="activeTab !== 'banners'"
          [class.text-slate-600]="activeTab !== 'banners'"
        >
          <span class="material-symbols-outlined text-sm">view_carousel</span>
          <span>Homepage Banner Slides ({{ (settings.heroSlides || []).length }})</span>
        </button>

        <button 
          (click)="activeTab = 'settings'" 
          class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          [class.bg-[#051339]]="activeTab === 'settings'"
          [class.text-white]="activeTab === 'settings'"
          [class.bg-white]="activeTab !== 'settings'"
          [class.text-slate-600]="activeTab !== 'settings'"
        >
          <span class="material-symbols-outlined text-sm">settings_suggest</span>
          <span>Bursar &amp; Academy Info</span>
        </button>
      </div>

      <!-- TAB 1: ANNOUNCEMENTS & ADVISORIES (FR-NOT-001 - 004) -->
      @if (activeTab === 'notices') {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- Form -->
          <div class="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
            <h3 class="text-lg font-bold text-[#051339] mb-1">Broadcast New Advisory</h3>
            <p class="text-xs text-slate-500 mb-6">Published notices appear immediately across student &amp; teacher portal dashboards.</p>

            <form (ngSubmit)="createNotice()" class="space-y-4">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Notice Headline *</label>
                <input type="text" [(ngModel)]="noticeTitle" name="title" required class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#051339] focus:outline-none" placeholder="e.g. JLPT Mock Exam Hall Tickets Released" />
              </div>

              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Notice Body *</label>
                <textarea [(ngModel)]="noticeContent" name="content" rows="4" required class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#051339] focus:outline-none resize-none" placeholder="Detail the official guidelines..."></textarea>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Priority</label>
                  <select [(ngModel)]="noticePriority" name="pri" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#051339]">
                    <option value="normal">Normal</option>
                    <option value="important">Important</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Target Audience</label>
                  <select [(ngModel)]="noticeAudience" name="aud" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#051339]">
                    <option value="all">All Academy</option>
                    <option value="students">Students Only</option>
                    <option value="teachers">Faculty Only</option>
                  </select>
                </div>
              </div>

              <button type="submit" class="w-full py-3 rounded-xl bg-[#051339] text-white text-xs font-bold hover:bg-[#1c284e] transition-all flex items-center justify-center gap-1.5 mt-2" [disabled]="!noticeTitle || !noticeContent">
                <span class="material-symbols-outlined text-base">campaign</span>
                <span>Publish Official Notice</span>
              </button>
            </form>
          </div>

          <!-- List -->
          <div class="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
            <h3 class="text-lg font-bold text-[#051339] mb-1">Published Advisories ({{ lms.announcements().length }})</h3>
            <p class="text-xs text-slate-500 mb-6">Manage existing circulars and alerts.</p>

            <div class="space-y-3">
              @for (ann of lms.announcements(); track ann.id) {
                <div class="p-4 rounded-2xl border border-slate-200/80 bg-[#f8f9ff] flex items-start justify-between gap-4">
                  <div>
                    <div class="flex items-center gap-2 mb-1">
                      <span class="text-xs font-extrabold text-[#051339]">{{ ann.title }}</span>
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                        [class.bg-amber-100]="ann.priority === 'important'"
                        [class.text-amber-800]="ann.priority === 'important'"
                        [class.bg-red-100]="ann.priority === 'urgent'"
                        [class.text-red-800]="ann.priority === 'urgent'"
                        [class.bg-blue-50]="ann.priority === 'normal'"
                        [class.text-blue-700]="ann.priority === 'normal'"
                      >
                        {{ ann.priority || 'Normal' }}
                      </span>
                    </div>
                    <p class="text-xs text-slate-600 leading-relaxed">{{ ann.content }}</p>
                    <div class="text-[10px] text-slate-400 font-semibold mt-2">
                      {{ ann.date || 'Recent' }} • By {{ ann.authorName || 'Academic Council' }}
                    </div>
                  </div>

                  <button 
                    type="button"
                    (click)="requestDeleteNotice(ann)" 
                    class="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                    title="Remove Notice"
                  >
                    <span class="material-symbols-outlined text-lg">delete</span>
                  </button>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- TAB 2: DYNAMIC GALLERY EVENT CARDS -->
      @if (activeTab === 'gallery') {
        @if (galleryStatusMsg) {
          <div class="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between gap-2">
            <span class="flex items-center gap-2"><span class="material-symbols-outlined text-base">check_circle</span>{{ galleryStatusMsg }}</span>
            <button type="button" (click)="galleryStatusMsg = ''" class="text-emerald-700 hover:underline cursor-pointer">Dismiss</button>
          </div>
        }
        @if (galleryErrorMsg) {
          <div class="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center justify-between gap-2">
            <span class="flex items-center gap-2"><span class="material-symbols-outlined text-base">error</span>{{ galleryErrorMsg }}</span>
            <button type="button" (click)="galleryErrorMsg = ''" class="text-red-700 hover:underline cursor-pointer">Dismiss</button>
          </div>
        }

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 h-fit">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-bold text-[#051339]">Create Gallery Event Card</h3>
              <span class="text-[11px] text-slate-500 font-semibold">Saved to PostgreSQL</span>
            </div>

            <form (ngSubmit)="saveGalleryCard()" class="space-y-3.5">
              <div>
                <label class="block text-xs font-bold text-[#051339] mb-1">Event / Highlight Title *</label>
                <input type="text" [(ngModel)]="galleryForm.title" name="galTitle" required class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white" placeholder="e.g. JLPT December Intake Orientation" />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-[#051339] mb-1">Category *</label>
                  <select [(ngModel)]="galleryForm.category" name="galCategory" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white">
                    @for (cat of galleryCategories; track cat) {
                      <option [value]="cat">{{ cat }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-bold text-[#051339] mb-1">Event Date</label>
                  <input type="text" [(ngModel)]="galleryForm.date" name="galDate" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white" placeholder="2026-11-28" />
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-[#051339] mb-1">Event Description *</label>
                <textarea [(ngModel)]="galleryForm.description" name="galDesc" rows="3" required class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white" placeholder="Describe this highlighted moment at Lotus Academy..."></textarea>
              </div>

              <div>
                <label class="block text-xs font-bold text-[#051339] mb-1">Upload Event Photos (1 or more) *</label>
                <input type="file" accept="image/*" multiple (change)="onGalleryPhotosSelected($event, 'create')" class="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#051339] file:text-white cursor-pointer" />
                @if (galleryForm.photos.length > 0) {
                  <div class="grid grid-cols-4 gap-2 mt-2.5">
                    @for (p of galleryForm.photos; track $index; let i = $index) {
                      <div class="relative rounded-lg overflow-hidden border border-slate-200 aspect-square bg-slate-100">
                        <img [src]="p" alt="Preview" class="w-full h-full object-cover" />
                        <button type="button" (click)="removeGalleryPhoto(i, 'create')" class="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center cursor-pointer">&times;</button>
                      </div>
                    }
                  </div>
                }
              </div>

              <div>
                <label class="block text-[11px] font-bold text-slate-500 mb-1">Or Image URL (Optional)</label>
                <input type="text" [(ngModel)]="galleryForm.imageUrl" name="galImageUrl" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50" placeholder="/assets/images/..." />
              </div>

              <label class="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-xs font-bold text-[#051339]">
                <input type="checkbox" [(ngModel)]="galleryForm.isVisible" name="galVisible" />
                <span>Show this card on the Public Website Gallery</span>
              </label>

              <button type="submit" [disabled]="isSavingGallery || !galleryForm.title.trim() || (!galleryForm.imageUrl && galleryForm.photos.length === 0)" class="w-full py-2.5 rounded-xl bg-[#051339] hover:bg-[#1c284e] disabled:opacity-50 text-white text-xs font-bold cursor-pointer">
                {{ isSavingGallery ? 'Saving to Database...' : 'Publish Gallery Event Card' }}
              </button>
            </form>
          </div>

          <div class="lg:col-span-7 space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              @for (item of lms.galleryItems(); track item.id) {
                <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
                  <div class="relative aspect-video bg-slate-100">
                    <img [src]="item.imageUrl" [alt]="item.title" class="w-full h-full object-cover" />
                    <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase"
                          [class.bg-emerald-600]="item.isVisible !== false"
                          [class.text-white]="true"
                          [class.bg-slate-700]="item.isVisible === false">
                      {{ item.isVisible !== false ? 'Visible on Gallery' : 'Hidden' }}
                    </span>
                    @if (item.photos && item.photos.length > 0) {
                      <span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold">
                        {{ item.photos.length }} Photos
                      </span>
                    }
                  </div>
                  <div class="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div class="text-[10px] font-bold uppercase text-[#b61362]">{{ item.category }} • {{ item.date }}</div>
                      <h4 class="text-sm font-bold text-[#051339] mt-0.5 line-clamp-2">{{ item.title }}</h4>
                      <p class="text-xs text-slate-500 mt-1 line-clamp-2">{{ item.description }}</p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      <button type="button" (click)="toggleGalleryVisibility(item)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] font-bold hover:bg-slate-100 cursor-pointer">
                        {{ item.isVisible !== false ? 'Hide Card' : 'Show Card' }}
                      </button>
                      <button type="button" (click)="editGalleryCard(item)" class="px-2.5 py-1.5 rounded-lg bg-[#051339] text-white text-[11px] font-bold hover:bg-[#1c284e] cursor-pointer">
                        Edit Card &amp; Photos
                      </button>
                      <button type="button" (click)="requestDeleteGalleryCard(item)" class="px-2.5 py-1.5 rounded-lg border border-red-200 text-[11px] font-bold text-red-600 hover:bg-red-50 cursor-pointer ml-auto">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Edit Gallery Event Card Modal -->
        @if (isEditGalleryModalOpen) {
          <div class="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4" (click)="closeEditGalleryModal()">
            <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 space-y-4" (click)="$event.stopPropagation()">
              <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wider text-[#b61362]">Gallery Card Editor</span>
                  <h3 class="text-lg font-extrabold text-[#051339]">Edit Gallery Event Card &amp; Album</h3>
                </div>
                <button type="button" (click)="closeEditGalleryModal()" class="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 cursor-pointer">
                  <span class="material-symbols-outlined">close</span>
                </button>
              </div>

              <form (ngSubmit)="saveEditedGalleryCard()" class="space-y-4">
                <div>
                  <label class="block text-xs font-bold text-[#051339] mb-1">Event / Highlight Title *</label>
                  <input type="text" [(ngModel)]="editGalleryForm.title" name="editGalTitle" required class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white" />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-bold text-[#051339] mb-1">Category *</label>
                    <select [(ngModel)]="editGalleryForm.category" name="editGalCat" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white">
                      @for (cat of galleryCategories; track cat) {
                        <option [value]="cat">{{ cat }}</option>
                      }
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-[#051339] mb-1">Event Date</label>
                    <input type="text" [(ngModel)]="editGalleryForm.date" name="editGalDate" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white" />
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-bold text-[#051339] mb-1">Description *</label>
                  <textarea [(ngModel)]="editGalleryForm.description" name="editGalDesc" rows="3" required class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white"></textarea>
                </div>

                <label class="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-xs font-bold text-[#051339]">
                  <input type="checkbox" [(ngModel)]="editGalleryForm.isVisible" name="editGalVis" />
                  <span>Show this card on Public Website Gallery (uncheck to hide)</span>
                </label>

                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <label class="block text-xs font-bold text-[#051339]">Album Photos ({{ editGalleryForm.photos.length }})</label>
                    <label class="px-3 py-1.5 rounded-lg bg-[#051339] text-white text-[11px] font-bold cursor-pointer hover:bg-[#1c284e]">
                      + Upload New Photos
                      <input type="file" accept="image/*" multiple (change)="onGalleryPhotosSelected($event, 'edit')" class="hidden" />
                    </label>
                  </div>

                  @if (editGalleryForm.photos.length > 0) {
                    <div class="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-56 overflow-y-auto p-2 rounded-xl bg-slate-50 border border-slate-200">
                      @for (p of editGalleryForm.photos; track $index; let i = $index) {
                        <div class="relative rounded-lg overflow-hidden border-2 aspect-square bg-slate-100"
                             [class.border-[#b61362]]="editGalleryForm.imageUrl === p"
                             [class.border-slate-200]="editGalleryForm.imageUrl !== p">
                          <img [src]="p" alt="Album photo" class="w-full h-full object-cover" />
                          <button type="button" (click)="editGalleryForm.imageUrl = p" title="Set as cover image" class="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold cursor-pointer">
                            {{ editGalleryForm.imageUrl === p ? 'Cover' : 'Set Cover' }}
                          </button>
                          <button type="button" (click)="removeGalleryPhoto(i, 'edit')" title="Remove photo" class="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center cursor-pointer">&times;</button>
                        </div>
                      }
                    </div>
                  }
                </div>

                <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button type="button" (click)="closeEditGalleryModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer">
                    Cancel
                  </button>
                  <button type="submit" [disabled]="isSavingGallery || !editGalleryForm.title.trim()" class="px-5 py-2.5 rounded-xl bg-[#051339] hover:bg-[#1c284e] disabled:opacity-50 text-white text-xs font-bold cursor-pointer">
                    {{ isSavingGallery ? 'Saving Changes...' : 'Save Changes to Database' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        }
      }

      <!-- TAB 3: HOMEPAGE BANNER SLIDES -->
      @if (activeTab === 'banners') {
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 class="text-lg font-bold text-[#051339]">Homepage Banner Slideshow</h3>
              <p class="text-xs text-slate-500">Manage the Sri Lankan classroom slideshow shown in the Hero section of the public homepage.</p>
            </div>
            <button type="button" (click)="addBannerSlide()" class="px-4 py-2 rounded-xl bg-[#051339] text-white text-xs font-bold hover:bg-[#1c284e] cursor-pointer">
              + Add Banner Slide
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            @for (slide of settings.heroSlides || []; track slide.id; let i = $index) {
              <div class="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
                <div class="relative aspect-[16/9] rounded-xl overflow-hidden bg-slate-200">
                  <img [src]="slide.imageUrl" [alt]="slide.title" class="w-full h-full object-cover" />
                </div>
                <input type="file" accept="image/*" (change)="onBannerPhotoSelected($event, i)" class="w-full text-[11px] text-slate-600 cursor-pointer" />
                <div class="grid grid-cols-2 gap-2">
                  <input type="text" [(ngModel)]="slide.badge" [name]="'slideBadge' + i" class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white" placeholder="Badge label" />
                  <label class="flex items-center gap-2 text-xs font-bold text-[#051339] px-2">
                    <input type="checkbox" [(ngModel)]="slide.isVisible" [name]="'slideVis' + i" />
                    <span>Show Slide</span>
                  </label>
                </div>
                <input type="text" [(ngModel)]="slide.title" [name]="'slideTitle' + i" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white font-semibold" placeholder="Slide Title" />
                <input type="text" [(ngModel)]="slide.subtitle" [name]="'slideSub' + i" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white" placeholder="Slide Subtitle" />
                <div class="flex justify-end">
                  <button type="button" (click)="requestDeleteBannerSlide(slide, i)" class="text-[11px] font-bold text-red-600 hover:underline cursor-pointer">Remove Slide</button>
                </div>
              </div>
            }
          </div>

          <button type="button" (click)="saveSettings()" class="px-6 py-3 rounded-xl bg-[#051339] text-white text-xs font-bold hover:bg-[#1c284e] cursor-pointer">
            Save Homepage Slideshow Configuration
          </button>
        </div>
      }

      <!-- TAB 4: SITE & BURSAR SETTINGS (FR-SET-001 - 008) -->
      @if (activeTab === 'settings') {
        <div class="max-w-3xl bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h3 class="text-lg font-bold text-[#051339]">Academy Contact &amp; Bursar Coordinates</h3>
              <p class="text-xs text-slate-500">Official bank accounts displayed on admission invoices and payment slips.</p>
            </div>
            @if (settingsSaved) {
              <div class="px-3 py-1.5 rounded-xl bg-emerald-50 text-[#168a48] border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
                <span class="material-symbols-outlined text-sm">check_circle</span>
                <span>Settings Saved!</span>
              </div>
            }
          </div>

          <form (ngSubmit)="saveSettings()" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Academy Official Name</label>
                <input type="text" [(ngModel)]="settings.academyName" name="acadName" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#051339]" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Tagline / Motto</label>
                <input type="text" [(ngModel)]="settings.tagline" name="tagline" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#051339]" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Academy Address</label>
              <input type="text" [(ngModel)]="settings.campusAddress" name="address" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#051339]" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">Admissions Hotline</label>
                <input type="text" [(ngModel)]="settings.phone" name="phone" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#051339]" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#051339] mb-1.5">WhatsApp Helpline</label>
                <input type="text" [(ngModel)]="settings.whatsapp" name="whatsapp" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#051339]" />
              </div>
            </div>

            <div class="pt-4 border-t border-slate-200">
              <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#b61362] mb-3">Bursar Bank Accounts (Tuition Transfers)</h4>
              
              <div class="space-y-3">
                <div>
                  <label class="block text-xs font-bold text-[#051339] mb-1">Bank of Ceylon (BOC) Corporate Account</label>
                  <input type="text" [(ngModel)]="settings.bursarAccountBoc" name="boc" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#051339]" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-[#051339] mb-1">Commercial Bank of Ceylon Account</label>
                  <input type="text" [(ngModel)]="settings.bursarAccountCombank" name="combank" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#051339]" />
                </div>
              </div>
            </div>

            <button type="submit" class="w-full py-3 rounded-xl bg-[#051339] text-white text-xs font-bold hover:bg-[#1c284e] transition-all flex items-center justify-center gap-1.5 mt-4">
              <span class="material-symbols-outlined text-base">save</span>
              <span>Save Institutional Configuration</span>
            </button>
          </form>
        </div>
      }

      <!-- Unified Delete Confirmation Modal -->
      @if (pendingDelete) {
        <div class="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4" (click)="cancelPendingDelete()">
          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4" (click)="$event.stopPropagation()">
            <div class="flex items-start gap-3.5">
              <div class="w-11 h-11 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-2xl">warning</span>
              </div>
              <div class="min-w-0 flex-1">
                <span class="text-[10px] font-bold uppercase tracking-wider text-red-600">Confirm Deletion</span>
                <h3 class="text-base font-extrabold text-[#051339] mt-0.5">Are you sure you want to delete this {{ pendingDelete.kind === 'gallery' ? 'gallery card' : (pendingDelete.kind === 'notice' ? 'notice' : 'banner slide') }}?</h3>
              </div>
            </div>

            <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
              @if (pendingDelete.imageUrl) {
                <img [src]="pendingDelete.imageUrl" [alt]="pendingDelete.title" class="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200" />
              }
              <div class="min-w-0">
                <div class="text-xs font-bold text-[#051339] line-clamp-2">{{ pendingDelete.title }}</div>
                @if (pendingDelete.subtitle) {
                  <div class="text-[11px] text-slate-500 mt-0.5">{{ pendingDelete.subtitle }}</div>
                }
              </div>
            </div>

            <p class="text-xs text-slate-600 leading-relaxed">
              This action removes the selected {{ pendingDelete.kind === 'gallery' ? 'gallery album and its photos' : (pendingDelete.kind === 'notice' ? 'advisory notice' : 'homepage banner slide') }} from the system.
            </p>

            <div class="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button type="button" [disabled]="isConfirmingDelete" (click)="cancelPendingDelete()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer">
                Cancel
              </button>
              <button type="button" [disabled]="isConfirmingDelete" (click)="confirmPendingDelete()" class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5">
                <span class="material-symbols-outlined text-sm">delete</span>
                <span>{{ isConfirmingDelete ? 'Deleting...' : 'Yes, Delete' }}</span>
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class AdminCmsPageComponent {
  lms = inject(LmsService);

  activeTab: 'notices' | 'gallery' | 'banners' | 'settings' = 'notices';

  noticeTitle = '';
  noticeContent = '';
  noticePriority: 'normal' | 'important' | 'urgent' = 'normal';
  noticeAudience: 'all' | 'students' | 'teachers' = 'all';

  readonly galleryCategories = ['Academy', 'Global Pathways', 'Convocation', 'Cultural Events', 'Workshops'];
  isEditGalleryModalOpen = false;
  isSavingGallery = false;
  isConfirmingDelete = false;
  pendingDelete: {
    kind: 'gallery' | 'notice' | 'banner';
    id: string;
    title: string;
    subtitle?: string;
    imageUrl?: string;
    index?: number;
  } | null = null;
  galleryStatusMsg = '';
  galleryErrorMsg = '';
  editingGalleryId: string | null = null;
  galleryForm = {
    title: '',
    category: 'Academy',
    date: new Date().toISOString().split('T')[0],
    description: '',
    imageUrl: '',
    photos: [] as string[],
    isVisible: true,
  };
  editGalleryForm = {
    title: '',
    category: 'Academy',
    date: new Date().toISOString().split('T')[0],
    description: '',
    imageUrl: '',
    photos: [] as string[],
    isVisible: true,
  };

  settings: SiteSettings = {
    academyName: 'Lotus Academy Language School',
    tagline: 'Knowledge Is Power (Scientia Potentia Est)',
    establishedYear: 2012,
    campusAddress: 'No. 188, Welipenna Road, Aluthgama',
    phone: '+94 11 258 9200',
    email: 'info@lotusacademy.lk',
    whatsapp: '+94 77 987 6543',
    facebookUrl: 'https://facebook.com/lotusacademylk',
    bursarAccountBoc: 'BOC Aluthgama Branch - A/C 77489201',
    bursarAccountCombank: 'Commercial Bank Aluthgama - A/C 1000849204',
    admissionFee: 5000,
    maintenanceMode: false,
    heroSlides: [] as HeroSlide[],
  };

  settingsSaved = false;

  constructor() {
    this.lms.syncAllWithBackend();
    effect(() => {
      const current = this.lms.siteSettings();
      if (current) {
        this.settings = {
          ...this.settings,
          ...current,
          heroSlides: current.heroSlides ? current.heroSlides.map((s) => ({ ...s })) : [],
        };
      }
    });
  }

  createNotice(): void {
    if (!this.noticeTitle || !this.noticeContent) return;
    this.lms.createAnnouncement({
      title: this.noticeTitle,
      content: this.noticeContent,
      priority: this.noticePriority,
      targetAudience: this.noticeAudience
    });
    this.noticeTitle = '';
    this.noticeContent = '';
  }

  requestDeleteNotice(ann: Announcement): void {
    this.pendingDelete = {
      kind: 'notice',
      id: ann.id,
      title: ann.title,
      subtitle: `${ann.priority || 'normal'} notice • ${ann.date || 'Recent'}`,
    };
  }

  deleteNotice(id: string): void {
    this.lms.deleteAnnouncement(id);
  }

  async onGalleryPhotosSelected(event: Event, target: 'create' | 'edit' = 'create'): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input?.files || []);
    const form = target === 'edit' ? this.editGalleryForm : this.galleryForm;
    for (const file of files) {
      const compressed = await this.lms.resizeImageFile(file, 1200, 0.82);
      form.photos = [...form.photos, compressed];
      if (!form.imageUrl) {
        form.imageUrl = compressed;
      }
    }
    if (input) input.value = '';
  }

  removeGalleryPhoto(index: number, target: 'create' | 'edit' = 'create'): void {
    const form = target === 'edit' ? this.editGalleryForm : this.galleryForm;
    const removed = form.photos[index];
    form.photos = form.photos.filter((_, i) => i !== index);
    if (form.imageUrl === removed) {
      form.imageUrl = form.photos[0] || '';
    }
  }

  editGalleryCard(item: GalleryItem): void {
    this.galleryErrorMsg = '';
    this.galleryStatusMsg = '';
    this.editingGalleryId = item.id;
    this.editGalleryForm = {
      title: item.title,
      category: item.category || 'Academy',
      date: item.date || new Date().toISOString().split('T')[0],
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      photos: item.photos && item.photos.length > 0 ? [...item.photos] : (item.imageUrl ? [item.imageUrl] : []),
      isVisible: item.isVisible !== false,
    };
    this.isEditGalleryModalOpen = true;
  }

  closeEditGalleryModal(): void {
    this.isEditGalleryModalOpen = false;
    this.editingGalleryId = null;
  }

  resetGalleryForm(): void {
    this.galleryForm = {
      title: '',
      category: 'Academy',
      date: new Date().toISOString().split('T')[0],
      description: '',
      imageUrl: '',
      photos: [],
      isVisible: true,
    };
  }

  saveGalleryCard(): void {
    if (!this.galleryForm.title.trim()) return;
    this.galleryErrorMsg = '';
    this.galleryStatusMsg = '';
    this.isSavingGallery = true;
    const photos =
      this.galleryForm.photos.length > 0
        ? this.galleryForm.photos
        : this.galleryForm.imageUrl
          ? [this.galleryForm.imageUrl]
          : [];
    const payload: Partial<GalleryItem> = {
      title: this.galleryForm.title.trim(),
      category: this.galleryForm.category,
      date: this.galleryForm.date,
      description: this.galleryForm.description.trim(),
      imageUrl: photos[0] || this.galleryForm.imageUrl,
      photos,
      isVisible: this.galleryForm.isVisible,
    };

    this.lms.addGalleryItem(payload).subscribe({
      next: (created) => {
        this.isSavingGallery = false;
        this.galleryStatusMsg = `Published gallery card "${created.title}" to PostgreSQL database.`;
        this.resetGalleryForm();
      },
      error: (err) => {
        this.isSavingGallery = false;
        this.galleryErrorMsg = err?.error?.error || `Failed to save gallery card (HTTP ${err?.status || 'error'}). Make sure backend API server was restarted.`;
      },
    });
  }

  saveEditedGalleryCard(): void {
    if (!this.editingGalleryId || !this.editGalleryForm.title.trim()) return;
    this.galleryErrorMsg = '';
    this.galleryStatusMsg = '';
    this.isSavingGallery = true;
    const photos =
      this.editGalleryForm.photos.length > 0
        ? this.editGalleryForm.photos
        : this.editGalleryForm.imageUrl
          ? [this.editGalleryForm.imageUrl]
          : [];
    const coverImage =
      this.editGalleryForm.imageUrl && (photos.includes(this.editGalleryForm.imageUrl) || photos.length === 0)
        ? this.editGalleryForm.imageUrl
        : photos[0] || this.editGalleryForm.imageUrl;

    this.lms
      .updateGalleryItem(this.editingGalleryId, {
        title: this.editGalleryForm.title.trim(),
        category: this.editGalleryForm.category,
        date: this.editGalleryForm.date,
        description: this.editGalleryForm.description.trim(),
        imageUrl: coverImage,
        photos,
        isVisible: this.editGalleryForm.isVisible,
      })
      .subscribe({
        next: (updated) => {
          this.isSavingGallery = false;
          this.galleryStatusMsg = `Saved "${updated.title}" changes (${updated.photos?.length || 1} photos) to database.`;
          this.closeEditGalleryModal();
        },
        error: (err) => {
          this.isSavingGallery = false;
          this.galleryErrorMsg = err?.error?.error || `Failed to update gallery card (HTTP ${err?.status || 'error'}).`;
        },
      });
  }

  toggleGalleryVisibility(item: GalleryItem): void {
    this.galleryErrorMsg = '';
    this.galleryStatusMsg = '';
    const nextVisible = item.isVisible === false;
    this.lms.updateGalleryItem(item.id, { isVisible: nextVisible }).subscribe({
      next: (updated) => {
        this.galleryStatusMsg = updated.isVisible !== false
          ? `"${updated.title}" is now visible on the Public Gallery.`
          : `"${updated.title}" is now hidden from the Public Gallery.`;
      },
      error: (err) => {
        this.galleryErrorMsg = err?.error?.error || `Failed to update visibility (HTTP ${err?.status || 'error'}).`;
      },
    });
  }

  requestDeleteGalleryCard(item: GalleryItem): void {
    this.pendingDelete = {
      kind: 'gallery',
      id: item.id,
      title: item.title,
      subtitle: `${item.category || 'Academy'} • ${item.photos?.length || 1} photo(s)`,
      imageUrl: item.imageUrl,
    };
  }

  deleteGalleryCard(id: string): void {
    this.galleryErrorMsg = '';
    this.galleryStatusMsg = '';
    this.isConfirmingDelete = true;
    this.lms.deleteGalleryItem(id).subscribe({
      next: () => {
        this.isConfirmingDelete = false;
        this.pendingDelete = null;
        this.galleryStatusMsg = 'Gallery card deleted from database.';
      },
      error: (err) => {
        this.isConfirmingDelete = false;
        this.pendingDelete = null;
        this.galleryErrorMsg = err?.error?.error || `Failed to delete gallery card (HTTP ${err?.status || 'error'}).`;
      },
    });
  }

  requestDeleteBannerSlide(slide: HeroSlide, index: number): void {
    this.pendingDelete = {
      kind: 'banner',
      id: slide.id || `slide-${index}`,
      title: slide.title || `Homepage Banner Slide #${index + 1}`,
      subtitle: slide.badge || 'Homepage Slideshow',
      imageUrl: slide.imageUrl,
      index,
    };
  }

  cancelPendingDelete(): void {
    if (this.isConfirmingDelete) return;
    this.pendingDelete = null;
  }

  confirmPendingDelete(): void {
    if (!this.pendingDelete || this.isConfirmingDelete) return;
    const target = this.pendingDelete;
    if (target.kind === 'gallery') {
      this.deleteGalleryCard(target.id);
      return;
    }
    if (target.kind === 'notice') {
      this.deleteNotice(target.id);
      this.pendingDelete = null;
      return;
    }
    if (target.kind === 'banner' && typeof target.index === 'number') {
      this.removeBannerSlide(target.index);
      this.pendingDelete = null;
    }
  }

  async onBannerPhotoSelected(event: Event, index: number): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file || !this.settings.heroSlides?.[index]) return;
    this.settings.heroSlides[index].imageUrl = await this.lms.resizeImageFile(file, 1400, 0.85);
  }

  addBannerSlide(): void {
    const list = [...(this.settings.heroSlides || [])];
    list.push({
      id: `hero-${Date.now()}`,
      badge: 'Aluthgama Campus',
      title: 'Lotus Academy Learning Session',
      subtitle: 'Small-group language workshops at No. 188, Welipenna Road',
      imageUrl: '/assets/images/banners/lotus-classroom-branded.jpg',
      isVisible: true,
      order: list.length + 1,
    });
    this.settings.heroSlides = list;
  }

  removeBannerSlide(index: number): void {
    this.settings.heroSlides = (this.settings.heroSlides || []).filter((_, i) => i !== index);
  }

  saveSettings(): void {
    this.lms.updateSiteSettings(this.settings);
    this.settingsSaved = true;
    setTimeout(() => (this.settingsSaved = false), 3500);
  }
}
