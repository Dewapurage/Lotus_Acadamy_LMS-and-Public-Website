import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LmsService } from '../../core/services/lms.service';
import { AuthService } from '../../core/services/auth.service';

interface ScheduledClassItem {
  id: string;
  dateBadge: string;
  timeBadge: string;
  timeSubtext: string;
  trackBadge: string;
  trackColor: string;
  roomBadge: string;
  title: string;
  description: string;
  isRegistered?: boolean;
}

interface RecordingItem {
  id: string;
  duration: string;
  moduleInfo: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-live-classes',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="flex flex-col w-full pb-16 max-w-7xl mx-auto font-sans space-y-7">
      
      <!-- Page Header: Minimalist & Clean (Stitch Design) -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <h1 class="text-2xl lg:text-3xl font-extrabold text-primary tracking-tight">Live Classes &amp; Virtual Labs</h1>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide bg-secondary/10 text-secondary border border-secondary/20">
              Interactive Zoom
            </span>
          </div>
          <p class="text-sm text-on-surface-variant max-w-2xl leading-relaxed">
            Join your live German cohort lectures, clinical discussion rooms, and faculty office hours.
          </p>
        </div>

        <!-- Telemetry & Diagnostic Quick Button -->
        <div class="flex items-center gap-3">
          <button (click)="runDiagnostics()" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#DCE9FF] hover:border-secondary hover:text-secondary text-primary text-xs font-semibold transition-all shadow-xs group cursor-pointer">
            <span class="material-symbols-outlined text-base text-secondary group-hover:rotate-45 transition-transform duration-300">tune</span>
            <span>Test Hardware &amp; Latency</span>
            <span class="text-xs px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono font-medium">18ms</span>
          </button>
        </div>
      </div>

      <!-- ============================================== -->
      <!-- 1. HERO SPOTLIGHT CARD: UPCOMING LIVE SESSION -->
      <!-- ============================================== -->
      <section class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#131D3A] via-[#1C284E] to-[#122347] text-white p-7 lg:p-9 shadow-[0_12px_36px_rgba(20,35,78,0.18)] transition-all hover:shadow-[0_16px_44px_rgba(20,35,78,0.24)]">
        <!-- Subtle Decorative Ambient Light Glowing -->
        <div class="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-secondary/20 blur-3xl pointer-events-none"></div>
        <div class="absolute -left-16 -bottom-16 w-72 h-72 rounded-full bg-blue-500/15 blur-3xl pointer-events-none"></div>

        <div class="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-8">
          <!-- Session Core Details -->
          <div class="space-y-4 max-w-3xl">
            <!-- Starting indicator pill with animated countdown -->
            <div class="flex flex-wrap items-center gap-2.5">
              <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-secondary text-white text-xs font-bold tracking-wide shadow-xs">
                <span class="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                <span>STARTING IN <span class="font-mono">24:45</span></span>
              </div>
              <span class="text-xs font-medium px-3 py-1 rounded-full bg-white/10 text-blue-100 backdrop-blur-xs">
                4:30 PM SLST • Module 06
              </span>
              <span class="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">
                Attendance Tracked
              </span>
            </div>

            <!-- Title & Compact Description -->
            <div>
              <h2 class="text-xl lg:text-2xl font-bold tracking-tight text-white mb-2 leading-snug">
                German Intensive Core: Akkusativ vs. Dativ Prepositions in Clinical Practice
              </h2>
              <p class="text-blue-100/80 text-sm leading-relaxed max-w-2xl font-normal">
                Dissect two-way Wechselpräpositionen used during patient handover and medicine distribution at Charité-Partner hospitals.
              </p>
            </div>

            <!-- Instructor Avatar & Quick Zoom Credentials -->
            <div class="flex flex-wrap items-center gap-5 pt-2">
              <div class="flex items-center gap-3">
                <img 
                  alt="Herr Lukas Weber" 
                  class="w-10 h-10 rounded-full object-cover border-2 border-white/20 shadow-xs" 
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"
                />
                <div>
                  <div class="text-sm font-semibold text-white">Herr Lukas Weber, M.A.</div>
                  <div class="text-[11px] text-blue-200/70">Goethe-Zertifikat Lead Examiner</div>
                </div>
              </div>

              <div class="hidden sm:block h-6 w-px bg-white/15"></div>

              <!-- Compact Access Room Badge -->
              <div class="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-xs text-xs font-mono text-blue-100">
                <span>Room 03</span>
                <span class="text-white/40">•</span>
                <span>ID: 849 2039 1192</span>
                <button (click)="copyPasscode()" class="ml-1 px-1.5 py-0.5 rounded bg-white/15 hover:bg-secondary text-white text-[10px] font-sans font-medium transition-all cursor-pointer" title="Click to copy passcode">
                  Passcode: LOTUS25
                </button>
              </div>
            </div>
          </div>

          <!-- Hero Action CTAs -->
          <div class="flex flex-col sm:flex-row xl:flex-col gap-3 min-w-[210px] xl:w-56 shrink-0">
            <button 
              (click)="joinLiveZoom()" 
              class="relative overflow-hidden group flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-secondary hover:bg-[#a01055] text-white font-bold text-sm shadow-[0_8px_20px_rgba(222,58,128,0.35)] transition-all duration-200 transform hover:-translate-y-0.5 active:scale-98 cursor-pointer"
            >
              <span class="material-symbols-outlined text-lg">videocam</span>
              <span>Join Zoom Meeting</span>
            </button>

            <button 
              (click)="openBrowserClient()" 
              class="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold backdrop-blur-md transition-all cursor-pointer"
            >
              <span class="material-symbols-outlined text-base">open_in_browser</span>
              <span>Web Browser Client</span>
            </button>

            <button 
              (click)="downloadHandout()" 
              class="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-blue-200 hover:text-white text-xs font-semibold transition-all cursor-pointer"
            >
              <span class="material-symbols-outlined text-base">file_download</span>
              <span>Lesson Handout (PDF)</span>
            </button>
          </div>
        </div>
      </section>

      <!-- ============================================== -->
      <!-- MAIN TWO-COLUMN CONTENT GRID -->
      <!-- ============================================== -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-7">
        
        <!-- LEFT COLUMN (8 COLS): Upcoming Schedule & Class Archive -->
        <div class="lg:col-span-8 space-y-6">
          
          <!-- Clean Tab Bar Navigation -->
          <div class="flex items-center justify-between border-b border-[#E4ECF7] pb-2">
            <div class="flex items-center gap-2">
              <button 
                (click)="activeTab = 'upcoming'"
                [class.bg-primary]="activeTab === 'upcoming'"
                [class.text-white]="activeTab === 'upcoming'"
                [class.text-on-surface-variant]="activeTab !== 'upcoming'"
                class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer"
              >
                Upcoming Classes (3)
              </button>
              <button 
                (click)="activeTab = 'recordings'"
                [class.bg-primary]="activeTab === 'recordings'"
                [class.text-white]="activeTab === 'recordings'"
                [class.text-on-surface-variant]="activeTab !== 'recordings'"
                class="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-surface-container-low transition-all cursor-pointer"
              >
                Recordings &amp; Transcripts (18)
              </button>
            </div>
            <div class="hidden sm:flex items-center gap-1.5 text-xs text-on-surface-variant font-medium">
              <span class="material-symbols-outlined text-base text-outline">schedule</span>
              <span>Sri Lanka (UTC+5:30)</span>
            </div>
          </div>

          <!-- TAB CONTENT 1: UPCOMING SESSIONS -->
          @if (activeTab === 'upcoming') {
            <div class="space-y-3.5 transition-all">
              
              @for (item of upcomingClasses; track item.id) {
                <div class="bg-white rounded-2xl p-4 sm:p-5 border border-[#E7EFFC] shadow-[0_2px_8px_rgba(20,30,60,0.03)] hover:shadow-[0_8px_20px_rgba(20,30,60,0.06)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div class="flex items-start gap-4">
                    <!-- Clean Date Badge -->
                    <div class="w-14 h-14 rounded-xl bg-surface-container-low border border-[#DCE9FF] flex flex-col items-center justify-center shrink-0">
                      <span class="text-[10px] font-bold uppercase text-secondary">{{ item.dateBadge }}</span>
                      <span class="text-base font-extrabold text-primary leading-tight">{{ item.timeBadge }}</span>
                      <span class="text-[9px] text-on-surface-variant font-medium">{{ item.timeSubtext }}</span>
                    </div>

                    <!-- Info -->
                    <div class="space-y-1">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold border" [ngClass]="item.trackColor">
                          {{ item.trackBadge }}
                        </span>
                        <span class="text-xs text-on-surface-variant font-medium">{{ item.roomBadge }}</span>
                      </div>
                      <h3 class="text-sm font-bold text-on-surface hover:text-secondary transition-colors cursor-pointer">
                        {{ item.title }}
                      </h3>
                      <p class="text-xs text-on-surface-variant line-clamp-1">
                        {{ item.description }}
                      </p>
                    </div>
                  </div>

                  <!-- Action buttons -->
                  <div class="flex items-center gap-2 sm:self-center shrink-0 pt-2 sm:pt-0">
                    <button (click)="addToCalendar(item)" class="px-3 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary text-xs font-semibold transition-all cursor-pointer">
                      Add to Calendar
                    </button>
                    @if (item.isRegistered) {
                      <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                        <span class="material-symbols-outlined text-base">check_circle</span>
                        <span>Registered (Seat #14)</span>
                      </span>
                    } @else {
                      <button (click)="enterWaitingRoom(item)" class="px-3.5 py-2 rounded-xl bg-primary text-white hover:bg-primary-container text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer">
                        <span class="material-symbols-outlined text-base">login</span>
                        <span>Waiting Room</span>
                      </button>
                    }
                  </div>
                </div>
              }

            </div>
          }

          <!-- TAB CONTENT 2: RECORDINGS & TRANSCRIPTS -->
          @if (activeTab === 'recordings') {
            <div class="space-y-3.5">
              @for (rec of recordings; track rec.id) {
                <div class="bg-white rounded-2xl p-5 border border-[#E7EFFC] shadow-xs flex flex-col sm:flex-row items-center gap-4">
                  <div (click)="playRecording(rec)" class="relative w-full sm:w-44 h-28 rounded-xl overflow-hidden bg-primary shrink-0 group cursor-pointer">
                    <img 
                      alt="Lesson recording preview" 
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80" 
                      src="/assets/images/language-lab.png"
                      (error)="onImgErr($event)"
                    />
                    <div class="absolute inset-0 bg-primary/40 flex items-center justify-center">
                      <div class="w-9 h-9 rounded-full bg-secondary text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <span class="material-symbols-outlined text-xl">play_arrow</span>
                      </div>
                    </div>
                    <span class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono">{{ rec.duration }}</span>
                  </div>

                  <div class="space-y-1.5 flex-1">
                    <div class="text-[11px] font-semibold text-secondary">{{ rec.moduleInfo }}</div>
                    <h4 class="text-sm font-bold text-primary">{{ rec.title }}</h4>
                    <p class="text-xs text-on-surface-variant">{{ rec.description }}</p>
                    <div class="flex items-center gap-2 pt-1">
                      <button (click)="playRecording(rec)" class="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
                        <span class="material-symbols-outlined text-sm">play_circle</span>
                        <span>Watch</span>
                      </button>
                      <button (click)="openTranscript(rec)" class="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary text-xs font-semibold flex items-center gap-1 cursor-pointer">
                        <span class="material-symbols-outlined text-sm">subtitles</span>
                        <span>Transcript</span>
                      </button>
                    </div>
                  </div>
                </div>
              }
            </div>
          }

          <!-- Bottom Help Card: Attendance Sponsor Rule -->
          <div class="bg-gradient-to-r from-surface-container-low to-white rounded-2xl p-4 border border-[#DCE9FF] flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-white text-primary flex items-center justify-center shadow-2xs">
                <span class="material-symbols-outlined text-xl text-primary">verified</span>
              </div>
              <div>
                <div class="text-xs font-bold text-primary">Live Class Attendance: 92.4% (Passing)</div>
                <div class="text-[11px] text-on-surface-variant">Lotus sponsorship &amp; German visa verification require at least 80% active Zoom participation.</div>
              </div>
            </div>
            <div class="w-32 hidden sm:block">
              <div class="w-full bg-[#DCE9FF] h-2 rounded-full overflow-hidden">
                <div class="bg-emerald-600 h-full rounded-full" style="width: 92.4%"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN (4 COLS): Zoom Tech Support & Hardware Tester -->
        <div class="lg:col-span-4 space-y-6">
          
          <!-- Interactive Mic & Speaker Tester Widget -->
          <div class="bg-white rounded-2xl p-5 border border-[#E7EFFC] shadow-[0_2px_8px_rgba(20,30,60,0.03)] space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
                  <span class="material-symbols-outlined text-xl">graphic_eq</span>
                </div>
                <div>
                  <h3 class="text-sm font-bold text-primary">Audio &amp; Mic Checker</h3>
                  <p class="text-[11px] text-on-surface-variant">Check equipment before lecture starts</p>
                </div>
              </div>
              <span class="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                Ready
              </span>
            </div>

            <!-- Dynamic Sound Wave Visualizer Box -->
            <div class="bg-[#F8FAFD] border border-[#E4EDFA] rounded-xl p-3.5 flex flex-col items-center justify-center space-y-2.5 min-h-[90px]">
              <div class="flex items-center justify-center gap-1.5 h-8">
                <span class="w-1.5 bg-secondary rounded-full animate-bounce" style="height: 12px; animation-delay: 0.1s;"></span>
                <span class="w-1.5 bg-secondary rounded-full animate-bounce" style="height: 24px; animation-delay: 0.25s;"></span>
                <span class="w-1.5 bg-secondary rounded-full animate-bounce" style="height: 16px; animation-delay: 0.15s;"></span>
                <span class="w-1.5 bg-secondary rounded-full animate-bounce" style="height: 28px; animation-delay: 0.35s;"></span>
                <span class="w-1.5 bg-secondary rounded-full animate-bounce" style="height: 18px; animation-delay: 0.2s;"></span>
                <span class="w-1.5 bg-secondary rounded-full animate-bounce" style="height: 26px; animation-delay: 0.4s;"></span>
                <span class="w-1.5 bg-secondary rounded-full animate-bounce" style="height: 14px; animation-delay: 0.3s;"></span>
                <span class="w-1.5 bg-secondary rounded-full animate-bounce" style="height: 8px; animation-delay: 0.05s;"></span>
              </div>
              <div class="text-[11px] font-medium text-on-surface-variant flex items-center gap-1.5">
                <span class="material-symbols-outlined text-sm text-emerald-600">check_circle</span>
                <span>Microphone &amp; Audio: Realtek HD (48 kHz)</span>
              </div>
            </div>

            <button (click)="testMicSpeaker()" class="w-full py-2.5 px-4 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer">
              <span class="material-symbols-outlined text-base">mic</span>
              <span>Test Audio &amp; Echo Chamber</span>
            </button>
          </div>

          <!-- Academic Zoom Helpline Card -->
          <div class="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/60 shadow-xs space-y-3">
            <div class="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
              <span class="material-symbols-outlined text-secondary text-base">headset_mic</span>
              <span>Zoom Technical Helpline</span>
            </div>
            <p class="text-xs text-on-surface-variant leading-relaxed">
              Experiencing connection drops or audio feedback? The Lotus IT team provides real-time support during active sessions.
            </p>
            <div class="pt-2 flex flex-col gap-2">
              <a href="https://wa.me/94775656700" target="_blank" class="w-full py-2.5 px-3 rounded-xl bg-tertiary-container text-tertiary-fixed font-bold text-xs flex items-center justify-center gap-2 no-underline">
                <span class="material-symbols-outlined text-base">chat</span>
                <span>Instant WhatsApp IT Support</span>
              </a>
            </div>
          </div>

        </div>

      </div>

    </div>
  `
})
export class LiveClassesComponent {
  auth = inject(AuthService);
  lms = inject(LmsService);

  activeTab: 'upcoming' | 'recordings' = 'upcoming';

  upcomingClasses: ScheduledClassItem[] = [
    {
      id: 'live-1',
      dateBadge: 'TOMORROW',
      timeBadge: '10:00',
      timeSubtext: 'AM SLST',
      trackBadge: 'Clinical Nursing Track',
      trackColor: 'bg-[#EFF4FF] text-primary border-[#DCE9FF]',
      roomBadge: 'Zoom Lab 02',
      title: 'Medical Vocabulary Drill: Hospital Ward Handover Protocols',
      description: 'Tutor: Frau Anke Klein • Case studies on ISBAR patient handover German syntax.'
    },
    {
      id: 'live-2',
      dateBadge: 'THU, OCT 24',
      timeBadge: '05:00',
      timeSubtext: 'PM SLST',
      trackBadge: 'Phonetics & Audio Lingua',
      trackColor: 'bg-[#FDF2F7] text-secondary border-[#FAD2E1]',
      roomBadge: 'Breakout Rooms',
      title: 'Phonetics Lab: Umlauts (ä, ö, ü) & Glottal Timing Clinic',
      description: 'Tutor: Herr Bastian Schiller • 1-on-1 audio pronunciation diagnostics.'
    },
    {
      id: 'live-3',
      dateBadge: 'SAT, OCT 26',
      timeBadge: '09:30',
      timeSubtext: 'AM SLST',
      trackBadge: 'Proctored Exam',
      trackColor: 'bg-rose-50 text-rose-700 border-rose-200',
      roomBadge: 'CEFR B1 Milestone',
      title: 'CEFR B1 Mid-Term Live Diagnostic Simulation & Oral Q&A',
      description: 'Lotus Examination Board • 180-min proctored live evaluation session.',
      isRegistered: true
    }
  ];

  recordings: RecordingItem[] = [
    {
      id: 'rec-1',
      duration: '1h 25m',
      moduleInfo: 'Module 05 • Conducted Oct 22, 2025',
      title: 'Modalverben & Sentence Bracket Mechanics (Satzklammer)',
      description: 'Includes AI-synced German/English transcripts and chalkboard notes.'
    },
    {
      id: 'rec-2',
      duration: '1h 10m',
      moduleInfo: 'Module 04 • Conducted Oct 19, 2025',
      title: 'Clinical Handover Terminology: Emergency Triage Dialogue',
      description: 'Case simulation recording with Herr Lukas Weber and student breakout pairs.'
    },
    {
      id: 'rec-3',
      duration: '45m',
      moduleInfo: 'Lab Clinic • Conducted Oct 16, 2025',
      title: 'Phonetic Masterclass: The German "R" and Uvular Fricatives',
      description: 'Acoustic waveform analysis and tongue placement exercises.'
    }
  ];

  joinLiveZoom(): void {
    window.open('https://zoom.us', '_blank');
  }

  openBrowserClient(): void {
    window.open('https://zoom.us', '_blank');
  }

  downloadHandout(): void {
    alert('Lesson Handout downloaded (PDF): Wechselpräpositionen_Clinical_Handover.pdf');
  }

  copyPasscode(): void {
    navigator.clipboard?.writeText('LOTUS25');
    alert('Zoom Passcode "LOTUS25" copied to clipboard!');
  }

  runDiagnostics(): void {
    alert('Hardware diagnostics passed: 18ms latency, zero packet loss, mic Realtek HD OK.');
  }

  addToCalendar(item: ScheduledClassItem): void {
    alert(`Added "${item.title}" to Google Calendar.`);
  }

  enterWaitingRoom(item: ScheduledClassItem): void {
    alert(`Entering virtual waiting room for "${item.title}". Host will admit you shortly.`);
  }

  playRecording(rec: RecordingItem): void {
    alert(`Launching lecture playback: "${rec.title}" (${rec.duration})`);
  }

  openTranscript(rec: RecordingItem): void {
    alert(`Opening synced transcript for "${rec.title}".`);
  }

  testMicSpeaker(): void {
    alert('Testing microphone input and sound output... Audio calibrated successfully.');
  }

  onImgErr(e: any): void {
    e.target.src = 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=600&q=80';
  }
}

export { LiveClassesComponent as LiveClassesPageComponent };
