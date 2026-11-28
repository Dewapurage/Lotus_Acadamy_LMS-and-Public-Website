# Lotus Academy LMS & International Language School - Angular Frontend

A modern, enterprise-grade **Angular 19** frontend application for **Lotus Academy LMS & Language School** (No. 188, Welipenna Road, Aluthgama, Sri Lanka).

---

## 🌟 Key Architectural Features

- **Angular 19 Standalone Architecture**: Built with standalone components, modern control flow (`@if`, `@for`, `@switch`), and fine-grained reactive state using **Angular Signals** (`signal`, `computed`).
- **Comprehensive RBAC Portals**:
  - 🎓 **Student Portal**: Dashboard with real-time 80% attendance policy gauge, interactive Lesson Player with Phonetics Speech Lab, Zoom Live Class integration, Homework submissions, Practice Quizzes, and Verified Digital Certificates.
  - 👨‍🏫 **Teacher Portal**: Faculty dashboard, Class cohort management, Homework submission grading queue with rubrics, and Attendance registers.
  - 🏛️ **Admin Portal**: Executive oversight, Student directory with filtering, Faculty assignments, Course catalog management, Enrollment approvals, 80% attendance verification certificate generator, and Live audit log stream.
  - 👨‍👩‍👧 **Parent Portal**: Ward academic progress, attendance compliance tracking, and tuition fee clearance ledger.
- **Floating Quick Role Switcher**: Instant evaluation widget (bottom-right) allowing 1-click switching between **Student**, **Teacher**, **Admin**, **Parent**, and **Guest** across all views.
- **Design System & Aesthetics**:
  - Bespoke dark neon palette (`#0a0d14`, `#ff2e7e` Lotus Pink, `#4338ca` Indigo, `#10b981` Emerald).
  - Modern typography powered by Google Fonts (*Plus Jakarta Sans*, *Outfit*, and *Inter*).
  - Material Symbols Outlined icons.
  - Glassmorphic navigation headers, card glow borders, and animated soundwaves in the speech laboratory.

---

## 🚀 Getting Started

### 1. Running the Angular Application

From the root project directory:
```bash
npm run dev:angular
```
Or directly from `angular-frontend/`:
```bash
cd angular-frontend
node ./node_modules/@angular/cli/bin/ng.js serve --port 4200
```
Open **[http://localhost:4200](http://localhost:4200)** in your browser.

### 2. Building for Production

From the root directory:
```bash
npm run build:angular
```
Or inside `angular-frontend/`:
```bash
node ./node_modules/@angular/cli/bin/ng.js build
```
Production assets are output to `angular-frontend/dist/angular-frontend/`.

---

## 🗺️ Application Routes

### Public Website
- `/` - Academy Home Page (Hero, Speech Lab preview, stats, language tracks)
- `/languages` - Language Tracks (Japanese JLPT, German Goethe, Korean TOPIK, French DELF, Italian CILS, Chinese HSK, English IELTS, Russian TORFL)
- `/courses` - Course Prospectus & Filterable Catalog
- `/faculty` - Native & Certified Faculty Directory
- `/about` - About Lotus Academy, Accreditations & Location (Aluthgama)
- `/gallery` - Academy Life & Cultural Immersion Gallery
- `/contact` - Inquiries, Map Coordinates, and Academy Hotlines

### Authentication & Admission
- `/login` - Portal Login with 1-click test persona autofill
- `/register` - 3-step Student Admission Wizard with instant Matriculation ID generation

### Role-Based Portals (Guarded by `authGuard` & `roleGuard`)
- `/portal/student` - Student Dashboard (80% attendance gauge, upcoming lectures)
- `/portal/student/courses` - Enrolled Courses & Modules
- `/portal/student/lesson` - Interactive Lesson Player with Audio Speech Studio
- `/portal/student/live` - Live Zoom Classroom Schedule
- `/portal/student/assignments` - Academic Assignments & Submissions
- `/portal/student/quizzes` - Timed Practice Quizzes
- `/portal/student/attendance` - Full Attendance Ledger & Excuse Applications
- `/portal/student/certificates` - Verified Digital Certificates
- `/portal/teacher` - Faculty Lecturer Dashboard & Cohort Schedule
- `/portal/teacher/classes` - Active Class Cohorts
- `/portal/teacher/assignments` - Assignment Grading Queue & Marks Awarding
- `/portal/teacher/attendance` - Roll Call & Attendance Marking
- `/portal/admin` - Executive Academic Admin Console
- `/portal/admin/students` - Student Directory
- `/portal/admin/teachers` - Faculty Management
- `/portal/admin/courses` - Course Catalog Manager
- `/portal/admin/classes` - Class Cohorts
- `/portal/admin/enrollments` - Admissions & Intake Approvals
- `/portal/admin/certificates` - 80% Attendance Audit & Certificate Issuance Engine
- `/portal/admin/reports` - Academic Analytics Reports
- `/portal/admin/cms` - Noticeboard & Bursar Settings
- `/portal/parent` - Ward Progress, Attendance, and Tuition Statement
