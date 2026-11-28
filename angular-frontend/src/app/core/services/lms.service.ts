import { Injectable, signal, computed, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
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
  QuizAttempt,
  BatchMaterial,
  RegistrationApplication,
  AttendanceRecord,
  Certificate,
  Announcement,
  StudentProgressResponse
} from '../types/academic';
import { PageBlock, SiteSettings, GalleryItem, AuditLogItem } from '../types/cms';
import { StorageService } from './storage.service';
import { AuthService } from './auth.service';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class LmsService {
  private storage = inject(StorageService);
  private auth = inject(AuthService);
  private api = inject(ApiService);

  readonly languages = signal<Language[]>([]);
  readonly courses = signal<Course[]>([]);
  readonly modules = signal<CourseModule[]>([]);
  readonly courseModules = this.modules;
  readonly classes = signal<ClassCohort[]>([]);
  readonly scheduleEvents = signal<ScheduleEvent[]>([]);
  readonly assignments = signal<Assignment[]>([]);
  readonly submissions = signal<AssignmentSubmission[]>([]);
  readonly quizzes = signal<Quiz[]>([]);
  readonly quizAttempts = signal<QuizAttempt[]>([]);
  readonly materials = signal<BatchMaterial[]>([]);
  readonly registrations = signal<RegistrationApplication[]>([]);
  readonly attendanceRecords = signal<AttendanceRecord[]>([]);
  readonly certificates = signal<Certificate[]>([]);
  readonly announcements = signal<Announcement[]>([]);
  readonly siteSettings = signal<SiteSettings>(this.storage.getSiteSettings());
  readonly pageBlocks = signal<PageBlock[]>([]);
  readonly galleryItems = signal<GalleryItem[]>([]);
  readonly auditLogs = signal<AuditLogItem[]>([]);
  readonly teachers = signal<Lecturer[]>(this.storage.getTeachers());
  readonly studentProgress = signal<StudentProgressResponse | null>(null);

  readonly currentStudentAttendanceSummary = computed(() => {
    const user = this.auth.currentUser();
    if (!user) return { total: 0, present: 0, late: 0, excused: 0, absent: 0, percentage: 0, compliant: false };
    const records = this.attendanceRecords().filter((r) => r.studentId === user.id || r.studentId === user.studentId);
    const total = records.length;
    const present = records.filter((r) => r.status === 'present').length;
    const late = records.filter((r) => r.status === 'late').length;
    const excused = records.filter((r) => r.status === 'excused').length;
    const absent = records.filter((r) => r.status === 'absent').length;
    const attended = present + late;
    const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;
    return {
      total,
      present,
      late,
      excused,
      absent,
      percentage,
      compliant: total > 0 && percentage >= 80,
    };
  });

  constructor() {
    this.refreshAll();
    setTimeout(() => this.syncAllWithBackend(), 0);
  }

  refreshAll(): void {
    // Instant local memory/storage load
    this.languages.set(this.storage.getLanguages());
    this.courses.set(this.storage.getCourses());
    this.modules.set(this.storage.getModules());
    this.classes.set(this.storage.getClasses());
    this.scheduleEvents.set(this.storage.getScheduleEvents());
    this.assignments.set(this.storage.getAssignments());
    this.submissions.set(this.storage.getSubmissions());
    this.quizzes.set(this.storage.getQuizzes());
    this.quizAttempts.set(this.storage.getQuizAttempts());
    this.materials.set(this.storage.getMaterials());
    this.attendanceRecords.set(this.storage.getAttendance());
    this.certificates.set(this.storage.getCertificates());
    this.announcements.set(this.storage.getAnnouncements());
    this.siteSettings.set(this.storage.getSiteSettings());
    this.pageBlocks.set(this.storage.getPageBlocks());
    this.galleryItems.set(this.storage.getGallery());
    this.auditLogs.set(this.storage.getAuditLogs());
    this.teachers.set(this.storage.getTeachers());
  }

  loadCatalogFromDb(): void {
    this.api.getLanguages().subscribe({
      next: (langs) => {
        if (Array.isArray(langs)) {
          this.languages.set(langs);
          this.storage.saveLanguages(langs);
        }
      },
      error: (err) => console.warn('Could not load languages from DB:', err?.message)
    });

    this.api.getCourses().subscribe({
      next: (courses) => {
        if (Array.isArray(courses)) {
          this.courses.set(courses);
          this.storage.saveCourses(courses);
        }
      },
      error: (err) => console.warn('Could not load courses from DB:', err?.message)
    });

    this.api.getClasses().subscribe({
      next: (classes) => {
        if (Array.isArray(classes)) {
          this.classes.set(classes);
          this.storage.saveClasses(classes);
        }
      },
      error: (err) => console.warn('Could not load classes from DB:', err?.message)
    });
  }

  syncAllWithBackend(): void {
    // Synchronize full state from backend database via REST endpoints
    this.api.getCourses().subscribe({
      next: (courses) => {
        if (Array.isArray(courses)) {
          this.courses.set(courses);
          this.storage.saveCourses(courses);
        }
      },
      error: (err) => console.warn('Could not sync courses from backend:', err.message)
    });

    this.api.getLanguages().subscribe({
      next: (langs) => {
        if (Array.isArray(langs)) {
          this.languages.set(langs);
          this.storage.saveLanguages(langs);
        }
      },
      error: (err) => console.warn('Could not sync languages from backend:', err.message)
    });

    this.api.getModules().subscribe({
      next: (mods) => {
        if (Array.isArray(mods)) {
          this.modules.set(mods);
          this.storage.saveModules(mods);
        }
      },
      error: (err) => console.warn('Could not sync modules from backend:', err.message)
    });

    this.api.getClasses().subscribe({
      next: (classes) => {
        if (Array.isArray(classes)) {
          this.classes.set(classes);
          this.storage.saveClasses(classes);
        }
      },
      error: (err) => console.warn('Could not sync classes from backend:', err.message)
    });

    this.api.getSchedule().subscribe({
      next: (events) => {
        if (Array.isArray(events)) {
          this.scheduleEvents.set(events);
          this.storage.saveSchedule(events);
        }
      },
      error: (err) => console.warn('Could not sync schedule from backend:', err.message)
    });

    this.api.getAssignments().subscribe({
      next: (asgs) => {
        if (Array.isArray(asgs)) {
          this.assignments.set(asgs);
          this.storage.saveAssignments(asgs);
        }
      },
      error: (err) => {
        if (err?.status === 401) {
          this.assignments.set([]);
          this.storage.saveAssignments([]);
        } else {
          console.warn('Could not sync assignments from backend:', err.message);
        }
      }
    });

    this.api.getSubmissions().subscribe({
      next: (subs) => {
        if (Array.isArray(subs)) {
          this.submissions.set(subs);
          this.storage.saveSubmissions(subs);
        }
      },
      error: (err) => {
        if (err?.status === 401) {
          this.submissions.set([]);
          this.storage.saveSubmissions([]);
        } else {
          console.warn('Could not sync submissions from backend:', err.message);
        }
      }
    });

    this.api.getAttendance().subscribe({
      next: (att) => {
        if (Array.isArray(att)) {
          this.attendanceRecords.set(att);
          this.storage.saveAttendance(att);
        }
      },
      error: (err) => console.warn('Could not sync attendance from backend:', err.message)
    });

    this.loadCertificates();

    this.api.getAnnouncements().subscribe({
      next: (anns) => {
        if (Array.isArray(anns)) {
          this.announcements.set(anns);
          this.storage.saveAnnouncements(anns);
        }
      },
      error: (err) => console.warn('Could not sync announcements from backend:', err.message)
    });

    this.api.getSiteSettings().subscribe({
      next: (settings) => {
        if (settings) {
          this.siteSettings.set(settings);
          this.storage.saveSiteSettings(settings);
        }
      },
      error: (err) => console.warn('Could not sync site settings from backend:', err.message)
    });

    this.api.getPageBlocks().subscribe({
      next: (blocks) => {
        if (Array.isArray(blocks)) {
          this.pageBlocks.set(blocks);
          this.storage.savePageBlocks(blocks);
        }
      },
      error: (err) => console.warn('Could not sync page blocks from backend:', err.message)
    });

    this.api.getGallery().subscribe({
      next: (items) => {
        if (Array.isArray(items)) {
          this.galleryItems.set(items);
          this.storage.saveGallery(items);
        }
      },
      error: (err) => console.warn('Could not sync gallery from backend:', err.message)
    });

    this.api.getAuditLogs().subscribe({
      next: (logs) => {
        if (Array.isArray(logs)) {
          this.auditLogs.set(logs);
          this.storage.saveAuditLogs(logs);
        }
      },
      error: (err) => console.warn('Could not sync audit logs from backend:', err.message)
    });

    this.api.getTeachers().subscribe({
      next: (teachers) => {
        if (Array.isArray(teachers)) {
          this.teachers.set(teachers);
          this.storage.saveTeachers(teachers);
        }
      },
      error: (err) => console.warn('Could not sync teachers from backend:', err.message)
    });

    const activeUser = this.auth.currentUser();
    if (activeUser?.role === 'student') {
      this.loadStudentProgress(activeUser.id || activeUser.studentId);
    }

    this.api.getQuizzes().subscribe({
      next: (quizzes) => {
        if (Array.isArray(quizzes)) {
          this.quizzes.set(quizzes);
          this.storage.saveQuizzes(quizzes);
        }
      },
      error: (err) => console.warn('Could not sync quizzes from backend:', err.message)
    });

    this.api.getQuizAttempts().subscribe({
      next: (attempts) => {
        if (Array.isArray(attempts)) {
          this.quizAttempts.set(attempts);
          this.storage.saveQuizAttempts(attempts);
        }
      },
      error: (err) => console.warn('Could not sync quiz attempts from backend:', err.message)
    });

    this.api.getMaterials().subscribe({
      next: (materials) => {
        if (Array.isArray(materials)) {
          this.materials.set(materials);
          this.storage.saveMaterials(materials);
        }
      },
      error: (err) => console.warn('Could not sync materials from backend:', err.message)
    });

    this.api.getRegistrations().subscribe({
      next: (regs) => {
        if (Array.isArray(regs)) {
          this.registrations.set(regs);
        }
      },
      error: (err) => console.warn('Could not sync registration applications from backend:', err.message)
    });
  }

  // --- CRUD: Course Management ---
  addCourse(course: Course): void {
    this.storage.addCourse(course);
    this.storage.addAuditLog('COURSE_CREATED', 'Course', course.id, `Created course ${course.name}`, this.auth.currentUser());
    this.refreshAll();

    // Backend CRUD: POST /api/courses
    this.api.createCourse(course).subscribe({
      next: (created) => {
        if (created?.id && created.id !== course.id) {
          this.syncAllWithBackend();
        }
      },
      error: (err) => console.error('Error creating course on backend:', err)
    });
  }

  updateCourse(id: string, updates: Partial<Course>): void {
    this.storage.updateCourse(id, updates);
    this.storage.addAuditLog('COURSE_UPDATED', 'Course', id, `Updated course details`, this.auth.currentUser());
    this.refreshAll();

    // Backend CRUD: PUT /api/courses/:id
    this.api.updateCourse(id, updates).subscribe({
      error: (err) => console.error('Error updating course on backend:', err)
    });
  }

  deleteCourse(id: string): void {
    const list = this.courses().filter((c) => c.id !== id);
    this.storage.saveCourses(list);
    this.courses.set(list);
    this.storage.addAuditLog('COURSE_DELETED', 'Course', id, `Deleted course`, this.auth.currentUser());

    // Backend CRUD: DELETE /api/courses/:id
    this.api.deleteCourse(id).subscribe({
      error: (err) => console.error('Error deleting course on backend:', err)
    });
  }

  // --- CRUD: Modules & Per-Student Progress Completion ---
  loadStudentProgress(studentId?: string): void {
    const sid = studentId || this.auth.currentUser()?.id || this.auth.currentUser()?.studentId;
    if (!sid) return;
    this.api.getStudentProgress(sid).subscribe({
      next: (progress) => this.studentProgress.set(progress),
      error: (err) => console.warn('Could not load student progress:', err.message)
    });
  }

  isLessonCompletedForStudent(lessonId: string): boolean {
    return this.studentProgress()?.completedLessonIds.includes(lessonId) ?? false;
  }

  getCourseProgressPercent(courseId: string): number {
    return this.studentProgress()?.byCourse?.[courseId]?.percentage ?? 0;
  }

  getStudentOverallCourseProgress(enrolledCourseIds: string[]): number {
    const byCourse = this.studentProgress()?.byCourse;
    if (!byCourse || enrolledCourseIds.length === 0) return 0;
    const total = enrolledCourseIds.reduce((sum, cid) => sum + (byCourse[cid]?.percentage ?? 0), 0);
    return Math.round(total / enrolledCourseIds.length);
  }

  toggleLessonCompletion(courseId: string, moduleId: string, lessonId: string, completed = true): void {
    const user = this.auth.currentUser();
    const sid = user?.id || user?.studentId || '';
    if (sid) {
      const current = this.studentProgress();
      const prevSet = new Set(current?.completedLessonIds || []);
      if (completed) prevSet.add(lessonId);
      else prevSet.delete(lessonId);
      if (current) {
        this.studentProgress.set({ ...current, completedLessonIds: Array.from(prevSet) });
      }
      this.api.toggleStudentProgress({ studentId: sid, moduleId, lessonId, completed }).subscribe({
        next: (progress) => this.studentProgress.set(progress),
        error: (err) => console.error('Error updating student lesson progress:', err)
      });
      return;
    }
    this.markLessonComplete(courseId, moduleId, lessonId);
  }

  toggleModuleCompletion(moduleId: string, completed: boolean): void {
    const user = this.auth.currentUser();
    const sid = user?.id || user?.studentId || '';
    if (!sid) return;
    this.api.toggleStudentProgress({ studentId: sid, moduleId, completed }).subscribe({
      next: (progress) => this.studentProgress.set(progress),
      error: (err) => console.error('Error toggling module completion:', err)
    });
  }

  markLessonComplete(courseId: string, moduleId: string, lessonId: string): void {
    const user = this.auth.currentUser();
    const sid = user?.id || user?.studentId || '';
    const mods = this.modules().map((mod) => {
      if (mod.id === moduleId) {
        const updatedLessons = mod.lessons.map((les) =>
          les.id === lessonId ? { ...les, isCompleted: true } : les
        );
        const completedCount = updatedLessons.filter((l) => l.isCompleted).length;
        const progressPercent =
          completedCount === 0 ? 0 : Math.max(1, Math.round((completedCount / updatedLessons.length) * 100));
        return { ...mod, lessons: updatedLessons, progressPercent };
      }
      return mod;
    });
    this.storage.saveModules(mods);
    this.modules.set(mods);
    this.storage.addAuditLog('LESSON_COMPLETED', 'Lesson', lessonId, `Student marked lesson as completed`, user);

    // Backend CRUD: PATCH /api/modules/:moduleId/lessons/:lessonId/complete
    this.api.markLessonComplete(moduleId, lessonId, sid, true).subscribe({
      next: (res) => {
        if (res.studentProgress) {
          this.studentProgress.set(res.studentProgress);
        }
      },
      error: (err) => console.error('Error completing lesson on backend:', err)
    });
  }

  // --- Role-Scoped Helpers: Lecturer Expertise & Student Batch ---
  getAuthorizedClassesForLecturer(user = this.auth.currentUser()): ClassCohort[] {
    const classes = this.classes();
    if (!user) return [];
    const role = (user.role || '').toLowerCase();
    if (role === 'admin') return classes;
    if (role !== 'teacher') return [];

    const nameLower = (user.name || '').trim().toLowerCase();
    const emailLower = (user.email || '').trim().toLowerCase();
    const teacherProfile = this.teachers().find(
      (t) =>
        t.id === user.id ||
        (emailLower && (t.email || '').trim().toLowerCase() === emailLower) ||
        (nameLower && (t.name || '').trim().toLowerCase() === nameLower)
    );
    const expertiseText = [user.department, teacherProfile?.language, teacherProfile?.qualifications]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const langs = new Set<string>();
    if (/japanese|nihongo|kanji|jlpt|ssw/.test(expertiseText)) langs.add('japanese');
    if (/german|germanic|goethe|telc|deutsch/.test(expertiseText)) langs.add('german');
    if (/english|ielts|pte/.test(expertiseText)) langs.add('english');
    if (/french|français|francais|delf/.test(expertiseText)) langs.add('french');
    if (/russian|slavic|torfl/.test(expertiseText)) langs.add('russian');

    const assignedClassIds = new Set(user.assignedClassIds || []);
    const authorizedCourseIds = new Set<string>();
    for (const c of this.courses()) {
      const cLang = (c.languageName || '').trim().toLowerCase();
      if (
        c.assignedLecturerId === user.id ||
        (nameLower && (c.assignedLecturerName || '').trim().toLowerCase() === nameLower) ||
        (cLang && langs.has(cLang))
      ) {
        authorizedCourseIds.add(c.id);
      }
    }

    return classes.filter(
      (cls) =>
        cls.lecturerId === user.id ||
        (nameLower && (cls.lecturerName || '').trim().toLowerCase() === nameLower) ||
        assignedClassIds.has(cls.id) ||
        authorizedCourseIds.has(cls.courseId)
    );
  }

  getStudentEnrollmentScope(user = this.auth.currentUser()): {
    studentIds: Set<string>;
    courseIds: Set<string>;
    classIds: Set<string>;
  } {
    if (!user) return { studentIds: new Set(), courseIds: new Set(), classIds: new Set() };
    const studentIds = new Set<string>([user.id]);
    if (user.studentId) studentIds.add(user.studentId);
    const courseIds = new Set<string>(user.enrolledCourseIds || []);
    const classIds = new Set<string>(user.assignedClassIds || []);

    for (const cls of this.classes()) {
      if ((cls.studentIds || []).some((sid) => studentIds.has(sid))) {
        classIds.add(cls.id);
        if (cls.courseId) courseIds.add(cls.courseId);
      }
    }
    return { studentIds, courseIds, classIds };
  }

  getAssignmentsForStudent(user = this.auth.currentUser()): Assignment[] {
    if (!user) return [];
    const scope = this.getStudentEnrollmentScope(user);
    return this.assignments().filter((a) => {
      if (!scope.courseIds.has(a.courseId)) return false;
      if (a.classId) return scope.classIds.has(a.classId);
      return true;
    });
  }

  // --- CRUD: Assignments, Documents, Submissions & Grading (PostgreSQL Persisted) ---
  createAssignmentAsync(payload: Partial<Assignment>): Observable<Assignment> {
    const current = this.auth.currentUser();
    return this.api.createAssignment(payload).pipe(
      tap((created) => {
        const list = [created, ...this.assignments().filter((a) => a.id !== created.id)];
        this.assignments.set(list);
        this.storage.saveAssignments(list);
        this.storage.addAuditLog(
          'ASSIGNMENT_CREATED',
          'Assignment',
          created.id,
          `Published ${created.title} for batch ${created.className || created.classId}`,
          current
        );
      })
    );
  }

  deleteAssignmentAsync(id: string): Observable<{ success: boolean; message: string }> {
    const current = this.auth.currentUser();
    return this.api.deleteAssignment(id).pipe(
      tap(() => {
        const nextAsgs = this.assignments().filter((a) => a.id !== id);
        const nextSubs = this.submissions().filter((s) => s.assignmentId !== id);
        this.assignments.set(nextAsgs);
        this.submissions.set(nextSubs);
        this.storage.saveAssignments(nextAsgs);
        this.storage.saveSubmissions(nextSubs);
        this.storage.addAuditLog('ASSIGNMENT_DELETED', 'Assignment', id, `Deleted assignment ${id}`, current);
      })
    );
  }

  downloadAssignmentDocument(assignmentId: string, fileName?: string): Observable<Blob> {
    return this.api.downloadAssignmentDocument(assignmentId).pipe(
      tap((blob) => this.openBlobDownload(blob, fileName || `assignment-${assignmentId}.pdf`))
    );
  }

  downloadSubmissionDocument(submissionId: string, fileName?: string): Observable<Blob> {
    return this.api.downloadSubmissionDocument(submissionId).pipe(
      tap((blob) => this.openBlobDownload(blob, fileName || `submission-${submissionId}.pdf`))
    );
  }

  private openBlobDownload(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  submitAssignmentAsync(
    data: Partial<AssignmentSubmission> & { assignmentId: string }
  ): Observable<AssignmentSubmission> {
    const user = this.auth.currentUser();
    const asg = this.assignments().find((a) => a.id === data.assignmentId);
    const payload = {
      ...data,
      assignmentId: data.assignmentId,
      assignmentTitle: data.assignmentTitle || asg?.title || 'Assignment Submission',
      studentId: data.studentId || user?.id || '',
      studentName: data.studentName || user?.name || 'Student',
    };
    return this.api.submitAssignment(payload).pipe(
      tap((created) => {
        const filtered = this.submissions().filter((s) => s.id !== created.id);
        const nextSubs = [created, ...filtered];
        this.submissions.set(nextSubs);
        this.storage.saveSubmissions(nextSubs);
        const nextAsgs = this.assignments().map((a) =>
          a.id === created.assignmentId
            ? { ...a, submissionCount: nextSubs.filter((s) => s.assignmentId === a.id).length }
            : a
        );
        this.assignments.set(nextAsgs);
        this.storage.saveAssignments(nextAsgs);
        this.storage.addAuditLog(
          'ASSIGNMENT_SUBMISSION',
          'Assignment',
          created.assignmentId,
          `Submitted ${created.assignmentTitle || created.assignmentId}`,
          user
        );
      })
    );
  }

  submitAssignment(data: Partial<AssignmentSubmission> & { assignmentId: string }): void {
    this.submitAssignmentAsync(data).subscribe({
      error: (err) => console.error('Error submitting assignment to backend:', err),
    });
  }

  gradeSubmissionAsync(
    submissionId: string,
    marksAwarded: number,
    feedbackComment: string,
    graderName?: string
  ): Observable<AssignmentSubmission> {
    const reviewer = graderName || this.auth.currentUser()?.name || 'Faculty Lecturer';
    return this.api.gradeSubmission(submissionId, marksAwarded, feedbackComment, reviewer).pipe(
      tap((updated) => {
        const nextSubs = this.submissions().map((s) => (s.id === submissionId ? updated : s));
        this.submissions.set(nextSubs);
        this.storage.saveSubmissions(nextSubs);
        this.storage.addAuditLog('SUBMISSION_GRADED', 'Submission', submissionId, `Awarded ${marksAwarded} marks`, this.auth.currentUser());
      })
    );
  }

  gradeSubmission(submissionId: string, marksAwarded: number, feedbackComment: string, graderName?: string): void {
    this.gradeSubmissionAsync(submissionId, marksAwarded, feedbackComment, graderName).subscribe({
      error: (err) => console.error('Error updating grade on backend:', err),
    });
  }

  // --- CRUD: Attendance Engine ---
  recordAttendance(record: AttendanceRecord): void {
    const current = this.attendanceRecords();
    const existingIndex = current.findIndex(
      (r) => r.classId === record.classId && r.studentId === record.studentId && r.date === record.date
    );
    let updated: AttendanceRecord[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = record;
    } else {
      updated = [record, ...current];
    }
    this.storage.saveAttendance(updated);
    this.storage.addAuditLog('ATTENDANCE_RECORDED', 'Attendance', record.studentId, `Marked ${record.status} for ${record.studentName}`, this.auth.currentUser());
    this.refreshAll();

    // Backend CRUD: POST /api/attendance
    this.api.recordAttendance(record).subscribe({
      error: (err) => console.error('Error recording attendance on backend:', err)
    });
  }

  // --- CRUD: Class Cohorts ---
  addClassCohort(cohort: ClassCohort): void {
    const list = [...this.classes(), cohort];
    this.storage.saveClasses(list);
    this.storage.addAuditLog('CLASS_COHORT_CREATED', 'ClassCohort', cohort.id, `Created cohort ${cohort.name}`, this.auth.currentUser());
    this.refreshAll();

    // Backend CRUD: POST /api/classes
    this.api.createClass(cohort).subscribe({
      error: (err) => console.error('Error adding class cohort to backend:', err)
    });
  }

  updateClassCohort(id: string, updates: Partial<ClassCohort>): void {
    const list = this.classes().map((c) => (c.id === id ? { ...c, ...updates } : c));
    this.storage.saveClasses(list);
    this.storage.addAuditLog('CLASS_COHORT_UPDATED', 'ClassCohort', id, `Updated class cohort`, this.auth.currentUser());
    this.refreshAll();

    // Backend CRUD: PUT /api/classes/:id
    this.api.updateClass(id, updates).subscribe({
      error: (err) => console.error('Error updating class cohort on backend:', err)
    });
  }

  deleteClassCohort(id: string): void {
    const list = this.classes().filter((c) => c.id !== id);
    this.storage.saveClasses(list);
    this.classes.set(list);
    this.storage.addAuditLog('CLASS_COHORT_DELETED', 'ClassCohort', id, `Deleted class cohort`, this.auth.currentUser());

    // Backend CRUD: DELETE /api/classes/:id
    this.api.deleteClass(id).subscribe({
      error: (err) => console.error('Error deleting class cohort on backend:', err)
    });
  }

  // --- CRUD: Certificate Issuance (Admin Only, Backend Persisted) ---
  loadCertificates(): void {
    const activeUser = this.auth.currentUser();
    const scopedStudentId = activeUser?.role === 'student' ? (activeUser.id || activeUser.studentId) : undefined;
    this.api.getCertificates(scopedStudentId).subscribe({
      next: (certs) => {
        if (Array.isArray(certs)) {
          this.certificates.set(certs);
          this.storage.saveCertificates(certs);
        }
      },
      error: (err) => console.warn('Could not load certifications from backend:', err?.message)
    });
  }

  issueCertificateAsync(payload: {
    studentName: string;
    studentId: string;
    courseId?: string;
    courseName: string;
    language: string;
    level: string;
    attendanceRate: number;
    overallGrade: number;
  }): Observable<Certificate> {
    return this.api.validateAndIssueCertificate(payload).pipe(
      tap((issuedCert) => {
        if (issuedCert) {
          const updatedCerts = [issuedCert, ...this.certificates().filter((c) => c.id !== issuedCert.id)];
          this.certificates.set(updatedCerts);
          this.storage.saveCertificates(updatedCerts);
          this.storage.addAuditLog(
            'CERTIFICATE_ISSUED',
            'Certification',
            issuedCert.id,
            `Issued certificate ${issuedCert.certificateNumber} to ${issuedCert.studentName}`,
            this.auth.currentUser()
          );
        }
      })
    );
  }

  revokeCertificate(id: string): Observable<{ success: boolean; message: string }> {
    return this.api.deleteCertificate(id).pipe(
      tap(() => {
        const updated = this.certificates().filter((c) => c.id !== id);
        this.certificates.set(updated);
        this.storage.saveCertificates(updated);
        this.storage.addAuditLog(
          'CERTIFICATE_REVOKED',
          'Certification',
          id,
          `Revoked certification ${id}`,
          this.auth.currentUser()
        );
      })
    );
  }

  // --- CRUD: Announcements ---
  createAnnouncement(ann: Partial<Announcement>): void {
    const newAnn: Announcement = {
      id: `ann-${Date.now()}`,
      title: ann.title || 'Official Announcement',
      content: ann.content || '',
      authorName: ann.authorName || this.auth.currentUser()?.name || 'Academic Council',
      authorRole: ann.authorRole || this.auth.currentUser()?.role || 'admin',
      targetAudience: ann.targetAudience || 'all',
      priority: ann.priority || 'normal',
      createdAt: new Date().toISOString(),
      date: new Date().toISOString().split('T')[0],
      isGlobal: true,
    };
    const list = [newAnn, ...this.announcements()];
    this.storage.saveAnnouncements(list);
    this.storage.addAuditLog('ANNOUNCEMENT_CREATED', 'Announcement', newAnn.id, `Created: ${newAnn.title}`, this.auth.currentUser());
    this.refreshAll();

    // Backend CRUD: POST /api/announcements
    this.api.createAnnouncement(newAnn).subscribe({
      error: (err) => console.error('Error creating announcement on backend:', err)
    });
  }

  addAnnouncement(ann: Partial<Announcement>): void {
    this.createAnnouncement(ann);
  }

  deleteAnnouncement(id: string): void {
    const list = this.announcements().filter((a) => a.id !== id);
    this.storage.saveAnnouncements(list);
    this.refreshAll();

    // Backend CRUD: DELETE /api/announcements/:id
    this.api.deleteAnnouncement(id).subscribe({
      error: (err) => console.error('Error deleting announcement on backend:', err)
    });
  }

  // --- CRUD: Site Settings ---
  updateSiteSettings(settings: Partial<SiteSettings>): void {
    const updated = { ...this.siteSettings(), ...settings };
    this.storage.saveSiteSettings(updated);
    this.siteSettings.set(updated);
    this.storage.addAuditLog('SITE_SETTINGS_UPDATED', 'Settings', 'global', `Updated site configuration`, this.auth.currentUser());

    // Backend CRUD: PUT /api/cms/settings
    this.api.updateSiteSettings(updated).subscribe({
      error: (err) => console.error('Error updating settings on backend:', err)
    });
  }

  // --- CRUD: Dynamic Gallery Event Cards ---
  addGalleryItem(item: Partial<GalleryItem>): Observable<GalleryItem> {
    return this.api.createGalleryItem(item).pipe(
      tap((created) => {
        const list = [created, ...this.galleryItems().filter((g) => g.id !== created.id)];
        this.galleryItems.set(list);
        this.storage.saveGallery(list);
        this.storage.addAuditLog('GALLERY_CREATED', 'GalleryItem', created.id, `Created gallery card "${created.title}"`, this.auth.currentUser());
      })
    );
  }

  updateGalleryItem(id: string, updates: Partial<GalleryItem>): Observable<GalleryItem> {
    return this.api.updateGalleryItem(id, updates).pipe(
      tap((updated) => {
        const list = this.galleryItems().map((g) => (g.id === id ? updated : g));
        this.galleryItems.set(list);
        this.storage.saveGallery(list);
        this.storage.addAuditLog('GALLERY_UPDATED', 'GalleryItem', id, `Updated gallery card "${updated.title}" (visible: ${updated.isVisible !== false})`, this.auth.currentUser());
      })
    );
  }

  deleteGalleryItem(id: string): Observable<{ success: boolean; message: string }> {
    return this.api.deleteGalleryItem(id).pipe(
      tap(() => {
        const list = this.galleryItems().filter((g) => g.id !== id);
        this.galleryItems.set(list);
        this.storage.saveGallery(list);
        this.storage.addAuditLog('GALLERY_DELETED', 'GalleryItem', id, `Deleted gallery card ${id}`, this.auth.currentUser());
      })
    );
  }

  // --- CRUD: Batch Quizzes, Attempts & Lecture Materials ---
  createBatchQuiz(quiz: Partial<Quiz>): Observable<Quiz> {
    const current = this.auth.currentUser();
    return this.api.createQuiz({
      ...quiz,
      createdBy: current?.id,
      createdByName: current?.name || 'Faculty Lecturer'
    }).pipe(
      tap((created) => {
        const list = [created, ...this.quizzes().filter((q) => q.id !== created.id)];
        this.quizzes.set(list);
        this.storage.saveQuizzes(list);
        this.storage.addAuditLog('QUIZ_CREATED', 'Quiz', created.id, `Published batch quiz ${created.title}`, current);
      })
    );
  }

  deleteBatchQuiz(id: string): void {
    const list = this.quizzes().filter((q) => q.id !== id);
    this.quizzes.set(list);
    this.storage.saveQuizzes(list);
    this.api.deleteQuiz(id).subscribe({
      error: (err) => console.error('Error deleting quiz:', err)
    });
  }

  submitQuizAttempt(quiz: Quiz, answers: Record<string, number>): Observable<QuizAttempt> {
    const user = this.auth.currentUser();
    return this.api.submitQuiz(quiz.id, {
      studentId: user?.id || user?.studentId || 'student',
      studentName: user?.name || 'Student',
      answers
    }).pipe(
      tap((attempt) => {
        const list = [attempt, ...this.quizAttempts().filter((a) => a.id !== attempt.id)];
        this.quizAttempts.set(list);
        this.storage.saveQuizAttempts(list);
        this.storage.addAuditLog('QUIZ_SUBMITTED', 'QuizAttempt', attempt.id, `Completed quiz ${quiz.title} (${attempt.score}%)`, user);
      })
    );
  }

  loadQuizData(): void {
    this.api.getQuizzes().subscribe({
      next: (quizzes) => {
        if (Array.isArray(quizzes)) {
          this.quizzes.set(quizzes);
          this.storage.saveQuizzes(quizzes);
        }
      },
      error: (err) => console.warn('Could not refresh quizzes from backend:', err?.message)
    });

    this.api.getQuizAttempts().subscribe({
      next: (attempts) => {
        if (Array.isArray(attempts)) {
          this.quizAttempts.set(attempts);
          this.storage.saveQuizAttempts(attempts);
        }
      },
      error: (err) => console.warn('Could not refresh quiz attempts from backend:', err?.message)
    });

    this.api.getMaterials().subscribe({
      next: (materials) => {
        if (Array.isArray(materials)) {
          this.materials.set(materials);
          this.storage.saveMaterials(materials);
        }
      },
      error: (err) => console.warn('Could not refresh materials from backend:', err?.message)
    });
  }

  reviewQuizAttempt(attemptId: string, score: number, lecturerFeedback: string): Observable<QuizAttempt> {
    const reviewer = this.auth.currentUser();
    return this.api.reviewQuizAttempt(attemptId, {
      score: Number(score),
      lecturerFeedback: (lecturerFeedback || '').trim(),
      reviewedBy: reviewer?.name || 'Faculty Lecturer'
    }).pipe(
      tap((updated) => {
        const list = this.quizAttempts().map((a) => (a.id === attemptId ? updated : a));
        this.quizAttempts.set(list);
        this.storage.saveQuizAttempts(list);
        this.storage.addAuditLog('QUIZ_REVIEWED', 'QuizAttempt', attemptId, `Updated quiz score to ${Number(score)}%`, reviewer);
      })
    );
  }

  uploadBatchMaterial(material: Partial<BatchMaterial>): Observable<BatchMaterial> {
    const current = this.auth.currentUser();
    return this.api.createMaterial({
      ...material,
      uploadedBy: current?.id,
      uploadedByName: current?.name || 'Faculty Lecturer'
    }).pipe(
      tap((created) => {
        const list = [created, ...this.materials().filter((m) => m.id !== created.id)];
        this.materials.set(list);
        this.storage.saveMaterials(list);
        this.storage.addAuditLog('MATERIAL_UPLOADED', 'BatchMaterial', created.id, `Uploaded material ${created.title} for batch ${created.classId}`, current);
      })
    );
  }

  deleteBatchMaterial(id: string): void {
    const list = this.materials().filter((m) => m.id !== id);
    this.materials.set(list);
    this.storage.saveMaterials(list);
    this.api.deleteMaterial(id).subscribe({
      error: (err) => console.error('Error deleting material:', err)
    });
  }

  // --- Student Application, Admin Review & Direct Provisioning ---
  loadRegistrations(status?: string): void {
    this.api.getRegistrations(status).subscribe({
      next: (regs) => this.registrations.set(regs || []),
      error: (err) => console.error('Failed to load registrations:', err)
    });
  }

  submitRegistrationApplication(reg: Record<string, any>): Observable<RegistrationApplication> {
    return this.api.registerStudent({
      ...reg,
      requireGuardian: reg['requireGuardian'] ?? true,
      requiresAdminApproval: true
    }).pipe(
      tap((created) => {
        this.registrations.set([created, ...this.registrations().filter((r) => r.id !== created.id)]);
      })
    );
  }

  approveRegistrationApplication(id: string): Observable<RegistrationApplication> {
    const reviewer = this.auth.currentUser()?.name || 'Academic Registrar';
    return this.api.approveRegistration(id, reviewer).pipe(
      tap((updated) => {
        this.registrations.set(this.registrations().map((r) => (r.id === id ? updated : r)));
        this.auth.syncWithBackend();
        this.syncAllWithBackend();
      })
    );
  }

  rejectRegistrationApplication(id: string, reason: string): Observable<RegistrationApplication> {
    const reviewer = this.auth.currentUser()?.name || 'Academic Registrar';
    return this.api.rejectRegistration(id, reason, reviewer).pipe(
      tap((updated) => {
        this.registrations.set(this.registrations().map((r) => (r.id === id ? updated : r)));
        this.syncAllWithBackend();
      })
    );
  }

  resendRegistrationEmail(id: string): Observable<RegistrationApplication> {
    return this.api.resendRegistrationEmail(id).pipe(
      tap((updated) => {
        this.registrations.set(this.registrations().map((r) => (r.id === id ? updated : r)));
      })
    );
  }

  registerStudentWithGuardian(reg: {
    fullName: string;
    email: string;
    phone?: string;
    courseId: string;
    cohortId?: string;
    guardianName: string;
    guardianPhone?: string;
    guardianEmail: string;
    guardianRelation?: string;
    paymentMethod?: string;
    requireGuardian?: boolean;
    generateSystemLoginEmail?: boolean;
  }): Observable<any> {
    return this.api.registerStudent({ ...reg, requireGuardian: reg.requireGuardian ?? true }).pipe(
      tap(() => {
        this.auth.syncWithBackend();
        this.syncAllWithBackend();
      })
    );
  }

  registerStudent(reg: any): { studentId: string; success: boolean; error?: string } {
    if (!reg.guardianName?.trim() || !reg.guardianEmail?.trim()) {
      return {
        studentId: '',
        success: false,
        error: 'A linked Parent / Guardian name and email are required to register a student.'
      };
    }

    const studentId = `STU-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const user = {
      id: `user-student-${Date.now()}`,
      name: reg.fullName || 'Registered Student',
      email: reg.email,
      role: 'student' as const,
      studentId,
      phone: reg.phone || '',
      guardianName: reg.guardianName.trim(),
      guardianEmail: reg.guardianEmail.trim().toLowerCase(),
      guardianPhone: reg.guardianPhone || '',
      enrolledCourseIds: reg.courseId ? [reg.courseId] : [],
      status: 'active' as const,
      joinedDate: new Date().toISOString().split('T')[0],
    };
    this.auth.addUser(user);

    if (reg.courseId) {
      const crs = this.courses().find((c) => c.id === reg.courseId);
      if (crs) {
        this.updateCourse(crs.id, { enrolledCount: crs.enrolledCount + 1 });
      }
    }

    this.storage.addAuditLog('STUDENT_ENROLLED', 'Enrollment', studentId, `New enrollment for ${reg.fullName} in ${reg.courseName || 'Course'}`, null);

    // Backend Registration Pipeline: POST /api/registrations
    this.api.registerStudent({
      fullName: reg.fullName,
      email: reg.email,
      phone: reg.phone,
      courseId: reg.courseId || 'course-ger-intensive',
      cohortId: reg.cohortId || 'class-ger-core-01',
      guardianName: reg.guardianName,
      guardianEmail: reg.guardianEmail,
      guardianPhone: reg.guardianPhone,
      requireGuardian: true,
      paymentMethod: reg.paymentMethod || 'bank_transfer'
    }).subscribe({
      error: (err) => console.error('Error posting registration to backend:', err)
    });

    return { studentId, success: true };
  }

  registerStaff(staff: any): { staffId: string; success: boolean } {
    const staffId = `LEC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const user = {
      id: `user-teacher-${Date.now()}`,
      name: staff.fullName || 'Faculty Lecturer',
      email: staff.email,
      role: 'teacher' as const,
      phone: staff.phone || '',
      status: 'active' as const,
      joinedDate: new Date().toISOString().split('T')[0],
    };
    this.auth.addUser(user);
    this.storage.addAuditLog('STAFF_REGISTERED', 'Faculty', staffId, `Staff registered: ${staff.fullName}`, null);
    return { staffId, success: true };
  }

  addTeacher(teacher: Partial<Lecturer>): void {
    const newTeacher: Lecturer = {
      id: teacher.id || `teacher-${Date.now()}`,
      name: teacher.name || 'Faculty Lecturer',
      title: teacher.title || 'Language Lecturer',
      language: teacher.language || 'German',
      avatarUrl: teacher.avatarUrl || 'assets/images/logo.png',
      qualifications: teacher.qualifications || 'Faculty Appointment',
      stats: teacher.stats || 'Active Cohort Instructor',
      bio: teacher.bio || `Appointed faculty member in ${teacher.language || 'Language'} Studies.`,
      badge: teacher.badge || 'Faculty',
      email: teacher.email,
      phone: teacher.phone,
    };
    const updated = [...this.teachers(), newTeacher];
    this.teachers.set(updated);
    this.storage.saveTeachers(updated);
    this.api.createTeacher(newTeacher).subscribe({
      error: (err) => console.error('Error creating teacher on backend:', err)
    });
  }

  onboardTeacher(payload: Record<string, any>) {
    return this.api.onboardTeacher(payload).pipe(
      tap((res) => {
        if (res?.teacher) {
          const updatedTeachers = [...this.teachers().filter((t) => t.id !== res.teacher.id), res.teacher];
          this.teachers.set(updatedTeachers);
          this.storage.saveTeachers(updatedTeachers);
        }
        if (res?.user) {
          this.auth.addUser(res.user);
        }
        this.storage.addAuditLog(
          'TEACHER_ONBOARDED',
          'Lecturer',
          res?.teacher?.id || '',
          `Appointed ${res?.teacher?.name || payload['name']} (${res?.credentials?.loginEmail || ''})`,
          this.auth.currentUser()
        );
      })
    );
  }

  updateTeacher(id: string, updates: Partial<Lecturer>): Observable<Lecturer> {
    return this.api.updateTeacher(id, updates).pipe(
      tap((updated) => {
        const list = this.teachers().map((t) => (t.id === id ? updated : t));
        this.teachers.set(list);
        this.storage.saveTeachers(list);
        const linkedUser = this.auth.usersList().find(
          (u) =>
            (updated.userId && u.id === updated.userId) ||
            (updated.email && u.email.toLowerCase() === updated.email.toLowerCase())
        );
        if (linkedUser) {
          this.storage.updateUser(linkedUser.id, {
            name: updated.name,
            phone: updated.phone,
            personalEmail: updated.personalEmail,
            department: updated.language?.toLowerCase().includes('school')
              ? updated.language
              : `${updated.language} Language School`,
            avatar: updated.avatarUrl,
            status: updated.status || linkedUser.status,
          });
          this.auth.refreshFromStorage();
        }
        this.storage.addAuditLog('TEACHER_UPDATED', 'Lecturer', id, `Updated faculty profile ${updated.name}`, this.auth.currentUser());
      })
    );
  }

  deleteTeacher(
    id: string,
    linkedUserId?: string
  ): Observable<{
    success: boolean;
    deletedTeacherId?: string;
    deletedUserId?: string;
    deletedTeacherIds?: string[];
    deletedUserIds?: string[];
    message: string;
  }> {
    const targetTeacher = this.teachers().find(
      (t) => t.id === id || t.userId === id || (linkedUserId && t.userId === linkedUserId)
    );
    return this.api.deleteTeacher(id, linkedUserId).pipe(
      tap((res) => {
        const teacherIdsToRemove = new Set<string>([
          id,
          ...(targetTeacher ? [targetTeacher.id] : []),
          ...(res?.deletedTeacherIds || []),
          ...(res?.deletedTeacherId ? [res.deletedTeacherId] : []),
        ]);
        const userIdsToRemove = new Set<string>([
          id,
          ...(linkedUserId ? [linkedUserId] : []),
          ...(targetTeacher?.userId ? [targetTeacher.userId] : []),
          ...(res?.deletedUserIds || []),
          ...(res?.deletedUserId ? [res.deletedUserId] : []),
        ]);

        const remainingTeachers = this.teachers().filter(
          (t) => !teacherIdsToRemove.has(t.id) && (!t.userId || !userIdsToRemove.has(t.userId))
        );
        this.teachers.set(remainingTeachers);
        this.storage.saveTeachers(remainingTeachers);

        const remainingUsers = this.storage.getUsers().filter((u) => {
          if (u.role !== 'teacher') return true;
          if (userIdsToRemove.has(u.id)) return false;
          if (targetTeacher?.email && u.email.toLowerCase() === targetTeacher.email.toLowerCase()) return false;
          return true;
        });
        this.storage.saveUsers(remainingUsers);
        this.auth.refreshFromStorage();

        const updatedClasses = this.classes().map((cl) =>
          cl.lecturerId && (teacherIdsToRemove.has(cl.lecturerId) || userIdsToRemove.has(cl.lecturerId))
            ? { ...cl, lecturerId: '', lecturerName: 'Unassigned' }
            : cl
        );
        this.classes.set(updatedClasses);
        this.storage.saveClasses(updatedClasses);

        this.storage.addAuditLog(
          'TEACHER_DELETED',
          'Lecturer',
          id,
          `Removed faculty profile ${targetTeacher?.name || id}`,
          this.auth.currentUser()
        );
      })
    );
  }

  resizeImageFile(file: File, maxDim = 1000, quality = 0.84): Promise<string> {
    return new Promise((resolve, reject) => {
      if (typeof FileReader === 'undefined') {
        reject(new Error('File upload is only supported in the browser.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read the selected image file.'));
      reader.onload = () => {
        const rawDataUrl = String(reader.result || '');
        if (typeof Image === 'undefined' || typeof document === 'undefined') {
          resolve(rawDataUrl);
          return;
        }
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => resolve(rawDataUrl);
        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  resetAllDemoData(): void {
    this.storage.resetToInitial();
    this.refreshAll();
    this.auth.refreshFromStorage();
  }
}
