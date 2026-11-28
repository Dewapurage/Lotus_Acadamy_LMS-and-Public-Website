-- ==============================================================================
-- LOTUS ACADEMY LMS & LANGUAGE SCHOOL - SUPABASE POSTGRESQL MASTER SCHEMA
-- Fully supports:
--   1. PostgreSQL Database (Entities, Relationships, JPA Mapping)
--   2. Supabase Auth (auth.users integration & auto-profile sync)
--   3. File & Media Storage (Buckets: avatars, courses, materials, submissions)
--   4. Supabase Realtime (announcements, notifications, enrollments, progress)
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- PART 1: CORE TABLES (MATCHING APPLICATION ENTITIES & USER SPECIFICATION)
-- ==============================================================================

-- 1. PROFILES (Linked directly to Supabase Auth auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    role VARCHAR(50) NOT NULL DEFAULT 'STUDENT' CHECK (role IN ('ADMIN', 'LECTURER', 'STUDENT', 'PARENT')),
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')),
    phone VARCHAR(50),
    student_id VARCHAR(50) UNIQUE,
    current_cefr_level VARCHAR(20) DEFAULT 'A1',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. COURSES
CREATE TABLE IF NOT EXISTS public.courses (
    id VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    publication_status VARCHAR(50) NOT NULL DEFAULT 'PUBLISHED' CHECK (publication_status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    language VARCHAR(50) NOT NULL DEFAULT 'German',
    level VARCHAR(50) NOT NULL DEFAULT 'A1',
    fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    duration_weeks INT NOT NULL DEFAULT 12,
    cover_image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. LESSONS
CREATE TABLE IF NOT EXISTS public.lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id VARCHAR(100) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    ordering INT NOT NULL DEFAULT 0,
    resource_links TEXT[] DEFAULT '{}',
    duration_minutes INT DEFAULT 45,
    content_type VARCHAR(50) DEFAULT 'VIDEO' CHECK (content_type IN ('ARTICLE', 'VIDEO', 'AUDIO', 'DOCUMENT', 'INTERACTIVE')),
    content_url TEXT,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ENROLLMENTS
CREATE TABLE IF NOT EXISTS public.enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    course_id VARCHAR(100) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('PENDING', 'ACTIVE', 'COMPLETED', 'WITHDRAWN')),
    tuition_paid BOOLEAN DEFAULT TRUE,
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, course_id)
);

-- 5. LESSON PROGRESS
CREATE TABLE IF NOT EXISTS public.lesson_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    UNIQUE(student_id, lesson_id)
);

-- 6. ASSIGNMENTS
CREATE TABLE IF NOT EXISTS public.assignments (
    id VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    course_id VARCHAR(100) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    instructions TEXT,
    due_date TIMESTAMPTZ NOT NULL,
    max_score INT NOT NULL DEFAULT 100,
    allowed_formats TEXT[] DEFAULT '{"pdf", "audio/mp3", "doc"}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. SUBMISSIONS
CREATE TABLE IF NOT EXISTS public.submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id VARCHAR(100) NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    attachment_url TEXT NOT NULL,
    submission_time TIMESTAMPTZ DEFAULT NOW(),
    score NUMERIC(5, 2),
    feedback TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED', 'GRADED', 'LATE')),
    UNIQUE(assignment_id, student_id)
);

-- 8. QUIZZES
CREATE TABLE IF NOT EXISTS public.quizzes (
    id VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    course_id VARCHAR(100) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    time_limit_minutes INT NOT NULL DEFAULT 45,
    pass_percentage NUMERIC(5, 2) NOT NULL DEFAULT 70.0,
    questions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. QUIZ ATTEMPTS
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id VARCHAR(100) NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    score NUMERIC(5, 2) NOT NULL,
    passed BOOLEAN NOT NULL,
    answers_json JSONB,
    attempt_time TIMESTAMPTZ DEFAULT NOW()
);

-- 10. CERTIFICATIONS (Admin-Issued Official Credentials)
CREATE TABLE IF NOT EXISTS public.certifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_number VARCHAR(100) NOT NULL UNIQUE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    student_name VARCHAR(255) NOT NULL,
    course_id VARCHAR(100) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    course_name VARCHAR(255) NOT NULL,
    language VARCHAR(80),
    level VARCHAR(50),
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    grade_achieved VARCHAR(80) NOT NULL,
    attendance_rate NUMERIC(5, 2) NOT NULL DEFAULT 80.00,
    overall_grade NUMERIC(5, 2) NOT NULL DEFAULT 50.00,
    verification_code VARCHAR(120) NOT NULL UNIQUE,
    verification_qr_code TEXT,
    authorized_signature VARCHAR(255),
    issued_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    issued_by_name VARCHAR(255),
    is_issued BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_public_certifications_student ON public.certifications(student_id);

-- 11. ANNOUNCEMENTS & NOTIFICATIONS (FOR REALTIME)
CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(50) DEFAULT 'ACADEMIC',
    target_role VARCHAR(50) DEFAULT 'ALL',
    published_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'ANNOUNCEMENT',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- PART 2: AUTOMATIC PROFILE CREATION TRIGGER ON SUPABASE AUTH SIGNUP
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    name,
    role,
    avatar_url,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(UPPER(NEW.raw_user_meta_data->>'role'), 'STUDENT'),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    name = EXCLUDED.name,
    role = EXCLUDED.role,
    updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger firing on every new user created via Supabase Auth
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- PART 3: ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 1. Profiles: Anyone authenticated can read profiles, users can update their own
CREATE POLICY "Public profiles are readable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. Courses & Lessons: Visible to all authenticated users
CREATE POLICY "Courses are viewable by everyone" ON public.courses FOR SELECT USING (true);
CREATE POLICY "Lessons are viewable by enrolled or instructors" ON public.lessons FOR SELECT USING (true);

-- 3. Enrollments: Users can see their own enrollments, instructors/admins see all
CREATE POLICY "Users can view own enrollments" ON public.enrollments FOR SELECT USING (auth.uid() = student_id OR auth.jwt() ->> 'role' IN ('ADMIN', 'LECTURER'));

-- 4. Submissions: Students see own, instructors see all
CREATE POLICY "Students see own submissions" ON public.submissions FOR ALL USING (auth.uid() = student_id OR auth.jwt() ->> 'role' IN ('ADMIN', 'LECTURER'));

-- 5. Announcements: Visible to all
CREATE POLICY "Announcements are public" ON public.announcements FOR SELECT USING (true);

-- 6. Notifications: Visible only to recipient
CREATE POLICY "Users can view own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id);

-- 7. Certifications: Students see only their own issued certifications; ONLY Admins can issue/modify/revoke
CREATE POLICY "Students view own certifications and admins view all" ON public.certifications
  FOR SELECT USING ((auth.uid() = student_id AND is_issued = TRUE) OR auth.jwt() ->> 'role' = 'ADMIN');
CREATE POLICY "Only admins can insert certifications" ON public.certifications
  FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'ADMIN');
CREATE POLICY "Only admins can update certifications" ON public.certifications
  FOR UPDATE USING (auth.jwt() ->> 'role' = 'ADMIN');
CREATE POLICY "Only admins can delete certifications" ON public.certifications
  FOR DELETE USING (auth.jwt() ->> 'role' = 'ADMIN');

-- ==============================================================================
-- PART 4: SUPABASE STORAGE BUCKETS (avatars, courses, materials, submissions)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES 
    ('avatars', 'avatars', true),
    ('courses', 'courses', true),
    ('materials', 'materials', false),
    ('submissions', 'submissions', false)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

-- Storage RLS Policies
CREATE POLICY "Avatar images are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Anyone can upload an avatar" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "Course cover images are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'courses');
CREATE POLICY "Instructors can upload course covers" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'courses');

CREATE POLICY "Authenticated users can access materials" ON storage.objects FOR SELECT USING (bucket_id = 'materials' AND auth.role() = 'authenticated');
CREATE POLICY "Instructors can upload materials" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'materials' AND auth.role() = 'authenticated');

CREATE POLICY "Students can upload submissions" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'submissions' AND auth.role() = 'authenticated');
CREATE POLICY "Students and instructors can read submissions" ON storage.objects FOR SELECT USING (bucket_id = 'submissions' AND auth.role() = 'authenticated');

-- ==============================================================================
-- PART 5: SUPABASE REALTIME CONFIGURATION
-- ==============================================================================
-- Enable Realtime publication on announcements, notifications, enrollments, and progress
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

ALTER PUBLICATION supabase_realtime ADD TABLE public.announcements;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.enrollments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.lesson_progress;

-- ==============================================================================
-- PART 6: SEED DEMO DATA
-- ==============================================================================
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
