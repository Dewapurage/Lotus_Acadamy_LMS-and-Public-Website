import { Injectable } from '@angular/core';
import {
  INITIAL_USERS,
  INITIAL_STUDENT_PROFILE,
  INITIAL_LANGUAGES,
  INITIAL_COURSES,
  INITIAL_MODULES,
  INITIAL_CLASSES,
  INITIAL_SCHEDULE_EVENTS,
  INITIAL_ASSIGNMENTS,
  INITIAL_SUBMISSIONS,
  INITIAL_QUIZZES,
  INITIAL_ATTENDANCE,
  INITIAL_CERTIFICATES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_SITE_SETTINGS,
  INITIAL_PAGE_BLOCKS,
  INITIAL_GALLERY,
  INITIAL_AUDIT_LOGS,
  INITIAL_TEACHERS
} from '../data/initialData';

import { User, StudentProfile } from '../types/auth';
import {
  Language,
  Lecturer,
  Course,
  CourseModule,
  ClassCohort,
  ScheduleEvent,
  Assignment,
  AssignmentSubmission,
  Quiz,
  AttendanceRecord,
  Certificate,
  Announcement,
  BatchMaterial,
  QuizAttempt
} from '../types/academic';
import { PageBlock, SiteSettings, GalleryItem, AuditLogItem } from '../types/cms';

export const STORAGE_KEYS = {
  USERS: 'lotus_users',
  STUDENT_PROFILE: 'lotus_student_profile',
  CURRENT_USER_ID: 'lotus_current_user_id',
  LANGUAGES: 'lotus_languages',
  COURSES: 'lotus_courses',
  MODULES: 'lotus_modules',
  CLASSES: 'lotus_classes',
  SCHEDULE: 'lotus_schedule',
  ASSIGNMENTS: 'lotus_assignments',
  SUBMISSIONS: 'lotus_submissions',
  QUIZZES: 'lotus_quizzes',
  QUIZ_ATTEMPTS: 'lotus_quiz_attempts',
  MATERIALS: 'lotus_materials',
  ATTENDANCE: 'lotus_attendance',
  CERTIFICATES: 'lotus_certificates',
  ANNOUNCEMENTS: 'lotus_announcements',
  SITE_SETTINGS: 'lotus_site_settings',
  PAGE_BLOCKS: 'lotus_page_blocks',
  GALLERY: 'lotus_gallery',
  AUDIT_LOGS: 'lotus_audit_logs',
  TEACHERS: 'lotus_teachers',
};

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private getItem<T>(key: string, defaultValue: T): T {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return defaultValue;
      }
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (err) {
      console.error(`Error reading ${key} from storage:`, err);
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (err) {
      console.error(`Error writing ${key} to storage:`, err);
    }
  }

  getCurrentUserId(): string {
    return this.getItem(STORAGE_KEYS.CURRENT_USER_ID, '');
  }

  setCurrentUserId(id: string): void {
    this.setItem(STORAGE_KEYS.CURRENT_USER_ID, id);
  }

  getUsers(): User[] {
    return this.getItem(STORAGE_KEYS.USERS, INITIAL_USERS);
  }

  saveUsers(users: User[]): void {
    this.setItem(STORAGE_KEYS.USERS, users);
  }

  addUser(user: User): void {
    const users = this.getUsers();
    users.push(user);
    this.saveUsers(users);
  }

  updateUser(id: string, updates: Partial<User>): void {
    const users = this.getUsers().map((u) => (u.id === id ? { ...u, ...updates } : u));
    this.saveUsers(users);
  }

  getStudentProfile(): StudentProfile {
    return this.getItem(STORAGE_KEYS.STUDENT_PROFILE, INITIAL_STUDENT_PROFILE);
  }

  saveStudentProfile(profile: StudentProfile): void {
    this.setItem(STORAGE_KEYS.STUDENT_PROFILE, profile);
  }

  getLanguages(): Language[] {
    return this.getItem(STORAGE_KEYS.LANGUAGES, []);
  }

  saveLanguages(languages: Language[]): void {
    this.setItem(STORAGE_KEYS.LANGUAGES, languages);
  }

  getCourses(): Course[] {
    return this.getItem(STORAGE_KEYS.COURSES, []);
  }

  saveCourses(courses: Course[]): void {
    this.setItem(STORAGE_KEYS.COURSES, courses);
  }

  addCourse(course: Course): void {
    const courses = this.getCourses();
    courses.push(course);
    this.saveCourses(courses);
  }

  updateCourse(id: string, updates: Partial<Course>): void {
    const courses = this.getCourses().map((c) => (c.id === id ? { ...c, ...updates } : c));
    this.saveCourses(courses);
  }

  getModules(): CourseModule[] {
    return this.getItem(STORAGE_KEYS.MODULES, []);
  }

  saveModules(modules: CourseModule[]): void {
    this.setItem(STORAGE_KEYS.MODULES, modules);
  }

  getClasses(): ClassCohort[] {
    return this.getItem(STORAGE_KEYS.CLASSES, []);
  }

  saveClasses(classes: ClassCohort[]): void {
    this.setItem(STORAGE_KEYS.CLASSES, classes);
  }

  getScheduleEvents(): ScheduleEvent[] {
    return this.getItem(STORAGE_KEYS.SCHEDULE, []);
  }

  saveScheduleEvents(events: ScheduleEvent[]): void {
    this.setItem(STORAGE_KEYS.SCHEDULE, events);
  }

  getAssignments(): Assignment[] {
    return this.getItem(STORAGE_KEYS.ASSIGNMENTS, []);
  }

  saveAssignments(assignments: Assignment[]): void {
    this.setItem(STORAGE_KEYS.ASSIGNMENTS, assignments);
  }

  getSubmissions(): AssignmentSubmission[] {
    return this.getItem(STORAGE_KEYS.SUBMISSIONS, []);
  }

  saveSubmissions(submissions: AssignmentSubmission[]): void {
    this.setItem(STORAGE_KEYS.SUBMISSIONS, submissions);
  }

  addSubmission(submission: AssignmentSubmission): void {
    const submissions = this.getSubmissions();
    const existingIndex = submissions.findIndex(
      (s) => s.assignmentId === submission.assignmentId && s.studentId === submission.studentId
    );
    if (existingIndex >= 0) {
      submissions[existingIndex] = submission;
    } else {
      submissions.unshift(submission);
    }
    this.saveSubmissions(submissions);
  }

  getQuizzes(): Quiz[] {
    return this.getItem(STORAGE_KEYS.QUIZZES, []);
  }

  getAttendance(): AttendanceRecord[] {
    return this.getItem(STORAGE_KEYS.ATTENDANCE, []);
  }

  saveAttendance(attendance: AttendanceRecord[]): void {
    this.setItem(STORAGE_KEYS.ATTENDANCE, attendance);
  }

  getCertificates(): Certificate[] {
    return this.getItem(STORAGE_KEYS.CERTIFICATES, []);
  }

  saveCertificates(certificates: Certificate[]): void {
    this.setItem(STORAGE_KEYS.CERTIFICATES, certificates);
  }

  getAnnouncements(): Announcement[] {
    return this.getItem(STORAGE_KEYS.ANNOUNCEMENTS, []);
  }

  saveAnnouncements(announcements: Announcement[]): void {
    this.setItem(STORAGE_KEYS.ANNOUNCEMENTS, announcements);
  }

  getSiteSettings(): SiteSettings {
    return this.getItem(STORAGE_KEYS.SITE_SETTINGS, INITIAL_SITE_SETTINGS);
  }

  saveSiteSettings(settings: SiteSettings): void {
    this.setItem(STORAGE_KEYS.SITE_SETTINGS, settings);
  }

  getPageBlocks(): PageBlock[] {
    return this.getItem(STORAGE_KEYS.PAGE_BLOCKS, INITIAL_PAGE_BLOCKS);
  }

  savePageBlocks(blocks: PageBlock[]): void {
    this.setItem(STORAGE_KEYS.PAGE_BLOCKS, blocks);
  }

  getGallery(): GalleryItem[] {
    return this.getItem(STORAGE_KEYS.GALLERY, INITIAL_GALLERY);
  }

  saveGallery(items: GalleryItem[]): void {
    this.setItem(STORAGE_KEYS.GALLERY, items);
  }

  getAuditLogs(): AuditLogItem[] {
    return this.getItem(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
  }

  addAuditLog(action: string, entity: string, entityId: string, details: string, user?: User | null): void {
    const logs = this.getAuditLogs();
    const newLog: AuditLogItem = {
      id: `log-${Date.now()}`,
      userId: user?.id || 'sys-admin',
      userName: user?.name || 'Administrator',
      role: user?.role || 'admin',
      action,
      entity,
      entityId,
      details,
      timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    this.setItem(STORAGE_KEYS.AUDIT_LOGS, logs.slice(0, 100));
  }

  saveAuditLogs(logs: AuditLogItem[]): void {
    this.setItem(STORAGE_KEYS.AUDIT_LOGS, logs);
  }

  saveSchedule(events: ScheduleEvent[]): void {
    this.saveScheduleEvents(events);
  }

  saveQuizzes(quizzes: Quiz[]): void {
    this.setItem(STORAGE_KEYS.QUIZZES, quizzes);
  }

  getQuizAttempts(): QuizAttempt[] {
    return this.getItem(STORAGE_KEYS.QUIZ_ATTEMPTS, []);
  }

  saveQuizAttempts(attempts: QuizAttempt[]): void {
    this.setItem(STORAGE_KEYS.QUIZ_ATTEMPTS, attempts);
  }

  getMaterials(): BatchMaterial[] {
    return this.getItem(STORAGE_KEYS.MATERIALS, []);
  }

  saveMaterials(materials: BatchMaterial[]): void {
    this.setItem(STORAGE_KEYS.MATERIALS, materials);
  }

  getTeachers(): Lecturer[] {
    return this.getItem(STORAGE_KEYS.TEACHERS, []);
  }

  saveTeachers(teachers: Lecturer[]): void {
    this.setItem(STORAGE_KEYS.TEACHERS, teachers);
  }

  resetToInitial(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.clear();
    }
  }
}
