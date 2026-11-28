-- ==============================================================================
-- LOTUS ACADEMY LMS & LANGUAGE SCHOOL - UNIFIED POSTGRESQL SCHEMA (v1.0)
-- Compatible with:
--   1. Local PostgreSQL 17+ (Database: lotus_academy)
--   2. Production Managed PostgreSQL (Supabase, Neon, AWS RDS, Railway, Render)
--
-- Covers all 4 Spring Boot Microservice Schemas + Public Website Schema:
--   - identity_schema   (identity-user-service :8081)
--   - curriculum_schema (curriculum-class-service :8082)
--   - academic_schema   (academic-operations-service :8083)
--   - cms_schema        (communication-cms-service :8084)
--   - public            (Express public website & Supabase compatibility)
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create isolated domain schemas for Spring Boot microservices
CREATE SCHEMA IF NOT EXISTS identity_schema;
CREATE SCHEMA IF NOT EXISTS curriculum_schema;
CREATE SCHEMA IF NOT EXISTS academic_schema;
CREATE SCHEMA IF NOT EXISTS cms_schema;

-- ==============================================================================
-- 1. IDENTITY_SCHEMA (Modules 01 - 04: Users, Scholars, Lecturers)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS identity_schema.users (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supabase_auth_id UUID UNIQUE,
    email            VARCHAR(255) NOT NULL UNIQUE,
    personal_email   VARCHAR(255),
    name             VARCHAR(255) NOT NULL,
    phone            VARCHAR(255),
    role             VARCHAR(50)  NOT NULL CHECK (role IN ('ADMIN', 'LECTURER', 'STUDENT', 'PARENT')),
    status           VARCHAR(50)  NOT NULL DEFAULT 'ACTIVE',
    avatar_url       VARCHAR(255),
    created_at       TIMESTAMPTZ  DEFAULT NOW(),
    updated_at       TIMESTAMPTZ  DEFAULT NOW()
);

ALTER TABLE identity_schema.users ADD COLUMN IF NOT EXISTS personal_email VARCHAR(255);
CREATE UNIQUE INDEX IF NOT EXISTS idx_identity_users_email_lower ON identity_schema.users (LOWER(email));
CREATE UNIQUE INDEX IF NOT EXISTS idx_identity_users_personal_email_lower ON identity_schema.users (LOWER(personal_email)) WHERE personal_email IS NOT NULL AND personal_email <> '';

CREATE TABLE IF NOT EXISTS identity_schema.students (
    id                 UUID PRIMARY KEY REFERENCES identity_schema.users(id) ON DELETE CASCADE,
    student_id         VARCHAR(255) NOT NULL UNIQUE,
    first_name         VARCHAR(255) NOT NULL,
    last_name          VARCHAR(255) NOT NULL,
    nic_passport       VARCHAR(100),
    date_of_birth      DATE,
    address            VARCHAR(255),
    emergency_contact  VARCHAR(255),
    guardian_name      VARCHAR(255),
    guardian_phone     VARCHAR(255),
    guardian_email     VARCHAR(255),
    current_cefr_level VARCHAR(50) DEFAULT 'A1',
    created_at         TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE identity_schema.students ADD COLUMN IF NOT EXISTS nic_passport VARCHAR(100);
CREATE UNIQUE INDEX IF NOT EXISTS idx_identity_students_nic_upper ON identity_schema.students (UPPER(nic_passport)) WHERE nic_passport IS NOT NULL AND nic_passport <> '';

CREATE TABLE IF NOT EXISTS identity_schema.lecturers (
    id                   UUID PRIMARY KEY REFERENCES identity_schema.users(id) ON DELETE CASCADE,
    title                VARCHAR(255) DEFAULT 'Lecturer',
    biography            TEXT,
    specialization       VARCHAR(255),
    accreditations       TEXT,
    pass_rate_percentage NUMERIC(38, 2) DEFAULT 98.00,
    hourly_rate          NUMERIC(38, 2),
    created_at           TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 2. CURRICULUM_SCHEMA (Modules 05 - 08: Languages, Courses, Modules, Classes)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS curriculum_schema.languages (
    id          VARCHAR(50)  PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    code        VARCHAR(10)  NOT NULL UNIQUE,
    flag_emoji  VARCHAR(10),
    description TEXT,
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS curriculum_schema.courses (
    id             VARCHAR(100) PRIMARY KEY,
    language_id    VARCHAR(50)  NOT NULL,
    name           VARCHAR(255) NOT NULL,
    level          VARCHAR(50)  NOT NULL,
    description    TEXT,
    duration_weeks INTEGER,
    fee_amount     NUMERIC(10, 2),
    syllabus       TEXT,
    prerequisites  TEXT,
    thumbnail_url  TEXT,
    is_active      BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMPTZ  DEFAULT NOW(),
    updated_at     TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS curriculum_schema.course_modules (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id   VARCHAR(100) NOT NULL,
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    order_index INTEGER      NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS curriculum_schema.lessons (
    id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id        UUID         NOT NULL,
    title            VARCHAR(255) NOT NULL,
    order_index      INTEGER      NOT NULL DEFAULT 0,
    content_type     VARCHAR(50)  NOT NULL DEFAULT 'ARTICLE',
    content_url      TEXT,
    duration_minutes INTEGER      DEFAULT 45,
    is_published     BOOLEAN      DEFAULT TRUE,
    created_at       TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS curriculum_schema.classes (
    id          VARCHAR(100) PRIMARY KEY,
    course_id   VARCHAR(100) NOT NULL,
    lecturer_id UUID         NOT NULL,
    name        VARCHAR(255) NOT NULL,
    capacity    INTEGER      NOT NULL DEFAULT 15,
    study_mode  VARCHAR(50)  NOT NULL DEFAULT 'PHYSICAL' CHECK (study_mode IN ('PHYSICAL', 'ONLINE', 'HYBRID')),
    start_date  DATE         NOT NULL,
    end_date    DATE         NOT NULL,
    status      VARCHAR(50)  NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    created_at  TIMESTAMPTZ  DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  DEFAULT NOW()
);

-- ==============================================================================
-- 3. ACADEMIC_SCHEMA (Modules 09 - 15, 18: Enrollments, Timetable, Grades, Certs)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS academic_schema.enrollments (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id   UUID         NOT NULL,
    class_id     VARCHAR(100) NOT NULL,
    status       VARCHAR(50)  NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'WAITLISTED', 'ACTIVE', 'COMPLETED', 'WITHDRAWN')),
    enrolled_at  TIMESTAMPTZ  DEFAULT NOW(),
    tuition_paid BOOLEAN      DEFAULT FALSE,
    notes        TEXT,
    UNIQUE (student_id, class_id)
);

CREATE TABLE IF NOT EXISTS academic_schema.timetable_sessions (
    id                  VARCHAR(100) PRIMARY KEY,
    class_id            VARCHAR(100) NOT NULL,
    lecturer_id         UUID         NOT NULL,
    title               VARCHAR(255) NOT NULL,
    session_date        DATE         NOT NULL,
    start_time          TIME         NOT NULL,
    end_time            TIME         NOT NULL,
    timezone            VARCHAR(50)  DEFAULT 'Asia/Colombo',
    study_mode          VARCHAR(50)  DEFAULT 'PHYSICAL' CHECK (study_mode IN ('PHYSICAL', 'ONLINE', 'HYBRID')),
    room_or_link        VARCHAR(255) NOT NULL,
    is_cancelled        BOOLEAN      DEFAULT FALSE,
    cancellation_reason TEXT,
    created_at          TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_schema.learning_materials (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id       VARCHAR(100) NOT NULL,
    class_id        VARCHAR(100),
    title           VARCHAR(255) NOT NULL,
    material_type   VARCHAR(50)  NOT NULL,
    file_url        TEXT         NOT NULL,
    file_size_bytes BIGINT       DEFAULT 0,
    uploaded_by     UUID,
    uploaded_at     TIMESTAMPTZ  DEFAULT NOW(),
    is_archived     BOOLEAN      DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS academic_schema.assignments (
    id          VARCHAR(100) PRIMARY KEY,
    class_id    VARCHAR(100) NOT NULL,
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    deadline    TIMESTAMPTZ  NOT NULL,
    max_score   INTEGER      NOT NULL DEFAULT 100,
    created_at  TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_schema.assignment_submissions (
    id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id  VARCHAR(100) NOT NULL,
    student_id     UUID         NOT NULL,
    submission_url TEXT         NOT NULL,
    submitted_at   TIMESTAMPTZ  DEFAULT NOW(),
    score          NUMERIC(5, 2),
    feedback       TEXT,
    graded_by      UUID,
    graded_at      TIMESTAMPTZ,
    status         VARCHAR(50)  NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('PENDING', 'SUBMITTED', 'GRADED', 'LATE')),
    UNIQUE (assignment_id, student_id)
);

CREATE TABLE IF NOT EXISTS academic_schema.quizzes (
    id                 VARCHAR(100) PRIMARY KEY,
    course_id          VARCHAR(100) NOT NULL,
    class_id           VARCHAR(100),
    title              VARCHAR(255) NOT NULL,
    time_limit_minutes INTEGER      NOT NULL DEFAULT 45,
    pass_percentage    NUMERIC(5, 2) NOT NULL DEFAULT 70.00,
    questions_json     TEXT,
    is_published       BOOLEAN      DEFAULT TRUE,
    created_at         TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_schema.quiz_attempts (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id      VARCHAR(100) NOT NULL,
    student_id   UUID         NOT NULL,
    score        NUMERIC(5, 2) NOT NULL,
    passed       BOOLEAN      NOT NULL,
    answers_json TEXT,
    completed_at TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_schema.attendance_records (
    id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id       VARCHAR(100) NOT NULL,
    student_id       UUID         NOT NULL,
    status           VARCHAR(50)  NOT NULL DEFAULT 'PRESENT' CHECK (status IN ('PRESENT', 'LATE', 'ABSENT', 'EXCUSED')),
    marked_at        TIMESTAMPTZ  DEFAULT NOW(),
    marked_by        UUID,
    correction_notes TEXT,
    UNIQUE (session_id, student_id)
);

CREATE TABLE IF NOT EXISTS academic_schema.grade_progress (
    id                    UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id            UUID         NOT NULL,
    class_id              VARCHAR(100) NOT NULL,
    listening_score       NUMERIC(5, 2) DEFAULT 0,
    reading_score         NUMERIC(5, 2) DEFAULT 0,
    speaking_score        NUMERIC(5, 2) DEFAULT 0,
    writing_score         NUMERIC(5, 2) DEFAULT 0,
    overall_band          VARCHAR(20)  DEFAULT 'A1',
    attendance_percentage NUMERIC(5, 2) DEFAULT 0,
    lessons_completed     INTEGER      DEFAULT 0,
    total_lessons         INTEGER      DEFAULT 0,
    last_updated          TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (student_id, class_id)
);

CREATE TABLE IF NOT EXISTS academic_schema.certificates (
    id                UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_code  VARCHAR(100) NOT NULL UNIQUE,
    student_id        UUID         NOT NULL,
    course_id         VARCHAR(100) NOT NULL,
    class_id          VARCHAR(100),
    issue_date        DATE         NOT NULL DEFAULT CURRENT_DATE,
    grade_conferred   VARCHAR(50)  NOT NULL,
    attendance_rate   NUMERIC(5, 2) NOT NULL,
    verification_hash VARCHAR(255) NOT NULL UNIQUE,
    pdf_url           TEXT,
    approved_by       UUID,
    created_at        TIMESTAMPTZ  DEFAULT NOW()
);

-- ==============================================================================
-- 4. CMS_SCHEMA (Modules 16, 17, 19, 20: Announcements, Messaging, CMS)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS cms_schema.announcements (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    title        VARCHAR(255) NOT NULL,
    content      TEXT         NOT NULL,
    category     VARCHAR(50)  DEFAULT 'ACADEMIC',
    priority     VARCHAR(50)  DEFAULT 'NORMAL',
    author_id    UUID,
    target_role  VARCHAR(50)  DEFAULT 'ALL',
    published_at TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_schema.messages (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id    UUID         NOT NULL,
    recipient_id UUID,
    class_id     VARCHAR(100),
    subject      VARCHAR(255),
    content      TEXT         NOT NULL,
    sent_at      TIMESTAMPTZ  DEFAULT NOW(),
    is_read      BOOLEAN      DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS cms_schema.notifications (
    id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID         NOT NULL,
    title      VARCHAR(255) NOT NULL,
    message    TEXT         NOT NULL,
    type       VARCHAR(50)  NOT NULL,
    is_read    BOOLEAN      DEFAULT FALSE,
    action_url TEXT,
    created_at TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_schema.academy_settings (
    setting_key   VARCHAR(100) PRIMARY KEY,
    setting_value TEXT         NOT NULL,
    updated_at    TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_schema.gallery_items (
    id            VARCHAR(100) PRIMARY KEY,
    title         VARCHAR(255) NOT NULL,
    category      VARCHAR(50)  NOT NULL DEFAULT 'Academy',
    image_url     TEXT         NOT NULL,
    photos        JSONB        DEFAULT '[]'::jsonb,
    event_date    VARCHAR(100),
    description   TEXT,
    display_order INTEGER      DEFAULT 0,
    is_active     BOOLEAN      DEFAULT TRUE,
    created_at    TIMESTAMPTZ  DEFAULT NOW()
);

ALTER TABLE cms_schema.gallery_items ADD COLUMN IF NOT EXISTS photos JSONB DEFAULT '[]'::jsonb;
ALTER TABLE cms_schema.gallery_items ADD COLUMN IF NOT EXISTS event_date VARCHAR(100);

-- ==============================================================================
-- 5. PUBLIC SCHEMA (Standard PostgreSQL Mirror of supabase/schema.sql Tables)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email              VARCHAR(255) NOT NULL UNIQUE,
    name               VARCHAR(255) NOT NULL,
    avatar_url         TEXT,
    role               VARCHAR(50)  NOT NULL DEFAULT 'STUDENT' CHECK (role IN ('ADMIN', 'LECTURER', 'STUDENT', 'PARENT')),
    status             VARCHAR(50)  NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')),
    phone              VARCHAR(50),
    student_id         VARCHAR(50)  UNIQUE,
    current_cefr_level VARCHAR(20)  DEFAULT 'A1',
    created_at         TIMESTAMPTZ  DEFAULT NOW(),
    updated_at         TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.courses (
    id                 VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title              VARCHAR(255) NOT NULL,
    description        TEXT,
    instructor_id      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    publication_status VARCHAR(50)  NOT NULL DEFAULT 'PUBLISHED' CHECK (publication_status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    language           VARCHAR(50)  NOT NULL DEFAULT 'German',
    level              VARCHAR(50)  NOT NULL DEFAULT 'A1',
    fee                NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    duration_weeks     INT          NOT NULL DEFAULT 12,
    cover_image_url    TEXT,
    created_at         TIMESTAMPTZ  DEFAULT NOW(),
    updated_at         TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lessons (
    id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id        VARCHAR(100) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    title            VARCHAR(255) NOT NULL,
    ordering         INT          NOT NULL DEFAULT 0,
    resource_links   TEXT[]       DEFAULT '{}',
    duration_minutes INT          DEFAULT 45,
    content_type     VARCHAR(50)  DEFAULT 'VIDEO' CHECK (content_type IN ('ARTICLE', 'VIDEO', 'AUDIO', 'DOCUMENT', 'INTERACTIVE')),
    content_url      TEXT,
    is_published     BOOLEAN      DEFAULT TRUE,
    created_at       TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.enrollments (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id   UUID         NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    course_id    VARCHAR(100) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    status       VARCHAR(50)  NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('PENDING', 'ACTIVE', 'COMPLETED', 'WITHDRAWN')),
    tuition_paid BOOLEAN      DEFAULT TRUE,
    enrolled_at  TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (student_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.lesson_progress (
    id           UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id   UUID    NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    lesson_id    UUID    NOT NULL REFERENCES public.lessons(id)  ON DELETE CASCADE,
    completed    BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    UNIQUE (student_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS public.assignments (
    id              VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    course_id       VARCHAR(100) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    instructions    TEXT,
    due_date        TIMESTAMPTZ  NOT NULL,
    max_score       INT          NOT NULL DEFAULT 100,
    allowed_formats TEXT[]       DEFAULT '{"pdf", "audio/mp3", "doc"}',
    created_at      TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.submissions (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id   VARCHAR(100) NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
    student_id      UUID         NOT NULL REFERENCES public.profiles(id)    ON DELETE CASCADE,
    attachment_url  TEXT         NOT NULL,
    submission_time TIMESTAMPTZ  DEFAULT NOW(),
    score           NUMERIC(5, 2),
    feedback        TEXT,
    status          VARCHAR(50)  NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED', 'GRADED', 'LATE')),
    UNIQUE (assignment_id, student_id)
);

CREATE TABLE IF NOT EXISTS public.quizzes (
    id                 VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    course_id          VARCHAR(100) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    lesson_id          UUID         REFERENCES public.lessons(id) ON DELETE SET NULL,
    title              VARCHAR(255) NOT NULL,
    time_limit_minutes INT          NOT NULL DEFAULT 45,
    pass_percentage    NUMERIC(5, 2) NOT NULL DEFAULT 70.0,
    questions_json     JSONB        NOT NULL DEFAULT '[]'::jsonb,
    created_at         TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.quiz_attempts (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id      VARCHAR(100) NOT NULL REFERENCES public.quizzes(id)  ON DELETE CASCADE,
    student_id   UUID         NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    score        NUMERIC(5, 2) NOT NULL,
    passed       BOOLEAN      NOT NULL,
    answers_json JSONB,
    attempt_time TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.certifications (
    id                   UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_number   VARCHAR(100) NOT NULL UNIQUE,
    student_id           UUID         NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    student_name         VARCHAR(255) NOT NULL,
    course_id            VARCHAR(100) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    course_name          VARCHAR(255) NOT NULL,
    language             VARCHAR(80),
    level                VARCHAR(50),
    issue_date           DATE         NOT NULL DEFAULT CURRENT_DATE,
    grade_achieved       VARCHAR(80)  NOT NULL,
    attendance_rate      NUMERIC(5, 2) NOT NULL DEFAULT 80.00,
    overall_grade        NUMERIC(5, 2) NOT NULL DEFAULT 50.00,
    verification_code    VARCHAR(120) NOT NULL UNIQUE,
    verification_qr_code TEXT,
    authorized_signature VARCHAR(255),
    issued_by            UUID         NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    issued_by_name       VARCHAR(255),
    is_issued            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at           TIMESTAMPTZ  DEFAULT NOW(),
    updated_at           TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.announcements (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    title        VARCHAR(255) NOT NULL,
    content      TEXT         NOT NULL,
    category     VARCHAR(50)  DEFAULT 'ACADEMIC',
    target_role  VARCHAR(50)  DEFAULT 'ALL',
    published_at TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
    id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID         NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title      VARCHAR(255) NOT NULL,
    message    TEXT         NOT NULL,
    type       VARCHAR(50)  NOT NULL DEFAULT 'ANNOUNCEMENT',
    is_read    BOOLEAN      DEFAULT FALSE,
    created_at TIMESTAMPTZ  DEFAULT NOW()
);

-- ==============================================================================
-- 6. HELPFUL INDEXES
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_curriculum_courses_lang ON curriculum_schema.courses(language_id);
CREATE INDEX IF NOT EXISTS idx_curriculum_classes_course ON curriculum_schema.classes(course_id);
CREATE INDEX IF NOT EXISTS idx_academic_enrollments_student ON academic_schema.enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_academic_attendance_student ON academic_schema.attendance_records(student_id);
CREATE INDEX IF NOT EXISTS idx_public_certifications_student ON public.certifications(student_id);
CREATE INDEX IF NOT EXISTS idx_cms_notifications_user ON cms_schema.notifications(user_id);

-- ==============================================================================
-- 7. INITIAL SEED DATA (Idempotent)
-- ==============================================================================
INSERT INTO curriculum_schema.languages (id, name, code, flag_emoji, description, is_active)
VALUES
    ('lang-de', 'German', 'DE', 'DE', 'Goethe-Institut aligned German language tracks (A1 - C1)', TRUE),
    ('lang-jp', 'Japanese', 'JP', 'JP', 'JLPT N5 - N2 Japanese & Kanji mastery tracks', TRUE),
    ('lang-fr', 'French', 'FR', 'FR', 'DELF / DALF diplomatic and professional French', TRUE),
    ('lang-en', 'English', 'EN', 'GB', 'IELTS Academic & Professional English pathways', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO curriculum_schema.courses (id, language_id, name, level, description, duration_weeks, fee_amount, is_active)
VALUES
    ('crs-german-a1', 'lang-de', 'German A1 - Foundation & Cultural Immersion', 'A1', 'Introductory German for academic and clinical mobility.', 12, 45000.00, TRUE),
    ('crs-german-b2', 'lang-de', 'German B2 - Clinical Medicine & Medical Terminology', 'B2', 'Advanced medical German for doctors, nurses, and healthcare practitioners.', 16, 85000.00, TRUE),
    ('crs-japanese-n5', 'lang-jp', 'Japanese N5 - Nihongo Intensive & Kanji Foundations', 'N5', 'Introductory Japanese covering Hiragana, Katakana, and basic Kanji.', 12, 48000.00, TRUE),
    ('crs-french-b1', 'lang-fr', 'French B1 - Diplomatic & Business Professional', 'B1', 'Intermediate professional French for European career pathways.', 14, 65000.00, TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO identity_schema.users (id, email, name, phone, role, status)
VALUES
    ('11111111-1111-1111-1111-111111111101', 'registrar@lotusacademy.lk', 'Deshabandu Dr. Nihal Jayasuriya', '+94 34 227 5188', 'ADMIN', 'ACTIVE'),
    ('11111111-1111-1111-1111-111111111102', 'klaus.weber@lotusacademy.lk', 'Prof. Klaus Weber', '+94 77 450 1122', 'LECTURER', 'ACTIVE'),
    ('11111111-1111-1111-1111-111111111103', 'arjun.perera@student.lotus.lk', 'Arjun Perera', '+94 71 890 3344', 'STUDENT', 'ACTIVE'),
    ('11111111-1111-1111-1111-111111111104', 'parent.perera@lotusacademy.lk', 'Rohan Perera', '+94 77 210 9988', 'PARENT', 'ACTIVE')
ON CONFLICT (email) DO NOTHING;

INSERT INTO identity_schema.lecturers (id, title, specialization, pass_rate_percentage)
VALUES
    ('11111111-1111-1111-1111-111111111102', 'Senior German Faculty', 'Goethe B2 Clinical & Academic German', 98.50)
ON CONFLICT (id) DO NOTHING;

INSERT INTO identity_schema.students (id, student_id, first_name, last_name, current_cefr_level)
VALUES
    ('11111111-1111-1111-1111-111111111103', 'STU-2026-0042', 'Arjun', 'Perera', 'B1')
ON CONFLICT (id) DO NOTHING;

INSERT INTO cms_schema.academy_settings (setting_key, setting_value)
VALUES
    ('academy_name', 'Lotus Academy LMS & Language School'),
    ('academy_address', 'No. 188, Welipenna Road, Aluthgama, Sri Lanka'),
    ('min_attendance_threshold', '80'),
    ('max_cohort_capacity', '15')
ON CONFLICT (setting_key) DO NOTHING;

INSERT INTO public.courses (id, title, description, publication_status, language, level, fee, duration_weeks)
VALUES
    ('crs-german-a1', 'German A1 - Foundation & Cultural Immersion', 'Introductory German for academic and clinical mobility.', 'PUBLISHED', 'German', 'A1', 45000.00, 12),
    ('crs-german-b2', 'German B2 - Clinical Medicine & Medical Terminology', 'Advanced medical German for doctors, nurses, and healthcare practitioners.', 'PUBLISHED', 'German', 'B2', 85000.00, 16),
    ('crs-japanese-n5', 'Japanese N5 - Nihongo Intensive & Kanji Foundations', 'Introductory Japanese covering Hiragana, Katakana, and basic Kanji.', 'PUBLISHED', 'Japanese', 'N5', 48000.00, 12),
    ('crs-french-b1', 'French B1 - Diplomatic & Business Professional', 'Intermediate professional French for European career pathways.', 'PUBLISHED', 'French', 'B1', 65000.00, 14)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.announcements (title, content, category, target_role)
VALUES
    ('Welcome to Spring Term 2026', 'Welcome to Lotus Academy! Live interactive lectures and clinical language workshops commence this Monday.', 'ACADEMIC', 'ALL'),
    ('Goethe-Zertifikat B2 Medical Mock Exam', 'Mock clinical dialogue exams for German B2 scholars are scheduled for Friday in Lab 2.', 'EVENT', 'STUDENT')
ON CONFLICT DO NOTHING;
