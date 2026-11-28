export type LanguageSlug = 
  | 'english' 
  | 'german' 
  | 'japanese' 
  | 'french' 
  | 'russian' 
  | 'italian' 
  | 'korean' 
  | 'chinese';

export interface Language {
  id: string;
  name: string;
  nativeName: string;
  slug: LanguageSlug;
  code: string;
  description: string;
  levels: string[];
  examBoards: string[];
  flagEmoji: string;
  iconName: string;
  popularTracks: string[];
  isActive: boolean;
  displayOrder: number;
}

export interface Course {
  id: string;
  name: string;
  title?: string; // Alias for name
  code: string;
  languageId: string;
  languageName: string;
  level: string; // e.g., 'A1-B2', 'Band 7.5+', 'N5-N2'
  category: 'Flagship' | 'Grammar' | 'Audio Lab' | 'Clinical' | 'Exam Prep' | 'Fluency' | 'Auxiliary';
  description: string;
  objectives: string[];
  thumbnail: string;
  thumbnailData?: string;
  bgGradient: string;
  courseFee: number;
  feeLkr?: number; // Alias for courseFee
  registrationFee: number;
  durationWeeks: number;
  duration?: string; // Formatted duration e.g. '16 Weeks'
  startDate: string;
  endDate: string;
  classType: 'Physical' | 'Online' | 'Hybrid';
  maxCapacity: number;
  enrolledCount: number;
  assignedLecturerId: string;
  assignedLecturerName: string;
  status: 'active' | 'upcoming' | 'completed' | 'archived';
  progressPercentage?: number;
  hasCertificate: boolean;
  totalModulesCount: number;
  modulesCount?: number;
  totalHours?: number;
  featured?: boolean;
}

export interface CourseModule {
  id: string;
  courseId: string;
  moduleNumber: number;
  title: string;
  description: string;
  learningObjectives: string[];
  estimatedHours: number;
  order: number;
  isPublished: boolean;
  progressPercent: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  lessonNumber: number;
  title: string;
  description: string;
  content: string; // Rich text / markdown / lesson text
  videoUrl?: string;
  audioUrl?: string;
  audioPronunciationWord?: string;
  audioPronunciationIpa?: string;
  pdfUrl?: string;
  durationMinutes: number;
  isCompleted?: boolean;
  isPublished: boolean;
}

export interface ClassCohort {
  id: string;
  courseId: string;
  courseName: string;
  languageName: string;
  name: string; // e.g., 'German Intensive Core - Morning Batch A'
  code: string;
  roomName: string;
  lecturerId: string;
  lecturerName: string;
  lecturerAvatar: string;
  scheduleDescription: string;
  schedule?: string;
  meetingPlatform: 'Zoom' | 'Google Meet' | 'In-Person';
  meetingUrl?: string;
  zoomLink?: string;
  meetingId?: string;
  meetingPasscode?: string;
  capacity: number;
  enrolledCount?: number;
  studentIds: string[];
  startDate?: string;
  intakeLabel?: string;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  zoomVersion?: string;
}

export interface RegistrationApplication {
  id: string;
  studentId: string;
  studentUserId?: string;
  guardianUserId?: string;
  fullName: string;
  callingName?: string;
  nicPassport?: string;
  dob?: string;
  gender?: string;
  email: string;
  personalEmail?: string;
  systemLoginEmail?: string;
  phone: string;
  address?: string;
  courseId: string;
  courseName: string;
  cohortId: string;
  cohortName?: string;
  batchStartDate?: string;
  studyMode?: string;
  intakeBatch?: string;
  purpose?: string;
  guardianName?: string;
  guardianRelation?: string;
  guardianPhone?: string;
  guardianEmail?: string;
  paymentMethod: string;
  bankSlipRef?: string;
  nicDocumentName?: string;
  nicDocumentDataUrl?: string;
  paymentReceiptName?: string;
  paymentReceiptDataUrl?: string;
  fees: {
    registrationFee: number;
    courseFee: number;
    totalDue: number;
    currency: string;
  };
  paymentStatus: 'Cleared' | 'Pending Verification' | 'cleared' | 'pending_verification';
  status: 'Pending' | 'Approved' | 'Rejected';
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  submittedAt?: string;
  registeredAt?: string;
  matriculationCompleted?: boolean;
  studentCredentials?: {
    loginEmail: string;
    personalEmail?: string;
    studentId: string;
    tempPassword: string;
  };
  guardianCredentials?: {
    loginEmail: string;
    personalEmail?: string;
    tempPassword: string;
    linkedStudentId?: string;
  };
  emailDispatches?: EmailDispatchLog[];
}

export interface ScheduleEvent {
  id: string;
  classId: string;
  className: string;
  courseName: string;
  title: string;
  dayOfWeek: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  dateStr: string;
  date?: string;
  startTime: string; // '09:00'
  endTime: string;   // '10:30'
  timezone: string;
  lecturerName: string;
  instructorName?: string;
  roomOrLink: string;
  zoomJoinUrl?: string;
  recordingUrl?: string;
  category: 'live_class' | 'audio_lab' | 'clinical' | 'exam' | 'speaking' | 'office_hours';
  isLiveNow?: boolean;
  status: 'scheduled' | 'live' | 'completed' | 'cancelled';
}

export interface Assignment {
  id: string;
  courseId: string;
  courseName: string;
  classId?: string;
  className?: string;
  lecturerId?: string;
  lecturerName?: string;
  title: string;
  description: string;
  instructions: string;
  dueDateTime: string;
  dueDate?: string;
  totalMarks: number;
  maxScore?: number;
  category: 'coursework' | 'exercise_sheet' | 'audio_recording' | 'essay' | 'case_study' | 'project';
  status: 'open' | 'closed' | 'pending' | 'in_progress' | 'submitted' | 'graded';
  attachmentUrl?: string;
  documentName?: string;
  documentMimeType?: string;
  documentData?: string;
  documentUrl?: string;
  submissionCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  assignmentTitle?: string;
  courseId?: string;
  courseName?: string;
  classId?: string;
  className?: string;
  studentId: string;
  studentUserId?: string;
  studentName: string;
  studentEmail?: string;
  submissionDate: string;
  content?: string;
  fileName?: string;
  fileMimeType?: string;
  fileData?: string;
  fileUrl?: string;
  audioBlobUrl?: string;
  notes?: string;
  status: 'submitted' | 'graded' | 'late';
  marksAwarded?: number;
  grade?: number;
  letterGrade?: 'A' | 'B' | 'C' | 'F';
  feedbackComment?: string;
  feedback?: string;
  gradedBy?: string;
  gradedById?: string;
  gradedAt?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  questionText?: string;
  options: string[];
  correctOptionIndex: number;
  correctAnswerIndex?: number;
  points?: number;
  explanation: string;
  cefrLevel?: string;
}

export interface Lecturer {
  id: string;
  name: string;
  title: string;
  language: string;
  avatarUrl: string;
  remoteAvatarUrl?: string;
  qualifications: string;
  stats: string;
  bio: string;
  badge: string;
  email?: string;
  personalEmail?: string;
  phone?: string;
  userId?: string;
  avatarData?: string;
  status?: 'active' | 'inactive';
}

export interface Quiz {
  id: string;
  courseId: string;
  classId?: string;
  className?: string;
  title: string;
  description: string;
  timeLimitMinutes: number;
  passingScore: number;
  totalQuestions: number;
  questions: QuizQuestion[];
  isPublished: boolean;
  createdBy?: string;
  createdByName?: string;
  createdAt?: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  courseId?: string;
  classId?: string;
  className?: string;
  studentId: string;
  studentName?: string;
  score: number;
  totalScore: number;
  correctCount?: number;
  totalQuestions?: number;
  passed: boolean;
  answers?: Record<string, number>;
  lecturerAdjustedScore?: number;
  lecturerFeedback?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  completedAt: string;
}

export interface BatchMaterial {
  id: string;
  courseId: string;
  classId: string;
  className?: string;
  title: string;
  description?: string;
  materialType: 'PDF' | 'VIDEO' | 'AUDIO' | 'SLIDES' | 'LINK';
  fileUrl: string;
  fileName?: string;
  uploadedBy?: string;
  uploadedByName?: string;
  uploadedAt: string;
}

export interface StudentLessonProgress {
  studentId: string;
  courseId: string;
  moduleId: string;
  lessonId: string;
  completed: boolean;
  completedAt: string;
}

export interface CourseProgressMetric {
  courseId: string;
  completedLessons: number;
  totalLessons: number;
  completedModules: number;
  totalModules: number;
  percentage: number;
}

export interface StudentProgressResponse {
  studentId: string;
  completedLessonIds: string[];
  completedModuleIds: string[];
  byCourse: Record<string, CourseProgressMetric>;
}

export interface EmailDispatchLog {
  id: string;
  toEmail: string;
  recipientName: string;
  recipientRole: string;
  subject: string;
  bodyPreview: string;
  credentials?: {
    loginEmail: string;
    studentId?: string;
    tempPassword: string;
  };
  deliveryStatus: 'sent' | 'queued_local' | 'failed';
  deliveryError?: string;
  sentAt: string;
}

export interface AttendanceRecord {
  id: string;
  classId: string;
  className: string;
  studentId: string;
  studentName: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  sessionTopic: string;
  hoursAttended: number;
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  studentId: string;
  studentUserId?: string;
  studentName: string;
  courseName: string;
  courseId?: string;
  language: string;
  level: string;
  cefrLevel?: string;
  issueDate: string;
  gradeAchieved: string;
  attendanceRate?: number;
  overallGrade?: number;
  verificationCode: string;
  verificationQrCode?: string;
  authorizedSignature: string;
  issuedBy?: string;
  issuedByName?: string;
  issuedByRole?: string;
  createdAt?: string;
  isIssued: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorName?: string;
  authorRole?: string;
  targetAudience?: 'all' | 'students' | 'teachers' | 'course';
  courseId?: string;
  priority?: 'normal' | 'important' | 'urgent';
  createdAt?: string;
  date?: string;
  isGlobal?: boolean;
  targetRoles?: string[];
  targetRole?: string;
}
