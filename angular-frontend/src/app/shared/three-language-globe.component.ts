import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, inject, PLATFORM_ID, NgZone } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';

@Component({
  selector: 'app-three-language-globe',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative w-full h-[340px] sm:h-[420px] lg:h-[480px] flex items-center justify-center overflow-hidden pointer-events-auto select-none">
      <!-- 3D Canvas Context -->
      <canvas #globeCanvas class="w-full h-full cursor-grab active:cursor-grabbing"></canvas>

      <!-- Soft Ambient Radial Glow behind globe -->
      <div class="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div class="w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-gradient-to-tr from-secondary/15 via-primary/10 to-lotus-pink/20 blur-3xl opacity-75"></div>
      </div>

      <!-- Floating 3D Language Badges in Orbit Overlay -->
      <div class="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div class="relative w-full max-w-lg h-full">
          <!-- German Node -->
          <div class="absolute top-[18%] left-[10%] sm:left-[15%] px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-slate-200/90 shadow-md text-xs font-bold text-primary flex items-center gap-1.5 animate-pulse">
            <span class="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>DE • Goethe B2</span>
          </div>

          <!-- Japanese Node -->
          <div class="absolute top-[28%] right-[8%] sm:right-[12%] px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-slate-200/90 shadow-md text-xs font-bold text-primary flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-red-500"></span>
            <span>JP • JLPT N2</span>
          </div>

          <!-- English Node -->
          <div class="absolute bottom-[22%] left-[12%] sm:left-[18%] px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-slate-200/90 shadow-md text-xs font-bold text-primary flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-blue-600"></span>
            <span>EN • IELTS 8.0</span>
          </div>

          <!-- French Node -->
          <div class="absolute bottom-[26%] right-[10%] sm:right-[16%] px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-slate-200/90 shadow-md text-xs font-bold text-primary flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-600"></span>
            <span>FR • DELF B2</span>
          </div>
        </div>
      </div>

      <!-- Interactive Micro-Hint -->
      <div class="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary/80 backdrop-blur-md text-white text-[10px] font-semibold tracking-wider uppercase pointer-events-none opacity-80">
        3D Interactive • Drag or Hover to Orbit
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class ThreeLanguageGlobeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('globeCanvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private platformId = inject(PLATFORM_ID);
  private ngZone = inject(NgZone);

  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private animId?: number;
  private globeGroup?: THREE.Group;
  private points?: THREE.Points;
  private ring1?: THREE.Line;
  private ring2?: THREE.Line;
  private resizeObserver?: ResizeObserver;

  private mouseX = 0;
  private mouseY = 0;
  private targetX = 0;
  private targetY = 0;
  private isDragging = false;
  private previousMousePosition = { x: 0, y: 0 };
  private prefersReducedMotion = false;

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;

    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Run 3D animation loop outside Angular zone to prevent change detection overhead
    this.ngZone.runOutsideAngular(() => {
      this.initThree();
    });
  }

  private initThree() {
    const canvas = this.canvasRef.nativeElement;
    const width = canvas.clientWidth || 400;
    const height = canvas.clientHeight || 400;

    // Scene
    this.scene = new THREE.Scene();

    // Camera
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.z = 240;

    // Renderer with high pixel ratio and antialiasing
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.globeGroup = new THREE.Group();
    this.scene.add(this.globeGroup);

    // 1. Generate Holographic Particle Sphere
    const particleCount = 1400;
    const radius = 68;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const primaryColor = new THREE.Color(0x051339); // Deep Navy
    const accentPink = new THREE.Color(0xb61362);   // Lotus Magenta
    const brightTeal = new THREE.Color(0x168a48);   // Emerald

    for (let i = 0; i < particleCount; i++) {
      // Golden Spiral Spherical distribution
      const phi = Math.acos(-1 + (2 * i) / particleCount);
      const theta = Math.sqrt(particleCount * Math.PI) * phi;

      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Color gradation
      const colorMix = Math.random();
      const mixedColor = new THREE.Color();
      if (colorMix < 0.5) {
        mixedColor.lerpColors(primaryColor, accentPink, Math.random());
      } else {
        mixedColor.lerpColors(accentPink, brightTeal, Math.random());
      }

      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 2.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.NormalBlending
    });

    this.points = new THREE.Points(geometry, material);
    this.globeGroup.add(this.points);

    // 2. Add Floating 3D Orbital Rings (Latitude & Tilted Orbits)
    const ringGeo1 = new THREE.BufferGeometry();
    const ringPoints1: THREE.Vector3[] = [];
    const ringRadius1 = 82;
    for (let i = 0; i <= 64; i++) {
      const angle = (i / 64) * Math.PI * 2;
      ringPoints1.push(new THREE.Vector3(Math.cos(angle) * ringRadius1, Math.sin(angle) * ringRadius1, 0));
    }
    ringGeo1.setFromPoints(ringPoints1);
    const ringMat1 = new THREE.LineBasicMaterial({
      color: 0xb61362,
      transparent: true,
      opacity: 0.4
    });
    this.ring1 = new THREE.Line(ringGeo1, ringMat1);
    this.ring1.rotation.x = Math.PI / 3;
    this.globeGroup.add(this.ring1);

    const ringGeo2 = new THREE.BufferGeometry();
    const ringPoints2: THREE.Vector3[] = [];
    const ringRadius2 = 76;
    for (let i = 0; i <= 64; i++) {
      const angle = (i / 64) * Math.PI * 2;
      ringPoints2.push(new THREE.Vector3(Math.cos(angle) * ringRadius2, 0, Math.sin(angle) * ringRadius2));
    }
    ringGeo2.setFromPoints(ringPoints2);
    const ringMat2 = new THREE.LineBasicMaterial({
      color: 0x051339,
      transparent: true,
      opacity: 0.35
    });
    this.ring2 = new THREE.Line(ringGeo2, ringMat2);
    this.ring2.rotation.z = Math.PI / 6;
    this.globeGroup.add(this.ring2);

    // Mouse Listeners
    canvas.addEventListener('mousemove', this.onMouseMove);
    canvas.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    canvas.addEventListener('mouseleave', this.onMouseLeave);

    // Resize observer
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(canvas);

    // Start Render Loop
    this.animate();
  }

  private onMouseMove = (e: MouseEvent) => {
    if (this.isDragging) {
      const deltaX = e.clientX - this.previousMousePosition.x;
      const deltaY = e.clientY - this.previousMousePosition.y;

      if (this.globeGroup) {
        this.globeGroup.rotation.y += deltaX * 0.008;
        this.globeGroup.rotation.x += deltaY * 0.008;
      }

      this.previousMousePosition = { x: e.clientX, y: e.clientY };
    } else {
      const rect = this.canvasRef.nativeElement.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      this.targetX = x * 0.35;
      this.targetY = y * 0.25;
    }
  };

  private onMouseDown = (e: MouseEvent) => {
    this.isDragging = true;
    this.previousMousePosition = { x: e.clientX, y: e.clientY };
  };

  private onMouseUp = () => {
    this.isDragging = false;
  };

  private onMouseLeave = () => {
    this.targetX = 0;
    this.targetY = 0;
  };

  private onResize() {
    if (!this.canvasRef || !this.renderer || !this.camera) return;
    const canvas = this.canvasRef.nativeElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private animate = () => {
    this.animId = requestAnimationFrame(this.animate);

    if (!this.globeGroup || !this.renderer || !this.scene || !this.camera) return;

    if (!this.prefersReducedMotion) {
      // Idle Rotation
      if (!this.isDragging) {
        this.globeGroup.rotation.y += 0.0035;
      }

      // Smooth inertia towards mouse tilt
      this.mouseX += (this.targetX - this.mouseX) * 0.05;
      this.mouseY += (this.targetY - this.mouseY) * 0.05;

      this.globeGroup.rotation.x = this.mouseY + 0.15;
      this.globeGroup.rotation.z = -this.mouseX * 0.2;

      // Orbit the rings in counter-directions
      if (this.ring1) this.ring1.rotation.z += 0.004;
      if (this.ring2) this.ring2.rotation.y -= 0.003;
    }

    this.renderer.render(this.scene, this.camera);
  };

  ngOnDestroy() {
    if (this.animId) cancelAnimationFrame(this.animId);

    if (this.canvasRef?.nativeElement) {
      const canvas = this.canvasRef.nativeElement;
      canvas.removeEventListener('mousemove', this.onMouseMove);
      canvas.removeEventListener('mousedown', this.onMouseDown);
      window.removeEventListener('mouseup', this.onMouseUp);
      canvas.removeEventListener('mouseleave', this.onMouseLeave);
    }

    this.resizeObserver?.disconnect();

    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}
