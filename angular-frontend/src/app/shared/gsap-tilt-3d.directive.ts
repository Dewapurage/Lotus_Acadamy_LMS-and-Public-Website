import { Directive, ElementRef, HostListener, Input, OnInit, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';

@Directive({
  selector: '[appGsapTilt3D]',
  standalone: true
})
export class GsapTilt3dDirective implements OnInit, OnDestroy {
  private el = inject(ElementRef);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private prefersReducedMotion = false;

  @Input() maxTilt = 12; // Maximum tilt degrees
  @Input() scaleOnHover = 1.025; // Scale factor on hover

  ngOnInit() {
    if (!this.isBrowser) return;

    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.prefersReducedMotion) return;

    // Set initial 3D transform perspective
    gsap.set(this.el.nativeElement, {
      transformPerspective: 1000,
      transformStyle: 'preserve-3d'
    });
  }

  @HostListener('mousemove', ['$event'])
  onMouseMove(e: MouseEvent) {
    if (!this.isBrowser || this.prefersReducedMotion) return;

    const rect = this.el.nativeElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const tiltX = ((y - centerY) / centerY) * -this.maxTilt;
    const tiltY = ((x - centerX) / centerX) * this.maxTilt;

    gsap.to(this.el.nativeElement, {
      rotationX: tiltX,
      rotationY: tiltY,
      scale: this.scaleOnHover,
      duration: 0.25,
      ease: 'power1.out',
      overwrite: 'auto'
    });
  }

  @HostListener('mouseleave')
  onMouseLeave() {
    if (!this.isBrowser || this.prefersReducedMotion) return;

    gsap.to(this.el.nativeElement, {
      rotationX: 0,
      rotationY: 0,
      scale: 1,
      duration: 0.6,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }

  ngOnDestroy() {
    if (this.isBrowser) {
      gsap.killTweensOf(this.el.nativeElement);
    }
  }
}
