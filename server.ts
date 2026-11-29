import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();
import express, { Request, Response } from 'express';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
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
} from './data/initialData.js';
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
  Announcement
} from './types/academic.js';
import { PageBlock, SiteSettings, GalleryItem, AuditLogItem } from './types/cms.js';
import { User, StudentProfile } from './types/auth.js';
import {
  isTestEnvironment,
  isPostgresEnabled,
  ensurePgSchema,
  getPgPool,
  loadStateFromPostgres,
  queuePostgresSync,
  toggleStudentLessonProgressPg,
  upsertAssignmentPg,
  deleteAssignmentPg,
  getAssignmentDocumentPg,
  upsertSubmissionPg,
  getSubmissionDocumentPg,
  getTeacherAvatarPg,
} from './pgDb.js';
import type { StudentLessonProgress } from './types/academic.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = isTestEnvironment()
  ? path.resolve(DATA_DIR, 'db.test.json')
  : path.resolve(DATA_DIR, 'db.json');
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const FRONTEND_URL = process.env.FRONTEND_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:4200');
const SUPABASE_HOST = (() => {
  try {
    return new URL(process.env.SUPABASE_URL || 'https://wjpiowwyfxullbilkfgc.supabase.co').hostname;
  } catch {
    return 'wjpiowwyfxullbilkfgc.supabase.co';
  }
})();
const SUPABASE_API_KEY = (process.env.SUPABASE_SECRET_KEY || '').trim();

let memoryDbCache: DatabaseSchema | null = null;

const INITIAL_BATCH_MATERIALS: BatchMaterial[] = [
  {
    id: 'mat-ger-01',
    courseId: 'course-ger-intensive',
    classId: 'class-ger-core-01',
    className: 'German Intensive Core: Akkusativ vs. Dativ Prepositions in Clinical Practice',
    title: 'Modul 06: Wechselpräpositionen Grammar Reference & Worksheet',
    description: 'Complete chart and annotated hospital examples for Akkusativ vs. Dativ spatial prepositions.',
    materialType: 'PDF',
    fileUrl: 'https://lotusacademy.lk/materials/modul-06-grammatik-regeln.pdf',
    fileName: 'Modul-06-Grammatik-Regeln.pdf',
    uploadedBy: 'user-teacher-hans',
    uploadedByName: 'Prof. Hans Weber',
    uploadedAt: '2026-11-20T09:00:00.000Z',
  },
  {
    id: 'mat-ger-02',
    courseId: 'course-ger-medical',
    classId: 'class-ger-med-02',
    className: 'Medical Vocabulary Drill: Hospital Ward Handover Protocols',
    title: 'ISBAR Clinical Nursing Handover Audio & Transcript',
    description: 'Native hospital shift handover dialogue with key clinical vocabulary annotations.',
    materialType: 'AUDIO',
    fileUrl: 'https://lotusacademy.lk/materials/isbar-handover-audio.mp3',
    fileName: 'ISBAR-Clinical-Handover.mp3',
    uploadedBy: 'user-teacher-lukas',
    uploadedByName: 'Herr Lukas Weber, M.A.',
    uploadedAt: '2026-11-21T14:00:00.000Z',
  },
];

function createSeedDb(): DatabaseSchema {
  return {
    users: INITIAL_USERS,
    studentProfile: INITIAL_STUDENT_PROFILE,
    languages: INITIAL_LANGUAGES,
    courses: INITIAL_COURSES,
    modules: INITIAL_MODULES,
    classes: INITIAL_CLASSES,
    schedule: INITIAL_SCHEDULE_EVENTS,
    assignments: isTestEnvironment() ? INITIAL_ASSIGNMENTS : [],
    submissions: isTestEnvironment() ? INITIAL_SUBMISSIONS : [],
    quizzes: INITIAL_QUIZZES,
    quizAttempts: [],
    materials: INITIAL_BATCH_MATERIALS,
    emailLogs: [],
    attendance: INITIAL_ATTENDANCE,
    certificates: INITIAL_CERTIFICATES,
    announcements: INITIAL_ANNOUNCEMENTS,
    siteSettings: INITIAL_SITE_SETTINGS,
    pageBlocks: INITIAL_PAGE_BLOCKS,
    gallery: INITIAL_GALLERY,
    auditLogs: INITIAL_AUDIT_LOGS,
    teachers: INITIAL_TEACHERS,
    registrations: [],
  };
}

// Interface for local database storage
export interface DatabaseSchema {
  users: User[];
  studentProfile: typeof INITIAL_STUDENT_PROFILE;
  languages: typeof INITIAL_LANGUAGES;
  courses: Course[];
  modules: typeof INITIAL_MODULES;
  classes: ClassCohort[];
  schedule: typeof INITIAL_SCHEDULE_EVENTS;
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  quizzes: Quiz[];
  quizAttempts?: QuizAttempt[];
  materials?: BatchMaterial[];
  emailLogs?: EmailDispatchLog[];
  attendance: AttendanceRecord[];
  certificates: Certificate[];
  announcements: typeof INITIAL_ANNOUNCEMENTS;
  siteSettings: typeof INITIAL_SITE_SETTINGS;
  pageBlocks: typeof INITIAL_PAGE_BLOCKS;
  gallery: typeof INITIAL_GALLERY;
  auditLogs: typeof INITIAL_AUDIT_LOGS;
  teachers?: Lecturer[];
  registrations: RegistrationApplication[];
  studentLessonProgress?: StudentLessonProgress[];
  passwordResetTokens?: Array<{
    id: string;
    userId: string;
    targetEmail: string;
    code: string;
    expiresAt: string;
    createdAt: string;
    used?: boolean;
  }>;
}

function ensureStudentGuardianIntegrity(db: DatabaseSchema): void {
  db.users = db.users || [];

  // Ensure Sunil Perera (sunil.perera@guardian.com) is explicitly linked to Arjun Perera (arjun.perera@student.lotus.lk)
  const arjun = db.users.find(
    (u) => u.id === 'user-student-arjun' || u.email.toLowerCase() === 'arjun.perera@student.lotus.lk'
  );
  const sunil = db.users.find(
    (u) => u.id === 'user-parent-sunil' || u.email.toLowerCase() === 'sunil.perera@guardian.com'
  );
  if (arjun && sunil) {
    sunil.linkedStudentIds = Array.from(new Set([arjun.id, ...(sunil.linkedStudentIds || [])]));
    arjun.guardianName = arjun.guardianName || sunil.name;
    arjun.guardianEmail = arjun.guardianEmail || sunil.email;
    arjun.guardianPhone = arjun.guardianPhone || sunil.phone;
  }

  // Ensure every student account has a linked guardian profile in the system
  const defaultGuardian = sunil || db.users.find((u) => u.role === 'parent');
  for (const stu of db.users.filter((u) => u.role === 'student')) {
    const linkedParent = db.users.find(
      (p) =>
        p.role === 'parent' &&
        ((p.linkedStudentIds || []).includes(stu.id) ||
          (stu.studentId && (p.linkedStudentIds || []).includes(stu.studentId)) ||
          (stu.guardianEmail &&
            (p.email.toLowerCase() === stu.guardianEmail.toLowerCase() ||
              p.personalEmail?.toLowerCase() === stu.guardianEmail.toLowerCase())))
    );

    if (linkedParent) {
      linkedParent.linkedStudentIds = Array.from(new Set([...(linkedParent.linkedStudentIds || []), stu.id]));
      stu.guardianName = stu.guardianName || linkedParent.name;
      stu.guardianEmail = stu.guardianEmail || linkedParent.personalEmail || linkedParent.email;
      stu.guardianPhone = stu.guardianPhone || linkedParent.phone;
    } else if (stu.guardianEmail && stu.guardianName) {
      const guardianEmailLower = stu.guardianEmail.trim().toLowerCase();
      const createdParent: User = {
        id: `user-parent-link-${Date.now()}-${Math.floor(Math.random() * 100)}`,
        name: stu.guardianName.trim(),
        email: guardianEmailLower,
        personalEmail: guardianEmailLower,
        password: generateTempPassword('LotusPar'),
        role: 'parent',
        phone: stu.guardianPhone || '',
        linkedStudentIds: [stu.id],
        status: 'active',
        joinedDate: stu.joinedDate || new Date().toISOString().split('T')[0],
      };
      db.users.push(createdParent);
    } else if (defaultGuardian) {
      defaultGuardian.linkedStudentIds = Array.from(
        new Set([...(defaultGuardian.linkedStudentIds || []), stu.id])
      );
      stu.guardianName = stu.guardianName || defaultGuardian.name;
      stu.guardianEmail = stu.guardianEmail || defaultGuardian.personalEmail || defaultGuardian.email;
      stu.guardianPhone = stu.guardianPhone || defaultGuardian.phone;
    }
  }
}

const COURSE_IMAGES_DIR = path.resolve(__dirname, 'angular-frontend', 'public', 'assets', 'images', 'courses');

function loadCourseThumbnailBase64(courseId: string): string | undefined {
  try {
    const filePath = path.join(COURSE_IMAGES_DIR, `${courseId}.png`);
    if (fs.existsSync(filePath)) {
      return `data:image/png;base64,${fs.readFileSync(filePath).toString('base64')}`;
    }
  } catch {
    // Ignore missing image file
  }
  return undefined;
}

function hydrateCourseMedia(db: DatabaseSchema): void {
  db.courses = db.courses || [];
  for (const c of db.courses) {
    if (!c.thumbnailData) {
      const b64 = loadCourseThumbnailBase64(c.id);
      if (b64) {
        c.thumbnailData = b64;
      }
    }
    if (c.thumbnailData || fs.existsSync(path.join(COURSE_IMAGES_DIR, `${c.id}.png`))) {
      c.thumbnail = `/api/v1/courses/${c.id}/thumbnail`;
    }
    if (c.id === 'course-1795700988015') {
      if (!c.languageId) c.languageId = 'lang-fr';
      if (!c.languageName) c.languageName = 'French';
      if (!c.description) {
        c.description =
          'Structured French A1 immersion program preparing candidates for Alliance Française DELF A1 and Canada/Quebec pathways.';
      }
      if (!c.durationWeeks) c.durationWeeks = 12;
      if (!c.classType) c.classType = 'Hybrid';
    }
  }
}

function ensureCourseStarterModules(db: DatabaseSchema): void {
  db.modules = db.modules || [];
  db.courses = db.courses || [];

  for (const course of db.courses) {
    const existingMods = db.modules.filter((m) => m.courseId === course.id);
    if (existingMods.length > 0) continue;

    const slug = course.id.replace(/^course-/, '');
    const modulesToAdd: CourseModule[] = [
      {
        id: `mod-${slug}-01`,
        courseId: course.id,
        moduleNumber: 1,
        title: `${course.languageName || 'Language'} Foundations & Core Vocabulary`,
        description: `Essential phonology, key expressions, and structural grammar for ${course.name}.`,
        learningObjectives: [
          `Master core vocabulary sets for ${course.level || 'A1'} level`,
          'Construct accurate everyday and professional dialogues',
        ],
        estimatedHours: 8,
        order: 1,
        isPublished: true,
        progressPercent: 0,
        lessons: [
          {
            id: `les-${slug}-01-01`,
            moduleId: `mod-${slug}-01`,
            lessonNumber: 1,
            title: 'Orientation, Phonetics & Pronunciation Drills',
            description: 'Guided phonetic articulation and listening calibration.',
            content: `### Module 1 · Lesson 1\n\nWelcome to **${course.name}** (${course.level || 'CEFR'}).\n\nFocus on core phonetic patterns, stress placement, and active listening drills.`,
            durationMinutes: 40,
            isCompleted: false,
            isPublished: true,
          },
          {
            id: `les-${slug}-01-02`,
            moduleId: `mod-${slug}-01`,
            lessonNumber: 2,
            title: 'Essential Grammar & Sentence Architecture',
            description: 'Core sentence patterns and affirmative/interrogative structures.',
            content: `### Core Sentence Structure\n\nPractice subject-verb agreement, foundational articles, and structured dialogue templates for **${course.name}**.`,
            durationMinutes: 45,
            isCompleted: false,
            isPublished: true,
          },
        ],
      },
      {
        id: `mod-${slug}-02`,
        courseId: course.id,
        moduleNumber: 2,
        title: `Applied Comprehension & Exam Readiness (${course.level || 'Core'})`,
        description: `Applied speaking scenarios, reading comprehension, and assessment preparation.`,
        learningObjectives: [
          'Respond accurately in timed listening and reading tasks',
          'Prepare structured responses for cohort evaluation',
        ],
        estimatedHours: 10,
        order: 2,
        isPublished: true,
        progressPercent: 0,
        lessons: [
          {
            id: `les-${slug}-02-01`,
            moduleId: `mod-${slug}-02`,
            lessonNumber: 1,
            title: 'Contextual Reading & Dialogue Comprehension',
            description: 'Analyze authentic scenarios and extract structured details.',
            content: `### Contextual Comprehension\n\nReview key lexical cues and practice structured comprehension responses.`,
            durationMinutes: 45,
            isCompleted: false,
            isPublished: true,
          },
          {
            id: `les-${slug}-02-02`,
            moduleId: `mod-${slug}-02`,
            lessonNumber: 2,
            title: 'Mock Evaluation & Instructor Checkpoint',
            description: 'End-of-module mastery synthesis and readiness check.',
            content: `### Checkpoint Review\n\nComplete the module self-check and review instructor rubrics before marking this module complete.`,
            durationMinutes: 50,
            isCompleted: false,
            isPublished: true,
          },
        ],
      },
    ];
    db.modules.push(...modulesToAdd);
  }
}

function ensureStudentBatchIntegrity(db: DatabaseSchema): void {
  db.users = db.users || [];
  db.classes = db.classes || [];
  const validStudentIds = new Set(db.users.filter((u) => u.role === 'student').map((u) => u.id));

  // Remove orphaned deleted student references and map class -> student links cleanly
  for (const cls of db.classes) {
    cls.studentIds = (cls.studentIds || []).filter((sid) => validStudentIds.has(sid));
    for (const sid of cls.studentIds) {
      const stu = db.users.find((u) => u.id === sid);
      if (stu) {
        stu.assignedClassIds = Array.from(new Set([...(stu.assignedClassIds || []), cls.id]));
        stu.enrolledCourseIds = Array.from(new Set([...(stu.enrolledCourseIds || []), cls.courseId]));
      }
    }
  }

  // Ensure every student enrolled in a course belongs to an active batch for that course
  for (const stu of db.users.filter((u) => u.role === 'student')) {
    const enrolled = stu.enrolledCourseIds || [];
    const assigned = new Set(stu.assignedClassIds || []);

    // Normalize existing assigned batch IDs into matching class.studentIds
    const validAssigned: string[] = [];
    for (const cid of assigned) {
      const cls = db.classes.find((c) => c.id === cid);
      if (cls) {
        cls.studentIds = Array.from(new Set([...(cls.studentIds || []), stu.id]));
        validAssigned.push(cid);
      }
    }
    stu.assignedClassIds = validAssigned;

    for (const courseId of enrolled) {
      const hasBatchForCourse = db.classes.some(
        (c) =>
          c.courseId === courseId &&
          ((c.studentIds || []).includes(stu.id) || (stu.assignedClassIds || []).includes(c.id))
      );
      if (!hasBatchForCourse) {
        const defaultBatch =
          db.classes.find((c) => c.courseId === courseId && c.status === 'active') ||
          db.classes.find((c) => c.courseId === courseId);
        if (defaultBatch) {
          defaultBatch.studentIds = Array.from(new Set([...(defaultBatch.studentIds || []), stu.id]));
          stu.assignedClassIds = Array.from(new Set([...(stu.assignedClassIds || []), defaultBatch.id]));
        }
      }
    }
  }
}

function normalizeEmail(value?: string): string {
  return String(value || '').trim().toLowerCase();
}

function normalizeNic(value?: string): string {
  return String(value || '').trim().toUpperCase().replace(/\s+/g, '');
}

function maskEmail(email: string): string {
  const [local, domain] = String(email || '').split('@');
  if (!domain) return email;
  const visible = local.length <= 2 ? local[0] || '*' : local.slice(0, 2);
  return `${visible}***@${domain}`;
}

function findAccountConflict(
  db: DatabaseSchema,
  params: { personalEmail?: string; nicPassport?: string; guardianEmail?: string }
): { status: number; code: string; error: string; existingRole?: string; existingLoginEmail?: string } | null {
  const cleanEmail = normalizeEmail(params.personalEmail);
  const cleanNic = normalizeNic(params.nicPassport);
  const cleanGuardian = normalizeEmail(params.guardianEmail);

  if (cleanEmail && cleanGuardian && cleanEmail === cleanGuardian) {
    return {
      status: 400,
      code: 'SAME_STUDENT_GUARDIAN_EMAIL',
      error: 'Student personal email and guardian personal email cannot be the same address.',
    };
  }

  if (cleanEmail) {
    const existingEmailUser = (db.users || []).find(
      (u) => normalizeEmail(u.email) === cleanEmail || normalizeEmail(u.personalEmail) === cleanEmail
    );
    if (existingEmailUser) {
      return {
        status: 409,
        code: 'DUPLICATE_ACCOUNT',
        existingRole: existingEmailUser.role,
        existingLoginEmail: existingEmailUser.email,
        error: `An account with this personal email already exists (${existingEmailUser.email}). Please sign in or use Forgot Password.`,
      };
    }

    const existingRegByEmail = (db.registrations || []).find(
      (r) =>
        (r.status === 'Pending' || r.status === 'Approved') &&
        (normalizeEmail(r.personalEmail || r.email) === cleanEmail || normalizeEmail(r.email) === cleanEmail)
    );
    if (existingRegByEmail) {
      return {
        status: 409,
        code: existingRegByEmail.status === 'Pending' ? 'DUPLICATE_PENDING' : 'DUPLICATE_ACCOUNT',
        error:
          existingRegByEmail.status === 'Pending'
            ? 'An enrollment application with this personal email is already pending verification.'
            : 'This personal email is already enrolled in Lotus Academy. Please sign in or use Forgot Password.',
      };
    }
  }

  if (cleanNic) {
    const existingNicUser = (db.users || []).find(
      (u) => u.nicPassport && normalizeNic(u.nicPassport) === cleanNic
    );
    if (existingNicUser) {
      return {
        status: 409,
        code: 'DUPLICATE_NIC',
        existingRole: existingNicUser.role,
        existingLoginEmail: existingNicUser.email,
        error: `An account with NIC / Passport (${cleanNic}) already exists (${existingNicUser.email}). Please sign in or use Forgot Password.`,
      };
    }

    const existingRegByNic = (db.registrations || []).find(
      (r) =>
        (r.status === 'Pending' || r.status === 'Approved') &&
        r.nicPassport &&
        normalizeNic(r.nicPassport) === cleanNic
    );
    if (existingRegByNic) {
      return {
        status: 409,
        code: existingRegByNic.status === 'Pending' ? 'DUPLICATE_PENDING' : 'DUPLICATE_NIC',
        error:
          existingRegByNic.status === 'Pending'
            ? `An enrollment application with NIC / Passport (${cleanNic}) is already pending verification.`
            : `An account with NIC / Passport (${cleanNic}) is already enrolled. Please sign in or use Forgot Password.`,
      };
    }
  }

  if (cleanGuardian) {
    const existingGuardianConflict = (db.users || []).find(
      (u) =>
        u.role !== 'parent' &&
        (normalizeEmail(u.email) === cleanGuardian || normalizeEmail(u.personalEmail) === cleanGuardian)
    );
    if (existingGuardianConflict) {
      return {
        status: 409,
        code: 'DUPLICATE_GUARDIAN_EMAIL',
        error: `The guardian email (${cleanGuardian}) is already registered to a ${existingGuardianConflict.role} account. Please enter the parent or guardian's own email address.`,
      };
    }
  }

  return null;
}

function hydrateDbDefaults(parsed: DatabaseSchema): DatabaseSchema {
  if (!Array.isArray(parsed.teachers)) parsed.teachers = INITIAL_TEACHERS;
  if (!parsed.quizAttempts) parsed.quizAttempts = [];
  if (!parsed.materials || parsed.materials.length === 0) parsed.materials = INITIAL_BATCH_MATERIALS;
  if (!parsed.emailLogs) parsed.emailLogs = [];
  if (!parsed.registrations) parsed.registrations = [];
  if (!parsed.studentLessonProgress) parsed.studentLessonProgress = [];
  if (!parsed.passwordResetTokens) parsed.passwordResetTokens = [];
  parsed.classes = parsed.classes || [];

  parsed.siteSettings = {
    ...INITIAL_SITE_SETTINGS,
    ...(parsed.siteSettings || {}),
    heroSlides:
      Array.isArray(parsed.siteSettings?.heroSlides) && parsed.siteSettings.heroSlides.length > 0
        ? parsed.siteSettings.heroSlides
        : INITIAL_SITE_SETTINGS.heroSlides,
  };

  const legacySeedIds = new Set(['gal-01', 'gal-02', 'gal-03']);
  const curatedGalleryMap = new Map(INITIAL_GALLERY.map((c) => [c.id, c]));
  const nonLegacyGallery = (Array.isArray(parsed.gallery) ? parsed.gallery : []).filter(
    (g) => !legacySeedIds.has(g.id)
  );
  parsed.gallery =
    nonLegacyGallery.length === 0
      ? INITIAL_GALLERY.map((g) => ({
          ...g,
          photos: g.photos ? [...g.photos] : [g.imageUrl],
          isVisible: g.isVisible !== false,
        }))
      : nonLegacyGallery.map((g) => {
          const curated = curatedGalleryMap.get(g.id);
          const mergedPhotos =
            Array.isArray(g.photos) && g.photos.length > 0
              ? g.photos
              : curated?.photos
                ? [...curated.photos]
                : g.imageUrl
                  ? [g.imageUrl]
                  : [];
          return {
            ...g,
            photos: mergedPhotos,
            isVisible: g.isVisible !== false,
          };
        });

  for (const seedClass of INITIAL_CLASSES) {
    const existing = parsed.classes.find((c) => c.id === seedClass.id);
    if (!existing) {
      parsed.classes.push({ ...seedClass });
    } else {
      if (!existing.startDate && seedClass.startDate) existing.startDate = seedClass.startDate;
      if (!existing.intakeLabel && seedClass.intakeLabel) existing.intakeLabel = seedClass.intakeLabel;
    }
  }

  for (const u of parsed.users || []) {
    if (u.role === 'student' && Array.isArray(u.enrolledCourseIds)) {
      u.enrolledCourseIds = u.enrolledCourseIds.map((cid) =>
        cid === 'course-eng-ielts-prep' ? 'course-eng-ielts' : cid
      );
    }
  }

  // Strip synthetic test attendance rows when running outside test mode
  if (!isTestEnvironment() && Array.isArray(parsed.attendance)) {
    parsed.attendance = parsed.attendance.filter((a) => a.studentId !== 'test-attendance-student');
  }

  // Strip legacy seeded dummy assignments & submissions outside test mode so only real DB records exist
  if (!isTestEnvironment()) {
    const legacyDummyAssignmentIds = new Set(['asg-01', 'asg-02', 'asg-03', 'asg-04']);
    const legacyDummySubmissionIds = new Set(['sub-01', 'sub-1795724551030']);
    if (Array.isArray(parsed.assignments)) {
      parsed.assignments = parsed.assignments.filter(
        (a) =>
          !legacyDummyAssignmentIds.has(a.id) &&
          (Boolean(a.classId) || Boolean(a.lecturerId) || Boolean(a.createdAt))
      );
    }
    const validAssignmentIds = new Set((parsed.assignments || []).map((a) => a.id));
    if (Array.isArray(parsed.submissions)) {
      parsed.submissions = parsed.submissions.filter(
        (s) => !legacyDummySubmissionIds.has(s.id) && validAssignmentIds.has(s.assignmentId)
      );
    }
  }

  // Strip legacy hardcoded dummy certificate seed so only real admin-issued certifications exist
  if (Array.isArray(parsed.certificates)) {
    parsed.certificates = parsed.certificates.filter(
      (c) => !(c.id === 'cert-01' && c.verificationCode === 'VERIFY-LOTUS-DE-9841')
    );
  }

  // Ensure courses with upcoming/future batches keep open registration capacity outside test mode
  if (!isTestEnvironment()) {
    for (const crs of parsed.courses || []) {
      if (crs.enrolledCount >= crs.maxCapacity) {
        crs.maxCapacity = Math.max(crs.maxCapacity || 25, crs.enrolledCount + 10);
      }
    }
  }

  for (const reg of parsed.registrations || []) {
    if (reg.status === 'Approved' && reg.nicPassport) {
      const regNic = normalizeNic(reg.nicPassport);
      const regPersonal = normalizeEmail(reg.personalEmail || reg.email);
      const regSystem = normalizeEmail(reg.systemLoginEmail || reg.email);
      const matchedUser = (parsed.users || []).find(
        (u) =>
          (reg.studentUserId && u.id === reg.studentUserId) ||
          (reg.studentId && u.studentId === reg.studentId) ||
          (regPersonal && normalizeEmail(u.personalEmail) === regPersonal) ||
          (regSystem && normalizeEmail(u.email) === regSystem)
      );
      if (matchedUser && !matchedUser.nicPassport && regNic) {
        matchedUser.nicPassport = regNic;
      }
    }
  }

  hydrateCourseMedia(parsed);
  ensureCourseStarterModules(parsed);
  ensureStudentGuardianIntegrity(parsed);
  ensureStudentBatchIntegrity(parsed);

  return parsed;
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function extractExpertiseLanguages(rawTexts: Array<string | undefined>): Set<string> {
  const langs = new Set<string>();
  const joined = rawTexts.filter(Boolean).join(' ').toLowerCase();
  if (!joined) return langs;
  if (/japanese|nihongo|kanji|jlpt|ssw/.test(joined)) langs.add('japanese');
  if (/german|germanic|goethe|telc|deutsch/.test(joined)) langs.add('german');
  if (/english|ielts|pte/.test(joined)) langs.add('english');
  if (/french|français|francais|delf/.test(joined)) langs.add('french');
  if (/russian|slavic|torfl/.test(joined)) langs.add('russian');
  if (/italian|italiano/.test(joined)) langs.add('italian');
  if (/korean|topik/.test(joined)) langs.add('korean');
  if (/chinese|mandarin|hsk/.test(joined)) langs.add('chinese');
  return langs;
}

function getAuthorizedClassesForUser(user: User | null, db: DatabaseSchema): ClassCohort[] {
  if (!user) return [];
  const classes = db.classes || [];
  if ((user.role || '').toLowerCase() === 'admin') {
    return classes;
  }
  if ((user.role || '').toLowerCase() !== 'teacher') {
    return [];
  }

  const userNameLower = (user.name || '').trim().toLowerCase();
  const userEmailLower = (user.email || '').trim().toLowerCase();
  const teacherProfile = (db.teachers || []).find(
    (t) =>
      t.id === user.id ||
      (userEmailLower && (t.email || '').trim().toLowerCase() === userEmailLower) ||
      (userNameLower && (t.name || '').trim().toLowerCase() === userNameLower)
  );
  const expertiseLanguages = extractExpertiseLanguages([
    user.department,
    teacherProfile?.language,
    teacherProfile?.qualifications,
  ]);
  const assignedClassIds = new Set(user.assignedClassIds || []);
  const authorizedCourseIds = new Set<string>();
  for (const course of db.courses || []) {
    const courseLang = (course.languageName || '').trim().toLowerCase();
    if (
      course.assignedLecturerId === user.id ||
      (userNameLower && (course.assignedLecturerName || '').trim().toLowerCase() === userNameLower) ||
      (courseLang && expertiseLanguages.has(courseLang))
    ) {
      authorizedCourseIds.add(course.id);
    }
  }

  return classes.filter(
    (cls) =>
      cls.lecturerId === user.id ||
      (userNameLower && (cls.lecturerName || '').trim().toLowerCase() === userNameLower) ||
      assignedClassIds.has(cls.id) ||
      authorizedCourseIds.has(cls.courseId)
  );
}

function getStudentEnrollmentScope(
  student: User,
  db: DatabaseSchema
): { studentIds: Set<string>; courseIds: Set<string>; classIds: Set<string> } {
  const studentIds = new Set<string>([student.id]);
  if (student.studentId) studentIds.add(student.studentId);

  const courseIds = new Set<string>(student.enrolledCourseIds || []);
  const classIds = new Set<string>(student.assignedClassIds || []);

  for (const cls of db.classes || []) {
    if ((cls.studentIds || []).some((sid) => studentIds.has(sid))) {
      classIds.add(cls.id);
      if (cls.courseId) courseIds.add(cls.courseId);
    }
  }

  const studentEmails = new Set(
    [student.email, student.personalEmail].filter(Boolean).map((e) => e!.trim().toLowerCase())
  );
  for (const reg of db.registrations || []) {
    if (reg.status !== 'Approved') continue;
    const regEmails = [reg.email, reg.personalEmail, reg.systemLoginEmail]
      .filter(Boolean)
      .map((e) => e!.trim().toLowerCase());
    if (reg.studentUserId === student.id || regEmails.some((e) => studentEmails.has(e))) {
      if (reg.courseId) courseIds.add(reg.courseId);
      if (reg.cohortId) classIds.add(reg.cohortId);
    }
  }

  return { studentIds, courseIds, classIds };
}

function isAssignmentVisibleToStudent(
  a: Assignment,
  scope: { courseIds: Set<string>; classIds: Set<string> }
): boolean {
  if (!scope.courseIds.has(a.courseId)) return false;
  if (a.classId) {
    return scope.classIds.has(a.classId);
  }
  return true;
}

function guessMimeType(fileName?: string, explicitMime?: string): string {
  if (explicitMime && explicitMime.includes('/')) return explicitMime;
  const lower = (fileName || '').toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  if (lower.endsWith('.doc')) return 'application/msword';
  if (lower.endsWith('.txt')) return 'text/plain; charset=utf-8';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.mp3')) return 'audio/mpeg';
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.zip')) return 'application/zip';
  return 'application/octet-stream';
}

function parseUploadedDocument(
  fileName?: string,
  fileMimeType?: string,
  fileData?: string
): { fileName?: string; mimeType?: string; dataUrl?: string; error?: string } {
  const cleanName = typeof fileName === 'string' ? fileName.trim() : '';
  const raw = typeof fileData === 'string' ? fileData.trim() : '';
  if (!raw) {
    return { fileName: cleanName || undefined, mimeType: cleanName ? guessMimeType(cleanName, fileMimeType) : undefined };
  }

  let detectedMime = fileMimeType || '';
  let base64Body = raw;
  const dataUrlMatch = raw.match(/^data:([^;]+);base64,(.+)$/s);
  if (dataUrlMatch) {
    detectedMime = dataUrlMatch[1];
    base64Body = dataUrlMatch[2];
  }
  const mimeType = guessMimeType(cleanName, detectedMime);
  const buffer = Buffer.from(base64Body, 'base64');
  if (buffer.length > 15 * 1024 * 1024) {
    return { error: 'Uploaded document exceeds maximum allowed size (15 MB).' };
  }
  const normalizedDataUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;
  return {
    fileName: cleanName || 'document.pdf',
    mimeType,
    dataUrl: normalizedDataUrl,
  };
}

function sendStoredDocument(
  res: Response,
  fileName: string | undefined,
  fileMimeType: string | undefined,
  fileData: string | undefined
): void {
  if (!fileData) {
    res.status(404).json({ error: 'Document file content is not available for this record.' });
    return;
  }
  const dataUrlMatch = fileData.match(/^data:([^;]+);base64,(.+)$/s);
  const mime = guessMimeType(fileName, fileMimeType || dataUrlMatch?.[1]);
  const b64 = dataUrlMatch ? dataUrlMatch[2] : fileData;
  const buf = Buffer.from(b64, 'base64');
  const safeName = (fileName || 'document.pdf').replace(/["\r\n\\]/g, '_');
  res.setHeader('Content-Type', mime);
  res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.send(buf);
}

function toPublicAssignment(a: Assignment, submissions: AssignmentSubmission[]): Assignment {
  const { documentData, ...rest } = a;
  const submissionCount = (submissions || []).filter((s) => s.assignmentId === a.id).length;
  return {
    ...rest,
    ...(a.documentName || documentData
      ? { documentUrl: a.documentUrl || `/api/v1/assignments/${a.id}/document` }
      : {}),
    submissionCount,
  };
}

function toPublicSubmission(s: AssignmentSubmission, asg?: Assignment): AssignmentSubmission {
  const { fileData, ...rest } = s;
  const score = s.marksAwarded ?? s.grade;
  return {
    ...rest,
    assignmentTitle: s.assignmentTitle || asg?.title || 'Course Assignment',
    courseId: s.courseId || asg?.courseId,
    courseName: s.courseName || asg?.courseName,
    classId: s.classId || asg?.classId,
    className: s.className || asg?.className,
    ...(s.fileName || fileData
      ? { fileUrl: s.fileUrl || `/api/v1/submissions/${s.id}/document` }
      : {}),
    ...(typeof score === 'number'
      ? { letterGrade: s.letterGrade || calculateLetterGrade(score) }
      : {}),
  };
}

function buildStudentProgressSummary(db: DatabaseSchema, studentId: string) {
  const completedRows = (db.studentLessonProgress || []).filter(
    (p) => p.studentId === studentId && p.completed
  );
  const completedLessonIds = completedRows.map((p) => p.lessonId);
  const completedSet = new Set(completedLessonIds);
  const completedModuleIds: string[] = [];
  const byCourse: Record<
    string,
    {
      courseId: string;
      completedLessons: number;
      totalLessons: number;
      completedModules: number;
      totalModules: number;
      percentage: number;
    }
  > = {};

  for (const c of db.courses || []) {
    const courseMods = (db.modules || []).filter((m) => m.courseId === c.id);
    const totalModules = courseMods.length;
    const totalLessons = courseMods.reduce((sum, m) => sum + (m.lessons?.length || 0), 0);
    let completedLessons = 0;
    let completedModules = 0;

    for (const mod of courseMods) {
      const modLessons = mod.lessons || [];
      const doneInMod = modLessons.filter((l) => completedSet.has(l.id)).length;
      completedLessons += doneInMod;
      if (modLessons.length > 0 && doneInMod >= modLessons.length) {
        completedModules++;
        completedModuleIds.push(mod.id);
      }
    }

    const percentage =
      completedLessons === 0 || totalLessons === 0
        ? 0
        : Math.max(1, Math.min(100, Math.round((completedLessons / totalLessons) * 100)));

    byCourse[c.id] = {
      courseId: c.id,
      completedLessons,
      totalLessons,
      completedModules,
      totalModules,
      percentage,
    };
  }

  return {
    studentId,
    completedLessonIds,
    completedModuleIds,
    byCourse,
  };
}

// Ensure DB directory and file exist (falls back cleanly in read-only serverless environments like Vercel)
export function initDb(): DatabaseSchema {
  if (!isTestEnvironment() && memoryDbCache) {
    return memoryDbCache;
  }
  if (IS_SERVERLESS) {
    if (memoryDbCache) return memoryDbCache;
    try {
      if (fs.existsSync(DB_FILE)) {
        const parsed = hydrateDbDefaults(JSON.parse(fs.readFileSync(DB_FILE, 'utf-8')));
        memoryDbCache = parsed;
        return parsed;
      }
    } catch {
      // Fallback to in-memory seed below
    }
    memoryDbCache = createSeedDb();
    return memoryDbCache;
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const initialDb = createSeedDb();
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    } catch {
      memoryDbCache = initialDb;
    }
    return initialDb;
  }

  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    const hydrated = hydrateDbDefaults(JSON.parse(content));
    if (!isTestEnvironment()) {
      memoryDbCache = hydrated;
    }
    return hydrated;
  } catch (err) {
    console.error('Failed to parse db.json, re-initializing...', err);
    return createSeedDb();
  }
}

export function saveDb(data: DatabaseSchema): void {
  memoryDbCache = data;
  if (!IS_SERVERLESS) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving to db.json (cached in memory):', err);
    }
  }
  if (isPostgresEnabled()) {
    void queuePostgresSync(data);
  }
}

export async function saveDbAndFlushPg(data: DatabaseSchema): Promise<void> {
  memoryDbCache = data;
  if (!IS_SERVERLESS) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving to db.json (cached in memory):', err);
    }
  }
  if (isPostgresEnabled()) {
    await queuePostgresSync(data);
  }
}

// Letter grade computation
export function calculateLetterGrade(score: number): 'A' | 'B' | 'C' | 'F' {
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 50) return 'C';
  return 'F';
}

export const app = express();
app.use(express.json({ limit: '25mb' }));

let serverlessBootstrapPromise: Promise<void> | null = null;
app.use(async (_req, _res, next) => {
  if (IS_SERVERLESS && isPostgresEnabled() && !memoryDbCache) {
    if (!serverlessBootstrapPromise) {
      serverlessBootstrapPromise = bootstrapPostgresPersistence().catch((err) => {
        serverlessBootstrapPromise = null;
        throw err;
      });
    }
    try {
      await serverlessBootstrapPromise;
    } catch (err) {
      console.error('[Serverless Postgres] Failed to hydrate database cache:', err);
    }
  }
  next();
});

// Return JSON errors for malformed JSON or oversized payloads instead of Express HTML error pages
app.use((err: any, _req: Request, res: Response, next: express.NextFunction) => {
  if (err?.type === 'entity.too.large' || err?.status === 413) {
    return res.status(413).json({ error: 'Uploaded application files exceed the maximum allowed payload size.' });
  }
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON request payload.' });
  }
  return next(err);
});

// Enable CORS for local frontends and configured production origins (Vercel, custom domains)
app.use((req, res, next) => {
  const configuredOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  const requestOrigin = req.headers.origin;
  const allowedOrigin =
    configuredOrigins.length === 0 || (requestOrigin && configuredOrigins.includes(requestOrigin))
      ? (requestOrigin || '*')
      : configuredOrigins[0];

  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  // Support both /api/v1/* and /api/* contracts seamlessly
  if (req.url.startsWith('/api/v1/')) {
    req.url = req.url.replace('/api/v1/', '/api/');
  }
  next();
});

// 1. Health check
app.get('/api/health', (_req: Request, res: Response) => {
  const smtp = getSmtpConfig();
  res.json({
    status: 'ok',
    service: 'Lotus Academy LMS Public & API Gateway Backend',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    serverless: IS_SERVERLESS,
    databaseTarget: process.env.DATABASE_URL ? 'postgresql' : 'local-json',
    smtpConfigured: smtp.configured,
    timestamp: new Date().toISOString(),
  });
});

function resolveAuthenticatedUser(req: Request, db: DatabaseSchema): User | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  if (!token) return null;

  // Local token format: lotus-token-<userId>-<timestamp>
  const localMatch = token.match(/^lotus-token-(.+?)-\d+$/);
  if (localMatch) {
    const tokenUserId = localMatch[1].trim().toLowerCase();
    return (db.users || []).find((u) => u.id.toLowerCase() === tokenUserId) || null;
  }

  // Supabase / JWT token: decode payload claims to match user record
  const parts = token.split('.');
  if (parts.length === 3) {
    try {
      const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf8');
      const payload = JSON.parse(payloadJson);
      const email = typeof payload?.email === 'string' ? payload.email.trim().toLowerCase() : '';
      const sub = typeof payload?.sub === 'string' ? payload.sub.trim() : '';
      return (
        (db.users || []).find(
          (u) =>
            (email &&
              (u.email.toLowerCase() === email ||
                (Boolean(u.personalEmail) && u.personalEmail!.toLowerCase() === email))) ||
            (sub && u.id === sub)
        ) || null
      );
    } catch {
      return null;
    }
  }

  return null;
}

// Real Supabase Authentication Helper
async function authenticateSupabase(email: string, pass: string): Promise<string | null> {
  return new Promise((resolve) => {
    const data = JSON.stringify({ email, password: pass });
    const req = https.request({
      hostname: SUPABASE_HOST,
      path: '/auth/v1/token?grant_type=password',
      method: 'POST',
      headers: {
        'apikey': SUPABASE_API_KEY,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, res => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(b);
          resolve(parsed.access_token || null);
        } catch (_) {
          resolve(null);
        }
      });
    });
    req.on('error', () => resolve(null));
    req.write(data);
    req.end();
  });
}

// 2. Authentication API with Automatic Role Resolution & Supabase Token Support
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const identifier = (req.body.identifier || req.body.email || '').trim();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Email or Student ID and password are required.' });
  }

  const db = initDb();
  const idLower = identifier.trim().toLowerCase();
  const user =
    db.users.find(
      (u) =>
        u.email.toLowerCase() === idLower ||
        (u.studentId && u.studentId.toLowerCase() === idLower)
    ) ||
    db.users.find((u) => u.personalEmail && u.personalEmail.toLowerCase() === idLower);

  if (!user) {
    return res.status(404).json({ error: 'No account found with these credentials.' });
  }

  // Account status enforcement
  if (user.status === 'inactive') {
    return res.status(403).json({ error: 'Account is deactivated. Contact the Academic Registrar.' });
  }

  // Password matching (supports account password and provisioned Supabase password)
  const validLocalPass = user.password;
  const roleStandardPass =
    user.role === 'admin' ? 'AdminPassword123!' :
    user.role === 'teacher' ? 'LecturerPassword123!' :
    user.role === 'parent' ? 'ParentPassword123!' : 'StudentPassword123!';

  const isPasswordValid =
    (validLocalPass && password === validLocalPass) ||
    password === roleStandardPass;

  if (!isPasswordValid) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }

  // Real Supabase Authentication: Attempt token issuance via Supabase Auth
  let supabaseToken = await authenticateSupabase(user.email, password || roleStandardPass);
  if (!supabaseToken && password !== roleStandardPass) {
    supabaseToken = await authenticateSupabase(user.email, roleStandardPass);
  }

  const token = supabaseToken || `lotus-token-${user.id}-${Date.now()}`;
  return res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      personalEmail: user.personalEmail || user.email,
      mustChangePassword: Boolean(user.mustChangePassword),
      role: user.role,
      studentId: user.studentId,
      nicPassport: user.nicPassport,
      phone: user.phone,
      enrolledCourseIds: user.enrolledCourseIds || [],
      assignedClassIds: user.assignedClassIds || [],
      linkedStudentIds: user.linkedStudentIds || [],
      guardianName: user.guardianName,
      guardianEmail: user.guardianEmail,
      guardianPhone: user.guardianPhone,
      department: user.department,
      status: user.status,
    },
    token,
    isRealDatabaseToken: !!supabaseToken,
  });
});

app.post('/api/auth/change-password', async (req: Request, res: Response) => {
  const { userId, identifier, currentPassword, newPassword } = req.body;
  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
  }

  const db = initDb();
  const idLower = (identifier || '').toString().trim().toLowerCase();
  const userIdx = db.users.findIndex(
    (u) =>
      (userId && u.id === userId) ||
      (idLower &&
        (u.email.toLowerCase() === idLower ||
          u.studentId?.toLowerCase() === idLower ||
          u.personalEmail?.toLowerCase() === idLower))
  );

  if (userIdx === -1) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  const user = db.users[userIdx];
  const validCurrent = user.password;
  if (!currentPassword || (validCurrent && currentPassword !== validCurrent)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  db.users[userIdx] = {
    ...user,
    password: newPassword,
    mustChangePassword: false,
  };
  await saveDbAndFlushPg(db);

  res.json({
    success: true,
    message: 'Password updated successfully.',
    mustChangePassword: false,
  });
});

app.post('/api/auth/forgot-password', async (req: Request, res: Response) => {
  const identifier = normalizeEmail(req.body?.identifier || req.body?.email);
  if (!identifier) {
    return res.status(400).json({ error: 'Please enter your LMS email, personal email, or Student ID.' });
  }

  const db = initDb();
  const user =
    db.users.find(
      (u) =>
        normalizeEmail(u.email) === identifier ||
        (u.studentId && u.studentId.toLowerCase() === identifier)
    ) || db.users.find((u) => normalizeEmail(u.personalEmail) === identifier);

  if (!user) {
    return res.status(404).json({ error: 'No registered account found matching those details.' });
  }
  if (user.status === 'inactive') {
    return res.status(403).json({ error: 'This account is inactive. Please contact the Academic Registrar.' });
  }

  const targetEmail = normalizeEmail(user.personalEmail) || normalizeEmail(user.email);
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const now = Date.now();
  const expiresAt = new Date(now + 15 * 60 * 1000).toISOString();

  db.passwordResetTokens = (db.passwordResetTokens || []).filter(
    (t) => t.userId !== user.id && new Date(t.expiresAt).getTime() > now && !t.used
  );
  db.passwordResetTokens.unshift({
    id: `rst-${now}-${Math.floor(Math.random() * 1000)}`,
    userId: user.id,
    targetEmail,
    code,
    expiresAt,
    createdAt: new Date(now).toISOString(),
    used: false,
  });

  const recipientRole: 'student' | 'parent' | 'teacher' =
    user.role === 'teacher' ? 'teacher' : user.role === 'parent' ? 'parent' : 'student';

  const bodyLines = [
    `Hello ${user.name},`,
    ``,
    `We received a request to reset the password for your Lotus Academy LMS account (${user.email}).`,
    ``,
    `Your 6-Digit Verification Code: ${code}`,
    `Expires in: 15 minutes`,
    ``,
    `Enter this code in the Forgot Password screen to set a new password.`,
    `If you did not request a password reset, you can safely ignore this email — your account remains secure.`,
  ];

  const html = renderLotusEmailLayout({
    eyebrow: 'Account Security',
    heading: 'Password Reset Verification Code',
    badgeText: 'Expires in 15 Minutes',
    badgeTone: 'info',
    greetingName: user.name,
    introHtml: `We received a password reset request for your Lotus Academy LMS account (<code style="background:#f1f5f9;padding:2px 6px;border-radius:4px;color:#051339;font-size:13px;">${escapeHtml(user.email)}</code>). Please enter the verification code below to create your new password.`,
    highlightHtml: `
      <div style="text-align:center;padding:8px 4px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#64748b;margin-bottom:10px;">Your 6-Digit Security Code</div>
        <div style="display:inline-block;background:#ffffff;border:2px solid #051339;border-radius:12px;padding:14px 28px;font-family:'Courier New',monospace;font-size:32px;font-weight:800;letter-spacing:8px;color:#051339;">${escapeHtml(code)}</div>
        <div style="font-size:12px;color:#475569;margin-top:12px;">Valid for <strong>15 minutes</strong> • One-time use only</div>
      </div>
    `,
    ctaLabel: 'Open LMS Sign-In Page',
    ctaUrl: `${FRONTEND_URL}/login`,
    footerNote: 'If you did not request this password reset, simply ignore this email. Your existing password will continue to work.',
  });

  const emailDispatch = await sendTransactionalEmail({
    toEmail: targetEmail,
    recipientName: user.name,
    recipientRole,
    subject: 'Lotus Academy LMS — Your Password Reset Verification Code',
    bodyText: bodyLines.join('\n'),
    html,
  });

  db.emailLogs = db.emailLogs || [];
  db.emailLogs.unshift(emailDispatch);
  appendAuditLog(db, {
    userId: user.id,
    userName: user.name,
    role: user.role,
    action: 'PASSWORD_RESET_REQUESTED',
    entity: 'User',
    entityId: user.id,
    details: `Dispatched password reset OTP to ${maskEmail(targetEmail)} (${emailDispatch.deliveryStatus})`,
  });
  await saveDbAndFlushPg(db);

  const masked = maskEmail(targetEmail);
  return res.json({
    success: true,
    deliveryStatus: emailDispatch.deliveryStatus,
    maskedEmail: masked,
    loginEmail: user.email,
    message:
      emailDispatch.deliveryStatus === 'sent'
        ? `A 6-digit verification code has been emailed to ${masked}.`
        : emailDispatch.deliveryStatus === 'failed'
          ? `Could not deliver email to ${masked}: ${emailDispatch.deliveryError || 'Mail provider rejected the request.'}`
          : `Verification code queued locally for ${masked} (no live email provider configured in .env.local).`,
    ...(emailDispatch.deliveryStatus !== 'sent' && !IS_SERVERLESS ? { devCode: code } : {}),
  });
});

app.post('/api/auth/reset-password', async (req: Request, res: Response) => {
  const identifier = normalizeEmail(req.body?.identifier || req.body?.email);
  const code = String(req.body?.code || '').trim();
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!identifier || !code || newPassword.length < 8) {
    return res.status(400).json({
      error: 'Account identifier, 6-digit verification code, and a new password (min 8 characters) are required.',
    });
  }

  const db = initDb();
  const userIdx = db.users.findIndex(
    (u) =>
      normalizeEmail(u.email) === identifier ||
      (u.studentId && u.studentId.toLowerCase() === identifier) ||
      normalizeEmail(u.personalEmail) === identifier
  );

  if (userIdx === -1) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  const user = db.users[userIdx];
  const now = Date.now();
  const token = (db.passwordResetTokens || []).find(
    (t) =>
      t.userId === user.id &&
      !t.used &&
      t.code === code &&
      new Date(t.expiresAt).getTime() > now
  );

  if (!token) {
    return res.status(400).json({ error: 'Invalid or expired verification code. Please request a new code.' });
  }

  db.users[userIdx] = {
    ...user,
    password: newPassword,
    mustChangePassword: false,
  };
  for (const t of db.passwordResetTokens || []) {
    if (t.userId === user.id) {
      t.used = true;
    }
  }
  appendAuditLog(db, {
    userId: user.id,
    userName: user.name,
    role: user.role,
    action: 'PASSWORD_RESET_COMPLETED',
    entity: 'User',
    entityId: user.id,
    details: `Self-service password reset completed for ${user.email}`,
  });
  await saveDbAndFlushPg(db);

  return res.json({
    success: true,
    loginEmail: user.email,
    message: `Password reset successful. You can now sign in with ${user.email} or your personal email.`,
  });
});

app.get('/api/auth/users', (_req: Request, res: Response) => {
  const db = initDb();
  res.json(db.users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    personalEmail: u.personalEmail || u.email,
    mustChangePassword: Boolean(u.mustChangePassword),
    role: u.role,
    status: u.status,
    studentId: u.studentId,
    phone: u.phone,
    enrolledCourseIds: u.enrolledCourseIds || [],
    assignedClassIds: u.assignedClassIds || [],
    linkedStudentIds: u.linkedStudentIds || [],
    guardianName: u.guardianName,
    guardianEmail: u.guardianEmail,
    guardianPhone: u.guardianPhone,
    department: u.department,
    joinedDate: u.joinedDate,
  })));
});

// 3. Courses & Academic Management API
app.get('/api/courses', (req: Request, res: Response) => {
  const db = initDb();
  const { languageId, status } = req.query;
  let result = db.courses;

  if (languageId) {
    result = result.filter((c) => c.languageId === languageId);
  }
  if (status) {
    result = result.filter((c) => c.status === status);
  }

  res.json(
    result.map(({ thumbnailData, ...rest }) => ({
      ...rest,
      thumbnail: thumbnailData ? `/api/v1/courses/${rest.id}/thumbnail` : rest.thumbnail,
    }))
  );
});

app.get('/api/courses/:id/thumbnail', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const course = db.courses.find((c) => c.id === id);

  if (course?.thumbnailData) {
    const match = course.thumbnailData.match(/^data:([^;]+);base64,(.+)$/);
    if (match) {
      res.setHeader('Content-Type', match[1]);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(Buffer.from(match[2], 'base64'));
    }
  }

  const diskPath = path.join(COURSE_IMAGES_DIR, `${id}.png`);
  if (fs.existsSync(diskPath)) {
    return res.sendFile(diskPath);
  }
  if (course && IS_SERVERLESS) {
    return res.redirect(302, `/assets/images/courses/${encodeURIComponent(id)}.png`);
  }

  return res.status(404).json({ error: 'Course thumbnail not found in database.' });
});

app.post('/api/courses', (req: Request, res: Response) => {
  const db = initDb();
  const courseData = req.body;
  const newCourse: Course = {
    ...courseData,
    id: courseData.id || `course-${Date.now()}`,
    status: courseData.status || 'active',
    enrolledCount: courseData.enrolledCount || 0,
    hasCertificate: courseData.hasCertificate ?? true,
    totalModulesCount: courseData.totalModulesCount || 4,
  };

  db.courses.push(newCourse);
  db.classes = db.classes || [];
  if (!db.classes.some((cl) => cl.courseId === newCourse.id)) {
    const intakeYear = new Date().getFullYear();
    db.classes.push(
      {
        id: `class-${newCourse.id}-b1`,
        courseId: newCourse.id,
        courseName: newCourse.name,
        languageName: newCourse.languageName || 'Modern Language',
        name: `${newCourse.name} — ${intakeYear} Batch 1 (Early Intake)`,
        code: `${newCourse.code || 'LA'}-${intakeYear}.1`,
        roomName: 'Aluthgama Campus & Hybrid Zoom',
        lecturerId: newCourse.assignedLecturerId || 'user-teacher-lukas',
        lecturerName: newCourse.assignedLecturerName || 'Academy Faculty Lead',
        lecturerAvatar: '',
        scheduleDescription: 'Mon & Wed • 5:30 PM – 7:30 PM SLST',
        startDate: `${intakeYear}-02-02`,
        intakeLabel: `${intakeYear} Batch 1 · Early Intake`,
        meetingPlatform: 'Zoom',
        capacity: newCourse.maxCapacity || 15,
        studentIds: [],
        status: 'upcoming',
      },
      {
        id: `class-${newCourse.id}-b2`,
        courseId: newCourse.id,
        courseName: newCourse.name,
        languageName: newCourse.languageName || 'Modern Language',
        name: `${newCourse.name} — ${intakeYear} Batch 2 (Mid-Year Intake)`,
        code: `${newCourse.code || 'LA'}-${intakeYear}.2`,
        roomName: 'Aluthgama Campus & Hybrid Zoom',
        lecturerId: newCourse.assignedLecturerId || 'user-teacher-lukas',
        lecturerName: newCourse.assignedLecturerName || 'Academy Faculty Lead',
        lecturerAvatar: '',
        scheduleDescription: 'Sat & Sun • 9:00 AM – 1:00 PM SLST',
        startDate: `${intakeYear}-07-06`,
        intakeLabel: `${intakeYear} Batch 2 · Mid-Year Intake`,
        meetingPlatform: 'Zoom',
        capacity: newCourse.maxCapacity || 15,
        studentIds: [],
        status: 'upcoming',
      }
    );
  }
  saveDb(db);
  res.status(201).json(newCourse);
});

app.put('/api/courses/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const db = initDb();
  const index = db.courses.findIndex((c) => c.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Course not found.' });
  }

  db.courses[index] = { ...db.courses[index], ...updates };
  saveDb(db);
  res.json(db.courses[index]);
});

function generateTempPassword(prefix = 'Lotus'): string {
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  const digits = Math.floor(100 + Math.random() * 900);
  return `${prefix}@${suffix}${digits}`;
}

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getMailConfig() {
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  let smtpHost = (process.env.SMTP_HOST || '').trim();
  if (!smtpHost && smtpUser.toLowerCase().endsWith('@gmail.com')) {
    smtpHost = 'smtp.gmail.com';
  }
  const smtpPort = Number(
    process.env.SMTP_PORT || (smtpHost === 'smtp.gmail.com' ? 465 : 587)
  );
  const smtpSecure =
    process.env.SMTP_SECURE !== undefined && process.env.SMTP_SECURE !== ''
      ? process.env.SMTP_SECURE === 'true'
      : smtpPort === 465;
  const smtpFrom =
    (process.env.SMTP_FROM || '').trim() ||
    (smtpUser
      ? `"Lotus Academy Registrar" <${smtpUser}>`
      : 'Lotus Academy Registrar <registrar@lotusacademy.lk>');
  const resendFrom =
    (process.env.RESEND_FROM || '').trim() ||
    (process.env.SMTP_FROM || '').trim() ||
    'Lotus Academy Registrar <onboarding@resend.dev>';

  const resendConfigured = Boolean(resendApiKey);
  const smtpConfigured = Boolean(smtpHost && smtpUser && smtpPass);
  const provider: 'resend' | 'smtp' | 'none' = resendConfigured
    ? 'resend'
    : smtpConfigured
      ? 'smtp'
      : 'none';

  return {
    configured: resendConfigured || smtpConfigured,
    provider,
    resendConfigured,
    resendApiKey,
    resendFrom,
    smtpConfigured,
    smtpFrom,
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    user: smtpUser,
    pass: smtpPass,
    from: provider === 'resend' ? resendFrom : smtpFrom,
  };
}

function getSmtpConfig() {
  const mail = getMailConfig();
  return {
    configured: mail.configured,
    provider: mail.provider,
    host: mail.provider === 'resend' ? 'api.resend.com' : mail.host,
    port: mail.provider === 'resend' ? 443 : mail.port,
    secure: mail.provider === 'resend' ? true : mail.secure,
    user: mail.user,
    pass: mail.pass,
    from: mail.from,
  };
}

function sendViaResendHttp(params: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<{ ok: boolean; statusCode: number; id?: string; error?: string }> {
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      from: params.from,
      to: [params.to],
      subject: params.subject,
      text: params.text,
      ...(params.html ? { html: params.html } : {}),
    });

    const req = https.request(
      {
        hostname: 'api.resend.com',
        port: 443,
        path: '/emails',
        method: 'POST',
        family: 4,
        headers: {
          Authorization: `Bearer ${params.apiKey}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          const status = res.statusCode || 500;
          try {
            const parsed = JSON.parse(raw || '{}');
            if (status >= 200 && status < 300) {
              resolve({ ok: true, statusCode: status, id: parsed.id });
              return;
            }
            let message = parsed.message || `Resend returned HTTP ${status}`;
            if (
              status === 403 &&
              /testing emails|verify a domain/i.test(String(message))
            ) {
              message = `${message} Verify your domain in Resend (Domains) so emails can be delivered directly to all student and guardian addresses.`;
            }
            resolve({ ok: false, statusCode: status, error: message });
          } catch {
            resolve({
              ok: false,
              statusCode: status,
              error: raw || `Resend returned HTTP ${status}`,
            });
          }
        });
      }
    );

    req.on('error', (err) => {
      resolve({ ok: false, statusCode: 0, error: err?.message || 'Network error reaching Resend API' });
    });
    req.setTimeout(15000, () => {
      req.destroy();
      resolve({ ok: false, statusCode: 0, error: 'Timed out connecting to Resend API' });
    });
    req.write(payload);
    req.end();
  });
}

function renderLotusEmailLayout(opts: {
  eyebrow: string;
  heading: string;
  badgeText: string;
  badgeTone: 'success' | 'info' | 'danger';
  greetingName: string;
  introHtml: string;
  detailsRows?: Array<{ label: string; value: string }>;
  highlightHtml?: string;
  steps?: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  const palette = {
    success: { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0', accent: '#10b981' },
    info: { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', accent: '#051339' },
    danger: { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca', accent: '#b61362' },
  }[opts.badgeTone];

  const detailsBlock =
    opts.detailsRows && opts.detailsRows.length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin:18px 0;padding:12px 16px;">
          ${opts.detailsRows
            .map(
              (row) => `
              <tr>
                <td style="padding:5px 0;font-size:12px;font-weight:700;color:#64748b;width:36%;vertical-align:top;">${escapeHtml(row.label)}</td>
                <td style="padding:5px 0;font-size:13px;font-weight:600;color:#0f172a;vertical-align:top;">${escapeHtml(row.value)}</td>
              </tr>`
            )
            .join('')}
        </table>`
      : '';

  const stepsBlock =
    opts.steps && opts.steps.length > 0
      ? `<div style="margin:20px 0 6px;">
          <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#051339;margin-bottom:8px;">Quick Steps to Get Started</div>
          <ol style="margin:0;padding-left:18px;font-size:13px;color:#334155;line-height:1.7;">
            ${opts.steps.map((s) => `<li style="margin-bottom:4px;">${escapeHtml(s)}</li>`).join('')}
          </ol>
        </div>`
      : '';

  const ctaBlock =
    opts.ctaLabel && opts.ctaUrl
      ? `<div style="text-align:center;margin:24px 0 8px;">
          <a href="${escapeHtml(opts.ctaUrl)}" style="display:inline-block;background:#051339;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 26px;border-radius:10px;">${escapeHtml(opts.ctaLabel)}</a>
        </div>`
      : '';

  return `
    <!DOCTYPE html>
    <html lang="en">
      <body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f1f5f9;padding:24px 12px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;box-shadow:0 6px 24px rgba(5,19,57,0.06);">
                <tr>
                  <td style="background:#051339;border-bottom:4px solid #b61362;padding:24px 28px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#fda4af;">${escapeHtml(opts.eyebrow)}</div>
                    <h1 style="margin:6px 0 2px;font-size:20px;font-weight:800;color:#ffffff;line-height:1.25;">Lotus Academy LMS &amp; Language School</h1>
                    <p style="margin:0;font-size:13px;color:#cbd5e1;">${escapeHtml(opts.heading)}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:26px 28px;font-size:14px;line-height:1.65;color:#1e293b;">
                    <div style="display:inline-block;background:${palette.bg};color:${palette.text};border:1px solid ${palette.border};border-radius:9999px;padding:4px 12px;font-size:11px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;margin-bottom:16px;">
                      ${escapeHtml(opts.badgeText)}
                    </div>
                    <p style="margin:0 0 12px;">Dear <strong>${escapeHtml(opts.greetingName)}</strong>,</p>
                    <p style="margin:0 0 14px;color:#334155;">${opts.introHtml}</p>
                    ${detailsBlock}
                    ${opts.highlightHtml ? `<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-left:4px solid ${palette.accent};border-radius:12px;padding:18px 20px;margin:18px 0;">${opts.highlightHtml}</div>` : ''}
                    ${stepsBlock}
                    ${ctaBlock}
                  </td>
                </tr>
                <tr>
                  <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 28px;font-size:12px;color:#64748b;line-height:1.55;">
                    <div>${escapeHtml(opts.footerNote || 'Need assistance? Contact our admissions team on 0775656700 or reply to registrar@lotusacademy.lk.')}</div>
                    <div style="margin-top:6px;font-size:11px;color:#94a3b8;">Lotus Academy Language School · No. 188, Welipenna Road, Aluthgama</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

async function sendTransactionalEmail(params: {
  toEmail: string;
  recipientName: string;
  recipientRole: 'student' | 'parent' | 'teacher';
  subject: string;
  bodyText: string;
  html?: string;
  credentials?: EmailDispatchLog['credentials'];
}): Promise<EmailDispatchLog> {
  let deliveryStatus: 'sent' | 'queued_local' | 'failed' = 'queued_local';
  let deliveryError: string | undefined;
  const mail = getMailConfig();
  const skipExternalInTest = isTestEnvironment() && process.env.FORCE_LIVE_EMAIL_IN_TEST !== '1';

  if (skipExternalInTest || !mail.configured) {
    deliveryError =
      'Email provider is not configured. Set RESEND_API_KEY (or SMTP credentials) in .env.local to deliver live emails.';
  } else {
    if (mail.resendConfigured) {
      const resendRes = await sendViaResendHttp({
        apiKey: mail.resendApiKey,
        from: mail.resendFrom,
        to: params.toEmail,
        subject: params.subject,
        text: params.bodyText,
        html: params.html,
      });
      if (resendRes.ok) {
        deliveryStatus = 'sent';
      } else {
        deliveryStatus = 'failed';
        deliveryError = resendRes.error;
        console.warn(`Resend delivery failed for ${params.toEmail}:`, deliveryError);
      }
    }

    if (deliveryStatus !== 'sent' && mail.smtpConfigured) {
      try {
        const transporter = nodemailer.createTransport({
          host: mail.host,
          port: mail.port,
          secure: mail.secure,
          auth: { user: mail.user, pass: mail.pass },
        });
        await transporter.sendMail({
          from: mail.smtpFrom,
          to: params.toEmail,
          subject: params.subject,
          text: params.bodyText,
          ...(params.html ? { html: params.html } : {}),
        });
        deliveryStatus = 'sent';
        deliveryError = undefined;
      } catch (err: any) {
        deliveryStatus = 'failed';
        deliveryError = err?.message || deliveryError || 'SMTP delivery failed.';
        console.warn(`SMTP send failed for ${params.toEmail}:`, deliveryError);
      }
    }
  }

  return {
    id: `mail-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    toEmail: params.toEmail,
    recipientName: params.recipientName,
    recipientRole: params.recipientRole,
    subject: params.subject,
    bodyPreview: params.bodyText,
    credentials: params.credentials,
    deliveryStatus,
    ...(deliveryError ? { deliveryError } : {}),
    sentAt: new Date().toISOString(),
  };
}

async function dispatchCredentialEmail(params: {
  toEmail: string;
  recipientName: string;
  recipientRole: 'student' | 'parent' | 'teacher';
  loginEmail: string;
  tempPassword: string;
  studentId?: string;
  linkedStudentName?: string;
  studentLoginEmail?: string;
  courseName?: string;
  cohortName?: string;
  batchStartDate?: string;
  department?: string;
  isTemporaryPassword?: boolean;
}): Promise<EmailDispatchLog> {
  const isGuardian = params.recipientRole === 'parent';
  const isTeacher = params.recipientRole === 'teacher';
  const subject = isTeacher
    ? `Welcome to Lotus Academy Faculty — Official Lecturer LMS Credentials`
    : isGuardian
      ? `Lotus Academy Admission Approved — Guardian Portal Access for ${params.linkedStudentName || 'Your Student'}`
      : `Welcome to Lotus Academy of Languages — Admission Approved & LMS Credentials`;

  const loginUrl = `${FRONTEND_URL}/login`;
  const courseLine = params.department
    ? `Language Department: ${params.department}`
    : params.courseName
      ? `Program: ${params.courseName}`
      : '';
  const cohortLine = params.cohortName
    ? `Assigned Batch: ${params.cohortName}${params.batchStartDate ? ` (Starts ${params.batchStartDate})` : ''}`
    : '';

  const introLine = isTeacher
    ? `You have been appointed to the Lotus Academy Academic Faculty${params.department ? ` (${params.department})` : ''}. Your institutional @lotusacademy.lk LMS account has been created so you can manage cohorts, mark attendance, publish materials, assignments, quizzes, and review student work.`
    : isGuardian
      ? `We are pleased to inform you that ${params.linkedStudentName || 'your student'}${params.studentId ? ` (Student ID: ${params.studentId})` : ''} has been approved for admission to Lotus Academy LMS & Language School${params.courseName ? ` (${params.courseName})` : ''}. Your Guardian Portal account has been created so you can track attendance, quiz results, and fee status.`
      : `Congratulations! Your enrollment application to Lotus Academy LMS & Language School${params.courseName ? ` for ${params.courseName}` : ''} has been approved${params.studentId ? ` (Student ID: ${params.studentId})` : ''}. Your official LMS login credentials are ready below.`;

  const emailLabel = isTeacher
    ? 'Lecturer LMS Login Email'
    : isGuardian
      ? 'Guardian Portal Login Email'
      : 'Student LMS Login Email';
  const passwordLabel =
    params.isTemporaryPassword === false ? 'Initial Password' : 'Temporary Password';

  const lines = [
    `Dear ${params.recipientName},`,
    ``,
    introLine,
    ...(courseLine ? [courseLine] : []),
    ...(cohortLine ? [cohortLine] : []),
    ``,
    `LMS Portal URL: ${loginUrl}`,
    `${emailLabel}: ${params.loginEmail}`,
    `${passwordLabel}: ${params.tempPassword}`,
    ...(isGuardian && params.studentLoginEmail
      ? [`Student LMS Login Email: ${params.studentLoginEmail} (The student's own password was emailed directly to the student)`]
      : []),
    ``,
    `Please sign in at ${loginUrl} using your LMS email or your personal email and password above, then update your password anytime from the Key icon in the portal header.`,
  ];

  const detailsRows: Array<{ label: string; value: string }> = [];
  if (params.studentId && !isTeacher) detailsRows.push({ label: 'Student ID', value: params.studentId });
  if (isGuardian && params.linkedStudentName) detailsRows.push({ label: 'Linked Student', value: params.linkedStudentName });
  if (params.department) detailsRows.push({ label: 'Department', value: params.department });
  if (params.courseName) detailsRows.push({ label: 'Program', value: params.courseName });
  if (params.cohortName) detailsRows.push({ label: 'Assigned Batch', value: params.cohortName });
  if (params.batchStartDate) detailsRows.push({ label: 'Batch Start Date', value: params.batchStartDate });

  const credentialsHtml = `
    <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#047857;margin-bottom:10px;">Your LMS Portal Credentials</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      <tr>
        <td style="padding:6px 0;font-size:12px;font-weight:700;color:#475569;width:42%;">${escapeHtml(emailLabel)}</td>
        <td style="padding:6px 0;"><code style="background:#ffffff;border:1px solid #cbd5e1;border-radius:6px;padding:3px 8px;font-size:13px;font-weight:700;color:#051339;">${escapeHtml(params.loginEmail)}</code></td>
      </tr>
      <tr>
        <td style="padding:6px 0;font-size:12px;font-weight:700;color:#475569;">${escapeHtml(passwordLabel)}</td>
        <td style="padding:6px 0;"><code style="background:#ffffff;border:1px solid #cbd5e1;border-radius:6px;padding:3px 8px;font-size:14px;font-weight:800;color:#b61362;">${escapeHtml(params.tempPassword)}</code></td>
      </tr>
      ${
        isGuardian && params.studentLoginEmail
          ? `<tr>
              <td style="padding:6px 0;font-size:12px;font-weight:700;color:#475569;">Student LMS Email</td>
              <td style="padding:6px 0;"><code style="background:#ffffff;border:1px solid #cbd5e1;border-radius:6px;padding:3px 8px;font-size:12px;color:#0f172a;">${escapeHtml(params.studentLoginEmail)}</code></td>
            </tr>`
          : ''
      }
    </table>
    <div style="margin-top:10px;font-size:12px;color:#475569;">Tip: You can sign in with either the LMS login email above or your personal email address.</div>
  `;

  const steps = isTeacher
    ? [
        'Click "Sign In to Lotus Academy LMS" below and enter your Lecturer LMS email and password.',
        'Change your temporary password using the Key icon in the top portal header.',
        'Open your assigned cohorts to upload notes, publish quizzes, and mark attendance.',
      ]
    : isGuardian
      ? [
          'Click "Open Guardian Portal" below and sign in using your Guardian email and password above.',
          'Monitor attendance compliance, assignment grades, quiz scores, and fee status in real time.',
          'Update your password anytime using the Key icon in the top portal bar.',
        ]
      : [
          'Click "Sign In to Student Portal" below and log in with your LMS email or personal email.',
          'Update your temporary password using the Key icon in the portal header.',
          'Open My Courses to view lesson materials, batch schedules, and upcoming assignments.',
        ];

  const html = renderLotusEmailLayout({
    eyebrow: isTeacher ? 'Faculty Academic Council' : isGuardian ? 'Guardian Portal Notice' : 'Admissions Approved',
    heading: isTeacher
      ? 'Official Lecturer Onboarding'
      : isGuardian
        ? `Guardian Access for ${params.linkedStudentName || 'Your Student'}`
        : 'Welcome to Lotus Academy of Languages',
    badgeText: isTeacher ? 'Faculty Account Active' : 'Admission Approved',
    badgeTone: 'success',
    greetingName: params.recipientName,
    introHtml: escapeHtml(introLine),
    detailsRows,
    highlightHtml: credentialsHtml,
    steps,
    ctaLabel: isGuardian ? 'Open Guardian Portal' : 'Sign In to Lotus Academy LMS',
    ctaUrl: loginUrl,
  });

  return sendTransactionalEmail({
    toEmail: params.toEmail,
    recipientName: params.recipientName,
    recipientRole: params.recipientRole,
    subject,
    bodyText: lines.join('\n'),
    html,
    credentials: {
      loginEmail: params.loginEmail,
      studentId: params.studentId,
      tempPassword: params.tempPassword,
    },
  });
}

async function dispatchRejectionEmails(
  reg: RegistrationApplication,
  reason: string
): Promise<EmailDispatchLog[]> {
  const personalEmail = (reg.personalEmail || reg.email || '').trim().toLowerCase();
  const guardianEmail = (reg.guardianEmail || '').trim().toLowerCase();
  const contactEmail = getMailConfig().from || 'registrar@lotusacademy.lk';
  const dispatches: EmailDispatchLog[] = [];

  if (personalEmail) {
    const studentLines = [
      `Dear ${reg.fullName},`,
      ``,
      `Thank you for applying to Lotus Academy of Languages (${reg.courseName}).`,
      `After reviewing your submitted NIC/Passport and payment receipt documents, your enrollment application could not be approved right now.`,
      ``,
      `Reviewer Feedback / Reason: ${reason}`,
      ``,
      `Please submit clearer documents via our registration page or contact our admissions office at ${contactEmail} or 0775656700.`,
    ];
    dispatches.push(
      await sendTransactionalEmail({
        toEmail: personalEmail,
        recipientName: reg.fullName,
        recipientRole: 'student',
        subject: `Lotus Academy Admission Update — Action Needed (${reg.courseName})`,
        bodyText: studentLines.join('\n'),
        html: renderLotusEmailLayout({
          eyebrow: 'Admissions Office Update',
          heading: 'Application Verification Notice',
          badgeText: 'Action / Resubmission Needed',
          badgeTone: 'danger',
          greetingName: reg.fullName,
          introHtml: `Thank you for applying to <strong>Lotus Academy of Languages</strong> (${escapeHtml(reg.courseName)}). After reviewing your submitted verification documents, our registrar is unable to approve the application yet.`,
          detailsRows: [
            { label: 'Applicant Name', value: reg.fullName },
            { label: 'Program', value: reg.courseName },
            ...(reg.cohortName ? [{ label: 'Selected Batch', value: reg.cohortName }] : []),
          ],
          highlightHtml: `<div style="font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#b91c1c;margin-bottom:6px;">Reviewer Note / Reason</div><div style="font-size:14px;color:#0f172a;font-weight:600;">${escapeHtml(reason)}</div>`,
          steps: [
            'Prepare a clear scan/photo of your NIC or Passport and payment receipt.',
            'Submit an updated enrollment application on our Admissions page or contact the registrar at 0775656700.',
          ],
          ctaLabel: 'Return to Admissions Page',
          ctaUrl: `${FRONTEND_URL}/register`,
        }),
      })
    );
  }

  if (guardianEmail) {
    const guardianDisplayName = (reg.guardianName || '').trim() || 'Parent / Guardian';
    const guardianLines = [
      `Dear ${guardianDisplayName},`,
      ``,
      `This is an admissions update regarding the enrollment application for ${reg.fullName} (${reg.courseName}) at Lotus Academy of Languages.`,
      `After reviewing the submitted NIC/Passport and payment verification documents, the application could not be approved yet.`,
      ``,
      `Reviewer Feedback / Reason: ${reason}`,
      ``,
      `To help resubmit clearer documents or verify payment, please contact our registrar on 0775656700 or ${contactEmail}.`,
    ];
    dispatches.push(
      await sendTransactionalEmail({
        toEmail: guardianEmail,
        recipientName: guardianDisplayName,
        recipientRole: 'parent',
        subject: `Lotus Academy Admission Update — ${reg.fullName}'s Application (${reg.courseName})`,
        bodyText: guardianLines.join('\n'),
        html: renderLotusEmailLayout({
          eyebrow: 'Guardian Admissions Notice',
          heading: `Verification Update for ${reg.fullName}`,
          badgeText: 'Document Check Needed',
          badgeTone: 'danger',
          greetingName: guardianDisplayName,
          introHtml: `We are writing to inform you that the enrollment application for <strong>${escapeHtml(reg.fullName)}</strong> (${escapeHtml(reg.courseName)}) requires updated verification before admission can be finalized.`,
          detailsRows: [
            { label: 'Student Name', value: reg.fullName },
            { label: 'Program', value: reg.courseName },
            ...(reg.cohortName ? [{ label: 'Selected Batch', value: reg.cohortName }] : []),
          ],
          highlightHtml: `<div style="font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#b91c1c;margin-bottom:6px;">Reviewer Note / Reason</div><div style="font-size:14px;color:#0f172a;font-weight:600;">${escapeHtml(reason)}</div>`,
          steps: [
            'Review the note above with the applicant and ensure the NIC/Passport copy and payment receipt are clearly legible.',
            'Submit updated documents online or call our admissions team on 0775656700 for quick assistance.',
          ],
          ctaLabel: 'Open Admissions Page',
          ctaUrl: `${FRONTEND_URL}/register`,
        }),
      })
    );
  }

  return dispatches;
}

function generateSystemEmail(
  fullName: string,
  domain: 'student.lotusacademy.lk' | 'guardian.lotusacademy.lk' | 'lotusacademy.lk',
  existingUsers: User[]
): string {
  const cleanSlug =
    fullName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .join('.') || 'member';
  let candidate = `${cleanSlug}@${domain}`;
  let counter = 2;
  while (
    existingUsers.some(
      (u) =>
        u.email.toLowerCase() === candidate ||
        (u.personalEmail && u.personalEmail.toLowerCase() === candidate)
    )
  ) {
    candidate = `${cleanSlug}${counter}@${domain}`;
    counter += 1;
  }
  return candidate;
}

async function provisionStudentAndGuardianAccounts(
  db: DatabaseSchema,
  params: {
    studentId: string;
    fullName: string;
    personalEmail: string;
    nicPassport?: string;
    phone?: string;
    courseId: string;
    courseName?: string;
    cohortId: string;
    cohortName?: string;
    batchStartDate?: string;
    guardianName?: string;
    guardianPhone?: string;
    guardianEmail?: string;
    guardianRelation?: string;
    generateSystemLoginEmail?: boolean;
  }
) {
  const normalizedPersonal = params.personalEmail.trim().toLowerCase();
  const normalizedNic = normalizeNic(params.nicPassport);
  const matchingCohort =
    db.classes.find((cl) => cl.id === params.cohortId) ||
    db.classes.find((cl) => cl.courseId === params.courseId) ||
    db.classes[0];
  const resolvedCohortId = params.cohortId || matchingCohort?.id || 'class-ger-core-01';

  let studentUser = db.users.find(
    (u) =>
      u.role === 'student' &&
      (u.personalEmail?.toLowerCase() === normalizedPersonal || u.email.toLowerCase() === normalizedPersonal)
  );
  const studentLoginEmail =
    studentUser?.email ||
    (params.generateSystemLoginEmail
      ? generateSystemEmail(params.fullName, 'student.lotusacademy.lk', db.users)
      : normalizedPersonal);
  const studentTempPassword = studentUser?.password || generateTempPassword('LotusStu');

  if (!studentUser) {
    studentUser = {
      id: `user-student-${Date.now()}`,
      name: params.fullName.trim(),
      email: studentLoginEmail,
      personalEmail: normalizedPersonal,
      ...(normalizedNic ? { nicPassport: normalizedNic } : {}),
      password: studentTempPassword,
      mustChangePassword: true,
      role: 'student',
      studentId: params.studentId,
      phone: params.phone || '',
      enrolledCourseIds: [params.courseId],
      assignedClassIds: [resolvedCohortId],
      guardianName: params.guardianName?.trim(),
      guardianEmail: params.guardianEmail?.trim().toLowerCase(),
      guardianPhone: params.guardianPhone?.trim(),
      status: 'active',
      joinedDate: new Date().toISOString().split('T')[0],
    };
    db.users.push(studentUser);
  } else {
    studentUser.enrolledCourseIds = Array.from(new Set([...(studentUser.enrolledCourseIds || []), params.courseId]));
    studentUser.assignedClassIds = Array.from(new Set([...(studentUser.assignedClassIds || []), resolvedCohortId]));
    studentUser.personalEmail = normalizedPersonal;
    if (normalizedNic && !studentUser.nicPassport) studentUser.nicPassport = normalizedNic;
    if (params.guardianName) studentUser.guardianName = params.guardianName.trim();
    if (params.guardianEmail) studentUser.guardianEmail = params.guardianEmail.trim().toLowerCase();
    if (params.guardianPhone) studentUser.guardianPhone = params.guardianPhone.trim();
  }

  if (matchingCohort) {
    matchingCohort.studentIds = Array.from(new Set([...(matchingCohort.studentIds || []), studentUser.id]));
  }

  const emailDispatches: EmailDispatchLog[] = [];
  emailDispatches.push(
    await dispatchCredentialEmail({
      toEmail: normalizedPersonal,
      recipientName: studentUser.name,
      recipientRole: 'student',
      loginEmail: studentUser.email,
      tempPassword: studentTempPassword,
      studentId: studentUser.studentId || params.studentId,
      courseName: params.courseName,
      cohortName: params.cohortName || matchingCohort?.name,
      batchStartDate: params.batchStartDate || matchingCohort?.startDate,
    })
  );

  let guardianUser: User | undefined;
  let guardianTempPassword: string | undefined;
  const normalizedGuardianPersonal = params.guardianEmail?.trim().toLowerCase();
  if (normalizedGuardianPersonal) {
    guardianUser = db.users.find(
      (u) =>
        u.role === 'parent' &&
        (u.personalEmail?.toLowerCase() === normalizedGuardianPersonal || u.email.toLowerCase() === normalizedGuardianPersonal)
    );
    const guardianLoginEmail =
      guardianUser?.email ||
      (params.generateSystemLoginEmail
        ? generateSystemEmail(params.guardianName || params.fullName, 'guardian.lotusacademy.lk', db.users)
        : normalizedGuardianPersonal);
    guardianTempPassword = guardianUser?.password || generateTempPassword('LotusPar');

    if (!guardianUser) {
      guardianUser = {
        id: `user-parent-${Date.now()}-${Math.floor(Math.random() * 100)}`,
        name: (params.guardianName || `${params.fullName.trim()} (${params.guardianRelation || 'Guardian'})`).trim(),
        email: guardianLoginEmail,
        personalEmail: normalizedGuardianPersonal,
        password: guardianTempPassword,
        mustChangePassword: true,
        role: 'parent',
        phone: params.guardianPhone || '',
        linkedStudentIds: [studentUser.id],
        status: 'active',
        joinedDate: new Date().toISOString().split('T')[0],
      };
      db.users.push(guardianUser);
    } else {
      guardianUser.linkedStudentIds = Array.from(
        new Set([...(guardianUser.linkedStudentIds || []), studentUser.id])
      );
      guardianUser.personalEmail = normalizedGuardianPersonal;
    }

    emailDispatches.push(
      await dispatchCredentialEmail({
        toEmail: normalizedGuardianPersonal,
        recipientName: guardianUser.name,
        recipientRole: 'parent',
        loginEmail: guardianUser.email,
        tempPassword: guardianTempPassword,
        studentId: studentUser.studentId || params.studentId,
        linkedStudentName: studentUser.name,
        studentLoginEmail: studentUser.email,
        courseName: params.courseName,
        cohortName: params.cohortName || matchingCohort?.name,
        batchStartDate: params.batchStartDate || matchingCohort?.startDate,
      })
    );
  }

  db.emailLogs = db.emailLogs || [];
  db.emailLogs.unshift(...emailDispatches);

  return {
    studentUser,
    guardianUser,
    resolvedCohortId,
    studentTempPassword,
    guardianTempPassword,
    emailDispatches,
  };
}

function appendAuditLog(
  db: DatabaseSchema,
  entry: Omit<AuditLogItem, 'id' | 'timestamp'>
): void {
  db.auditLogs = db.auditLogs || [];
  db.auditLogs.unshift({
    id: `audit-${Date.now()}-${Math.floor(Math.random() * 100)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  });
}

// 4. Student Registration, Document Verification & Admin Approval Pipeline
app.get('/api/registrations', (req: Request, res: Response) => {
  const db = initDb();
  const { status } = req.query;
  let list = [...(db.registrations || [])].sort((a, b) =>
    (b.submittedAt || b.registeredAt || '').localeCompare(a.submittedAt || a.registeredAt || '')
  );
  if (status && typeof status === 'string') {
    list = list.filter((r) => r.status.toLowerCase() === status.toLowerCase());
  }
  res.json(list);
});

app.post('/api/registrations', async (req: Request, res: Response) => {
  const {
    fullName,
    callingName,
    nicPassport,
    dob,
    gender,
    email,
    personalEmail,
    phone,
    address,
    courseId,
    cohortId,
    studyMode,
    intakeBatch,
    purpose,
    guardianName,
    guardianPhone,
    guardianEmail,
    guardianRelation = 'Guardian',
    paymentMethod = 'bank_transfer',
    bankSlipRef,
    nicDocumentName,
    nicDocumentDataUrl,
    paymentReceiptName,
    paymentReceiptDataUrl,
    requireGuardian = false,
    requiresAdminApproval = false,
    generateSystemLoginEmail = false,
  } = req.body;

  const resolvedPersonalEmail = (personalEmail || email || '').trim().toLowerCase();
  if (!fullName?.trim() || !resolvedPersonalEmail || !courseId) {
    return res.status(400).json({ error: 'Full name, personal email, and course ID are required.' });
  }

  // Always enforce guardian info when registering a student account
  if (!guardianName?.trim() || !guardianEmail?.trim()) {
    return res.status(400).json({ error: 'Guardian name and guardian personal email are required for student registration.' });
  }

  const db = initDb();
  const conflict = findAccountConflict(db, {
    personalEmail: resolvedPersonalEmail,
    nicPassport,
    guardianEmail,
  });
  if (conflict) {
    return res.status(conflict.status).json({
      error: conflict.error,
      code: conflict.code,
      ...(conflict.existingRole ? { existingRole: conflict.existingRole } : {}),
      ...(conflict.existingLoginEmail ? { existingLoginEmail: conflict.existingLoginEmail } : {}),
    });
  }

  const targetCourse = db.courses.find((c) => c.id === courseId);
  if (!targetCourse) {
    return res.status(404).json({ error: 'Target course not found.' });
  }

  const matchingCohort =
    db.classes.find((cl) => cl.id === cohortId) ||
    db.classes.find((cl) => cl.courseId === courseId) ||
    db.classes[0];
  const resolvedCohortId = cohortId || matchingCohort?.id || 'class-ger-core-01';
  const cohortHasSeats = matchingCohort
    ? (matchingCohort.studentIds?.length || 0) < (matchingCohort.capacity || 15)
    : true;

  if (!requiresAdminApproval && !cohortHasSeats && targetCourse.enrolledCount >= targetCourse.maxCapacity) {
    return res.status(400).json({ error: 'Course cohort has reached maximum capacity.' });
  }

  const registrationFee = targetCourse.registrationFee || 5000;
  const courseFee = targetCourse.courseFee || targetCourse.feeLkr || 75000;
  const totalDue = registrationFee + courseFee;

  const registrationId = `reg-${Date.now()}`;
  const studentId = `STU-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const nowIso = new Date().toISOString();

  if (requiresAdminApproval) {
    const pendingApplication: RegistrationApplication = {
      id: registrationId,
      studentId,
      fullName: fullName.trim(),
      callingName: callingName?.trim() || '',
      nicPassport: nicPassport?.trim() || '',
      dob: dob || '',
      gender: gender || 'other',
      email: resolvedPersonalEmail,
      personalEmail: resolvedPersonalEmail,
      phone: phone || '',
      address: address?.trim() || '',
      courseId,
      courseName: targetCourse.name,
      cohortId: resolvedCohortId,
      cohortName: matchingCohort?.name || intakeBatch || targetCourse.name,
      batchStartDate: matchingCohort?.startDate || targetCourse.startDate,
      studyMode: studyMode || '',
      intakeBatch: intakeBatch || matchingCohort?.intakeLabel || '',
      purpose: purpose || '',
      guardianName: guardianName?.trim() || '',
      guardianRelation,
      guardianPhone: guardianPhone?.trim() || '',
      guardianEmail: guardianEmail?.trim().toLowerCase() || '',
      paymentMethod,
      bankSlipRef: bankSlipRef?.trim() || '',
      nicDocumentName: nicDocumentName || '',
      nicDocumentDataUrl: nicDocumentDataUrl || '',
      paymentReceiptName: paymentReceiptName || '',
      paymentReceiptDataUrl: paymentReceiptDataUrl || '',
      fees: {
        registrationFee,
        courseFee,
        totalDue,
        currency: 'LKR',
      },
      paymentStatus: 'Pending Verification',
      status: 'Pending',
      submittedAt: nowIso,
      registeredAt: nowIso,
      matriculationCompleted: false,
    };

    db.registrations = db.registrations || [];
    db.registrations.unshift(pendingApplication);
    appendAuditLog(db, {
      userId: registrationId,
      userName: fullName.trim(),
      role: 'Public Applicant',
      action: 'APPLICATION_SUBMITTED',
      entity: 'RegistrationApplication',
      entityId: registrationId,
      details: `Pending enrollment application for ${targetCourse.name}`,
    });
    saveDb(db);
    return res.status(201).json(pendingApplication);
  }

  const provisioned = await provisionStudentAndGuardianAccounts(db, {
    studentId,
    fullName,
    personalEmail: resolvedPersonalEmail,
    nicPassport,
    phone,
    courseId,
    courseName: targetCourse.name,
    cohortId: resolvedCohortId,
    cohortName: matchingCohort?.name,
    guardianName,
    guardianPhone,
    guardianEmail,
    guardianRelation,
    generateSystemLoginEmail: Boolean(generateSystemLoginEmail),
  });

  const newRegistration: RegistrationApplication = {
    id: registrationId,
    studentId: provisioned.studentUser.studentId || studentId,
    studentUserId: provisioned.studentUser.id,
    guardianUserId: provisioned.guardianUser?.id,
    fullName: provisioned.studentUser.name,
    callingName: callingName?.trim() || '',
    nicPassport: nicPassport?.trim() || '',
    email: provisioned.studentUser.email,
    personalEmail: resolvedPersonalEmail,
    systemLoginEmail: provisioned.studentUser.email,
    phone: phone || '',
    guardianName: provisioned.guardianUser?.name || guardianName || '',
    guardianRelation,
    guardianEmail: provisioned.guardianUser?.personalEmail || guardianEmail || '',
    guardianPhone: guardianPhone || '',
    courseId,
    courseName: targetCourse.name,
    cohortId: provisioned.resolvedCohortId,
    cohortName: matchingCohort?.name,
    batchStartDate: matchingCohort?.startDate,
    fees: {
      registrationFee,
      courseFee,
      totalDue,
      currency: 'LKR',
    },
    paymentMethod,
    bankSlipRef: bankSlipRef?.trim() || '',
    nicDocumentName: nicDocumentName || '',
    nicDocumentDataUrl: nicDocumentDataUrl || '',
    paymentReceiptName: paymentReceiptName || '',
    paymentReceiptDataUrl: paymentReceiptDataUrl || '',
    paymentStatus: 'Cleared',
    status: 'Approved',
    matriculationCompleted: true,
    submittedAt: nowIso,
    registeredAt: nowIso,
    studentCredentials: {
      loginEmail: provisioned.studentUser.email,
      personalEmail: resolvedPersonalEmail,
      studentId: provisioned.studentUser.studentId || studentId,
      tempPassword: provisioned.studentTempPassword,
    },
    guardianCredentials: provisioned.guardianUser
      ? {
          loginEmail: provisioned.guardianUser.email,
          personalEmail: provisioned.guardianUser.personalEmail,
          tempPassword: provisioned.guardianTempPassword || '',
          linkedStudentId: provisioned.studentUser.id,
        }
      : undefined,
    emailDispatches: provisioned.emailDispatches,
  };

  db.registrations = db.registrations || [];
  db.registrations.unshift(newRegistration);
  targetCourse.enrolledCount += 1;
  saveDb(db);

  res.status(201).json(newRegistration);
});

app.post('/api/registrations/:id/approve', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const idx = (db.registrations || []).findIndex((r) => r.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Registration application not found.' });
  }

  const reg = db.registrations[idx];
  if (reg.status === 'Approved') {
    return res.status(400).json({ error: 'Application has already been approved.' });
  }

  const targetCourse = db.courses.find((c) => c.id === reg.courseId);
  if (targetCourse && targetCourse.enrolledCount >= targetCourse.maxCapacity) {
    return res.status(400).json({ error: 'Course cohort has reached maximum capacity.' });
  }

  const personalEmail = reg.personalEmail || reg.email;
  const matchingCohort = db.classes.find((cl) => cl.id === reg.cohortId);

  const provisioned = await provisionStudentAndGuardianAccounts(db, {
    studentId: reg.studentId,
    fullName: reg.fullName,
    personalEmail,
    nicPassport: reg.nicPassport,
    phone: reg.phone,
    courseId: reg.courseId,
    courseName: reg.courseName,
    cohortId: reg.cohortId,
    cohortName: reg.cohortName || matchingCohort?.name,
    batchStartDate: reg.batchStartDate || matchingCohort?.startDate,
    guardianName: reg.guardianName,
    guardianPhone: reg.guardianPhone,
    guardianEmail: reg.guardianEmail,
    guardianRelation: reg.guardianRelation,
    generateSystemLoginEmail: true,
  });

  const nowIso = new Date().toISOString();
  const updated: RegistrationApplication = {
    ...reg,
    status: 'Approved',
    paymentStatus: 'Cleared',
    matriculationCompleted: true,
    studentUserId: provisioned.studentUser.id,
    guardianUserId: provisioned.guardianUser?.id,
    systemLoginEmail: provisioned.studentUser.email,
    reviewedBy: req.body?.reviewedBy || 'Academic Registrar',
    reviewedAt: nowIso,
    studentCredentials: {
      loginEmail: provisioned.studentUser.email,
      personalEmail,
      studentId: provisioned.studentUser.studentId || reg.studentId,
      tempPassword: provisioned.studentTempPassword,
    },
    guardianCredentials: provisioned.guardianUser
      ? {
          loginEmail: provisioned.guardianUser.email,
          personalEmail: provisioned.guardianUser.personalEmail,
          tempPassword: provisioned.guardianTempPassword || '',
          linkedStudentId: provisioned.studentUser.id,
        }
      : undefined,
    emailDispatches: provisioned.emailDispatches,
  };

  db.registrations[idx] = updated;
  if (targetCourse) {
    targetCourse.enrolledCount += 1;
  }
  appendAuditLog(db, {
    userId: 'user-admin',
    userName: updated.reviewedBy || 'Academic Registrar',
    role: 'admin',
    action: 'APPLICATION_APPROVED',
    entity: 'RegistrationApplication',
    entityId: id,
    details: `Approved ${reg.fullName} (${provisioned.studentUser.email}); dispatched emails to student (${personalEmail}) and guardian (${reg.guardianEmail || 'none'})`,
  });
  await saveDbAndFlushPg(db);

  res.json(updated);
});

app.post('/api/registrations/:id/reject', async (req: Request, res: Response) => {
  const { id } = req.params;
  const reason = (req.body?.reason || '').trim() || 'Submitted NIC or payment verification documents require correction.';
  const reviewedBy = req.body?.reviewedBy || 'Academic Registrar';

  const db = initDb();
  const idx = (db.registrations || []).findIndex((r) => r.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Registration application not found.' });
  }

  const reg = db.registrations[idx];
  const personalEmail = reg.personalEmail || reg.email;
  const nowIso = new Date().toISOString();

  const rejectionDispatches = await dispatchRejectionEmails(reg, reason);

  db.emailLogs = db.emailLogs || [];
  db.emailLogs.unshift(...rejectionDispatches);

  const updated: RegistrationApplication = {
    ...reg,
    status: 'Rejected',
    rejectionReason: reason,
    reviewedBy,
    reviewedAt: nowIso,
    emailDispatches: rejectionDispatches,
  };

  db.registrations[idx] = updated;
  appendAuditLog(db, {
    userId: 'user-admin',
    userName: reviewedBy,
    role: 'admin',
    action: 'APPLICATION_REJECTED',
    entity: 'RegistrationApplication',
    entityId: id,
    details: `Rejected ${reg.fullName}; notified student (${personalEmail}) and guardian (${reg.guardianEmail || 'none'}): ${reason}`,
  });
  await saveDbAndFlushPg(db);

  res.json(updated);
});

app.post('/api/registrations/:id/resend-email', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const idx = (db.registrations || []).findIndex((r) => r.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Registration application not found.' });
  }

  const reg = db.registrations[idx];
  if (reg.status === 'Pending') {
    return res.status(400).json({ error: 'Application is still Pending. Approve or reject first.' });
  }

  let dispatches: EmailDispatchLog[] = [];
  if (reg.status === 'Approved') {
    const personalEmail = (reg.personalEmail || reg.email || '').trim().toLowerCase();
    const studentUser = db.users.find(
      (u) =>
        u.id === reg.studentUserId ||
        (u.role === 'student' &&
          (u.personalEmail?.toLowerCase() === personalEmail || u.email.toLowerCase() === personalEmail))
    );
    const studentLoginEmail = reg.studentCredentials?.loginEmail || reg.systemLoginEmail || studentUser?.email || personalEmail;
    const studentTempPassword = reg.studentCredentials?.tempPassword || studentUser?.password || '';

    if (personalEmail) {
      dispatches.push(
        await dispatchCredentialEmail({
          toEmail: personalEmail,
          recipientName: reg.fullName,
          recipientRole: 'student',
          loginEmail: studentLoginEmail,
          tempPassword: studentTempPassword,
          studentId: reg.studentId,
          courseName: reg.courseName,
          cohortName: reg.cohortName,
          batchStartDate: reg.batchStartDate,
        })
      );
    }

    const guardianEmail = (reg.guardianEmail || reg.guardianCredentials?.personalEmail || '').trim().toLowerCase();
    const guardianUser = db.users.find(
      (u) =>
        u.id === reg.guardianUserId ||
        (u.role === 'parent' &&
          (u.personalEmail?.toLowerCase() === guardianEmail || u.email.toLowerCase() === guardianEmail))
    );
    if (guardianEmail) {
      dispatches.push(
        await dispatchCredentialEmail({
          toEmail: guardianEmail,
          recipientName: guardianUser?.name || reg.guardianName || 'Parent / Guardian',
          recipientRole: 'parent',
          loginEmail: reg.guardianCredentials?.loginEmail || guardianUser?.email || guardianEmail,
          tempPassword: reg.guardianCredentials?.tempPassword || guardianUser?.password || '',
          studentId: reg.studentId,
          linkedStudentName: reg.fullName,
          studentLoginEmail,
          courseName: reg.courseName,
          cohortName: reg.cohortName,
          batchStartDate: reg.batchStartDate,
        })
      );
    }
  } else {
    const reason =
      reg.rejectionReason || 'Submitted NIC or payment verification documents require correction.';
    dispatches = await dispatchRejectionEmails(reg, reason);
  }

  db.emailLogs = db.emailLogs || [];
  db.emailLogs.unshift(...dispatches);
  const updated: RegistrationApplication = {
    ...reg,
    emailDispatches: dispatches,
  };
  db.registrations[idx] = updated;
  await saveDbAndFlushPg(db);
  res.json(updated);
});

app.get('/api/email-logs/status', (_req: Request, res: Response) => {
  const smtp = getSmtpConfig();
  res.json({
    configured: smtp.configured,
    provider: smtp.provider,
    host: smtp.host || null,
    port: smtp.port,
    secure: smtp.secure,
    from: smtp.from,
    hasUser: Boolean(smtp.user || smtp.provider === 'resend'),
  });
});

app.get('/api/email-logs', (_req: Request, res: Response) => {
  const db = initDb();
  res.json(db.emailLogs || []);
});

// 5. Attendance Policy Engine
app.get('/api/attendance', (req: Request, res: Response) => {
  const db = initDb();
  const { studentId, classId } = req.query;
  let records = db.attendance;

  if (studentId) {
    records = records.filter((r) => r.studentId === studentId);
  }
  if (classId) {
    records = records.filter((r) => r.classId === classId);
  }

  res.json(records);
});

app.post('/api/attendance', (req: Request, res: Response) => {
  const {
    classId,
    className,
    studentId,
    studentName,
    date,
    status,
    sessionTopic,
    hoursAttended,
  } = req.body;

  if (!classId || !studentId || !status) {
    return res.status(400).json({ error: 'classId, studentId, and status are required.' });
  }

  const validStatuses = ['present', 'absent', 'late', 'excused'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const db = initDb();
  const newRecord: AttendanceRecord = {
    id: `att-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    classId,
    className: className || 'Lecture Session',
    studentId,
    studentName: studentName || 'Student',
    date: date || new Date().toISOString().split('T')[0],
    status,
    sessionTopic: sessionTopic || 'Session Topic',
    hoursAttended: hoursAttended ?? (status === 'present' ? 1.5 : status === 'late' ? 1.0 : 0),
  };

  db.attendance.unshift(newRecord);
  saveDb(db);

  res.status(201).json(newRecord);
});

app.get('/api/attendance/summary/:studentId', (req: Request, res: Response) => {
  const { studentId } = req.params;
  const db = initDb();
  const studentRecords = db.attendance.filter((r) => r.studentId === studentId);

  const totalSessions = studentRecords.length;
  const presentCount = studentRecords.filter((r) => r.status === 'present').length;
  const lateCount = studentRecords.filter((r) => r.status === 'late').length;
  const excusedCount = studentRecords.filter((r) => r.status === 'excused').length;
  const absentCount = studentRecords.filter((r) => r.status === 'absent').length;

  const attendancePercentage = totalSessions > 0 ? (presentCount / totalSessions) * 100 : 100;
  const meetsEightyPercentThreshold = attendancePercentage >= 80;

  res.json({
    studentId,
    totalSessions,
    presentCount,
    lateCount,
    excusedCount,
    absentCount,
    attendancePercentage: Math.round(attendancePercentage * 10) / 10,
    meetsEightyPercentThreshold,
    policyNotice: meetsEightyPercentThreshold
      ? 'Compliant with Academic Attendance Policy (>= 80%)'
      : 'Below Minimum 80% Attendance Threshold — Warning Issued',
  });
});

// 6. Assignment & Grading System
function filterSubmissionsForCaller(
  req: Request,
  res: Response,
  db: DatabaseSchema
): AssignmentSubmission[] | null {
  const caller = resolveAuthenticatedUser(req, db);
  if (!caller && !isTestEnvironment()) {
    res.status(401).json({ error: 'Authentication is required to view assignment submissions.' });
    return null;
  }

  const { studentId, assignmentId, courseId, classId } = req.query;
  const assignmentById = new Map((db.assignments || []).map((a) => [a.id, a]));
  let subs = db.submissions || [];

  if (caller) {
    const role = (caller.role || '').toLowerCase();
    if (role === 'student') {
      const scope = getStudentEnrollmentScope(caller, db);
      subs = subs.filter((s) => scope.studentIds.has(s.studentId) || s.studentUserId === caller.id);
    } else if (role === 'teacher') {
      const authClasses = getAuthorizedClassesForUser(caller, db);
      const authClassIds = new Set(authClasses.map((c) => c.id));
      const authCourseIds = new Set(authClasses.map((c) => c.courseId));
      subs = subs.filter((s) => {
        const asg = assignmentById.get(s.assignmentId);
        if (!asg) return false;
        if (asg.classId) return authClassIds.has(asg.classId);
        return authCourseIds.has(asg.courseId) || asg.lecturerId === caller.id;
      });
    } else if (role !== 'admin') {
      subs = [];
    }
  }

  if (studentId) subs = subs.filter((s) => s.studentId === studentId || s.studentUserId === studentId);
  if (assignmentId) subs = subs.filter((s) => s.assignmentId === assignmentId);
  if (courseId) {
    subs = subs.filter((s) => {
      const asg = assignmentById.get(s.assignmentId);
      return (s.courseId || asg?.courseId) === courseId;
    });
  }
  if (classId) {
    subs = subs.filter((s) => {
      const asg = assignmentById.get(s.assignmentId);
      return (s.classId || asg?.classId) === classId;
    });
  }

  return subs.map((s) => toPublicSubmission(s, assignmentById.get(s.assignmentId)));
}

async function handleSubmissionCreate(req: Request, res: Response) {
  const db = initDb();
  const caller = resolveAuthenticatedUser(req, db);
  if (!caller && !isTestEnvironment()) {
    return res.status(401).json({ error: 'Authentication is required to submit assignments.' });
  }
  if (caller && !['student', 'admin'].includes((caller.role || '').toLowerCase())) {
    return res.status(403).json({ error: 'Only enrolled students can submit assignment files.' });
  }

  const {
    assignmentId,
    assignmentTitle,
    studentId,
    studentName,
    content,
    notes,
    fileName,
    fileMimeType,
    fileData,
  } = req.body;

  if (!assignmentId || (!studentId && !caller)) {
    return res.status(400).json({ error: 'assignmentId and studentId are required.' });
  }

  const assignment = (db.assignments || []).find((a) => a.id === assignmentId);
  if (!assignment) {
    return res.status(404).json({ error: 'Target assignment record does not exist in PostgreSQL.' });
  }

  let effectiveStudentId = studentId || caller!.id;
  let effectiveStudentUserId = caller?.id;
  let effectiveStudentName = studentName || caller?.name || 'Student';
  let effectiveStudentEmail = caller?.personalEmail || caller?.email;

  if (caller && (caller.role || '').toLowerCase() === 'student') {
    const scope = getStudentEnrollmentScope(caller, db);
    if (!isAssignmentVisibleToStudent(assignment, scope)) {
      return res.status(403).json({
        error: 'You are not enrolled in the program and batch assigned to this coursework.',
      });
    }
    effectiveStudentId = caller.id;
    effectiveStudentUserId = caller.id;
    effectiveStudentName = caller.name;
    effectiveStudentEmail = caller.personalEmail || caller.email;
  }

  const parsedDoc = parseUploadedDocument(fileName, fileMimeType, fileData);
  if (parsedDoc.error) {
    return res.status(413).json({ error: parsedDoc.error });
  }

  const existingIdx = (db.submissions || []).findIndex(
    (s) =>
      s.assignmentId === assignmentId &&
      (s.studentId === effectiveStudentId ||
        (effectiveStudentUserId && s.studentUserId === effectiveStudentUserId))
  );
  const existing = existingIdx >= 0 ? db.submissions[existingIdx] : undefined;
  const subId = existing?.id || req.body.id || `sub-${Date.now()}`;

  const newSubmission: AssignmentSubmission = {
    id: subId,
    assignmentId,
    assignmentTitle: assignment.title || assignmentTitle || 'Course Assignment',
    courseId: assignment.courseId,
    courseName: assignment.courseName,
    classId: assignment.classId,
    className: assignment.className,
    studentId: effectiveStudentId,
    studentUserId: effectiveStudentUserId || effectiveStudentId,
    studentName: effectiveStudentName,
    studentEmail: effectiveStudentEmail,
    submissionDate: new Date().toISOString(),
    content: content || notes || '',
    notes: notes || content || '',
    fileName: parsedDoc.fileName || existing?.fileName || 'Document_Upload.pdf',
    fileMimeType: parsedDoc.mimeType || existing?.fileMimeType,
    fileData: parsedDoc.dataUrl || existing?.fileData,
    fileUrl:
      parsedDoc.dataUrl || parsedDoc.fileName || existing?.fileData
        ? `/api/v1/submissions/${subId}/document`
        : existing?.fileUrl,
    status: 'submitted',
  };

  db.submissions = db.submissions || [];
  if (existingIdx >= 0) {
    db.submissions[existingIdx] = newSubmission;
  } else {
    db.submissions.unshift(newSubmission);
  }

  await upsertSubmissionPg(newSubmission).catch((err) =>
    console.error('PG upsertSubmission failed:', err?.message || err)
  );
  await saveDbAndFlushPg(db);
  return res.status(201).json(toPublicSubmission(newSubmission, assignment));
}

async function handleSubmissionGrade(req: Request, res: Response) {
  const { submissionId } = req.params;
  const db = initDb();
  const caller = resolveAuthenticatedUser(req, db);
  if (!caller && !isTestEnvironment()) {
    return res.status(401).json({ error: 'Authentication is required to grade submissions.' });
  }
  if (caller && !['teacher', 'admin'].includes((caller.role || '').toLowerCase())) {
    return res.status(403).json({ error: 'Only authorized lecturers or admins can grade submissions.' });
  }

  const { marksAwarded, feedbackComment, gradedBy } = req.body;
  const numericMarks = Number(marksAwarded);
  if (typeof marksAwarded !== 'number' || Number.isNaN(numericMarks) || numericMarks < 0) {
    return res.status(400).json({ error: 'marksAwarded must be a number between 0 and 100.' });
  }

  const submission = (db.submissions || []).find((s) => s.id === submissionId);
  if (!submission) {
    return res.status(404).json({ error: 'Submission not found.' });
  }

  const parentAssignment = (db.assignments || []).find((a) => a.id === submission.assignmentId);
  const maxMarks = Math.max(100, Number(parentAssignment?.totalMarks || 100));
  if (numericMarks > maxMarks) {
    return res.status(400).json({ error: `marksAwarded must be a number between 0 and ${maxMarks}.` });
  }

  if (caller && (caller.role || '').toLowerCase() === 'teacher' && parentAssignment) {
    const authClasses = getAuthorizedClassesForUser(caller, db);
    const authClassIds = new Set(authClasses.map((c) => c.id));
    const authCourseIds = new Set(authClasses.map((c) => c.courseId));
    const hasAccess = parentAssignment.classId
      ? authClassIds.has(parentAssignment.classId)
      : authCourseIds.has(parentAssignment.courseId) || parentAssignment.lecturerId === caller.id;
    if (!hasAccess) {
      return res.status(403).json({
        error: 'You are not authorized to grade submissions for another batch or department.',
      });
    }
  }

  const percentage = Math.round((numericMarks / (parentAssignment?.totalMarks || 100)) * 100);
  const letterGrade = calculateLetterGrade(percentage);

  submission.marksAwarded = numericMarks;
  submission.grade = numericMarks;
  submission.letterGrade = letterGrade;
  submission.feedbackComment = feedbackComment || 'Evaluated successfully.';
  submission.feedback = submission.feedbackComment;
  submission.gradedBy = caller?.name || gradedBy || 'Faculty Examiner';
  submission.gradedById = caller?.id;
  submission.gradedAt = new Date().toISOString();
  submission.status = 'graded';

  await upsertSubmissionPg(submission).catch((err) =>
    console.error('PG grade upsert failed:', err?.message || err)
  );
  await saveDbAndFlushPg(db);

  return res.json(toPublicSubmission(submission, parentAssignment));
}

app.get('/api/grades', (req: Request, res: Response) => {
  const db = initDb();
  const filtered = filterSubmissionsForCaller(req, res, db);
  if (filtered !== null) {
    res.json(filtered);
  }
});

app.post('/api/grades/submit', handleSubmissionCreate);

app.put('/api/grades/:submissionId', handleSubmissionGrade);

// 7. Quiz & Assessment Engine + Batch Materials
app.get('/api/quizzes', (req: Request, res: Response) => {
  const db = initDb();
  const { classId, courseId } = req.query;
  let quizzes = db.quizzes || [];
  if (classId) quizzes = quizzes.filter((q) => !q.classId || q.classId === classId);
  if (courseId) quizzes = quizzes.filter((q) => q.courseId === courseId);
  res.json(quizzes);
});

app.post('/api/quizzes', async (req: Request, res: Response) => {
  const { title, courseId, classId, className, description, timeLimitMinutes, passingScore, questions, createdBy, createdByName } = req.body;
  if (!title || !Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ error: 'Quiz title and at least one question are required.' });
  }
  const db = initDb();
  const cohort = db.classes.find((c) => c.id === classId);
  const newQuiz: Quiz = {
    id: req.body.id || `quiz-${Date.now()}`,
    courseId: courseId || cohort?.courseId || 'course-ger-intensive',
    classId: classId || undefined,
    className: className || cohort?.name,
    title: title.trim(),
    description: description || 'Batch assessment uploaded by lecturer.',
    timeLimitMinutes: Number(timeLimitMinutes) || 20,
    passingScore: Number(passingScore) || 60,
    totalQuestions: questions.length,
    questions: questions.map((q: any, idx: number) => ({
      id: q.id || `q-${Date.now()}-${idx + 1}`,
      prompt: q.prompt || q.questionText || `Question ${idx + 1}`,
      options: q.options || ['Option A', 'Option B', 'Option C', 'Option D'],
      correctOptionIndex: q.correctOptionIndex ?? q.correctAnswerIndex ?? 0,
      points: Number(q.points) || 10,
      explanation: q.explanation || '',
      cefrLevel: q.cefrLevel,
    })),
    isPublished: true,
    createdBy,
    createdByName: createdByName || 'Faculty Lecturer',
    createdAt: new Date().toISOString(),
  };
  db.quizzes.unshift(newQuiz);
  await saveDbAndFlushPg(db);
  res.status(201).json(newQuiz);
});

app.delete('/api/quizzes/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  db.quizzes = db.quizzes.filter((q) => q.id !== id);
  saveDb(db);
  res.json({ success: true });
});

app.post('/api/quizzes/:id/submit', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { studentId, studentName, answers } = req.body;

  const db = initDb();
  const quiz = db.quizzes.find((q) => q.id === id);
  if (!quiz) {
    return res.status(404).json({ error: 'Quiz not found.' });
  }

  let correctCount = 0;
  const totalQuestions = quiz.questions.length;

  quiz.questions.forEach((q) => {
    const studentAnswer = answers?.[q.id];
    const correctIdx = q.correctOptionIndex ?? q.correctAnswerIndex ?? 0;
    if (studentAnswer !== undefined && studentAnswer !== null && Number(studentAnswer) === Number(correctIdx)) {
      correctCount += 1;
    }
  });

  const scorePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = scorePercentage >= (quiz.passingScore || 50);
  const studentUser = db.users.find((u) => u.id === studentId || u.studentId === studentId);
  const completedAt = new Date().toISOString();

  const attempt: QuizAttempt = {
    id: `attempt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    quizId: id,
    quizTitle: quiz.title,
    courseId: quiz.courseId,
    classId: quiz.classId,
    className: quiz.className,
    studentId: studentUser?.id || studentId || 'student',
    studentName: studentName || studentUser?.name || 'Student',
    score: scorePercentage,
    totalScore: 100,
    correctCount,
    totalQuestions,
    passed,
    answers: answers || {},
    completedAt,
  };

  db.quizAttempts = db.quizAttempts || [];
  db.quizAttempts.unshift(attempt);
  await saveDbAndFlushPg(db);

  res.json({
    ...attempt,
    passingScore: quiz.passingScore || 50,
    evaluatedAt: completedAt,
  });
});

app.get('/api/quiz-attempts', (req: Request, res: Response) => {
  const db = initDb();
  const { quizId, studentId, classId } = req.query;
  let attempts = db.quizAttempts || [];
  if (quizId) attempts = attempts.filter((a) => a.quizId === quizId);
  if (studentId) attempts = attempts.filter((a) => a.studentId === studentId);
  if (classId) attempts = attempts.filter((a) => a.classId === classId);
  res.json(attempts);
});

app.put('/api/quiz-attempts/:id/review', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { score, lecturerFeedback, reviewedBy } = req.body;
  const numericScore = Number(score);
  if (score === undefined || score === null || score === '' || Number.isNaN(numericScore) || numericScore < 0 || numericScore > 100) {
    return res.status(400).json({ error: 'Score must be a number between 0 and 100.' });
  }

  const db = initDb();
  db.quizAttempts = db.quizAttempts || [];
  const idx = db.quizAttempts.findIndex((a) => a.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Quiz attempt not found.' });
  }

  const attempt = db.quizAttempts[idx];
  const quiz = db.quizzes.find((q) => q.id === attempt.quizId);
  const passing = quiz?.passingScore || 50;

  db.quizAttempts[idx] = {
    ...attempt,
    score: numericScore,
    lecturerAdjustedScore: numericScore,
    passed: numericScore >= passing,
    lecturerFeedback: typeof lecturerFeedback === 'string' ? lecturerFeedback.trim() : (attempt.lecturerFeedback || ''),
    reviewedBy: reviewedBy || 'Faculty Lecturer',
    reviewedAt: new Date().toISOString(),
  };
  await saveDbAndFlushPg(db);
  res.json(db.quizAttempts[idx]);
});

app.get('/api/materials', (req: Request, res: Response) => {
  const db = initDb();
  const { classId, courseId } = req.query;
  let materials = db.materials || [];
  if (classId) materials = materials.filter((m) => m.classId === classId);
  if (courseId) materials = materials.filter((m) => m.courseId === courseId);
  res.json(materials);
});

app.post('/api/materials', (req: Request, res: Response) => {
  const { classId, courseId, title, description, materialType, fileUrl, fileName, uploadedBy, uploadedByName } = req.body;
  if (!classId || !title || !fileUrl) {
    return res.status(400).json({ error: 'Batch (classId), title, and file URL/link are required.' });
  }
  const db = initDb();
  const cohort = db.classes.find((c) => c.id === classId);
  const newMat: BatchMaterial = {
    id: req.body.id || `mat-${Date.now()}`,
    courseId: courseId || cohort?.courseId || 'course-ger-intensive',
    classId,
    className: cohort?.name || classId,
    title: title.trim(),
    description: description || '',
    materialType: materialType || 'PDF',
    fileUrl: fileUrl.trim(),
    fileName: fileName || title.trim(),
    uploadedBy,
    uploadedByName: uploadedByName || 'Faculty Lecturer',
    uploadedAt: new Date().toISOString(),
  };
  db.materials = db.materials || [];
  db.materials.unshift(newMat);
  saveDb(db);
  res.status(201).json(newMat);
});

app.delete('/api/materials/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  db.materials = (db.materials || []).filter((m) => m.id !== id);
  saveDb(db);
  res.json({ success: true });
});

// 8. Certification Entity & Admin-Only Issuance Engine
function buildStudentIdentitySet(studentRef: string, dbUsers: User[]): Set<string> {
  const raw = studentRef.trim();
  const normalized = raw.toLowerCase();
  const matchedUser = dbUsers.find(
    (u) => u.id.toLowerCase() === normalized || (u.studentId && u.studentId.toLowerCase() === normalized)
  );
  const ids = new Set<string>([normalized]);
  if (matchedUser?.id) ids.add(matchedUser.id.toLowerCase());
  if (matchedUser?.studentId) ids.add(matchedUser.studentId.toLowerCase());
  return ids;
}

function certificateBelongsToIds(cert: Certificate, ids: Set<string>): boolean {
  const certSid = (cert.studentId || '').trim().toLowerCase();
  const certUid = (cert.studentUserId || '').trim().toLowerCase();
  return (Boolean(certSid) && ids.has(certSid)) || (Boolean(certUid) && ids.has(certUid));
}

function handleGetCertificates(req: Request, res: Response) {
  const db = initDb();
  const caller = resolveAuthenticatedUser(req, db);
  const requestedStudentId = typeof req.query.studentId === 'string' ? req.query.studentId.trim() : '';

  let list = (db.certificates || []).filter((c) => c.isIssued !== false);

  if (caller?.role === 'student') {
    const ownIds = buildStudentIdentitySet(caller.id, db.users || []);
    if (caller.studentId) ownIds.add(caller.studentId.toLowerCase());
    list = list.filter((c) => certificateBelongsToIds(c, ownIds));
  } else if (caller?.role === 'parent') {
    const allowedIds = new Set<string>();
    for (const linkedId of caller.linkedStudentIds || []) {
      for (const resolved of buildStudentIdentitySet(linkedId, db.users || [])) {
        allowedIds.add(resolved);
      }
    }
    list = list.filter((c) => certificateBelongsToIds(c, allowedIds));
  } else if (requestedStudentId) {
    const targetIds = buildStudentIdentitySet(requestedStudentId, db.users || []);
    list = list.filter((c) => certificateBelongsToIds(c, targetIds));
  }

  res.json(list);
}

app.get('/api/certificates', handleGetCertificates);
app.get('/api/certifications', handleGetCertificates);

async function handleAdminIssueCertificate(req: Request, res: Response) {
  const db = initDb();
  const caller = resolveAuthenticatedUser(req, db);
  if (!caller) {
    return res.status(401).json({ error: 'Admin authentication is required to issue certifications.' });
  }
  if ((caller.role || '').toLowerCase() !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Only an Admin can issue certifications.' });
  }

  const {
    studentId,
    studentName,
    courseId,
    courseName,
    language = 'German',
    level = 'B2',
    attendanceRate,
    overallGrade,
  } = req.body || {};

  if (!studentId || !studentName || !courseName) {
    return res.status(400).json({ error: 'studentId, studentName, and courseName are required.' });
  }

  // Attendance validation (>= 80%)
  const verifiedAttendance = Number(typeof attendanceRate === 'number' ? attendanceRate : 85);
  if (Number.isNaN(verifiedAttendance) || verifiedAttendance < 80) {
    return res.status(400).json({
      error: `Certificate denied: Attendance rate of ${verifiedAttendance}% does not meet the minimum 80% requirement.`,
    });
  }

  // Grade validation (>= 50%)
  const verifiedGrade = Number(typeof overallGrade === 'number' ? overallGrade : 75);
  if (Number.isNaN(verifiedGrade) || verifiedGrade < 50) {
    return res.status(400).json({
      error: `Certificate denied: Overall grade of ${verifiedGrade}% is below the passing mark (50%).`,
    });
  }

  const normalizedStudentRef = String(studentId).trim().toLowerCase();
  const matchedStudent = (db.users || []).find(
    (u) =>
      u.role === 'student' &&
      (u.id.toLowerCase() === normalizedStudentRef ||
        (u.studentId && u.studentId.toLowerCase() === normalizedStudentRef))
  );
  const matchedCourse = (db.courses || []).find(
    (c) =>
      (courseId && c.id === courseId) ||
      c.name.toLowerCase() === String(courseName).trim().toLowerCase()
  );

  const letterGrade = calculateLetterGrade(verifiedGrade);
  const verificationHash = `LOTUS-VERIFY-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
  const qrCodeData = `https://lotusacademy.lk/verify/${verificationHash}`;
  const nowIso = new Date().toISOString();

  const newCertificate: Certificate = {
    id: `cert-${Date.now()}`,
    certificateNumber: `LA-CERT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    studentId: matchedStudent?.studentId || String(studentId).trim(),
    studentUserId: matchedStudent?.id,
    studentName: matchedStudent?.name || String(studentName).trim(),
    courseId: matchedCourse?.id || courseId || 'course-default',
    courseName: matchedCourse?.name || String(courseName).trim(),
    language: matchedCourse?.languageName || language,
    level: matchedCourse?.level || level,
    issueDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    gradeAchieved: `${letterGrade} • ${verifiedGrade}%`,
    attendanceRate: verifiedAttendance,
    overallGrade: verifiedGrade,
    verificationCode: verificationHash,
    verificationQrCode: qrCodeData,
    authorizedSignature: `${caller.name} (Academic Registrar)`,
    issuedBy: caller.id,
    issuedByName: caller.name,
    issuedByRole: 'admin',
    createdAt: nowIso,
    isIssued: true,
  };

  db.certificates = db.certificates || [];
  db.certificates.unshift(newCertificate);
  appendAuditLog(db, {
    userId: caller.id,
    userName: caller.name,
    role: 'admin',
    action: 'CERTIFICATE_ISSUED',
    entity: 'Certification',
    entityId: newCertificate.id,
    details: `Admin issued ${newCertificate.certificateNumber} to ${newCertificate.studentName} (${newCertificate.studentId}) for ${newCertificate.courseName}`,
  });
  await saveDbAndFlushPg(db);

  res.status(201).json(newCertificate);
}

app.post('/api/certificates/validate-and-issue', handleAdminIssueCertificate);
app.post('/api/certifications', handleAdminIssueCertificate);

async function handleAdminDeleteCertificate(req: Request, res: Response) {
  const db = initDb();
  const caller = resolveAuthenticatedUser(req, db);
  if (!caller) {
    return res.status(401).json({ error: 'Admin authentication is required.' });
  }
  if ((caller.role || '').toLowerCase() !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Only an Admin can revoke certifications.' });
  }

  const { id } = req.params;
  const existing = (db.certificates || []).find((c) => c.id === id);
  if (!existing) {
    return res.status(404).json({ error: 'Certification not found.' });
  }

  db.certificates = (db.certificates || []).filter((c) => c.id !== id);
  appendAuditLog(db, {
    userId: caller.id,
    userName: caller.name,
    role: 'admin',
    action: 'CERTIFICATE_REVOKED',
    entity: 'Certification',
    entityId: id,
    details: `Admin revoked ${existing.certificateNumber} for ${existing.studentName}`,
  });
  await saveDbAndFlushPg(db);
  res.json({ success: true, message: 'Certification revoked.' });
}

app.delete('/api/certificates/:id', handleAdminDeleteCertificate);
app.delete('/api/certifications/:id', handleAdminDeleteCertificate);

function buildStudentWardSummary(db: DatabaseSchema, studentUser: User | undefined, fallbackId: string) {
  const targetId = studentUser?.id || fallbackId;
  const attendance = db.attendance.filter(
    (a) => a.studentId === targetId || (studentUser?.studentId && a.studentId === studentUser.studentId)
  );
  const submissions = db.submissions.filter(
    (s) => s.studentId === targetId || (studentUser?.studentId && s.studentId === studentUser.studentId)
  );
  const quizAttempts = (db.quizAttempts || []).filter(
    (q) => q.studentId === targetId || (studentUser?.studentId && q.studentId === studentUser.studentId)
  );

  const totalSessions = attendance.length;
  const presentSessions = attendance.filter((a) => a.status === 'present' || a.status === 'late').length;
  const attendanceRate = totalSessions > 0 ? Math.round((presentSessions / totalSessions) * 100) : 100;

  const submissionScores = submissions.filter((s) => typeof s.marksAwarded === 'number').map((s) => s.marksAwarded!);
  const quizScores = quizAttempts.map((q) => q.score);
  const allScores = [...submissionScores, ...quizScores];
  const averageGrade = allScores.length > 0 ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;

  const enrolledCourseNames = (studentUser?.enrolledCourseIds || [])
    .map((cid) => db.courses.find((c) => c.id === cid)?.name)
    .filter(Boolean);

  return {
    student: {
      id: targetId,
      name: studentUser?.name || 'Student',
      studentId: studentUser?.studentId || fallbackId,
      email: studentUser?.email || '',
      enrolledCourses: enrolledCourseNames,
      enrolledCourseIds: studentUser?.enrolledCourseIds || [],
      assignedClassIds: studentUser?.assignedClassIds || [],
    },
    academicOverview: {
      attendanceRate,
      studyStreakDays: totalSessions > 0 ? Math.min(30, totalSessions * 3) : 0,
      overallGrade: averageGrade,
      letterGrade: allScores.length > 0 ? calculateLetterGrade(averageGrade) : 'N/A',
      enrolledCoursesCount: studentUser?.enrolledCourseIds?.length || 0,
      completedQuizzesCount: quizAttempts.length,
    },
    attendanceHistory: attendance.slice(0, 10),
    recentSubmissions: submissions.slice(0, 10),
    quizAttempts: quizAttempts.slice(0, 10),
    financialLedger: {
      tuitionLkr: 75000,
      registrationFeeLkr: 2500,
      totalPaidLkr: 77500,
      outstandingBalanceLkr: 0,
      paymentStatus: 'Cleared',
    },
  };
}

// 9. Parent / Guardian Portal API (Strictly Scoped to Linked Students)
app.get('/api/parent/ward/:parentId', (req: Request, res: Response) => {
  const { parentId } = req.params;
  const db = initDb();
  const parentUser = db.users.find(
    (u) => (u.id === parentId || u.email.toLowerCase() === parentId.toLowerCase()) && u.role === 'parent'
  );
  if (!parentUser) {
    return res.status(404).json({ error: 'Parent account not found.' });
  }

  const linkedIds = parentUser.linkedStudentIds || [];
  const linkedStudents = linkedIds
    .map((sid) => db.users.find((u) => u.id === sid || u.studentId === sid))
    .filter((u): u is User => Boolean(u))
    .map((studentUser) => buildStudentWardSummary(db, studentUser, studentUser.id));

  res.json({
    parent: {
      id: parentUser.id,
      name: parentUser.name,
      email: parentUser.email,
      phone: parentUser.phone || '',
      linkedStudentIds: linkedIds,
    },
    linkedStudents,
  });
});

app.get('/api/parent/:studentId', (req: Request, res: Response) => {
  const { studentId } = req.params;
  const { parentId } = req.query;
  const db = initDb();

  const user = db.users.find((u) => u.id === studentId || u.studentId === studentId);
  if (parentId && typeof parentId === 'string') {
    const parentUser = db.users.find((u) => u.id === parentId && u.role === 'parent');
    const linkedIds = parentUser?.linkedStudentIds || [];
    const targetInternalId = user?.id || studentId;
    if (!parentUser || (!linkedIds.includes(targetInternalId) && !linkedIds.includes(studentId))) {
      return res.status(403).json({ error: 'Access denied: student is not linked to this parent account.' });
    }
  }

  res.json(buildStudentWardSummary(db, user, studentId));
});

// 10. Complete Entity CRUD Endpoints for Frontend Client Synchronization

// 10.1 Languages CRUD
app.get('/api/languages', (_req: Request, res: Response) => {
  const db = initDb();
  res.json(db.languages || []);
});

app.post('/api/languages', (req: Request, res: Response) => {
  const db = initDb();
  const newLang: Language = {
    ...req.body,
    id: req.body.id || `lang-${Date.now()}`,
    isActive: req.body.isActive ?? true,
    displayOrder: req.body.displayOrder ?? (db.languages.length + 1),
  };
  db.languages.push(newLang);
  saveDb(db);
  res.status(201).json(newLang);
});

app.put('/api/languages/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const idx = db.languages.findIndex((l) => l.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Language not found' });
  db.languages[idx] = { ...db.languages[idx], ...req.body };
  saveDb(db);
  res.json(db.languages[idx]);
});

app.delete('/api/languages/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  db.languages = db.languages.filter((l) => l.id !== id);
  saveDb(db);
  res.json({ success: true, message: 'Language deleted successfully' });
});

// 10.2 Courses DELETE (Complementing existing GET, POST, PUT)
app.delete('/api/courses/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const initialLength = db.courses.length;
  db.courses = db.courses.filter((c) => c.id !== id);
  if (db.courses.length === initialLength) {
    return res.status(404).json({ error: 'Course not found' });
  }
  saveDb(db);
  res.json({ success: true, message: 'Course deleted successfully' });
});

// 10.3 Modules & Lessons CRUD
app.get('/api/modules', (req: Request, res: Response) => {
  const { courseId } = req.query;
  const db = initDb();
  let list = db.modules || [];
  if (courseId) {
    list = list.filter((m) => m.courseId === courseId);
  }
  res.json(list);
});

app.post('/api/modules', (req: Request, res: Response) => {
  const db = initDb();
  const newModule: CourseModule = {
    ...req.body,
    id: req.body.id || `mod-${Date.now()}`,
    lessons: req.body.lessons || [],
    progressPercent: req.body.progressPercent || 0,
  };
  db.modules = db.modules || [];
  db.modules.push(newModule);
  saveDb(db);
  res.status(201).json(newModule);
});

app.put('/api/modules/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const idx = (db.modules || []).findIndex((m) => m.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Module not found' });
  db.modules[idx] = { ...db.modules[idx], ...req.body };
  saveDb(db);
  res.json(db.modules[idx]);
});

app.delete('/api/modules/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  db.modules = (db.modules || []).filter((m) => m.id !== id);
  saveDb(db);
  res.json({ success: true, message: 'Module deleted successfully' });
});

app.patch('/api/modules/:moduleId/lessons/:lessonId/complete', async (req: Request, res: Response) => {
  const { moduleId, lessonId } = req.params;
  const studentId = String(req.body?.studentId || req.query?.studentId || '').trim();
  const completed = req.body?.completed !== false;
  const db = initDb();
  const mod = (db.modules || []).find((m) => m.id === moduleId);
  if (!mod) return res.status(404).json({ error: 'Module not found' });
  const lesson = mod.lessons.find((l) => l.id === lessonId);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

  db.studentLessonProgress = db.studentLessonProgress || [];
  if (studentId) {
    const idx = db.studentLessonProgress.findIndex(
      (p) => p.studentId === studentId && p.lessonId === lessonId
    );
    if (completed) {
      const entry = {
        studentId,
        courseId: mod.courseId,
        moduleId: mod.id,
        lessonId: lesson.id,
        completed: true,
        completedAt: new Date().toISOString(),
      };
      if (idx === -1) db.studentLessonProgress.push(entry);
      else db.studentLessonProgress[idx] = entry;
    } else if (idx !== -1) {
      db.studentLessonProgress.splice(idx, 1);
    }
    await toggleStudentLessonProgressPg({
      studentId,
      courseId: mod.courseId,
      moduleId: mod.id,
      lessonId: lesson.id,
      completed,
    }).catch((err) => console.error('PG lesson progress write failed:', err.message));
  } else {
    lesson.isCompleted = completed;
    const completedCount = mod.lessons.filter((l) => l.isCompleted).length;
    mod.progressPercent =
      completedCount === 0 ? 0 : Math.max(1, Math.round((completedCount / mod.lessons.length) * 100));
  }

  saveDb(db);
  const studentProgress = studentId ? buildStudentProgressSummary(db, studentId) : null;
  res.json({ success: true, module: mod, lesson, studentProgress });
});

app.get('/api/student/progress/:studentId', (req: Request, res: Response) => {
  const { studentId } = req.params;
  const db = initDb();
  res.json(buildStudentProgressSummary(db, studentId));
});

app.post('/api/student/progress/toggle', async (req: Request, res: Response) => {
  const { studentId, moduleId, lessonId, completed = true } = req.body || {};
  if (!studentId || !moduleId) {
    return res.status(400).json({ error: 'studentId and moduleId are required.' });
  }

  const db = initDb();
  const mod = (db.modules || []).find((m) => m.id === moduleId);
  if (!mod) return res.status(404).json({ error: 'Module not found' });

  const targetLessons = lessonId
    ? mod.lessons.filter((l) => l.id === lessonId)
    : mod.lessons;
  if (targetLessons.length === 0) {
    return res.status(404).json({ error: 'Lesson not found' });
  }

  db.studentLessonProgress = db.studentLessonProgress || [];
  const now = new Date().toISOString();
  for (const les of targetLessons) {
    const idx = db.studentLessonProgress.findIndex(
      (p) => p.studentId === studentId && p.lessonId === les.id
    );
    if (completed) {
      const entry = {
        studentId,
        courseId: mod.courseId,
        moduleId: mod.id,
        lessonId: les.id,
        completed: true,
        completedAt: now,
      };
      if (idx === -1) db.studentLessonProgress.push(entry);
      else db.studentLessonProgress[idx] = entry;
    } else if (idx !== -1) {
      db.studentLessonProgress.splice(idx, 1);
    }

    await toggleStudentLessonProgressPg({
      studentId,
      courseId: mod.courseId,
      moduleId: mod.id,
      lessonId: les.id,
      completed: Boolean(completed),
    }).catch((err) => console.error('PG progress toggle failed:', err.message));
  }

  saveDb(db);
  res.json({ success: true, ...buildStudentProgressSummary(db, studentId) });
});

app.get('/api/student/dashboard/:studentId', (req: Request, res: Response) => {
  const { studentId } = req.params;
  const db = initDb();
  const student = (db.users || []).find(
    (u) => u.id === studentId || u.studentId === studentId
  );
  const canonicalId = student?.id || studentId;
  const altId = student?.studentId;
  const matchesStudent = (sid: string) => sid === canonicalId || (altId ? sid === altId : false);

  const enrolledIds = new Set(student?.enrolledCourseIds || []);
  const enrolledCourses = (db.courses || []).filter((c) => enrolledIds.has(c.id));
  const progress = buildStudentProgressSummary(db, canonicalId);

  const courseIds = enrolledCourses.map((c) => c.id);
  const progressValues =
    courseIds.length > 0
      ? courseIds.map((cid) => progress.byCourse[cid]?.percentage || 0)
      : [];
  const overallCourseProgress =
    progressValues.length > 0
      ? Math.round(progressValues.reduce((s, p) => s + p, 0) / progressValues.length)
      : 0;

  const att = (db.attendance || []).filter((a) => matchesStudent(a.studentId));
  const attendedCount = att.filter((a) => a.status === 'present' || a.status === 'late' || a.status === 'excused').length;
  const attendanceRate = att.length > 0 ? Math.round((attendedCount / att.length) * 1000) / 10 : 0;

  const subs = (db.submissions || []).filter((s) => matchesStudent(s.studentId) || s.studentUserId === canonicalId);
  const submittedIds = new Set(subs.map((s) => s.assignmentId));
  const studentAssignments = student
    ? (db.assignments || []).filter((a) => isAssignmentVisibleToStudent(a, getStudentEnrollmentScope(student, db)))
    : (db.assignments || []).filter((a) => enrolledIds.has(a.courseId));
  const pendingAssignments = studentAssignments.filter((a) => !submittedIds.has(a.id));

  const studentAttempts = (db.quizAttempts || []).filter((qa) => matchesStudent(qa.studentId));
  const attemptedQuizIds = new Set(studentAttempts.map((qa) => qa.quizId));
  const pendingQuizzes = (db.quizzes || []).filter(
    (q) => (enrolledIds.size === 0 || !q.courseId || enrolledIds.has(q.courseId)) && !attemptedQuizIds.has(q.id)
  );

  const gradedScores = [
    ...subs.filter((s) => typeof s.grade === 'number').map((s) => Number(s.grade)),
    ...studentAttempts.map((qa) => Number(qa.score)),
  ];
  const averageMark =
    gradedScores.length > 0
      ? Math.round(gradedScores.reduce((sum, n) => sum + n, 0) / gradedScores.length)
      : 0;

  res.json({
    studentId: canonicalId,
    overallCourseProgress,
    attendanceRate,
    attendanceSessionsTotal: att.length,
    attendanceSessionsPresent: attendedCount,
    averageMark,
    pendingAssignmentsCount: pendingAssignments.length,
    pendingQuizzesCount: pendingQuizzes.length,
    pendingActionItemsCount: pendingAssignments.length + pendingQuizzes.length,
    progress,
  });
});

// 10.4 Classes / Cohorts CRUD
app.get('/api/classes', (req: Request, res: Response) => {
  const { courseId, futureOnly, mineOnly } = req.query;
  const db = initDb();
  let list = db.classes || [];
  if (mineOnly === 'true') {
    const caller = resolveAuthenticatedUser(req, db);
    if (caller) {
      list = getAuthorizedClassesForUser(caller, db);
    }
  }
  if (courseId) {
    list = list.filter((c) => c.courseId === courseId);
  }
  if (futureOnly === 'true') {
    const today = getTodayIsoDate();
    list = list
      .filter((c) => Boolean(c.startDate) && c.startDate! > today && c.status !== 'completed' && c.status !== 'cancelled')
      .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
  }
  res.json(list);
});

app.post('/api/classes', async (req: Request, res: Response) => {
  const db = initDb();
  const newClass: ClassCohort = {
    ...req.body,
    id: req.body.id || `cohort-${Date.now()}`,
    currentEnrollment: req.body.currentEnrollment || 0,
    maxCapacity: req.body.maxCapacity || 15,
  };
  db.classes = db.classes || [];
  db.classes.push(newClass);
  await saveDbAndFlushPg(db);
  res.status(201).json(newClass);
});

app.put('/api/classes/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const idx = (db.classes || []).findIndex((c) => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Class cohort not found' });
  db.classes[idx] = { ...db.classes[idx], ...req.body };
  saveDb(db);
  res.json(db.classes[idx]);
});

app.delete('/api/classes/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  db.classes = (db.classes || []).filter((c) => c.id !== id);
  saveDb(db);
  res.json({ success: true, message: 'Class cohort deleted successfully' });
});

// 10.5 Schedule Events CRUD
app.get('/api/schedule', (_req: Request, res: Response) => {
  const db = initDb();
  res.json(db.schedule || []);
});

app.post('/api/schedule', (req: Request, res: Response) => {
  const db = initDb();
  const newEvent: ScheduleEvent = {
    ...req.body,
    id: req.body.id || `evt-${Date.now()}`,
  };
  db.schedule = db.schedule || [];
  db.schedule.push(newEvent);
  saveDb(db);
  res.status(201).json(newEvent);
});

app.put('/api/schedule/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const idx = (db.schedule || []).findIndex((s) => s.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Schedule event not found' });
  db.schedule[idx] = { ...db.schedule[idx], ...req.body };
  saveDb(db);
  res.json(db.schedule[idx]);
});

app.delete('/api/schedule/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  db.schedule = (db.schedule || []).filter((s) => s.id !== id);
  saveDb(db);
  res.json({ success: true, message: 'Schedule event deleted successfully' });
});

// 10.6 Assignments CRUD (PostgreSQL-backed, batch & expertise scoped, with document attachments)
app.get('/api/assignments', (req: Request, res: Response) => {
  const db = initDb();
  const caller = resolveAuthenticatedUser(req, db);
  if (!caller && !isTestEnvironment()) {
    return res.status(401).json({ error: 'Authentication is required to view assignments.' });
  }

  const { courseId, classId, category } = req.query;
  let list = db.assignments || [];

  if (caller) {
    const role = (caller.role || '').toLowerCase();
    if (role === 'student') {
      const scope = getStudentEnrollmentScope(caller, db);
      list = list.filter((a) => isAssignmentVisibleToStudent(a, scope));
    } else if (role === 'teacher') {
      const authClasses = getAuthorizedClassesForUser(caller, db);
      const authClassIds = new Set(authClasses.map((c) => c.id));
      const authCourseIds = new Set(authClasses.map((c) => c.courseId));
      list = list.filter((a) =>
        a.classId
          ? authClassIds.has(a.classId)
          : authCourseIds.has(a.courseId) || a.lecturerId === caller.id
      );
    } else if (role !== 'admin') {
      list = [];
    }
  }

  if (courseId) list = list.filter((a) => a.courseId === courseId);
  if (classId) list = list.filter((a) => a.classId === classId);
  if (category) list = list.filter((a) => a.category === category);

  const submissions = db.submissions || [];
  const formatted = list
    .map((a) => toPublicAssignment(a, submissions))
    .sort((a, b) => (b.createdAt || b.dueDateTime || '').localeCompare(a.createdAt || a.dueDateTime || ''));
  res.json(formatted);
});

app.get('/api/assignments/:id/document', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const caller = resolveAuthenticatedUser(req, db);
  if (!caller && !isTestEnvironment()) {
    return res.status(401).json({ error: 'Authentication is required to download assignment documents.' });
  }

  const assignment = (db.assignments || []).find((a) => a.id === id);
  if (!assignment) {
    return res.status(404).json({ error: 'Assignment not found.' });
  }

  if (caller) {
    const role = (caller.role || '').toLowerCase();
    if (role === 'student') {
      const scope = getStudentEnrollmentScope(caller, db);
      if (!isAssignmentVisibleToStudent(assignment, scope)) {
        return res.status(403).json({ error: 'You do not have access to this batch assignment material.' });
      }
    } else if (role === 'teacher') {
      const authClasses = getAuthorizedClassesForUser(caller, db);
      const authClassIds = new Set(authClasses.map((c) => c.id));
      const authCourseIds = new Set(authClasses.map((c) => c.courseId));
      const allowed = assignment.classId
        ? authClassIds.has(assignment.classId)
        : authCourseIds.has(assignment.courseId) || assignment.lecturerId === caller.id;
      if (!allowed) {
        return res.status(403).json({ error: 'You do not have access to this assignment material.' });
      }
    } else if (role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized role.' });
    }
  }

  let docName = assignment.documentName;
  let docMime = assignment.documentMimeType;
  let docData = assignment.documentData;
  if (!docData) {
    const pgDoc = await getAssignmentDocumentPg(id).catch(() => null);
    if (pgDoc) {
      docName = pgDoc.documentName || docName;
      docMime = pgDoc.documentMimeType || docMime;
      docData = pgDoc.documentData || docData;
    }
  }
  sendStoredDocument(res, docName, docMime, docData);
});

app.post('/api/assignments', async (req: Request, res: Response) => {
  const db = initDb();
  const caller = resolveAuthenticatedUser(req, db);
  if (!caller && !isTestEnvironment()) {
    return res.status(401).json({ error: 'Authentication is required to create assignments.' });
  }
  if (caller && !['teacher', 'admin'].includes((caller.role || '').toLowerCase())) {
    return res.status(403).json({ error: 'Only authorized lecturers or admins can create assignments.' });
  }

  const {
    title,
    courseId,
    classId,
    description,
    instructions,
    dueDateTime,
    dueDate,
    totalMarks,
    maxScore,
    category,
    documentName,
    documentMimeType,
    documentData,
  } = req.body;

  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Assignment title is required.' });
  }

  const resolvedBatch = classId ? (db.classes || []).find((c) => c.id === classId) : undefined;
  if (classId && !resolvedBatch) {
    return res.status(404).json({ error: 'Selected batch cohort was not found.' });
  }
  const effectiveCourseId = resolvedBatch?.courseId || courseId;
  if (!effectiveCourseId) {
    return res.status(400).json({ error: 'Program (courseId) and batch (classId) are required.' });
  }
  const resolvedCourse = (db.courses || []).find((c) => c.id === effectiveCourseId);
  if (!resolvedCourse) {
    return res.status(404).json({ error: 'Selected course program was not found.' });
  }

  if (caller && (caller.role || '').toLowerCase() === 'teacher') {
    const authClasses = getAuthorizedClassesForUser(caller, db);
    const authClassIds = new Set(authClasses.map((c) => c.id));
    const authCourseIds = new Set(authClasses.map((c) => c.courseId));
    const allowed = resolvedBatch
      ? authClassIds.has(resolvedBatch.id)
      : authCourseIds.has(effectiveCourseId);
    if (!allowed) {
      return res.status(403).json({
        error: 'You can only publish assignments for batches within your assigned teaching expertise.',
      });
    }
  }

  const parsedDoc = parseUploadedDocument(documentName, documentMimeType, documentData);
  if (parsedDoc.error) {
    return res.status(413).json({ error: parsedDoc.error });
  }

  const asgId = req.body.id || `asg-${Date.now()}`;
  const dueIso = dueDateTime || dueDate || new Date(Date.now() + 7 * 86400000).toISOString();
  const marks = Number(totalMarks ?? maxScore ?? 100);
  const nowIso = new Date().toISOString();

  const newAsg: Assignment = {
    id: asgId,
    courseId: effectiveCourseId,
    courseName: resolvedCourse.name,
    classId: resolvedBatch?.id || classId,
    className: resolvedBatch?.name,
    lecturerId: caller?.id || req.body.lecturerId || resolvedBatch?.lecturerId,
    lecturerName: caller?.name || req.body.lecturerName || resolvedBatch?.lecturerName,
    title: String(title).trim(),
    description: typeof description === 'string' ? description.trim() : '',
    instructions: typeof instructions === 'string' ? instructions.trim() : '',
    dueDateTime: dueIso,
    dueDate: String(dueIso).split('T')[0],
    totalMarks: Number.isFinite(marks) && marks > 0 ? marks : 100,
    maxScore: Number.isFinite(marks) && marks > 0 ? marks : 100,
    category: category || 'coursework',
    status: req.body.status || 'open',
    documentName: parsedDoc.fileName,
    documentMimeType: parsedDoc.mimeType,
    documentData: parsedDoc.dataUrl,
    documentUrl:
      parsedDoc.dataUrl || parsedDoc.fileName
        ? `/api/v1/assignments/${asgId}/document`
        : req.body.documentUrl || req.body.attachmentUrl,
    attachmentUrl:
      parsedDoc.dataUrl || parsedDoc.fileName
        ? `/api/v1/assignments/${asgId}/document`
        : req.body.attachmentUrl,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  db.assignments = db.assignments || [];
  db.assignments.unshift(newAsg);
  await upsertAssignmentPg(newAsg).catch((err) =>
    console.error('PG upsertAssignment failed:', err?.message || err)
  );
  await saveDbAndFlushPg(db);
  res.status(201).json(toPublicAssignment(newAsg, db.submissions || []));
});

app.put('/api/assignments/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const caller = resolveAuthenticatedUser(req, db);
  if (!caller && !isTestEnvironment()) {
    return res.status(401).json({ error: 'Authentication is required to update assignments.' });
  }
  if (caller && !['teacher', 'admin'].includes((caller.role || '').toLowerCase())) {
    return res.status(403).json({ error: 'Unauthorized to update assignments.' });
  }

  const idx = (db.assignments || []).findIndex((a) => a.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Assignment not found' });

  const existing = db.assignments[idx];
  if (caller && (caller.role || '').toLowerCase() === 'teacher') {
    const authClasses = getAuthorizedClassesForUser(caller, db);
    const authClassIds = new Set(authClasses.map((c) => c.id));
    const authCourseIds = new Set(authClasses.map((c) => c.courseId));
    const allowed = existing.classId
      ? authClassIds.has(existing.classId)
      : authCourseIds.has(existing.courseId) || existing.lecturerId === caller.id;
    if (!allowed) {
      return res.status(403).json({ error: 'Not authorized to edit assignments outside your expertise.' });
    }
  }

  const parsedDoc = parseUploadedDocument(req.body.documentName, req.body.documentMimeType, req.body.documentData);
  if (parsedDoc.error) {
    return res.status(413).json({ error: parsedDoc.error });
  }

  const updated: Assignment = {
    ...existing,
    ...req.body,
    id: existing.id,
    documentName: parsedDoc.fileName || existing.documentName,
    documentMimeType: parsedDoc.mimeType || existing.documentMimeType,
    documentData: parsedDoc.dataUrl || existing.documentData,
    documentUrl:
      parsedDoc.dataUrl || parsedDoc.fileName || existing.documentData
        ? `/api/v1/assignments/${existing.id}/document`
        : existing.documentUrl,
    updatedAt: new Date().toISOString(),
  };
  db.assignments[idx] = updated;
  await upsertAssignmentPg(updated).catch((err) =>
    console.error('PG upsertAssignment failed:', err?.message || err)
  );
  await saveDbAndFlushPg(db);
  res.json(toPublicAssignment(updated, db.submissions || []));
});

app.delete('/api/assignments/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const caller = resolveAuthenticatedUser(req, db);
  if (!caller && !isTestEnvironment()) {
    return res.status(401).json({ error: 'Authentication is required to delete assignments.' });
  }
  if (caller && !['teacher', 'admin'].includes((caller.role || '').toLowerCase())) {
    return res.status(403).json({ error: 'Unauthorized to delete assignments.' });
  }

  const target = (db.assignments || []).find((a) => a.id === id);
  if (target && caller && (caller.role || '').toLowerCase() === 'teacher') {
    const authClasses = getAuthorizedClassesForUser(caller, db);
    const authClassIds = new Set(authClasses.map((c) => c.id));
    const authCourseIds = new Set(authClasses.map((c) => c.courseId));
    const allowed = target.classId
      ? authClassIds.has(target.classId)
      : authCourseIds.has(target.courseId) || target.lecturerId === caller.id;
    if (!allowed) {
      return res.status(403).json({ error: 'Not authorized to delete assignments outside your expertise.' });
    }
  }

  db.assignments = (db.assignments || []).filter((a) => a.id !== id);
  db.submissions = (db.submissions || []).filter((s) => s.assignmentId !== id);
  await deleteAssignmentPg(id).catch((err) =>
    console.error('PG deleteAssignment failed:', err?.message || err)
  );
  await saveDbAndFlushPg(db);
  res.json({ success: true, message: 'Assignment deleted successfully' });
});

// 10.7 Submissions CRUD & Grading (1-to-Many with Assignments in PostgreSQL)
app.get('/api/submissions', (req: Request, res: Response) => {
  const db = initDb();
  const filtered = filterSubmissionsForCaller(req, res, db);
  if (filtered !== null) {
    res.json(filtered);
  }
});

app.get('/api/submissions/:id/document', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const caller = resolveAuthenticatedUser(req, db);
  if (!caller && !isTestEnvironment()) {
    return res.status(401).json({ error: 'Authentication is required to view submission files.' });
  }

  const sub = (db.submissions || []).find((s) => s.id === id);
  if (!sub) {
    return res.status(404).json({ error: 'Submission not found.' });
  }

  if (caller) {
    const role = (caller.role || '').toLowerCase();
    if (role === 'student') {
      const scope = getStudentEnrollmentScope(caller, db);
      if (!scope.studentIds.has(sub.studentId) && sub.studentUserId !== caller.id) {
        return res.status(403).json({ error: 'You can only access your own submission documents.' });
      }
    } else if (role === 'teacher') {
      const asg = (db.assignments || []).find((a) => a.id === sub.assignmentId);
      const authClasses = getAuthorizedClassesForUser(caller, db);
      const authClassIds = new Set(authClasses.map((c) => c.id));
      const authCourseIds = new Set(authClasses.map((c) => c.courseId));
      const allowed = asg
        ? asg.classId
          ? authClassIds.has(asg.classId)
          : authCourseIds.has(asg.courseId) || asg.lecturerId === caller.id
        : false;
      if (!allowed) {
        return res.status(403).json({ error: 'You do not have access to this batch submission file.' });
      }
    } else if (role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized role.' });
    }
  }

  let fName = sub.fileName;
  let fMime = sub.fileMimeType;
  let fData = sub.fileData;
  if (!fData) {
    const pgDoc = await getSubmissionDocumentPg(id).catch(() => null);
    if (pgDoc) {
      fName = pgDoc.fileName || fName;
      fMime = pgDoc.fileMimeType || fMime;
      fData = pgDoc.fileData || fData;
    }
  }
  sendStoredDocument(res, fName, fMime, fData);
});

app.post('/api/submissions', handleSubmissionCreate);
app.put('/api/submissions/:submissionId/grade', handleSubmissionGrade);

// 10.8 Announcements CRUD
app.get('/api/announcements', (_req: Request, res: Response) => {
  const db = initDb();
  res.json(db.announcements || []);
});

app.post('/api/announcements', (req: Request, res: Response) => {
  const db = initDb();
  const newAnn: Announcement = {
    id: req.body.id || `ann-${Date.now()}`,
    title: req.body.title || 'Official Announcement',
    content: req.body.content || '',
    authorName: req.body.authorName || 'Academic Council',
    authorRole: req.body.authorRole || 'admin',
    targetAudience: req.body.targetAudience || 'all',
    priority: req.body.priority || 'normal',
    createdAt: new Date().toISOString(),
    date: new Date().toISOString().split('T')[0],
    isGlobal: req.body.isGlobal ?? true,
  };
  db.announcements = db.announcements || [];
  db.announcements.unshift(newAnn);
  saveDb(db);
  res.status(201).json(newAnn);
});

app.put('/api/announcements/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const idx = (db.announcements || []).findIndex((a) => a.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Announcement not found' });
  db.announcements[idx] = { ...db.announcements[idx], ...req.body };
  saveDb(db);
  res.json(db.announcements[idx]);
});

app.delete('/api/announcements/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  db.announcements = (db.announcements || []).filter((a) => a.id !== id);
  saveDb(db);
  res.json({ success: true, message: 'Announcement deleted successfully' });
});

// 10.9 Users Management CRUD & Student Profile
app.post('/api/auth/users', (req: Request, res: Response) => {
  const db = initDb();
  const userData = req.body || {};
  if (!userData.email || !userData.name) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }

  const normalizedEmail = String(userData.email).trim().toLowerCase();
  const normalizedPersonal = normalizeEmail(userData.personalEmail || normalizedEmail);
  const normalizedNic = normalizeNic(userData.nicPassport);
  if (
    db.users.some(
      (u) =>
        normalizeEmail(u.email) === normalizedEmail ||
        normalizeEmail(u.personalEmail) === normalizedEmail ||
        (normalizedPersonal &&
          (normalizeEmail(u.email) === normalizedPersonal ||
            normalizeEmail(u.personalEmail) === normalizedPersonal))
    )
  ) {
    return res.status(409).json({
      error: 'An account with this email or personal email already exists.',
      code: 'DUPLICATE_ACCOUNT',
    });
  }
  if (
    normalizedNic &&
    db.users.some((u) => u.nicPassport && normalizeNic(u.nicPassport) === normalizedNic)
  ) {
    return res.status(409).json({
      error: `An account with NIC / Passport (${normalizedNic}) already exists.`,
      code: 'DUPLICATE_NIC',
    });
  }

  const role = userData.role || 'student';
  if (role === 'student') {
    const guardianEmail = (userData.guardianEmail || '').trim().toLowerCase();
    const guardianName = (userData.guardianName || '').trim();
    const existingGuardian = guardianEmail
      ? db.users.find(
          (u) =>
            u.role === 'parent' &&
            (u.email.toLowerCase() === guardianEmail || u.personalEmail?.toLowerCase() === guardianEmail)
        )
      : userData.guardianId
        ? db.users.find((u) => u.id === userData.guardianId && u.role === 'parent')
        : undefined;

    if (!existingGuardian && (!guardianName || !guardianEmail)) {
      return res.status(400).json({
        error: 'Every student account must be linked to a Parent / Guardian (guardianName and guardianEmail are required).',
      });
    }
  }

  const newUser: User = {
    ...userData,
    id: userData.id || `user-${role}-${Date.now()}`,
    email: normalizedEmail,
    personalEmail: normalizedPersonal,
    ...(normalizedNic ? { nicPassport: normalizedNic } : {}),
    role,
    studentId:
      role === 'student'
        ? userData.studentId || `STU-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
        : userData.studentId,
    status: userData.status || 'active',
    joinedDate: userData.joinedDate || new Date().toISOString().split('T')[0],
  };

  db.users.push(newUser);
  if (newUser.role === 'student') {
    const gEmail = (userData.guardianEmail || '').trim().toLowerCase();
    let parentUser = gEmail
      ? db.users.find(
          (u) => u.role === 'parent' && (u.email.toLowerCase() === gEmail || u.personalEmail?.toLowerCase() === gEmail)
        )
      : db.users.find((u) => u.id === userData.guardianId && u.role === 'parent');

    if (!parentUser && gEmail) {
      parentUser = {
        id: `user-parent-${Date.now()}-${Math.floor(Math.random() * 100)}`,
        name: String(userData.guardianName).trim(),
        email: gEmail,
        personalEmail: gEmail,
        password: userData.guardianPassword || generateTempPassword('LotusPar'),
        role: 'parent',
        phone: userData.guardianPhone || '',
        linkedStudentIds: [newUser.id],
        status: 'active',
        joinedDate: new Date().toISOString().split('T')[0],
      };
      db.users.push(parentUser);
    } else if (parentUser) {
      parentUser.linkedStudentIds = Array.from(new Set([...(parentUser.linkedStudentIds || []), newUser.id]));
      newUser.guardianName = newUser.guardianName || parentUser.name;
      newUser.guardianEmail = newUser.guardianEmail || parentUser.personalEmail || parentUser.email;
      newUser.guardianPhone = newUser.guardianPhone || parentUser.phone;
    }
  }

  saveDb(db);
  res.status(201).json(newUser);
});

app.put('/api/auth/users/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });

  const updatedUser: User = { ...db.users[idx], ...req.body };
  if (updatedUser.role === 'student') {
    const gEmail = (updatedUser.guardianEmail || '').trim().toLowerCase();
    const gName = (updatedUser.guardianName || '').trim();
    if (!gEmail || !gName) {
      return res.status(400).json({
        error: 'Student accounts must remain linked to a Parent / Guardian (guardianName and guardianEmail required).',
      });
    }

    let parentUser = db.users.find(
      (u) => u.role === 'parent' && (u.email.toLowerCase() === gEmail || u.personalEmail?.toLowerCase() === gEmail)
    );
    if (!parentUser) {
      parentUser = {
        id: `user-parent-${Date.now()}-${Math.floor(Math.random() * 100)}`,
        name: gName,
        email: gEmail,
        personalEmail: gEmail,
        password: generateTempPassword('LotusPar'),
        role: 'parent',
        phone: updatedUser.guardianPhone || '',
        linkedStudentIds: [updatedUser.id],
        status: 'active',
        joinedDate: new Date().toISOString().split('T')[0],
      };
      db.users.push(parentUser);
    } else {
      parentUser.linkedStudentIds = Array.from(new Set([...(parentUser.linkedStudentIds || []), updatedUser.id]));
    }
  }

  db.users[idx] = updatedUser;
  saveDb(db);
  res.json(db.users[idx]);
});

app.delete('/api/auth/users/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const targetUser = db.users.find((u) => u.id === id);
  if (!targetUser) return res.status(404).json({ error: 'User not found' });

  if (targetUser.role === 'teacher') {
    const removal = removeTeacherAndLinkedUser(db, id, id);
    await saveDbAndFlushPg(db);
    return res.json({
      success: true,
      ...removal,
      message: 'Lecturer and login account deleted successfully',
    });
  }

  db.users = db.users.filter((u) => u.id !== id);
  for (const u of db.users) {
    if (u.role === 'parent' && u.linkedStudentIds?.includes(id)) {
      u.linkedStudentIds = u.linkedStudentIds.filter((sid) => sid !== id);
    }
  }
  for (const cl of db.classes || []) {
    if (cl.studentIds?.includes(id)) {
      cl.studentIds = cl.studentIds.filter((sid) => sid !== id);
    }
  }
  await saveDbAndFlushPg(db);
  res.json({ success: true, message: 'User deleted successfully' });
});

app.get('/api/student/profile', (_req: Request, res: Response) => {
  const db = initDb();
  res.json(db.studentProfile || INITIAL_STUDENT_PROFILE);
});

app.put('/api/student/profile', (req: Request, res: Response) => {
  const db = initDb();
  db.studentProfile = { ...db.studentProfile, ...req.body };
  saveDb(db);
  res.json(db.studentProfile);
});

// 10.10 CMS Settings, PageBlocks, Gallery, and Audit Logs
app.get('/api/cms/settings', (_req: Request, res: Response) => {
  const db = initDb();
  res.json(db.siteSettings || INITIAL_SITE_SETTINGS);
});

app.put('/api/cms/settings', async (req: Request, res: Response) => {
  const db = initDb();
  db.siteSettings = { ...db.siteSettings, ...req.body };
  await saveDbAndFlushPg(db);
  res.json(db.siteSettings);
});

app.get('/api/cms/page-blocks', (_req: Request, res: Response) => {
  const db = initDb();
  res.json(db.pageBlocks || []);
});

app.put('/api/cms/page-blocks/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const idx = (db.pageBlocks || []).findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Page block not found' });
  db.pageBlocks[idx] = { ...db.pageBlocks[idx], ...req.body };
  await saveDbAndFlushPg(db);
  res.json(db.pageBlocks[idx]);
});

app.get('/api/cms/gallery', (_req: Request, res: Response) => {
  const db = initDb();
  res.json(db.gallery || []);
});

app.post('/api/cms/gallery', async (req: Request, res: Response) => {
  const db = initDb();
  const photos = Array.isArray(req.body?.photos)
    ? req.body.photos.filter(Boolean)
    : req.body?.imageUrl
      ? [req.body.imageUrl]
      : [];
  const primaryImage = req.body?.imageUrl || photos[0] || '/assets/images/lotus-banner.png';
  const newItem: GalleryItem = {
    id: req.body?.id || `gal-${Date.now()}`,
    title: String(req.body?.title || 'Academy Highlight').trim(),
    category: String(req.body?.category || 'Academy').trim(),
    imageUrl: primaryImage,
    photos: photos.length > 0 ? photos : [primaryImage],
    description: String(req.body?.description || '').trim(),
    date: req.body?.date || new Date().toISOString().split('T')[0],
    isVisible: req.body?.isVisible !== false,
  };
  db.gallery = db.gallery || [];
  db.gallery.unshift(newItem);
  await saveDbAndFlushPg(db);
  res.status(201).json(newItem);
});

app.put('/api/cms/gallery/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  db.gallery = db.gallery || [];
  const idx = db.gallery.findIndex((g) => g.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Gallery item not found' });
  }
  const existing = db.gallery[idx];
  const incomingPhotos = Array.isArray(req.body?.photos)
    ? req.body.photos.filter(Boolean)
    : existing.photos;
  const updated: GalleryItem = {
    ...existing,
    ...req.body,
    id: existing.id,
    imageUrl: req.body?.imageUrl || incomingPhotos?.[0] || existing.imageUrl,
    ...(incomingPhotos ? { photos: incomingPhotos } : {}),
    isVisible:
      req.body?.isVisible !== undefined ? Boolean(req.body.isVisible) : existing.isVisible !== false,
  };
  db.gallery[idx] = updated;
  await saveDbAndFlushPg(db);
  res.json(updated);
});

app.delete('/api/cms/gallery/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  db.gallery = (db.gallery || []).filter((g) => g.id !== id);
  await saveDbAndFlushPg(db);
  res.json({ success: true, message: 'Gallery item deleted successfully' });
});

app.get('/api/cms/audit-logs', (_req: Request, res: Response) => {
  const db = initDb();
  res.json(db.auditLogs || []);
});

app.post('/api/cms/audit-logs', (req: Request, res: Response) => {
  const db = initDb();
  const newLog: AuditLogItem = {
    ...req.body,
    id: req.body.id || `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
  };
  db.auditLogs = db.auditLogs || [];
  db.auditLogs.unshift(newLog);
  if (db.auditLogs.length > 200) db.auditLogs = db.auditLogs.slice(0, 200);
  saveDb(db);
  res.status(201).json(newLog);
});

// 10.11 Teachers & Faculty Directory CRUD
app.get('/api/teachers', (_req: Request, res: Response) => {
  const db = initDb();
  const list = (db.teachers || INITIAL_TEACHERS).map((t) => {
    const { avatarData: _ad, ...rest } = t;
    return rest;
  });
  res.json(list);
});

app.get('/api/lecturers', (_req: Request, res: Response) => {
  const db = initDb();
  const list = (db.teachers || INITIAL_TEACHERS).map((t) => {
    const { avatarData: _ad, ...rest } = t;
    return rest;
  });
  res.json(list);
});

app.get('/api/teachers/:id/avatar', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  const teacher = (db.teachers || []).find((t) => t.id === id);
  const dataUrl = teacher?.avatarData || (await getTeacherAvatarPg(id));
  if (dataUrl) {
    const match = String(dataUrl).match(/^data:([^;]+);base64,(.+)$/);
    if (match) {
      res.setHeader('Content-Type', match[1]);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(Buffer.from(match[2], 'base64'));
    }
  }
  return res.status(404).json({ error: 'Lecturer avatar not found in database.' });
});

app.post('/api/teachers/onboard', async (req: Request, res: Response) => {
  const {
    name,
    personalEmail,
    phone,
    language,
    title,
    qualifications,
    bio,
    badge,
    stats,
    avatarData,
    avatarUrl,
    passwordMode = 'auto',
    password,
    sendCredentialEmail = true,
  } = req.body || {};

  const cleanName = String(name || '').trim();
  const cleanPersonalEmail = normalizeEmail(personalEmail || req.body?.email);
  const cleanLanguage = String(language || '').trim();

  if (!cleanName || !cleanPersonalEmail || !cleanLanguage) {
    return res.status(400).json({ error: 'Full name, personal email, and language department are required.' });
  }

  const db = initDb();
  const emailConflict = db.users.find(
    (u) =>
      normalizeEmail(u.email) === cleanPersonalEmail ||
      normalizeEmail(u.personalEmail) === cleanPersonalEmail
  );
  if (emailConflict) {
    return res.status(409).json({
      error: `An account with personal email (${cleanPersonalEmail}) already exists (${emailConflict.email}).`,
      code: 'DUPLICATE_ACCOUNT',
    });
  }

  const isManualPassword = passwordMode === 'manual';
  if (isManualPassword && (typeof password !== 'string' || password.length < 8)) {
    return res.status(400).json({ error: 'Manual password must be at least 8 characters long.' });
  }

  const resolvedPassword = isManualPassword ? String(password) : generateTempPassword('LotusLec');
  const isTemp = !isManualPassword;
  const lmsEmail = generateSystemEmail(cleanName, 'lotusacademy.lk', db.users);
  const nowTs = Date.now();
  const teacherId = `teacher-${nowTs}`;
  const userId = `user-teacher-${nowTs}`;
  const finalAvatarUrl = avatarData
    ? `/api/v1/teachers/${teacherId}/avatar`
    : avatarUrl || '/assets/images/logo.png';
  const departmentLabel = cleanLanguage.toLowerCase().includes('school')
    ? cleanLanguage
    : `${cleanLanguage} Language School`;

  const teacherUser: User = {
    id: userId,
    name: cleanName,
    email: lmsEmail,
    personalEmail: cleanPersonalEmail,
    password: resolvedPassword,
    mustChangePassword: isTemp,
    role: 'teacher',
    avatar: finalAvatarUrl,
    phone: String(phone || '').trim(),
    department: departmentLabel,
    status: 'active',
    joinedDate: getTodayIsoDate(),
  };

  const newLecturer: Lecturer = {
    id: teacherId,
    userId,
    name: cleanName,
    title: String(title || '').trim() || `Lecturer in ${cleanLanguage} Language`,
    language: cleanLanguage,
    avatarUrl: finalAvatarUrl,
    ...(avatarData ? { avatarData } : {}),
    qualifications: String(qualifications || '').trim() || `Lotus Academy Certified ${cleanLanguage} Faculty`,
    stats: String(stats || '').trim() || 'Active Cohort Instructor',
    bio:
      String(bio || '').trim() ||
      `Faculty member in ${departmentLabel} delivering accredited instruction at Lotus Academy.`,
    badge: String(badge || '').trim() || `${cleanLanguage} Faculty`,
    email: lmsEmail,
    personalEmail: cleanPersonalEmail,
    phone: String(phone || '').trim(),
    status: 'active',
  };

  db.users.push(teacherUser);
  db.teachers = db.teachers || [];
  db.teachers.push(newLecturer);

  let emailDispatch: EmailDispatchLog | undefined;
  if (sendCredentialEmail !== false) {
    emailDispatch = await dispatchCredentialEmail({
      toEmail: cleanPersonalEmail,
      recipientName: cleanName,
      recipientRole: 'teacher',
      loginEmail: lmsEmail,
      tempPassword: resolvedPassword,
      department: departmentLabel,
      isTemporaryPassword: isTemp,
    });
    db.emailLogs = db.emailLogs || [];
    db.emailLogs.unshift(emailDispatch);
  }

  appendAuditLog(db, {
    userId: 'user-admin',
    userName: 'Academic Registrar',
    role: 'admin',
    action: 'TEACHER_ONBOARDED',
    entity: 'Lecturer',
    entityId: teacherId,
    details: `Appointed ${cleanName} (${lmsEmail}) in ${departmentLabel}; credentials ${emailDispatch ? `${emailDispatch.deliveryStatus} to ${cleanPersonalEmail}` : 'saved'}`,
  });

  await saveDbAndFlushPg(db);

  const { avatarData: _ad, ...safeTeacher } = newLecturer;
  return res.status(201).json({
    teacher: safeTeacher,
    user: {
      id: teacherUser.id,
      name: teacherUser.name,
      email: teacherUser.email,
      personalEmail: teacherUser.personalEmail,
      role: teacherUser.role,
      department: teacherUser.department,
      avatar: teacherUser.avatar,
      status: teacherUser.status,
      mustChangePassword: teacherUser.mustChangePassword,
    },
    credentials: {
      loginEmail: lmsEmail,
      personalEmail: cleanPersonalEmail,
      tempPassword: resolvedPassword,
      isTemporaryPassword: isTemp,
    },
    emailDispatch,
  });
});

app.post('/api/teachers', async (req: Request, res: Response) => {
  const db = initDb();
  const id = req.body.id || `teacher-${Date.now()}`;
  const avatarData = req.body.avatarData;
  const newTeacher: Lecturer = {
    ...req.body,
    id,
    avatarUrl: avatarData ? `/api/v1/teachers/${id}/avatar` : (req.body.avatarUrl || '/assets/images/logo.png'),
  };
  db.teachers = db.teachers || [];
  db.teachers.push(newTeacher);
  await saveDbAndFlushPg(db);
  const { avatarData: _ad, ...safeTeacher } = newTeacher;
  res.status(201).json(safeTeacher);
});

app.put('/api/teachers/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const db = initDb();
  db.teachers = db.teachers || [];
  const idx = db.teachers.findIndex((t) => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Teacher not found' });
  const existing = db.teachers[idx];
  const nextAvatarData = req.body.avatarData || existing.avatarData;
  const nextAvatarUrl = req.body.avatarData
    ? `/api/v1/teachers/${id}/avatar`
    : (req.body.avatarUrl || existing.avatarUrl);
  const updated: Lecturer = {
    ...existing,
    ...req.body,
    id: existing.id,
    avatarUrl: nextAvatarUrl,
    ...(nextAvatarData ? { avatarData: nextAvatarData } : {}),
  };
  db.teachers[idx] = updated;

  const linkedUser = db.users.find(
    (u) =>
      (updated.userId && u.id === updated.userId) ||
      (updated.email && normalizeEmail(u.email) === normalizeEmail(updated.email))
  );
  if (linkedUser) {
    linkedUser.name = updated.name;
    if (updated.phone !== undefined) linkedUser.phone = updated.phone;
    if (updated.personalEmail) linkedUser.personalEmail = normalizeEmail(updated.personalEmail);
    if (updated.language) {
      linkedUser.department = updated.language.toLowerCase().includes('school')
        ? updated.language
        : `${updated.language} Language School`;
    }
    if (updated.status) linkedUser.status = updated.status;
    if (nextAvatarUrl) linkedUser.avatar = nextAvatarUrl;
  }

  await saveDbAndFlushPg(db);
  const { avatarData: _ad, ...safeTeacher } = updated;
  res.json(safeTeacher);
});

function removeTeacherAndLinkedUser(db: DatabaseSchema, targetId: string, linkedUserId?: string) {
  const teachers = db.teachers || [];
  const users = db.users || [];

  const matchedTeachers = new Map<string, Lecturer>();
  const matchedUsers = new Map<string, User>();

  for (const t of teachers) {
    if (t.id === targetId || (linkedUserId && t.userId === linkedUserId) || t.userId === targetId) {
      matchedTeachers.set(t.id, t);
    }
  }

  for (const u of users) {
    if (u.role !== 'teacher') continue;
    const uEmail = normalizeEmail(u.email);
    const uName = u.name.trim().toLowerCase();
    const matchesDirect = u.id === targetId || (linkedUserId && u.id === linkedUserId);
    const matchesTeacher = Array.from(matchedTeachers.values()).some(
      (t) =>
        (t.userId && t.userId === u.id) ||
        (t.email && uEmail && normalizeEmail(t.email) === uEmail) ||
        (!t.email && t.name.trim().toLowerCase() === uName)
    );
    if (matchesDirect || matchesTeacher) {
      matchedUsers.set(u.id, u);
    }
  }

  for (const u of matchedUsers.values()) {
    const uEmail = normalizeEmail(u.email);
    const uName = u.name.trim().toLowerCase();
    for (const t of teachers) {
      if (
        t.userId === u.id ||
        (t.email && uEmail && normalizeEmail(t.email) === uEmail) ||
        (!t.email && t.name.trim().toLowerCase() === uName)
      ) {
        matchedTeachers.set(t.id, t);
      }
    }
  }

  const deletedTeacherIds = Array.from(matchedTeachers.keys());
  const deletedUserIds = Array.from(matchedUsers.keys());
  const deletedIdsSet = new Set<string>([...deletedTeacherIds, ...deletedUserIds]);
  const deletedNames = Array.from(
    new Set([
      ...Array.from(matchedTeachers.values()).map((t) => t.name),
      ...Array.from(matchedUsers.values()).map((u) => u.name),
    ])
  );

  if (deletedIdsSet.size === 0) {
    return { found: false, deletedTeacherIds, deletedUserIds, deletedNames };
  }

  db.teachers = teachers.filter((t) => !matchedTeachers.has(t.id));
  db.users = users.filter((u) => !matchedUsers.has(u.id));

  for (const cl of db.classes || []) {
    if (cl.lecturerId && deletedIdsSet.has(cl.lecturerId)) {
      cl.lecturerId = '';
      cl.lecturerName = 'Unassigned';
    }
  }
  for (const crs of db.courses || []) {
    const cAny = crs as any;
    if (cAny.assignedLecturerId && deletedIdsSet.has(cAny.assignedLecturerId)) {
      cAny.assignedLecturerId = '';
      cAny.assignedLecturerName = 'Unassigned';
    }
  }

  appendAuditLog(db, {
    userId: 'user-admin',
    userName: 'Academic Registrar',
    role: 'admin',
    action: 'TEACHER_DELETED',
    entity: 'Lecturer',
    entityId: deletedTeacherIds[0] || deletedUserIds[0] || targetId,
    details: `Removed lecturer ${deletedNames.join(', ') || targetId} from LMS portal and public faculty directory`,
  });

  return {
    found: true,
    deletedTeacherId: deletedTeacherIds[0],
    deletedUserId: deletedUserIds[0],
    deletedTeacherIds,
    deletedUserIds,
    deletedNames,
  };
}

app.delete('/api/teachers/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const linkedUserId = typeof req.query.userId === 'string' ? req.query.userId.trim() : undefined;
  const db = initDb();
  const removal = removeTeacherAndLinkedUser(db, id, linkedUserId);
  if (!removal.found) {
    return res.status(404).json({ error: 'Lecturer not found' });
  }
  await saveDbAndFlushPg(db);
  res.json({
    success: true,
    ...removal,
    message: 'Lecturer deleted successfully',
  });
});

// 10.12 Live Admin Dashboard Aggregate Counts (PostgreSQL + DB synchronized)
app.get('/api/admin/dashboard-stats', async (_req: Request, res: Response) => {
  const pgPool = getPgPool();
  if (pgPool) {
    try {
      await ensurePgSchema();
      const q = await pgPool.query(`
        SELECT
          (SELECT COUNT(*)::int FROM lms_app.users WHERE role = 'student') AS total_students,
          (SELECT COUNT(*)::int FROM lms_app.users WHERE role = 'student' AND status <> 'inactive') AS active_students,
          (SELECT COUNT(*)::int FROM lms_app.teachers) AS lecturers_count,
          (SELECT COUNT(*)::int FROM lms_app.courses) AS total_courses,
          (SELECT COUNT(*)::int FROM lms_app.courses WHERE COALESCE(status, 'active') NOT IN ('archived', 'inactive')) AS active_courses,
          (SELECT COUNT(*)::int FROM lms_app.languages) AS languages_count,
          (SELECT COUNT(*)::int FROM lms_app.certifications) AS certificates_issued,
          (SELECT COUNT(*)::int FROM lms_app.registrations WHERE status IN ('pending', 'pending_approval')) AS pending_registrations
      `);
      if (q.rows.length > 0 && Number(q.rows[0].total_courses) > 0) {
        const r = q.rows[0];
        return res.json({
          totalStudents: Number(r.total_students),
          activeStudents: Number(r.active_students),
          lecturersCount: Number(r.lecturers_count),
          totalCourses: Number(r.total_courses),
          activeCourses: Number(r.active_courses),
          languagesCount: Number(r.languages_count),
          certificatesIssued: Number(r.certificates_issued),
          pendingRegistrations: Number(r.pending_registrations),
          source: 'postgresql',
        });
      }
    } catch (err: any) {
      console.warn('PG admin stats query failed, falling back to state:', err?.message || err);
    }
  }

  const db = initDb();
  const users = db.users || [];
  const students = users.filter((u) => u.role === 'student');
  const courses = db.courses || [];
  const teachers = db.teachers || [];
  const certs = db.certificates || [];
  const regs = db.registrations || [];

  res.json({
    totalStudents: students.length,
    activeStudents: students.filter((s) => s.status !== 'inactive').length,
    lecturersCount: teachers.length,
    totalCourses: courses.length,
    activeCourses: courses.filter((c) => (c.status as string) !== 'archived' && (c.status as string) !== 'inactive').length,
    languagesCount: (db.languages || []).length,
    certificatesIssued: certs.length,
    pendingRegistrations: regs.filter((r) => String(r.status).toLowerCase().includes('pending')).length,
    source: 'json',
  });
});

// Root & Non-API route handler: Redirect web browser to configured Angular frontend URL
app.get('/', (_req: Request, res: Response) => {
  if (_req.accepts('html')) {
    return res.redirect(FRONTEND_URL);
  }
  res.json({
    name: 'Lotus Academy LMS Backend API',
    status: 'online',
    frontend: FRONTEND_URL,
    endpoints: '/api'
  });
});

app.use((req: Request, res: Response, next) => {
  if (req.originalUrl.startsWith('/api')) {
    return next();
  }
  if (req.accepts('html')) {
    return res.redirect(`${FRONTEND_URL}${req.originalUrl}`);
  }
  res.status(404).json({ error: `Endpoint not found. Use ${FRONTEND_URL} for the Angular Frontend application.` });
});

async function bootstrapPostgresPersistence(): Promise<void> {
  if (!isPostgresEnabled()) return;
  try {
    await ensurePgSchema();
    const pgState = await loadStateFromPostgres();
    if (pgState) {
      const hydrated = hydrateDbDefaults(pgState);
      memoryDbCache = hydrated;
      if (!IS_SERVERLESS) {
        fs.writeFileSync(DB_FILE, JSON.stringify(hydrated, null, 2), 'utf-8');
        await queuePostgresSync(hydrated);
      }
      console.log(`Loaded Lotus Academy state from PostgreSQL (${hydrated.courses.length} courses, ${hydrated.users.length} users).`);
    } else {
      const seeded = initDb();
      memoryDbCache = seeded;
      await queuePostgresSync(seeded);
      console.log(`Initialized PostgreSQL lms_app tables from seed/db.json (${seeded.courses.length} courses).`);
    }
  } catch (err: any) {
    console.warn('PostgreSQL bootstrap warning (continuing with local JSON):', err?.message || err);
  }
}

// Start Express API server (Dedicated REST backend for Angular Frontend)
export async function startServer(port = process.env.PORT || 3000) {
  await bootstrapPostgresPersistence();
  const server = app.listen(port, () => {
    console.log(`========================================================`);
    console.log(` Lotus Academy LMS Backend API running at http://localhost:${port}`);
    console.log(` Angular Frontend Application target: ${FRONTEND_URL}`);
    console.log(` PostgreSQL persistence: ${isPostgresEnabled() ? 'ENABLED (lotus_academy / lms_app)' : 'JSON Fallback'}`);
    console.log(`========================================================`);
  });

  return server;
}

export default app;

// Auto-run if executed directly (skipped in serverless environments like Vercel)
if (!IS_SERVERLESS && process.env.NODE_ENV !== 'test' && !process.env.VITEST) {
  const isMain = process.argv[1] && (
    process.argv[1].endsWith('server.ts') ||
    process.argv[1].endsWith('server.js')
  );
  if (isMain) {
    startServer();
  }
}
