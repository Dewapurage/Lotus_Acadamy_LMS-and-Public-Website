import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LmsService } from '../core/services/lms.service';
import { GalleryItem } from '../core/types/cms';

const OPEN_CEREMONY_PHOTOS: string[] = [
  '/assets/images/open-ceremony/472945589_122203535738194784_8693505286335290263_n.jpg',
  '/assets/images/open-ceremony/473071011_122203535300194784_5657905351880024112_n.jpg',
  '/assets/images/open-ceremony/473143167_122203535372194784_2017569644603495901_n.jpg',
  '/assets/images/open-ceremony/473338360_122203535402194784_3759596840702232495_n.jpg',
  '/assets/images/open-ceremony/473583075_122203535360194784_7999129647497981895_n.jpg',
  '/assets/images/open-ceremony/473233519_122203535384194784_2784218783195878657_n.jpg',
  '/assets/images/open-ceremony/473229459_122203535342194784_4161065585773179541_n.jpg',
  '/assets/images/open-ceremony/473582277_122203535354194784_6075218081261804958_n.jpg',
  '/assets/images/open-ceremony/473016841_122203535894194784_6758229234823805475_n.jpg',
  '/assets/images/open-ceremony/472886244_122203535606194784_8734652006770803452_n.jpg',
  '/assets/images/open-ceremony/473061235_122203535702194784_3903288594295417759_n.jpg',
  '/assets/images/open-ceremony/473136498_122203535726194784_7540246849729496850_n.jpg',
  '/assets/images/open-ceremony/473171255_122203535654194784_8669521490723262855_n.jpg',
  '/assets/images/open-ceremony/473241587_122203535924194784_4902949948202083540_n.jpg',
  '/assets/images/open-ceremony/473288764_122203535408194784_3765999776926632068_n.jpg',
  '/assets/images/open-ceremony/473337253_122203535336194784_1211205481424651727_n.jpg',
  '/assets/images/open-ceremony/473542355_122203535954194784_4708216970785182278_n.jpg',
  '/assets/images/open-ceremony/473581758_122203535660194784_5096906001613285123_n.jpg',
  '/assets/images/open-ceremony/473138175_122203636226194784_990168357219701671_n.jpg',
  '/assets/images/open-ceremony/473348299_122203545512194784_5586127456253946381_n.jpg'
];

const JAPANESE_VISIT_PHOTOS: string[] = [
  '/assets/images/japanese-institution-visit/487094134_122220376154194784_6134611417262634524_n.jpg',
  '/assets/images/japanese-institution-visit/487206245_122220376310194784_2838423052963574530_n.jpg',
  '/assets/images/japanese-institution-visit/487171027_122220384914194784_6854555685602876210_n.jpg',
  '/assets/images/japanese-institution-visit/486808584_122220376736194784_2712512825636713448_n.jpg',
  '/assets/images/japanese-institution-visit/486941464_122220376520194784_5073591128384856166_n.jpg',
  '/assets/images/japanese-institution-visit/486974964_122220376592194784_8027278758865393759_n.jpg',
  '/assets/images/japanese-institution-visit/487049292_122220376556194784_1419310596765649799_n.jpg',
  '/assets/images/japanese-institution-visit/487105373_122220376682194784_1392019140177241140_n.jpg',
  '/assets/images/japanese-institution-visit/487124972_122220383636194784_4848120641972696016_n.jpg',
  '/assets/images/japanese-institution-visit/487188906_122220383606194784_5065617779249637063_n.jpg',
  '/assets/images/japanese-institution-visit/487203516_122220376748194784_7436561571346312247_n.jpg',
  '/assets/images/japanese-institution-visit/487205843_122220376538194784_850786609943097630_n.jpg',
  '/assets/images/japanese-institution-visit/487211103_122220384836194784_6113967767059736703_n.jpg',
  '/assets/images/japanese-institution-visit/487215997_122220384890194784_3276452733743848260_n.jpg',
  '/assets/images/japanese-institution-visit/487324556_122220384848194784_6263859489310826319_n.jpg',
  '/assets/images/japanese-institution-visit/487325746_122220376490194784_2494785917682455888_n.jpg',
  '/assets/images/japanese-institution-visit/487335471_122220376406194784_3918217650304777134_n.jpg',
  '/assets/images/japanese-institution-visit/487432553_122220376016194784_1607220805462302466_n.jpg',
  '/assets/images/japanese-institution-visit/487675009_122220936182194784_3010803982044586289_n.jpg',
  '/assets/images/japanese-institution-visit/487788719_122220375950194784_3944458052759552909_n.jpg',
  '/assets/images/japanese-institution-visit/487968040_122220376028194784_4938874007235676960_n.jpg'
];

const MATHEESHA_PHOTOS: string[] = [
  '/assets/images/matheesha/825351435_122313588476194784_2355873103618499086_n.jpg',
  '/assets/images/matheesha/825267420_122313596420194784_2778883520254678865_n.jpg'
];

@Component({
  selector: 'app-gallery-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="gallery-page container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <!-- Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-pink-50 text-[#b61362] border border-pink-200 mb-3">
          ACADEMY LIFE & ACADEMIC MOMENTS
        </span>
        <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#051339] tracking-tight mb-4">
          Lotus Academy Life Gallery
        </h1>
        <p class="text-base sm:text-lg text-slate-600 leading-relaxed">
          Immerse yourself in our academy culture. From speech symposiums and certified phonetic laboratories to cultural heritage celebrations and regular class milestone ceremonies.
        </p>
      </div>

      <!-- Category Filter Tabs -->
      @if (categories.length > 2) {
        <div class="flex justify-center items-center gap-2 flex-wrap mb-10">
          @for (cat of categories; track cat) {
            <button
              class="px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer"
              [class.bg-[#051339]]="selectedCategory === cat"
              [class.text-white]="selectedCategory === cat"
              [class.bg-white]="selectedCategory !== cat"
              [class.text-slate-700]="selectedCategory !== cat"
              [class.border]="selectedCategory !== cat"
              [class.border-slate-200]="selectedCategory !== cat"
              [class.shadow-sm]="true"
              (click)="selectedCategory = cat"
            >
              {{ cat }}
            </button>
          }
        </div>
      }

      <!-- Photo Gallery Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16">
        @for (item of filteredGallery; track item.id) {
          <div
            class="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col"
            (click)="openLightbox(item)"
          >
            <div class="relative aspect-video overflow-hidden bg-slate-100">
              <img
                [src]="item.imageUrl"
                [alt]="item.title"
                class="w-full h-full group-hover:scale-105 transition-transform duration-500"
                [ngClass]="item.id === 'gal-local-05' ? 'object-contain p-3 bg-white' : 'object-cover object-top'"
              />
              @if (item.photos && item.photos.length > 1) {
                <span class="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#051339]/85 text-white backdrop-blur-xs shadow">
                  <span class="material-symbols-outlined text-xs">photo_library</span>
                  {{ item.photos.length }} Photos
                </span>
              }
              <div class="absolute inset-0 bg-gradient-to-t from-[#051339]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
                <span class="text-xs font-bold text-white bg-[#b61362] px-2.5 py-1 rounded-full shadow">
                  {{ item.category }}
                </span>
                <span class="material-symbols-outlined text-white text-2xl">
                  zoom_in
                </span>
              </div>
            </div>
            <div class="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div class="text-[11px] font-bold uppercase tracking-wider text-[#b61362] mb-1">
                  {{ item.category }}
                </div>
                <h3 class="text-base font-bold text-[#051339] group-hover:text-[#b61362] transition-colors leading-snug mb-2">
                  {{ item.title }}
                </h3>
                <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {{ item.description }}
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span class="flex items-center gap-1">
                  <span class="material-symbols-outlined text-sm">calendar_month</span>
                  {{ item.date }}
                </span>
                <span class="text-[#051339] font-bold group-hover:translate-x-0.5 transition-transform">
                  @if (item.photos && item.photos.length > 1) {
                    View All {{ item.photos.length }} Photos &rarr;
                  } @else {
                    View Photo &rarr;
                  }
                </span>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Lightbox / Multi-Photo Album Modal -->
      @if (activeModalItem) {
        <div class="fixed inset-0 z-50 bg-[#051339]/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto" (click)="closeLightbox()">
          <div class="bg-white rounded-3xl max-w-5xl w-full overflow-hidden shadow-2xl border border-white/20 relative my-auto max-h-[92vh] flex flex-col" (click)="$event.stopPropagation()">
            <button
              type="button"
              aria-label="Close gallery viewer"
              class="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black transition-colors cursor-pointer"
              (click)="closeLightbox()"
            >
              <span class="material-symbols-outlined text-xl">close</span>
            </button>

            <!-- Active Photo Display with Next/Prev Navigation -->
            <div class="relative bg-slate-950 flex items-center justify-center overflow-hidden min-h-[280px] sm:min-h-[420px] max-h-[58vh]">
              <img
                [src]="activeModalPhoto"
                [alt]="activeModalItem.title + ' - Photo ' + (activePhotoIndex + 1)"
                class="w-full max-h-[58vh] object-contain"
              />

              @if (modalPhotos.length > 1) {
                <button
                  type="button"
                  aria-label="Previous photo"
                  (click)="prevPhoto($event)"
                  class="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span class="material-symbols-outlined">chevron_left</span>
                </button>

                <button
                  type="button"
                  aria-label="Next photo"
                  (click)="nextPhoto($event)"
                  class="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span class="material-symbols-outlined">chevron_right</span>
                </button>

                <div class="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/70 text-white text-xs font-bold tracking-wide">
                  Photo {{ activePhotoIndex + 1 }} of {{ modalPhotos.length }}
                </div>
              }
            </div>

            <!-- Details + Full Photo Strip -->
            <div class="p-5 sm:p-7 overflow-y-auto space-y-4">
              <div>
                <div class="flex flex-wrap items-center gap-2 mb-2">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-pink-50 text-[#b61362] border border-pink-200">
                    {{ activeModalItem.category }}
                  </span>
                  <span class="inline-flex items-center gap-1 text-xs text-slate-500 font-semibold">
                    <span class="material-symbols-outlined text-sm">event</span>
                    {{ activeModalItem.date }}
                  </span>
                </div>
                <h2 class="text-xl sm:text-2xl font-extrabold text-[#051339] mb-1.5">{{ activeModalItem.title }}</h2>
                <p class="text-sm text-slate-600 leading-relaxed">{{ activeModalItem.description }}</p>
              </div>

              @if (modalPhotos.length > 1) {
                <div class="pt-3 border-t border-slate-100">
                  <div class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                    All Event Photographs ({{ modalPhotos.length }})
                  </div>
                  <div class="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 max-h-40 overflow-y-auto pr-1">
                    @for (photo of modalPhotos; track photo; let idx = $index) {
                      <button
                        type="button"
                        (click)="selectPhoto(idx)"
                        class="relative aspect-square rounded-lg overflow-hidden border-2 transition-all cursor-pointer p-0 bg-slate-100"
                        [ngClass]="activePhotoIndex === idx ? 'border-[#b61362] ring-2 ring-[#b61362]/40 opacity-100' : 'border-transparent opacity-70 hover:opacity-100'"
                      >
                        <img [src]="photo" [alt]="'Event photo ' + (idx + 1)" class="w-full h-full object-cover" loading="lazy" />
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class GalleryPageComponent {
  lms = inject(LmsService);

  selectedCategory = 'All';
  activeModalItem: GalleryItem | null = null;
  activePhotoIndex = 0;

  // Curated gallery albums with local multi-photo bundles
  curatedGallery: GalleryItem[] = [
    {
      id: 'gal-local-01',
      title: 'Fujimi Gakuen - Opening Ceremony',
      category: 'Academy',
      imageUrl: OPEN_CEREMONY_PHOTOS[0],
      photos: OPEN_CEREMONY_PHOTOS,
      description: "Lotus Academy was originally established as the 'Fujimi Gakuen' Japanese language class. These photographs are from its opening ceremony.",
      date: '2024 March 02',
      isVisible: true,
    },
    {
      id: 'gal-local-06',
      title: 'Japanese Educational Institution Visits Lotus Academy and Donates School Supplies',
      category: 'Academy',
      imageUrl: JAPANESE_VISIT_PHOTOS[0],
      photos: JAPANESE_VISIT_PHOTOS,
      description: 'The Principal of BTS Institute in Japan, Mrs. Kenji Osawa, visited Lotus Academy in Sri Lanka on an observation tour. During her visit, she distributed essential school supplies to the students. Mr. Suranga Sampath from the Yatagarasu Institute in Japan also participated in this occasion.',
      date: '2025 March 20',
      isVisible: true,
    },
    {
      id: 'gal-local-07',
      title: 'Educational Migration from Sri Lanka to Japan: A Student’s Journey from Lotus Academy, Aluthgama',
      category: 'Global Pathways',
      imageUrl: MATHEESHA_PHOTOS[0],
      photos: MATHEESHA_PHOTOS,
      description: 'S.H.Madeesha Pasan Maduranga, a student who studied at Lotus Academy, Welipanna Road, Aluthgama, has begun a new educational journey in Japan. With his Japanese Certificate of Eligibility under the Student status, he travelled to Japan to pursue his studies and build a brighter future through international education.',
      date: '2026.10.04',
      isVisible: true,
    },
    {
      id: 'gal-local-05',
      title: 'Academic Convocation & Diplomatic Graduation Ceremony',
      category: 'Convocation',
      imageUrl: '/assets/images/lotus-banner.png',
      description: 'Official diploma conferring ceremony for graduates receiving TVEC-accredited certifications and Embassy placement honors.',
      date: '2025-03-01',
      isVisible: true,
    }
  ];

  get visibleGallery(): GalleryItem[] {
    const legacyDummyIds = new Set(['gal-01', 'gal-02', 'gal-03']);
    const dynamicList = (this.lms.galleryItems() || []).filter((item) => !legacyDummyIds.has(item.id));
    const curatedMap = new Map(this.curatedGallery.map((c) => [c.id, c]));

    if (dynamicList.length > 0) {
      return dynamicList
        .filter((item) => item.isVisible !== false)
        .map((item) => {
          const curated = curatedMap.get(item.id);
          if (curated && (!item.photos || item.photos.length === 0)) {
            return { ...item, photos: curated.photos };
          }
          return item;
        });
    }

    return this.curatedGallery.filter((item) => item.isVisible !== false);
  }

  get categories(): string[] {
    const cats = new Set<string>(['All']);
    for (const item of this.visibleGallery) {
      if (item.category) cats.add(item.category);
    }
    return Array.from(cats);
  }

  get filteredGallery(): GalleryItem[] {
    const list = this.visibleGallery;
    if (this.selectedCategory === 'All') return list;
    return list.filter((i) => i.category.toLowerCase().includes(this.selectedCategory.toLowerCase()));
  }

  get modalPhotos(): string[] {
    if (!this.activeModalItem) return [];
    if (this.activeModalItem.photos && this.activeModalItem.photos.length > 0) {
      return this.activeModalItem.photos;
    }
    return this.activeModalItem.imageUrl ? [this.activeModalItem.imageUrl] : [];
  }

  get activeModalPhoto(): string {
    const photos = this.modalPhotos;
    return photos[this.activePhotoIndex] || this.activeModalItem?.imageUrl || '';
  }

  openLightbox(item: GalleryItem): void {
    this.activeModalItem = item;
    this.activePhotoIndex = 0;
  }

  closeLightbox(): void {
    this.activeModalItem = null;
    this.activePhotoIndex = 0;
  }

  selectPhoto(index: number): void {
    this.activePhotoIndex = index;
  }

  prevPhoto(event?: Event): void {
    event?.stopPropagation();
    const total = this.modalPhotos.length;
    if (total <= 1) return;
    this.activePhotoIndex = (this.activePhotoIndex - 1 + total) % total;
  }

  nextPhoto(event?: Event): void {
    event?.stopPropagation();
    const total = this.modalPhotos.length;
    if (total <= 1) return;
    this.activePhotoIndex = (this.activePhotoIndex + 1) % total;
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.activeModalItem) return;
    if (event.key === 'Escape') {
      this.closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      this.prevPhoto();
    } else if (event.key === 'ArrowRight') {
      this.nextPhoto();
    }
  }
}
