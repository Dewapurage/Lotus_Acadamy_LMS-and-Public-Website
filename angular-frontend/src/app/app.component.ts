import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { filter } from 'rxjs';
import { PublicNavbarComponent } from './public/public-navbar.component';
import { PublicFooterComponent } from './public/public-footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    PublicNavbarComponent,
    PublicFooterComponent
  ],
  template: `
    <div class="app-root-shell">
      <!-- WCAG 2.2 Accessible Skip Link for Keyboard Navigation -->
      <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[99999] focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-lg focus:shadow-xl focus:ring-2 focus:ring-secondary focus:font-bold focus:text-sm transition-transform">
        Skip to main content
      </a>

      @if (isPortalRoute) {
        <!-- PORTAL LAYOUT: handled inside PortalLayoutComponent -->
        <router-outlet></router-outlet>
      } @else {
        <!-- PUBLIC WEBSITE LAYOUT -->
        <div class="public-website-shell">
          @if (!isAuthRoute) {
            <app-public-navbar></app-public-navbar>
          }

          <main id="main-content" class="public-main-content" tabindex="-1">
            <router-outlet></router-outlet>
          </main>

          @if (!isAuthRoute) {
            <app-public-footer></app-public-footer>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .app-root-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background-color: #f8f9ff;
      color: #0b1c30;
    }
    .public-website-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .public-main-content {
      flex: 1;
    }
  `]
})
export class AppComponent {
  router = inject(Router);

  isPortalRoute = false;
  isAuthRoute = false;

  constructor() {
    this.updateRouteFlags(this.router.url);

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.updateRouteFlags(event.urlAfterRedirects || event.url);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
  }

  private updateRouteFlags(url: string): void {
    const cleanUrl = url.split('?')[0];
    this.isPortalRoute = cleanUrl.startsWith('/portal');
    this.isAuthRoute = cleanUrl === '/login' || cleanUrl === '/register';
  }
}
