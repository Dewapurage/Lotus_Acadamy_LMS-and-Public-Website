import { Pool } from 'pg';
import type {
  Course,
  CourseModule,
  ClassCohort,
  Assignment,
  AssignmentSubmission,
  Quiz,
  QuizAttempt,
  AttendanceRecord,
  Certificate,
  RegistrationApplication,
  Lecturer,
  Language,
  ScheduleEvent,
  Announcement,
  BatchMaterial,
  EmailDispatchLog,
  StudentLessonProgress,
} from './types/academic.js';
import type { PageBlock, SiteSettings, GalleryItem, AuditLogItem } from './types/cms.js';
import type { User, StudentProfile } from './types/auth.js';

export interface PersistedState {
  users: User[];
  studentProfile: StudentProfile;
  languages: Language[];
  courses: Course[];
  modules: CourseModule[];
  classes: ClassCohort[];
  schedule: ScheduleEvent[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  quizzes: Quiz[];
  quizAttempts?: QuizAttempt[];
  materials?: BatchMaterial[];
  emailLogs?: EmailDispatchLog[];
  attendance: AttendanceRecord[];
  certificates: Certificate[];
  announcements: Announcement[];
  siteSettings: SiteSettings;
  pageBlocks: PageBlock[];
  gallery: GalleryItem[];
  auditLogs: AuditLogItem[];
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

const DEFAULT_PG_URL = 'postgresql://postgres:postgres@localhost:5432/lotus_academy';

let pool: Pool | null = null;
let schemaInitialized = false;
let writeQueue: Promise<void> = Promise.resolve();

export function isTestEnvironment(): boolean {
  return (
    process.env.NODE_ENV === 'test' ||
    Boolean(process.env.VITEST) ||
    Boolean(process.env.NODE_TEST_CONTEXT) ||
    Boolean(process.env.JEST_WORKER_ID) ||
    process.argv.some((arg) => arg === '--test' || arg.endsWith('.test.ts'))
  );
}

export function isPostgresEnabled(): boolean {
  if (isTestEnvironment() && process.env.FORCE_PG_IN_TEST !== '1') {
    return false;
  }
  if (!process.env.DATABASE_URL && process.env.VERCEL) {
    return false;
  }
  return Boolean(process.env.DATABASE_URL || !process.env.DISABLE_POSTGRES);
}

export function getPgPool(): Pool | null {
  if (!isPostgresEnabled()) return null;
  if (!pool) {
    const connectionString = process.env.DATABASE_URL || DEFAULT_PG_URL;
    const isRemotePg = !/localhost|127\.0\.0\.1/i.test(connectionString);
    pool = new Pool({
      connectionString,
      max: isRemotePg ? 5 : 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: isRemotePg ? 10000 : 3000,
      ssl: isRemotePg ? { rejectUnauthorized: false } : undefined,
    });
    pool.on('error', (err) => {
      console.error('PostgreSQL pool error:', err.message);
    });
  }
  return pool;
}

export async function ensurePgSchema(): Promise<boolean> {
  const pgPool = getPgPool();
  if (!pgPool) return false;
  if (schemaInitialized) return true;

  const client = await pgPool.connect();
  try {
    await client.query(`
      CREATE SCHEMA IF NOT EXISTS lms_app;

      CREATE TABLE IF NOT EXISTS lms_app.languages (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        native_name TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lms_app.courses (
        id TEXT PRIMARY KEY,
        language_id TEXT,
        language_name TEXT,
        name TEXT NOT NULL,
        level TEXT,
        status TEXT,
        enrolled_count INTEGER NOT NULL DEFAULT 0,
        max_capacity INTEGER NOT NULL DEFAULT 20,
        thumbnail TEXT,
        thumbnail_data TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lms_app.modules (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        module_number INTEGER NOT NULL DEFAULT 1,
        title TEXT NOT NULL,
        estimated_hours INTEGER NOT NULL DEFAULT 0,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lms_app.lessons (
        id TEXT PRIMARY KEY,
        module_id TEXT NOT NULL,
        course_id TEXT NOT NULL,
        lesson_number INTEGER NOT NULL DEFAULT 1,
        title TEXT NOT NULL,
        duration_minutes INTEGER NOT NULL DEFAULT 0,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lms_app.student_lesson_progress (
        student_id TEXT NOT NULL,
        course_id TEXT NOT NULL,
        module_id TEXT NOT NULL,
        lesson_id TEXT NOT NULL,
        completed BOOLEAN NOT NULL DEFAULT TRUE,
        completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (student_id, lesson_id)
      );
      CREATE INDEX IF NOT EXISTS idx_lms_app_progress_student ON lms_app.student_lesson_progress(student_id);
      CREATE INDEX IF NOT EXISTS idx_lms_app_progress_course ON lms_app.student_lesson_progress(student_id, course_id);

      CREATE TABLE IF NOT EXISTS lms_app.users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        personal_email TEXT,
        nic_passport TEXT,
        role TEXT NOT NULL,
        name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        student_id TEXT,
        guardian_name TEXT,
        guardian_email TEXT,
        guardian_phone TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE lms_app.users ADD COLUMN IF NOT EXISTS personal_email TEXT;
      ALTER TABLE lms_app.users ADD COLUMN IF NOT EXISTS nic_passport TEXT;

      CREATE TABLE IF NOT EXISTS lms_app.teachers (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        name TEXT NOT NULL,
        email TEXT,
        personal_email TEXT,
        language TEXT,
        status TEXT DEFAULT 'active',
        avatar_url TEXT,
        avatar_data TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE lms_app.teachers ADD COLUMN IF NOT EXISTS user_id TEXT;
      ALTER TABLE lms_app.teachers ADD COLUMN IF NOT EXISTS personal_email TEXT;
      ALTER TABLE lms_app.teachers ADD COLUMN IF NOT EXISTS avatar_url TEXT;
      ALTER TABLE lms_app.teachers ADD COLUMN IF NOT EXISTS avatar_data TEXT;

      CREATE TABLE IF NOT EXISTS lms_app.classes (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        name TEXT NOT NULL,
        instructor_id TEXT,
        enrolled_count INTEGER NOT NULL DEFAULT 0,
        max_capacity INTEGER NOT NULL DEFAULT 20,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lms_app.registrations (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        course_id TEXT,
        cohort_id TEXT,
        guardian_name TEXT,
        guardian_email TEXT,
        status TEXT NOT NULL,
        submitted_at TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lms_app.attendance_records (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        class_id TEXT,
        course_id TEXT,
        date TEXT NOT NULL,
        status TEXT NOT NULL,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_lms_app_attendance_student ON lms_app.attendance_records(student_id);

      CREATE TABLE IF NOT EXISTS lms_app.assignments (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        class_id TEXT,
        class_name TEXT,
        lecturer_id TEXT,
        lecturer_name TEXT,
        title TEXT NOT NULL,
        category TEXT DEFAULT 'coursework',
        description TEXT,
        instructions TEXT,
        status TEXT DEFAULT 'open',
        due_date TEXT,
        max_points INTEGER DEFAULT 100,
        document_name TEXT,
        document_mime_type TEXT,
        document_data TEXT,
        created_at TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE lms_app.assignments ADD COLUMN IF NOT EXISTS class_name TEXT;
      ALTER TABLE lms_app.assignments ADD COLUMN IF NOT EXISTS lecturer_id TEXT;
      ALTER TABLE lms_app.assignments ADD COLUMN IF NOT EXISTS lecturer_name TEXT;
      ALTER TABLE lms_app.assignments ADD COLUMN IF NOT EXISTS category TEXT;
      ALTER TABLE lms_app.assignments ADD COLUMN IF NOT EXISTS description TEXT;
      ALTER TABLE lms_app.assignments ADD COLUMN IF NOT EXISTS instructions TEXT;
      ALTER TABLE lms_app.assignments ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'open';
      ALTER TABLE lms_app.assignments ADD COLUMN IF NOT EXISTS document_name TEXT;
      ALTER TABLE lms_app.assignments ADD COLUMN IF NOT EXISTS document_mime_type TEXT;
      ALTER TABLE lms_app.assignments ADD COLUMN IF NOT EXISTS document_data TEXT;
      ALTER TABLE lms_app.assignments ADD COLUMN IF NOT EXISTS created_at TEXT;
      CREATE INDEX IF NOT EXISTS idx_lms_app_assignments_course ON lms_app.assignments(course_id);
      CREATE INDEX IF NOT EXISTS idx_lms_app_assignments_class ON lms_app.assignments(class_id);
      CREATE INDEX IF NOT EXISTS idx_lms_app_assignments_lecturer ON lms_app.assignments(lecturer_id);

      CREATE TABLE IF NOT EXISTS lms_app.assignment_submissions (
        id TEXT PRIMARY KEY,
        assignment_id TEXT NOT NULL REFERENCES lms_app.assignments(id) ON DELETE CASCADE,
        student_id TEXT NOT NULL,
        student_user_id TEXT,
        student_name TEXT,
        course_id TEXT,
        class_id TEXT,
        status TEXT NOT NULL,
        grade NUMERIC,
        marks_awarded NUMERIC,
        letter_grade TEXT,
        feedback_comment TEXT,
        graded_by TEXT,
        graded_by_id TEXT,
        graded_at TEXT,
        submitted_at TEXT,
        file_name TEXT,
        file_mime_type TEXT,
        file_data TEXT,
        content TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS student_user_id TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS student_name TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS course_id TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS class_id TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS marks_awarded NUMERIC;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS letter_grade TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS feedback_comment TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS graded_by TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS graded_by_id TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS graded_at TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS file_name TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS file_mime_type TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS file_data TEXT;
      ALTER TABLE lms_app.assignment_submissions ADD COLUMN IF NOT EXISTS content TEXT;
      DELETE FROM lms_app.assignment_submissions s
      WHERE NOT EXISTS (SELECT 1 FROM lms_app.assignments a WHERE a.id = s.assignment_id);
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'fk_assignment_submissions_assignment'
        ) THEN
          ALTER TABLE lms_app.assignment_submissions
          ADD CONSTRAINT fk_assignment_submissions_assignment
          FOREIGN KEY (assignment_id) REFERENCES lms_app.assignments(id) ON DELETE CASCADE;
        END IF;
      END $$;
      CREATE INDEX IF NOT EXISTS idx_lms_app_submissions_student ON lms_app.assignment_submissions(student_id);
      CREATE INDEX IF NOT EXISTS idx_lms_app_submissions_assignment ON lms_app.assignment_submissions(assignment_id);

      CREATE TABLE IF NOT EXISTS lms_app.quizzes (
        id TEXT PRIMARY KEY,
        course_id TEXT,
        class_id TEXT,
        title TEXT NOT NULL,
        passing_score INTEGER DEFAULT 50,
        due_date TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lms_app.quiz_attempts (
        id TEXT PRIMARY KEY,
        quiz_id TEXT NOT NULL,
        student_id TEXT NOT NULL,
        class_id TEXT,
        score NUMERIC NOT NULL,
        passed BOOLEAN NOT NULL DEFAULT FALSE,
        lecturer_feedback TEXT,
        submitted_at TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_lms_app_quiz_attempts_student ON lms_app.quiz_attempts(student_id);

      CREATE TABLE IF NOT EXISTS lms_app.certifications (
        id TEXT PRIMARY KEY,
        certificate_number TEXT NOT NULL,
        student_id TEXT NOT NULL,
        student_user_id TEXT,
        student_name TEXT NOT NULL,
        course_id TEXT,
        course_name TEXT NOT NULL,
        language TEXT,
        level TEXT,
        issue_date TEXT,
        grade_achieved TEXT,
        attendance_rate NUMERIC(5, 2),
        overall_grade NUMERIC(5, 2),
        verification_code TEXT NOT NULL,
        verification_qr_code TEXT,
        authorized_signature TEXT,
        issued_by TEXT,
        issued_by_name TEXT,
        issued_by_role TEXT NOT NULL DEFAULT 'admin',
        is_issued BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_lms_app_certifications_student ON lms_app.certifications(student_id);
      CREATE INDEX IF NOT EXISTS idx_lms_app_certifications_student_user ON lms_app.certifications(student_user_id);

      CREATE TABLE IF NOT EXISTS lms_app.certificates (
        id TEXT PRIMARY KEY,
        certificate_number TEXT NOT NULL,
        student_id TEXT NOT NULL,
        student_name TEXT NOT NULL,
        course_name TEXT NOT NULL,
        issue_date TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lms_app.announcements (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        priority TEXT,
        target_audience TEXT,
        created_at TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lms_app.academy_settings (
        id TEXT PRIMARY KEY,
        academy_name TEXT NOT NULL,
        tagline TEXT,
        phone TEXT,
        email TEXT,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lms_app.gallery_items (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT,
        date TEXT,
        image_url TEXT,
        is_visible BOOLEAN NOT NULL DEFAULT TRUE,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE lms_app.gallery_items ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT TRUE;

      CREATE SCHEMA IF NOT EXISTS cms_schema;
      CREATE TABLE IF NOT EXISTS cms_schema.gallery_items (
        id VARCHAR(100) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(50) NOT NULL DEFAULT 'Academy',
        image_url TEXT NOT NULL,
        photos JSONB DEFAULT '[]'::jsonb,
        event_date VARCHAR(100),
        description TEXT,
        display_order INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE cms_schema.gallery_items ADD COLUMN IF NOT EXISTS photos JSONB DEFAULT '[]'::jsonb;
      ALTER TABLE cms_schema.gallery_items ADD COLUMN IF NOT EXISTS event_date VARCHAR(100);

      CREATE TABLE IF NOT EXISTS lms_app.app_snapshot (
        id TEXT PRIMARY KEY,
        state JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    schemaInitialized = true;
    return true;
  } finally {
    client.release();
  }
}

async function upsertPayloadRows(
  client: any,
  table: string,
  rows: Array<{ id: string; cols: Record<string, any>; payload: any }>
): Promise<void> {
  const ids = rows.map((r) => r.id);
  if (ids.length === 0) {
    await client.query(`DELETE FROM ${table}`);
    return;
  }
  await client.query(`DELETE FROM ${table} WHERE NOT (id = ANY($1::text[]))`, [ids]);

  for (const row of rows) {
    const colNames = Object.keys(row.cols);
    const allCols = ['id', ...colNames, 'payload', 'updated_at'];
    const placeholders = [
      '$1',
      ...colNames.map((_, idx) => `$${idx + 2}`),
      `$${colNames.length + 2}`,
      'NOW()',
    ];
    const updates = [
      ...colNames.map((c) => `${c} = EXCLUDED.${c}`),
      'payload = EXCLUDED.payload',
      'updated_at = NOW()',
    ];
    const values = [row.id, ...colNames.map((c) => row.cols[c]), JSON.stringify(row.payload)];
    await client.query(
      `INSERT INTO ${table} (${allCols.join(', ')}) VALUES (${placeholders.join(', ')})
       ON CONFLICT (id) DO UPDATE SET ${updates.join(', ')}`,
      values
    );
  }
}

export function queuePostgresSync(data: PersistedState): Promise<void> {
  if (!isPostgresEnabled()) return Promise.resolve();

  const snapshotClone: PersistedState = {
    ...data,
    courses: (data.courses || []).map((c) => {
      const { thumbnailData: _td, ...rest } = c as Course;
      return rest;
    }),
    assignments: (data.assignments || []).map((a) => {
      const { documentData: _dd, ...rest } = a;
      return rest;
    }),
    submissions: (data.submissions || []).map((s) => {
      const { fileData: _fd, ...rest } = s;
      return rest;
    }),
    teachers: (data.teachers || []).map((t) => {
      const { avatarData: _ad, ...rest } = t;
      return rest;
    }),
  };

  writeQueue = writeQueue
    .then(() => syncStateToPostgresNow(data, snapshotClone))
    .catch((err) => {
      console.error('PostgreSQL sync error:', err?.message || err);
    });
  return writeQueue;
}

async function syncStateToPostgresNow(data: PersistedState, snapshotState: PersistedState): Promise<void> {
  const ready = await ensurePgSchema();
  if (!ready) return;
  const pgPool = getPgPool();
  if (!pgPool) return;

  const client = await pgPool.connect();
  try {
    await client.query('BEGIN');

    await upsertPayloadRows(
      client,
      'lms_app.languages',
      (data.languages || []).map((l) => ({
        id: l.id,
        cols: { name: l.name, native_name: l.nativeName || null },
        payload: l,
      }))
    );

    await upsertPayloadRows(
      client,
      'lms_app.courses',
      (data.courses || []).map((c) => {
        const { thumbnailData, ...rest } = c as Course;
        return {
          id: c.id,
          cols: {
            language_id: c.languageId || null,
            language_name: c.languageName || (c as any).language || null,
            name: c.name,
            level: c.level || null,
            status: c.status || 'active',
            enrolled_count: Number(c.enrolledCount || 0),
            max_capacity: Number(c.maxCapacity || 20),
            thumbnail: c.thumbnail || null,
            thumbnail_data: thumbnailData || null,
          },
          payload: rest,
        };
      })
    );

    const flatLessons: Array<{ id: string; cols: Record<string, any>; payload: any }> = [];
    await upsertPayloadRows(
      client,
      'lms_app.modules',
      (data.modules || []).map((m) => {
        for (const les of m.lessons || []) {
          flatLessons.push({
            id: les.id,
            cols: {
              module_id: m.id,
              course_id: m.courseId,
              lesson_number: Number(les.lessonNumber || 1),
              title: les.title,
              duration_minutes: Number(les.durationMinutes || 0),
            },
            payload: les,
          });
        }
        return {
          id: m.id,
          cols: {
            course_id: m.courseId,
            module_number: Number(m.moduleNumber || 1),
            title: m.title,
            estimated_hours: Number(m.estimatedHours || 0),
          },
          payload: m,
        };
      })
    );

    await upsertPayloadRows(client, 'lms_app.lessons', flatLessons);

    // Per-student progress tracking
    const progressList = data.studentLessonProgress || [];
    if (progressList.length === 0) {
      await client.query('DELETE FROM lms_app.student_lesson_progress');
    } else {
      const pairs = progressList.filter((p) => p.completed);
      await client.query('DELETE FROM lms_app.student_lesson_progress');
      for (const p of pairs) {
        await client.query(
          `INSERT INTO lms_app.student_lesson_progress (student_id, course_id, module_id, lesson_id, completed, completed_at)
           VALUES ($1, $2, $3, $4, TRUE, $5::timestamptz)
           ON CONFLICT (student_id, lesson_id) DO UPDATE SET
             course_id = EXCLUDED.course_id,
             module_id = EXCLUDED.module_id,
             completed = EXCLUDED.completed,
             completed_at = EXCLUDED.completed_at`,
          [p.studentId, p.courseId, p.moduleId, p.lessonId, p.completedAt || new Date().toISOString()]
        );
      }
    }

    await upsertPayloadRows(
      client,
      'lms_app.users',
      (data.users || []).map((u) => ({
        id: u.id,
        cols: {
          email: u.email,
          personal_email: u.personalEmail || null,
          nic_passport: u.nicPassport || null,
          role: u.role,
          name: u.name,
          status: u.status || 'active',
          student_id: u.studentId || null,
          guardian_name: u.guardianName || null,
          guardian_email: u.guardianEmail || null,
          guardian_phone: u.guardianPhone || null,
        },
        payload: u,
      }))
    );

    const teacherIds = (data.teachers || []).map((t) => t.id);
    if (teacherIds.length === 0) {
      await client.query(`DELETE FROM lms_app.teachers`);
    } else {
      await client.query(`DELETE FROM lms_app.teachers WHERE NOT (id = ANY($1::text[]))`, [teacherIds]);
      for (const t of data.teachers || []) {
        const { avatarData, ...rest } = t;
        const resolvedAvatarUrl = avatarData ? `/api/v1/teachers/${t.id}/avatar` : t.avatarUrl;
        const cleanPayload = {
          ...rest,
          avatarUrl: resolvedAvatarUrl,
        };
        await client.query(
          `INSERT INTO lms_app.teachers (
            id, user_id, name, email, personal_email, language, status, avatar_url, avatar_data, payload, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, NOW())
          ON CONFLICT (id) DO UPDATE SET
            user_id = EXCLUDED.user_id,
            name = EXCLUDED.name,
            email = EXCLUDED.email,
            personal_email = EXCLUDED.personal_email,
            language = EXCLUDED.language,
            status = EXCLUDED.status,
            avatar_url = EXCLUDED.avatar_url,
            avatar_data = COALESCE(EXCLUDED.avatar_data, lms_app.teachers.avatar_data),
            payload = EXCLUDED.payload,
            updated_at = NOW()`,
          [
            t.id,
            t.userId || null,
            t.name,
            t.email || null,
            t.personalEmail || null,
            t.language || null,
            t.status || 'active',
            resolvedAvatarUrl || null,
            avatarData || null,
            JSON.stringify(cleanPayload),
          ]
        );
      }
    }

    await upsertPayloadRows(
      client,
      'lms_app.classes',
      (data.classes || []).map((cl) => ({
        id: cl.id,
        cols: {
          course_id: cl.courseId,
          name: cl.name,
          instructor_id: cl.lecturerId || (cl as any).instructorId || null,
          enrolled_count: Number((cl as any).enrolledCount ?? cl.studentIds?.length ?? 0),
          max_capacity: Number(cl.capacity ?? (cl as any).maxCapacity ?? 20),
        },
        payload: cl,
      }))
    );

    await upsertPayloadRows(
      client,
      'lms_app.registrations',
      (data.registrations || []).map((r) => ({
        id: r.id,
        cols: {
          full_name: r.fullName,
          email: r.email,
          course_id: r.courseId || null,
          cohort_id: r.cohortId || null,
          guardian_name: r.guardianName || null,
          guardian_email: r.guardianEmail || null,
          status: r.status || 'pending',
          submitted_at: r.submittedAt || null,
        },
        payload: r,
      }))
    );

    await upsertPayloadRows(
      client,
      'lms_app.attendance_records',
      (data.attendance || []).map((a) => ({
        id: a.id,
        cols: {
          student_id: a.studentId,
          class_id: a.classId || null,
          course_id: (a as any).courseId || null,
          date: a.date,
          status: a.status,
        },
        payload: a,
      }))
    );

    const validAssignmentIds = new Set((data.assignments || []).map((a) => a.id));

    await upsertPayloadRows(
      client,
      'lms_app.assignments',
      (data.assignments || []).map((a) => {
        const { documentData, ...rest } = a;
        const cleanPayload: Assignment = {
          ...rest,
          ...(a.documentName || documentData
            ? { documentUrl: a.documentUrl || `/api/v1/assignments/${a.id}/document` }
            : {}),
        };
        return {
          id: a.id,
          cols: {
            course_id: a.courseId,
            class_id: a.classId || null,
            class_name: a.className || null,
            lecturer_id: a.lecturerId || null,
            lecturer_name: a.lecturerName || null,
            title: a.title,
            category: a.category || 'coursework',
            description: a.description || null,
            instructions: a.instructions || null,
            status: a.status || 'open',
            due_date: a.dueDateTime || a.dueDate || null,
            max_points: Number(a.totalMarks ?? a.maxScore ?? (a as any).maxPoints ?? 100),
            document_name: a.documentName || null,
            document_mime_type: a.documentMimeType || null,
            document_data: documentData || null,
            created_at: a.createdAt || new Date().toISOString(),
          },
          payload: cleanPayload,
        };
      })
    );

    await upsertPayloadRows(
      client,
      'lms_app.assignment_submissions',
      (data.submissions || [])
        .filter((s) => validAssignmentIds.has(s.assignmentId))
        .map((s) => {
          const { fileData, ...rest } = s;
          const cleanPayload: AssignmentSubmission = {
            ...rest,
            ...(s.fileName || fileData
              ? { fileUrl: s.fileUrl || `/api/v1/submissions/${s.id}/document` }
              : {}),
          };
          return {
            id: s.id,
            cols: {
              assignment_id: s.assignmentId,
              student_id: s.studentId,
              student_user_id: s.studentUserId || s.studentId,
              student_name: s.studentName || null,
              course_id: s.courseId || null,
              class_id: s.classId || null,
              status: s.status || 'submitted',
              grade: s.grade ?? s.marksAwarded ?? null,
              marks_awarded: s.marksAwarded ?? s.grade ?? null,
              letter_grade: s.letterGrade || null,
              feedback_comment: s.feedbackComment || s.feedback || null,
              graded_by: s.gradedBy || null,
              graded_by_id: s.gradedById || null,
              graded_at: s.gradedAt || null,
              submitted_at: s.submissionDate || (s as any).submittedAt || (s as any).submittedDateTime || null,
              file_name: s.fileName || null,
              file_mime_type: s.fileMimeType || null,
              file_data: fileData || null,
              content: s.content || s.notes || null,
            },
            payload: cleanPayload,
          };
        })
    );

    await upsertPayloadRows(
      client,
      'lms_app.quizzes',
      (data.quizzes || []).map((q) => ({
        id: q.id,
        cols: {
          course_id: q.courseId || null,
          class_id: q.classId || null,
          title: q.title,
          passing_score: Number(q.passingScore ?? 50),
          due_date: (q as any).dueDate || null,
        },
        payload: q,
      }))
    );

    await upsertPayloadRows(
      client,
      'lms_app.quiz_attempts',
      (data.quizAttempts || []).map((qa) => ({
        id: qa.id,
        cols: {
          quiz_id: qa.quizId,
          student_id: qa.studentId,
          class_id: qa.classId || null,
          score: Number(qa.score ?? 0),
          passed: Boolean(qa.passed),
          lecturer_feedback: qa.lecturerFeedback || null,
          submitted_at: (qa as any).submittedAt || (qa as any).completedDate || null,
        },
        payload: qa,
      }))
    );

    await upsertPayloadRows(
      client,
      'lms_app.certifications',
      (data.certificates || []).map((c) => ({
        id: c.id,
        cols: {
          certificate_number: c.certificateNumber,
          student_id: c.studentId,
          student_user_id: c.studentUserId || null,
          student_name: c.studentName,
          course_id: c.courseId || null,
          course_name: c.courseName,
          language: c.language || null,
          level: c.level || null,
          issue_date: c.issueDate || null,
          grade_achieved: c.gradeAchieved || null,
          attendance_rate: typeof c.attendanceRate === 'number' ? c.attendanceRate : null,
          overall_grade: typeof c.overallGrade === 'number' ? c.overallGrade : null,
          verification_code: c.verificationCode,
          verification_qr_code: c.verificationQrCode || null,
          authorized_signature: c.authorizedSignature || null,
          issued_by: c.issuedBy || null,
          issued_by_name: c.issuedByName || null,
          issued_by_role: c.issuedByRole || 'admin',
          is_issued: c.isIssued !== false,
        },
        payload: c,
      }))
    );

    await upsertPayloadRows(
      client,
      'lms_app.certificates',
      (data.certificates || []).map((c) => ({
        id: c.id,
        cols: {
          certificate_number: c.certificateNumber,
          student_id: c.studentId,
          student_name: c.studentName,
          course_name: c.courseName,
          issue_date: c.issueDate || null,
        },
        payload: c,
      }))
    );

    await upsertPayloadRows(
      client,
      'lms_app.announcements',
      (data.announcements || []).map((a) => ({
        id: a.id,
        cols: {
          title: a.title,
          priority: a.priority || 'normal',
          target_audience: a.targetAudience || 'all',
          created_at: a.createdAt || null,
        },
        payload: a,
      }))
    );

    if (data.siteSettings) {
      await client.query(
        `INSERT INTO lms_app.academy_settings (id, academy_name, tagline, phone, email, payload, updated_at)
         VALUES ('global', $1, $2, $3, $4, $5::jsonb, NOW())
         ON CONFLICT (id) DO UPDATE SET
           academy_name = EXCLUDED.academy_name,
           tagline = EXCLUDED.tagline,
           phone = EXCLUDED.phone,
           email = EXCLUDED.email,
           payload = EXCLUDED.payload,
           updated_at = NOW()`,
        [
          data.siteSettings.academyName,
          data.siteSettings.tagline,
          data.siteSettings.phone,
          data.siteSettings.email,
          JSON.stringify(data.siteSettings),
        ]
      );
    }

    await upsertPayloadRows(
      client,
      'lms_app.gallery_items',
      (data.gallery || []).map((g) => ({
        id: g.id,
        cols: {
          title: g.title,
          category: g.category || 'Academy',
          date: g.date || null,
          image_url: g.imageUrl || null,
          is_visible: g.isVisible !== false,
        },
        payload: { ...g, isVisible: g.isVisible !== false },
      }))
    );

    const galleryIds = (data.gallery || []).map((g) => g.id);
    if (galleryIds.length === 0) {
      await client.query(`DELETE FROM cms_schema.gallery_items`);
    } else {
      await client.query(`DELETE FROM cms_schema.gallery_items WHERE NOT (id = ANY($1::text[]))`, [galleryIds]);
      for (const [idx, g] of (data.gallery || []).entries()) {
        await client.query(
          `INSERT INTO cms_schema.gallery_items (id, title, category, image_url, photos, event_date, description, display_order, is_active, created_at)
           VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, NOW())
           ON CONFLICT (id) DO UPDATE SET
             title = EXCLUDED.title,
             category = EXCLUDED.category,
             image_url = EXCLUDED.image_url,
             photos = EXCLUDED.photos,
             event_date = EXCLUDED.event_date,
             description = EXCLUDED.description,
             display_order = EXCLUDED.display_order,
             is_active = EXCLUDED.is_active`,
          [
            g.id,
            g.title,
            g.category || 'Academy',
            g.imageUrl || '',
            JSON.stringify(g.photos || []),
            g.date || null,
            g.description || '',
            idx + 1,
            g.isVisible !== false,
          ]
        );
      }
    }

    await client.query(
      `INSERT INTO lms_app.app_snapshot (id, state, updated_at)
       VALUES ('main', $1::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET state = EXCLUDED.state, updated_at = NOW()`,
      [JSON.stringify(snapshotState)]
    );

    // Keep curriculum_schema.courses synchronized for reporting tools
    for (const c of data.courses || []) {
      await client.query(
        `INSERT INTO curriculum_schema.courses (id, language_id, name, level, description, duration_weeks, fee_amount, thumbnail_url, is_active, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
         ON CONFLICT (id) DO UPDATE SET
           language_id = EXCLUDED.language_id,
           name = EXCLUDED.name,
           level = EXCLUDED.level,
           description = EXCLUDED.description,
           duration_weeks = EXCLUDED.duration_weeks,
           fee_amount = EXCLUDED.fee_amount,
           thumbnail_url = EXCLUDED.thumbnail_url,
           is_active = EXCLUDED.is_active,
           updated_at = NOW()`,
        [
          c.id,
          c.languageId || 'lang-de',
          c.name,
          c.level || 'A1',
          c.description || '',
          Number(c.durationWeeks || 12),
          Number(c.feeLkr || 45000),
          c.thumbnail || `/api/v1/courses/${c.id}/thumbnail`,
          (c.status as string) !== 'archived' && (c.status as string) !== 'inactive',
        ]
      );
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

export async function loadStateFromPostgres(): Promise<PersistedState | null> {
  const ready = await ensurePgSchema();
  if (!ready) return null;
  const pgPool = getPgPool();
  if (!pgPool) return null;

  const client = await pgPool.connect();
  try {
    const snapRes = await client.query(`SELECT state FROM lms_app.app_snapshot WHERE id = 'main'`);
    if (snapRes.rows.length === 0) {
      return null;
    }

    const baseState = (snapRes.rows[0].state || {}) as PersistedState;
    const [
      langRes,
      courseRes,
      modRes,
      progressRes,
      userRes,
      teacherRes,
      classRes,
      regRes,
      attRes,
      asgRes,
      subRes,
      quizRes,
      attemptRes,
      certificationsRes,
      certRes,
      annRes,
      setRes,
      galleryRes,
    ] = await Promise.all([
      client.query(`SELECT payload FROM lms_app.languages ORDER BY id`),
      client.query(`SELECT payload, thumbnail_data FROM lms_app.courses ORDER BY id`),
      client.query(`SELECT payload FROM lms_app.modules ORDER BY course_id, module_number`),
      client.query(
        `SELECT student_id AS "studentId", course_id AS "courseId", module_id AS "moduleId", lesson_id AS "lessonId", completed, completed_at AS "completedAt"
         FROM lms_app.student_lesson_progress WHERE completed = TRUE ORDER BY completed_at DESC`
      ),
      client.query(`SELECT payload FROM lms_app.users ORDER BY id`),
      client.query(`SELECT payload, avatar_data FROM lms_app.teachers ORDER BY id`),
      client.query(`SELECT payload FROM lms_app.classes ORDER BY id`),
      client.query(`SELECT payload FROM lms_app.registrations ORDER BY submitted_at DESC NULLS LAST, id`),
      client.query(`SELECT payload FROM lms_app.attendance_records ORDER BY date DESC, id`),
      client.query(`SELECT payload, document_name, document_mime_type, document_data FROM lms_app.assignments ORDER BY created_at DESC NULLS LAST, id`),
      client.query(`SELECT payload, file_name, file_mime_type, file_data FROM lms_app.assignment_submissions ORDER BY submitted_at DESC NULLS LAST, id`),
      client.query(`SELECT payload FROM lms_app.quizzes ORDER BY id`),
      client.query(`SELECT payload FROM lms_app.quiz_attempts ORDER BY submitted_at DESC NULLS LAST, id`),
      client.query(`SELECT payload FROM lms_app.certifications ORDER BY created_at DESC NULLS LAST, id`),
      client.query(`SELECT payload FROM lms_app.certificates ORDER BY id`),
      client.query(`SELECT payload FROM lms_app.announcements ORDER BY created_at DESC NULLS LAST, id`),
      client.query(`SELECT payload FROM lms_app.academy_settings WHERE id = 'global'`),
      client.query(`SELECT payload, is_visible FROM lms_app.gallery_items ORDER BY date DESC NULLS LAST, id`),
    ]);

    const loadedCerts = certificationsRes.rows.length
      ? certificationsRes.rows.map((r) => r.payload)
      : certRes.rows
          .map((r) => r.payload)
          .filter(
            (c: any) =>
              Boolean(c?.issuedBy) &&
              !(c?.id === 'cert-01' && c?.verificationCode === 'VERIFY-LOTUS-DE-9841')
          );

    return {
      ...baseState,
      languages: langRes.rows.length ? langRes.rows.map((r) => r.payload) : baseState.languages,
      courses: courseRes.rows.length
        ? courseRes.rows.map((r) => ({
            ...r.payload,
            ...(r.thumbnail_data ? { thumbnailData: r.thumbnail_data } : {}),
          }))
        : baseState.courses,
      modules: modRes.rows.length ? modRes.rows.map((r) => r.payload) : baseState.modules,
      studentLessonProgress: progressRes.rows.map((r) => ({
        studentId: r.studentId,
        courseId: r.courseId,
        moduleId: r.moduleId,
        lessonId: r.lessonId,
        completed: Boolean(r.completed),
        completedAt: new Date(r.completedAt).toISOString(),
      })),
      users: userRes.rows.length ? userRes.rows.map((r) => r.payload) : baseState.users,
      teachers: teacherRes.rows.length
        ? teacherRes.rows.map((r) => ({
            ...r.payload,
            ...(r.avatar_data
              ? {
                  avatarData: r.avatar_data,
                  avatarUrl: `/api/v1/teachers/${r.payload?.id}/avatar`,
                }
              : {}),
          }))
        : baseState.teachers,
      classes: classRes.rows.length ? classRes.rows.map((r) => r.payload) : baseState.classes,
      registrations: regRes.rows.map((r) => r.payload),
      attendance: attRes.rows.map((r) => r.payload),
      assignments: asgRes.rows.map((r) => ({
        ...r.payload,
        ...(r.document_name ? { documentName: r.document_name } : {}),
        ...(r.document_mime_type ? { documentMimeType: r.document_mime_type } : {}),
        ...(r.document_data ? { documentData: r.document_data } : {}),
        ...(r.document_name || r.document_data
          ? { documentUrl: r.payload?.documentUrl || `/api/v1/assignments/${r.payload?.id}/document` }
          : {}),
      })),
      submissions: subRes.rows.map((r) => ({
        ...r.payload,
        ...(r.file_name ? { fileName: r.file_name } : {}),
        ...(r.file_mime_type ? { fileMimeType: r.file_mime_type } : {}),
        ...(r.file_data ? { fileData: r.file_data } : {}),
        ...(r.file_name || r.file_data
          ? { fileUrl: r.payload?.fileUrl || `/api/v1/submissions/${r.payload?.id}/document` }
          : {}),
      })),
      quizzes: quizRes.rows.map((r) => r.payload),
      quizAttempts: attemptRes.rows.map((r) => r.payload),
      certificates: loadedCerts,
      announcements: annRes.rows.map((r) => r.payload),
      siteSettings: setRes.rows[0]?.payload || baseState.siteSettings,
      gallery: galleryRes.rows.length
        ? galleryRes.rows.map((r) => ({
            ...r.payload,
            isVisible: r.is_visible !== false,
          }))
        : baseState.gallery,
    };
  } finally {
    client.release();
  }
}

export async function toggleStudentLessonProgressPg(entry: {
  studentId: string;
  courseId: string;
  moduleId: string;
  lessonId: string;
  completed: boolean;
}): Promise<void> {
  const ready = await ensurePgSchema();
  if (!ready) return;
  const pgPool = getPgPool();
  if (!pgPool) return;

  if (entry.completed) {
    await pgPool.query(
      `INSERT INTO lms_app.student_lesson_progress (student_id, course_id, module_id, lesson_id, completed, completed_at)
       VALUES ($1, $2, $3, $4, TRUE, NOW())
       ON CONFLICT (student_id, lesson_id) DO UPDATE SET
         course_id = EXCLUDED.course_id,
         module_id = EXCLUDED.module_id,
         completed = TRUE,
         completed_at = NOW()`,
      [entry.studentId, entry.courseId, entry.moduleId, entry.lessonId]
    );
  } else {
    await pgPool.query(
      `DELETE FROM lms_app.student_lesson_progress WHERE student_id = $1 AND lesson_id = $2`,
      [entry.studentId, entry.lessonId]
    );
  }
}

export async function upsertAssignmentPg(a: Assignment): Promise<void> {
  const ready = await ensurePgSchema();
  if (!ready) return;
  const pgPool = getPgPool();
  if (!pgPool) return;

  const { documentData, ...rest } = a;
  const cleanPayload: Assignment = {
    ...rest,
    ...(a.documentName || documentData
      ? { documentUrl: a.documentUrl || `/api/v1/assignments/${a.id}/document` }
      : {}),
  };

  await pgPool.query(
    `INSERT INTO lms_app.assignments (
      id, course_id, class_id, class_name, lecturer_id, lecturer_name,
      title, category, description, instructions, status, due_date, max_points,
      document_name, document_mime_type, document_data, created_at, payload, updated_at
    ) VALUES (
      $1, $2, $3, $4, $5, $6,
      $7, $8, $9, $10, $11, $12, $13,
      $14, $15, $16, $17, $18, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      course_id = EXCLUDED.course_id,
      class_id = EXCLUDED.class_id,
      class_name = EXCLUDED.class_name,
      lecturer_id = EXCLUDED.lecturer_id,
      lecturer_name = EXCLUDED.lecturer_name,
      title = EXCLUDED.title,
      category = EXCLUDED.category,
      description = EXCLUDED.description,
      instructions = EXCLUDED.instructions,
      status = EXCLUDED.status,
      due_date = EXCLUDED.due_date,
      max_points = EXCLUDED.max_points,
      document_name = COALESCE(EXCLUDED.document_name, lms_app.assignments.document_name),
      document_mime_type = COALESCE(EXCLUDED.document_mime_type, lms_app.assignments.document_mime_type),
      document_data = COALESCE(EXCLUDED.document_data, lms_app.assignments.document_data),
      payload = EXCLUDED.payload,
      updated_at = NOW()`,
    [
      a.id,
      a.courseId,
      a.classId || null,
      a.className || null,
      a.lecturerId || null,
      a.lecturerName || null,
      a.title,
      a.category || 'coursework',
      a.description || null,
      a.instructions || null,
      a.status || 'open',
      a.dueDateTime || a.dueDate || null,
      Number(a.totalMarks ?? a.maxScore ?? (a as any).maxPoints ?? 100),
      a.documentName || null,
      a.documentMimeType || null,
      documentData || null,
      a.createdAt || new Date().toISOString(),
      JSON.stringify(cleanPayload),
    ]
  );
}

export async function deleteAssignmentPg(assignmentId: string): Promise<void> {
  const ready = await ensurePgSchema();
  if (!ready) return;
  const pgPool = getPgPool();
  if (!pgPool) return;
  await pgPool.query(`DELETE FROM lms_app.assignments WHERE id = $1`, [assignmentId]);
}

export async function getAssignmentDocumentPg(assignmentId: string): Promise<{
  documentName?: string;
  documentMimeType?: string;
  documentData?: string;
} | null> {
  const ready = await ensurePgSchema();
  if (!ready) return null;
  const pgPool = getPgPool();
  if (!pgPool) return null;
  const res = await pgPool.query(
    `SELECT document_name, document_mime_type, document_data FROM lms_app.assignments WHERE id = $1`,
    [assignmentId]
  );
  if (!res.rows[0]) return null;
  return {
    documentName: res.rows[0].document_name || undefined,
    documentMimeType: res.rows[0].document_mime_type || undefined,
    documentData: res.rows[0].document_data || undefined,
  };
}

export async function upsertSubmissionPg(s: AssignmentSubmission): Promise<void> {
  const ready = await ensurePgSchema();
  if (!ready) return;
  const pgPool = getPgPool();
  if (!pgPool) return;

  const { fileData, ...rest } = s;
  const cleanPayload: AssignmentSubmission = {
    ...rest,
    ...(s.fileName || fileData
      ? { fileUrl: s.fileUrl || `/api/v1/submissions/${s.id}/document` }
      : {}),
  };

  await pgPool.query(
    `INSERT INTO lms_app.assignment_submissions (
      id, assignment_id, student_id, student_user_id, student_name, course_id, class_id,
      status, grade, marks_awarded, letter_grade, feedback_comment, graded_by, graded_by_id,
      graded_at, submitted_at, file_name, file_mime_type, file_data, content, payload, updated_at
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7,
      $8, $9, $10, $11, $12, $13, $14,
      $15, $16, $17, $18, $19, $20, $21, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      assignment_id = EXCLUDED.assignment_id,
      student_id = EXCLUDED.student_id,
      student_user_id = EXCLUDED.student_user_id,
      student_name = EXCLUDED.student_name,
      course_id = EXCLUDED.course_id,
      class_id = EXCLUDED.class_id,
      status = EXCLUDED.status,
      grade = EXCLUDED.grade,
      marks_awarded = EXCLUDED.marks_awarded,
      letter_grade = EXCLUDED.letter_grade,
      feedback_comment = EXCLUDED.feedback_comment,
      graded_by = EXCLUDED.graded_by,
      graded_by_id = EXCLUDED.graded_by_id,
      graded_at = EXCLUDED.graded_at,
      submitted_at = EXCLUDED.submitted_at,
      file_name = COALESCE(EXCLUDED.file_name, lms_app.assignment_submissions.file_name),
      file_mime_type = COALESCE(EXCLUDED.file_mime_type, lms_app.assignment_submissions.file_mime_type),
      file_data = COALESCE(EXCLUDED.file_data, lms_app.assignment_submissions.file_data),
      content = EXCLUDED.content,
      payload = EXCLUDED.payload,
      updated_at = NOW()`,
    [
      s.id,
      s.assignmentId,
      s.studentId,
      s.studentUserId || s.studentId,
      s.studentName || null,
      s.courseId || null,
      s.classId || null,
      s.status || 'submitted',
      s.grade ?? s.marksAwarded ?? null,
      s.marksAwarded ?? s.grade ?? null,
      s.letterGrade || null,
      s.feedbackComment || s.feedback || null,
      s.gradedBy || null,
      s.gradedById || null,
      s.gradedAt || null,
      s.submissionDate || new Date().toISOString(),
      s.fileName || null,
      s.fileMimeType || null,
      fileData || null,
      s.content || s.notes || null,
      JSON.stringify(cleanPayload),
    ]
  );
}

export async function getTeacherAvatarPg(teacherId: string): Promise<string | null> {
  const ready = await ensurePgSchema();
  if (!ready) return null;
  const pgPool = getPgPool();
  if (!pgPool) return null;
  const res = await pgPool.query(
    `SELECT avatar_data FROM lms_app.teachers WHERE id = $1`,
    [teacherId]
  );
  return res.rows[0]?.avatar_data || null;
}

export async function getSubmissionDocumentPg(submissionId: string): Promise<{
  fileName?: string;
  fileMimeType?: string;
  fileData?: string;
} | null> {
  const ready = await ensurePgSchema();
  if (!ready) return null;
  const pgPool = getPgPool();
  if (!pgPool) return null;
  const res = await pgPool.query(
    `SELECT file_name, file_mime_type, file_data FROM lms_app.assignment_submissions WHERE id = $1`,
    [submissionId]
  );
  if (!res.rows[0]) return null;
  return {
    fileName: res.rows[0].file_name || undefined,
    fileMimeType: res.rows[0].file_mime_type || undefined,
    fileData: res.rows[0].file_data || undefined,
  };
}
