import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PortalSidebarComponent } from './portal-sidebar.component';
import { PortalHeaderComponent } from './portal-header.component';

@Component({
  selector: 'app-portal-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, PortalSidebarComponent, PortalHeaderComponent],
  template: `
    <div class="flex h-screen w-screen overflow-hidden bg-surface font-sans text-on-surface antialiased">
      <!-- Portal Sidebar -->
      <app-portal-sidebar 
        [isOpen]="isSidebarMobileOpen" 
        (closeSidebar)="isSidebarMobileOpen = false"
      ></app-portal-sidebar>

      <!-- Main Content Plane -->
      <div class="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <app-portal-header 
          (toggleSidebar)="isSidebarMobileOpen = !isSidebarMobileOpen"
        ></app-portal-header>

        <main id="main-content" class="flex-1 overflow-y-auto bg-surface p-4 sm:p-6 lg:p-8" tabindex="-1">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class PortalLayoutComponent {
  isSidebarMobileOpen = false;
}
