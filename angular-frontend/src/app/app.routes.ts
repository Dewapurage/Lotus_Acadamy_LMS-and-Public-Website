import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

// Public Pages
import { HomePageComponent } from './public/home-page.component';
import { LanguagesPageComponent } from './public/languages-page.component';
import { CoursesPageComponent } from './public/courses-page.component';
import { AboutPageComponent } from './public/about-page.component';
import { LecturersPageComponent } from './public/lecturers-page.component';
import { GalleryPageComponent } from './public/gallery-page.component';
import { ContactPageComponent } from './public/contact-page.component';

// Auth Pages
import { LoginPageComponent } from './auth/login-page.component';
import { RegisterPageComponent } from './auth/register-page.component';

// Shared Pages
import { AccessDeniedComponent } from './shared/access-denied.component';
import { NotFoundComponent } from './shared/not-found.component';

// Portal Layout & Child Pages
import { PortalLayoutComponent } from './portal/layout/portal-layout.component';
import { StudentDashboardComponent } from './portal/student/student-dashboard.component';
import { StudentCoursesPageComponent } from './portal/student/student-courses.component';
import { LessonPlayerPageComponent } from './portal/student/lesson-player.component';
import { LiveClassesPageComponent } from './portal/student/live-classes.component';
import { StudentAssignmentsPageComponent } from './portal/student/student-assignments.component';
import { StudentQuizzesPageComponent } from './portal/student/student-quizzes.component';
import { StudentAttendancePageComponent } from './portal/student/student-attendance.component';
import { StudentCertificatesPageComponent } from './portal/student/student-certificates.component';

import { TeacherDashboardComponent } from './portal/teacher/teacher-dashboard.component';
import { TeacherClassesPageComponent } from './portal/teacher/teacher-classes.component';
import { TeacherQuizzesPageComponent } from './portal/teacher/teacher-quizzes.component';
import { TeacherAssignmentsPageComponent } from './portal/teacher/teacher-assignments.component';
import { TeacherAttendancePageComponent } from './portal/teacher/teacher-attendance.component';

import { AdminDashboardComponent } from './portal/admin/admin-dashboard.component';
import { AdminStudentsPageComponent } from './portal/admin/admin-students.component';
import { AdminTeachersPageComponent } from './portal/admin/admin-teachers.component';
import { AdminCoursesPageComponent } from './portal/admin/admin-courses.component';
import { AdminClassesPageComponent } from './portal/admin/admin-classes.component';
import { AdminEnrollmentsPageComponent } from './portal/admin/admin-enrollments.component';
import { AdminCertificatesPageComponent } from './portal/admin/admin-certificates.component';
import { AdminReportsPageComponent } from './portal/admin/admin-reports.component';
import { AdminCmsPageComponent } from './portal/admin/admin-cms.component';

import { ParentDashboardComponent } from './portal/parent/parent-dashboard.component';

export const routes: Routes = [
  // Public Website Routes
  { path: '', component: HomePageComponent },
  { path: 'languages', component: LanguagesPageComponent },
  { path: 'courses', component: LanguagesPageComponent },
  { path: 'about', component: AboutPageComponent },
  { path: 'faculty', component: LecturersPageComponent },
  { path: 'lecturers', component: LecturersPageComponent },
  { path: 'gallery', component: GalleryPageComponent },
  { path: 'contact', component: ContactPageComponent },

  // Authentication Routes
  { path: 'login', component: LoginPageComponent },
  { path: 'register', component: RegisterPageComponent },
  { path: 'access-denied', component: AccessDeniedComponent },

  // Portal Shell & Subroutes (Protected by RBAC Guards)
  {
    path: 'portal',
    component: PortalLayoutComponent,
    canActivate: [authGuard],
    children: [
      // Student Routes
      { path: 'student', component: StudentDashboardComponent, canActivate: [roleGuard(['student'])] },
      { path: 'student/courses', component: StudentCoursesPageComponent, canActivate: [roleGuard(['student'])] },
      { path: 'student/lesson', component: LessonPlayerPageComponent, canActivate: [roleGuard(['student'])] },
      { path: 'student/live', component: LiveClassesPageComponent, canActivate: [roleGuard(['student'])] },
      { path: 'student/live-classes', redirectTo: 'student/live' },
      { path: 'student/assignments', component: StudentAssignmentsPageComponent, canActivate: [roleGuard(['student'])] },
      { path: 'student/quizzes', component: StudentQuizzesPageComponent, canActivate: [roleGuard(['student'])] },
      { path: 'student/attendance', component: StudentAttendancePageComponent, canActivate: [roleGuard(['student'])] },
      { path: 'student/certificates', component: StudentCertificatesPageComponent, canActivate: [roleGuard(['student'])] },

      // Teacher Routes
      { path: 'teacher', component: TeacherDashboardComponent, canActivate: [roleGuard(['teacher'])] },
      { path: 'teacher/classes', component: TeacherClassesPageComponent, canActivate: [roleGuard(['teacher'])] },
      { path: 'teacher/quizzes', component: TeacherQuizzesPageComponent, canActivate: [roleGuard(['teacher'])] },
      { path: 'teacher/assignments', component: TeacherAssignmentsPageComponent, canActivate: [roleGuard(['teacher'])] },
      { path: 'teacher/attendance', component: TeacherAttendancePageComponent, canActivate: [roleGuard(['teacher'])] },

      // Admin Routes
      { path: 'admin', component: AdminDashboardComponent, canActivate: [roleGuard(['admin'])] },
      { path: 'admin/students', component: AdminStudentsPageComponent, canActivate: [roleGuard(['admin'])] },
      { path: 'admin/teachers', component: AdminTeachersPageComponent, canActivate: [roleGuard(['admin'])] },
      { path: 'admin/courses', component: AdminCoursesPageComponent, canActivate: [roleGuard(['admin'])] },
      { path: 'admin/classes', component: AdminClassesPageComponent, canActivate: [roleGuard(['admin'])] },
      { path: 'admin/enrollments', component: AdminEnrollmentsPageComponent, canActivate: [roleGuard(['admin'])] },
      { path: 'admin/certificates', component: AdminCertificatesPageComponent, canActivate: [roleGuard(['admin'])] },
      { path: 'admin/reports', component: AdminReportsPageComponent, canActivate: [roleGuard(['admin'])] },
      { path: 'admin/cms', component: AdminCmsPageComponent, canActivate: [roleGuard(['admin'])] },

      // Parent Route
      { path: 'parent', component: ParentDashboardComponent, canActivate: [roleGuard(['parent'])] },

      // Redirect empty /portal to role home
      { path: '', redirectTo: 'student', pathMatch: 'full' }
    ]
  },

  // 404 Wildcard
  { path: '**', component: NotFoundComponent }
];
