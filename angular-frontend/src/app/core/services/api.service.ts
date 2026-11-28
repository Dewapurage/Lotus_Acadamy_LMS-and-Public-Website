import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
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
  EmailDispatchLog,
  RegistrationApplication,
  AttendanceRecord,
  Certificate,
  Announcement,
  StudentProgressResponse
} from '../types/academic';
import { PageBlock, SiteSettings, GalleryItem, AuditLogItem } from '../types/cms';
import { User, StudentProfile } from '../types/auth';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  // Uses environment.apiUrl (proxied locally via proxy.conf.json or injected via env.js in production)
  private baseUrl = environment.apiUrl || '/api/v1';

  // 1. System Health
  getHealth(): Observable<any> {
    return this.http.get(`${this.baseUrl}/health`);
  }

  // 2. Authentication & Users CRUD
  login(identifier: string, password?: string): Observable<{ success: boolean; user: User; token: string }> {
    return this.http.post<{ success: boolean; user: User; token: string }>(`${this.baseUrl}/auth/login`, {
      identifier,
      password
    });
  }

  changePassword(payload: {
    userId?: string;
    identifier?: string;
    currentPassword: string;
    newPassword: string;
  }): Observable<{ success: boolean; message: string; mustChangePassword?: boolean }> {
    return this.http.post<{ success: boolean; message: string; mustChangePassword?: boolean }>(
      `${this.baseUrl}/auth/change-password`,
      payload
    );
  }

  forgotPassword(identifier: string): Observable<{
    success: boolean;
    deliveryStatus: 'sent' | 'queued_local' | 'failed';
    maskedEmail: string;
    loginEmail: string;
    message: string;
    devCode?: string;
  }> {
    return this.http.post<{
      success: boolean;
      deliveryStatus: 'sent' | 'queued_local' | 'failed';
      maskedEmail: string;
      loginEmail: string;
      message: string;
      devCode?: string;
    }>(`${this.baseUrl}/auth/forgot-password`, { identifier });
  }

  resetPassword(payload: {
    identifier: string;
    code: string;
    newPassword: string;
  }): Observable<{ success: boolean; loginEmail: string; message: string }> {
    return this.http.post<{ success: boolean; loginEmail: string; message: string }>(
      `${this.baseUrl}/auth/reset-password`,
      payload
    );
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/auth/users`);
  }

  createUser(user: Partial<User>): Observable<User> {
    return this.http.post<User>(`${this.baseUrl}/auth/users`, user);
  }

  updateUser(id: string, updates: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/auth/users/${id}`, updates);
  }

  deleteUser(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/auth/users/${id}`);
  }

  getStudentProfile(): Observable<StudentProfile> {
    return this.http.get<StudentProfile>(`${this.baseUrl}/student/profile`);
  }

  updateStudentProfile(profile: Partial<StudentProfile>): Observable<StudentProfile> {
    return this.http.put<StudentProfile>(`${this.baseUrl}/student/profile`, profile);
  }

  // 3. Languages CRUD
  getLanguages(): Observable<Language[]> {
    return this.http.get<Language[]>(`${this.baseUrl}/languages`);
  }

  createLanguage(language: Partial<Language>): Observable<Language> {
    return this.http.post<Language>(`${this.baseUrl}/languages`, language);
  }

  updateLanguage(id: string, updates: Partial<Language>): Observable<Language> {
    return this.http.put<Language>(`${this.baseUrl}/languages/${id}`, updates);
  }

  deleteLanguage(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/languages/${id}`);
  }

  // 4. Courses CRUD
  getCourses(languageId?: string, status?: string): Observable<Course[]> {
    let params = new HttpParams();
    if (languageId) params = params.set('languageId', languageId);
    if (status) params = params.set('status', status);
    return this.http.get<Course[]>(`${this.baseUrl}/courses`, { params });
  }

  createCourse(course: Partial<Course>): Observable<Course> {
    return this.http.post<Course>(`${this.baseUrl}/courses`, course);
  }

  updateCourse(id: string, updates: Partial<Course>): Observable<Course> {
    return this.http.put<Course>(`${this.baseUrl}/courses/${id}`, updates);
  }

  deleteCourse(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/courses/${id}`);
  }

  // 5. Modules & Lessons CRUD
  getModules(courseId?: string): Observable<CourseModule[]> {
    let params = new HttpParams();
    if (courseId) params = params.set('courseId', courseId);
    return this.http.get<CourseModule[]>(`${this.baseUrl}/modules`, { params });
  }

  createModule(module: Partial<CourseModule>): Observable<CourseModule> {
    return this.http.post<CourseModule>(`${this.baseUrl}/modules`, module);
  }

  updateModule(id: string, updates: Partial<CourseModule>): Observable<CourseModule> {
    return this.http.put<CourseModule>(`${this.baseUrl}/modules/${id}`, updates);
  }

  deleteModule(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/modules/${id}`);
  }

  markLessonComplete(
    moduleId: string,
    lessonId: string,
    studentId?: string,
    completed = true
  ): Observable<{ success: boolean; module: CourseModule; lesson: any; studentProgress?: StudentProgressResponse }> {
    return this.http.patch<{ success: boolean; module: CourseModule; lesson: any; studentProgress?: StudentProgressResponse }>(
      `${this.baseUrl}/modules/${moduleId}/lessons/${lessonId}/complete`,
      { studentId, completed }
    );
  }

  getStudentProgress(studentId: string): Observable<StudentProgressResponse> {
    return this.http.get<StudentProgressResponse>(`${this.baseUrl}/student/progress/${encodeURIComponent(studentId)}`);
  }

  toggleStudentProgress(payload: {
    studentId: string;
    moduleId: string;
    lessonId?: string;
    completed: boolean;
  }): Observable<StudentProgressResponse> {
    return this.http.post<StudentProgressResponse>(`${this.baseUrl}/student/progress/toggle`, payload);
  }

  getStudentDashboard(studentId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/student/dashboard/${encodeURIComponent(studentId)}`);
  }

  // 6. Classes / Cohorts CRUD
  getClasses(courseId?: string, futureOnly = false, mineOnly = false): Observable<ClassCohort[]> {
    let params = new HttpParams();
    if (courseId) params = params.set('courseId', courseId);
    if (futureOnly) params = params.set('futureOnly', 'true');
    if (mineOnly) params = params.set('mineOnly', 'true');
    return this.http.get<ClassCohort[]>(`${this.baseUrl}/classes`, { params });
  }

  createClass(cohort: Partial<ClassCohort>): Observable<ClassCohort> {
    return this.http.post<ClassCohort>(`${this.baseUrl}/classes`, cohort);
  }

  updateClass(id: string, updates: Partial<ClassCohort>): Observable<ClassCohort> {
    return this.http.put<ClassCohort>(`${this.baseUrl}/classes/${id}`, updates);
  }

  deleteClass(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/classes/${id}`);
  }

  // 7. Schedule Events CRUD
  getSchedule(): Observable<ScheduleEvent[]> {
    return this.http.get<ScheduleEvent[]>(`${this.baseUrl}/schedule`);
  }

  createSchedule(event: Partial<ScheduleEvent>): Observable<ScheduleEvent> {
    return this.http.post<ScheduleEvent>(`${this.baseUrl}/schedule`, event);
  }

  updateSchedule(id: string, updates: Partial<ScheduleEvent>): Observable<ScheduleEvent> {
    return this.http.put<ScheduleEvent>(`${this.baseUrl}/schedule/${id}`, updates);
  }

  deleteSchedule(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/schedule/${id}`);
  }

  // 8. Assignments & Submissions CRUD
  getAssignments(filters?: { courseId?: string; classId?: string; category?: string }): Observable<Assignment[]> {
    let params = new HttpParams();
    if (filters?.courseId) params = params.set('courseId', filters.courseId);
    if (filters?.classId) params = params.set('classId', filters.classId);
    if (filters?.category) params = params.set('category', filters.category);
    return this.http.get<Assignment[]>(`${this.baseUrl}/assignments`, { params });
  }

  createAssignment(assignment: Partial<Assignment>): Observable<Assignment> {
    return this.http.post<Assignment>(`${this.baseUrl}/assignments`, assignment);
  }

  updateAssignment(id: string, updates: Partial<Assignment>): Observable<Assignment> {
    return this.http.put<Assignment>(`${this.baseUrl}/assignments/${id}`, updates);
  }

  deleteAssignment(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/assignments/${id}`);
  }

  downloadAssignmentDocument(assignmentId: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/assignments/${assignmentId}/document`, { responseType: 'blob' });
  }

  getSubmissions(
    studentId?: string,
    assignmentId?: string,
    filters?: { courseId?: string; classId?: string }
  ): Observable<AssignmentSubmission[]> {
    let params = new HttpParams();
    if (studentId) params = params.set('studentId', studentId);
    if (assignmentId) params = params.set('assignmentId', assignmentId);
    if (filters?.courseId) params = params.set('courseId', filters.courseId);
    if (filters?.classId) params = params.set('classId', filters.classId);
    return this.http.get<AssignmentSubmission[]>(`${this.baseUrl}/submissions`, { params });
  }

  submitAssignment(submission: Partial<AssignmentSubmission> & { assignmentId: string; studentId: string }): Observable<AssignmentSubmission> {
    return this.http.post<AssignmentSubmission>(`${this.baseUrl}/submissions`, submission);
  }

  downloadSubmissionDocument(submissionId: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/submissions/${submissionId}/document`, { responseType: 'blob' });
  }

  gradeSubmission(
    submissionId: string,
    marksAwarded: number,
    feedbackComment: string,
    gradedBy?: string
  ): Observable<AssignmentSubmission> {
    return this.http.put<AssignmentSubmission>(`${this.baseUrl}/grades/${submissionId}`, {
      marksAwarded,
      feedbackComment,
      gradedBy,
    });
  }

  // 9. Attendance Engine
  getAttendance(studentId?: string, classId?: string): Observable<AttendanceRecord[]> {
    let params = new HttpParams();
    if (studentId) params = params.set('studentId', studentId);
    if (classId) params = params.set('classId', classId);
    return this.http.get<AttendanceRecord[]>(`${this.baseUrl}/attendance`, { params });
  }

  recordAttendance(record: Partial<AttendanceRecord>): Observable<AttendanceRecord> {
    return this.http.post<AttendanceRecord>(`${this.baseUrl}/attendance`, record);
  }

  getAttendanceSummary(studentId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/attendance/summary/${studentId}`);
  }

  // 10. Quizzes & Batch Materials Engine
  getQuizzes(classId?: string, courseId?: string): Observable<Quiz[]> {
    let params = new HttpParams();
    if (classId) params = params.set('classId', classId);
    if (courseId) params = params.set('courseId', courseId);
    return this.http.get<Quiz[]>(`${this.baseUrl}/quizzes`, { params });
  }

  createQuiz(quiz: Partial<Quiz>): Observable<Quiz> {
    return this.http.post<Quiz>(`${this.baseUrl}/quizzes`, quiz);
  }

  deleteQuiz(id: string): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.baseUrl}/quizzes/${id}`);
  }

  submitQuiz(quizId: string, payload: { studentId: string; studentName?: string; answers: Record<string, number> }): Observable<QuizAttempt> {
    return this.http.post<QuizAttempt>(`${this.baseUrl}/quizzes/${quizId}/submit`, payload);
  }

  getQuizAttempts(quizId?: string, studentId?: string, classId?: string): Observable<QuizAttempt[]> {
    let params = new HttpParams();
    if (quizId) params = params.set('quizId', quizId);
    if (studentId) params = params.set('studentId', studentId);
    if (classId) params = params.set('classId', classId);
    return this.http.get<QuizAttempt[]>(`${this.baseUrl}/quiz-attempts`, { params });
  }

  reviewQuizAttempt(attemptId: string, payload: { score: number; lecturerFeedback: string; reviewedBy?: string }): Observable<QuizAttempt> {
    return this.http.put<QuizAttempt>(`${this.baseUrl}/quiz-attempts/${attemptId}/review`, payload);
  }

  getMaterials(classId?: string, courseId?: string): Observable<BatchMaterial[]> {
    let params = new HttpParams();
    if (classId) params = params.set('classId', classId);
    if (courseId) params = params.set('courseId', courseId);
    return this.http.get<BatchMaterial[]>(`${this.baseUrl}/materials`, { params });
  }

  createMaterial(material: Partial<BatchMaterial>): Observable<BatchMaterial> {
    return this.http.post<BatchMaterial>(`${this.baseUrl}/materials`, material);
  }

  deleteMaterial(id: string): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.baseUrl}/materials/${id}`);
  }

  // 11. Certificates / Certifications Engine
  getCertificates(studentId?: string): Observable<Certificate[]> {
    let params = new HttpParams();
    if (studentId) params = params.set('studentId', studentId);
    return this.http.get<Certificate[]>(`${this.baseUrl}/certificates`, { params });
  }

  validateAndIssueCertificate(payload: {
    studentId: string;
    studentName: string;
    courseId?: string;
    courseName: string;
    language?: string;
    level?: string;
    attendanceRate?: number;
    overallGrade?: number;
  }): Observable<Certificate> {
    return this.http.post<Certificate>(`${this.baseUrl}/certificates/validate-and-issue`, payload);
  }

  deleteCertificate(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/certificates/${id}`);
  }

  // 12. Announcements CRUD
  getAnnouncements(): Observable<Announcement[]> {
    return this.http.get<Announcement[]>(`${this.baseUrl}/announcements`);
  }

  createAnnouncement(announcement: Partial<Announcement>): Observable<Announcement> {
    return this.http.post<Announcement>(`${this.baseUrl}/announcements`, announcement);
  }

  updateAnnouncement(id: string, updates: Partial<Announcement>): Observable<Announcement> {
    return this.http.put<Announcement>(`${this.baseUrl}/announcements/${id}`, updates);
  }

  deleteAnnouncement(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/announcements/${id}`);
  }

  // 13. CMS & Settings CRUD
  getSiteSettings(): Observable<SiteSettings> {
    return this.http.get<SiteSettings>(`${this.baseUrl}/cms/settings`);
  }

  updateSiteSettings(settings: Partial<SiteSettings>): Observable<SiteSettings> {
    return this.http.put<SiteSettings>(`${this.baseUrl}/cms/settings`, settings);
  }

  getPageBlocks(): Observable<PageBlock[]> {
    return this.http.get<PageBlock[]>(`${this.baseUrl}/cms/page-blocks`);
  }

  updatePageBlock(id: string, updates: Partial<PageBlock>): Observable<PageBlock> {
    return this.http.put<PageBlock>(`${this.baseUrl}/cms/page-blocks/${id}`, updates);
  }

  getGallery(): Observable<GalleryItem[]> {
    return this.http.get<GalleryItem[]>(`${this.baseUrl}/cms/gallery`);
  }

  createGalleryItem(item: Partial<GalleryItem>): Observable<GalleryItem> {
    return this.http.post<GalleryItem>(`${this.baseUrl}/cms/gallery`, item);
  }

  updateGalleryItem(id: string, item: Partial<GalleryItem>): Observable<GalleryItem> {
    return this.http.put<GalleryItem>(`${this.baseUrl}/cms/gallery/${id}`, item);
  }

  deleteGalleryItem(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/cms/gallery/${id}`);
  }

  getAuditLogs(): Observable<AuditLogItem[]> {
    return this.http.get<AuditLogItem[]>(`${this.baseUrl}/cms/audit-logs`);
  }

  createAuditLog(log: Partial<AuditLogItem>): Observable<AuditLogItem> {
    return this.http.post<AuditLogItem>(`${this.baseUrl}/cms/audit-logs`, log);
  }

  // 14. Registration, Document Verification, Approval & Email Dispatch
  getRegistrations(status?: string): Observable<RegistrationApplication[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<RegistrationApplication[]>(`${this.baseUrl}/registrations`, { params });
  }

  registerStudent(payload: Record<string, any>): Observable<RegistrationApplication> {
    return this.http.post<RegistrationApplication>(`${this.baseUrl}/registrations`, payload);
  }

  approveRegistration(id: string, reviewedBy?: string): Observable<RegistrationApplication> {
    return this.http.post<RegistrationApplication>(`${this.baseUrl}/registrations/${id}/approve`, { reviewedBy });
  }

  rejectRegistration(id: string, reason: string, reviewedBy?: string): Observable<RegistrationApplication> {
    return this.http.post<RegistrationApplication>(`${this.baseUrl}/registrations/${id}/reject`, {
      reason,
      reviewedBy
    });
  }

  resendRegistrationEmail(id: string): Observable<RegistrationApplication> {
    return this.http.post<RegistrationApplication>(`${this.baseUrl}/registrations/${id}/resend-email`, {});
  }

  getEmailStatus(): Observable<{ configured: boolean; host: string | null; port: number; secure: boolean; from: string; hasUser: boolean }> {
    return this.http.get<{ configured: boolean; host: string | null; port: number; secure: boolean; from: string; hasUser: boolean }>(
      `${this.baseUrl}/email-logs/status`
    );
  }

  getParentData(studentId: string, parentId?: string): Observable<any> {
    let params = new HttpParams();
    if (parentId) params = params.set('parentId', parentId);
    return this.http.get<any>(`${this.baseUrl}/parent/${studentId}`, { params });
  }

  getParentWardOverview(parentId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/parent/ward/${encodeURIComponent(parentId)}`);
  }

  getEmailLogs(): Observable<EmailDispatchLog[]> {
    return this.http.get<EmailDispatchLog[]>(`${this.baseUrl}/email-logs`);
  }

  // 15. Teachers & Faculty Directory
  getTeachers(): Observable<Lecturer[]> {
    return this.http.get<Lecturer[]>(`${this.baseUrl}/teachers`);
  }

  createTeacher(teacher: Partial<Lecturer>): Observable<Lecturer> {
    return this.http.post<Lecturer>(`${this.baseUrl}/teachers`, teacher);
  }

  onboardTeacher(payload: Record<string, any>): Observable<{
    teacher: Lecturer;
    user: User;
    credentials: {
      loginEmail: string;
      personalEmail: string;
      tempPassword: string;
      isTemporaryPassword: boolean;
    };
    emailDispatch?: EmailDispatchLog;
  }> {
    return this.http.post<{
      teacher: Lecturer;
      user: User;
      credentials: {
        loginEmail: string;
        personalEmail: string;
        tempPassword: string;
        isTemporaryPassword: boolean;
      };
      emailDispatch?: EmailDispatchLog;
    }>(`${this.baseUrl}/teachers/onboard`, payload);
  }

  updateTeacher(id: string, teacher: Partial<Lecturer>): Observable<Lecturer> {
    return this.http.put<Lecturer>(`${this.baseUrl}/teachers/${id}`, teacher);
  }

  deleteTeacher(
    id: string,
    userId?: string
  ): Observable<{
    success: boolean;
    deletedTeacherId?: string;
    deletedUserId?: string;
    deletedTeacherIds?: string[];
    deletedUserIds?: string[];
    message: string;
  }> {
    let params = new HttpParams();
    if (userId) params = params.set('userId', userId);
    return this.http.delete<{
      success: boolean;
      deletedTeacherId?: string;
      deletedUserId?: string;
      deletedTeacherIds?: string[];
      deletedUserIds?: string[];
      message: string;
    }>(`${this.baseUrl}/teachers/${encodeURIComponent(id)}`, { params });
  }
}
