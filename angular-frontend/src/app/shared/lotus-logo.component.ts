import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-lotus-logo',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <a [routerLink]="linkTo" class="flex items-center gap-3.5 group select-none text-left no-underline" [class.compact]="compact">
      <div class="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white flex items-center justify-center p-0.5 shadow-xs border border-slate-200 overflow-hidden group-hover:scale-105 transition-all shrink-0">
        <img
          src="/assets/images/lotus-crest.png"
          alt="Lotus Academy Official Crest"
          class="w-full h-full object-contain"
          (error)="hasImageError = true"
          *ngIf="!hasImageError"
        />
        <!-- Fallback SVG Emblem if image is not yet loaded -->
        <svg *ngIf="hasImageError" viewBox="0 0 40 40" class="w-full h-full" fill="none">
          <circle cx="20" cy="20" r="18" fill="#051339"/>
          <path d="M20 10C20 10 24 18 24 23C24 26 22 28 20 28C18 28 16 26 16 23C16 18 20 10 20 10Z" fill="#DE3A80"/>
          <path d="M20 16C23 18 29 20 28 25C27.5 27.5 24.5 28 22 27C21 26.5 20 24 20 24" fill="#8FF9AA" opacity="0.9"/>
          <path d="M20 16C17 18 11 20 12 25C12.5 27.5 15.5 28 18 27C19 26.5 20 24 20 24" fill="#B9C5F4" opacity="0.9"/>
        </svg>
      </div>

      <div *ngIf="!iconOnly" class="flex flex-col">
        <span class="text-base sm:text-lg font-extrabold tracking-tight text-primary leading-tight font-sans">LOTUS ACADEMY</span>
        <span class="text-[10px] sm:text-[11px] font-bold text-secondary tracking-widest uppercase leading-none mt-0.5">International Languages</span>
      </div>
    </a>
  `
})
export class LotusLogoComponent {
  @Input() linkTo: string = '/';
  @Input() compact: boolean = false;
  @Input() iconOnly: boolean = false;
  hasImageError: boolean = false;
}
