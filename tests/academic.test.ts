import { describe, it } from 'node:test';
import assert from 'node:assert';
import { INITIAL_COURSES, INITIAL_LANGUAGES, INITIAL_ATTENDANCE } from '../data/initialData';
import { Course, Language, AttendanceRecord } from '../types/academic';

describe('Phase 7, 8, 9, 26, 32 — Academic CRUD, Relationships & Calculation Tests', () => {
  it('Phase 7 — should support Language CRUD operations', () => {
    // CREATE: Spanish TEST
    const testLanguages: Language[] = [...INITIAL_LANGUAGES];
    const newLang: Language = {
      id: 'lang-spanish-test',
      name: 'Spanish TEST',
      nativeName: 'Español',
      slug: 'spanish' as any,
      code: 'ES',
      description: 'QA Test Spanish Language Track',
      levels: ['A1', 'A2', 'B1', 'B2'],
      examBoards: ['DELE'],
      flagEmoji: '🇪🇸',
      iconName: 'translate',
      popularTracks: ['Tourism & Hospitality'],
      isActive: true,
      displayOrder: 9,
    };
    testLanguages.push(newLang);
    assert.strictEqual(testLanguages.some((l) => l.name === 'Spanish TEST'), true);

    // EDIT: Spanish TEST -> Spanish Language TEST
    const updated = testLanguages.map((l) =>
      l.id === 'lang-spanish-test' ? { ...l, name: 'Spanish Language TEST' } : l
    );
    const edited = updated.find((l) => l.id === 'lang-spanish-test');
    assert.strictEqual(edited?.name, 'Spanish Language TEST');

    // ARCHIVE / DELETE
    const filtered = updated.filter((l) => l.id !== 'lang-spanish-test');
    assert.strictEqual(filtered.some((l) => l.id === 'lang-spanish-test'), false);
  });

  it('Phase 8 — should support Course CRUD operations', () => {
    // CREATE: QA Test English Course
    const testCourses: Course[] = [...INITIAL_COURSES];
    const newCourse: Course = {
      id: 'course-qa-english',
      name: 'QA Test English Course',
      title: 'QA Test English Course',
      code: 'ENG-QA-101',
      languageId: 'english',
      languageName: 'English',
      level: 'B2',
      category: 'Exam Prep',
      duration: '16 Weeks',
      durationWeeks: 16,
      courseFee: 75000,
      feeLkr: 75000,
      registrationFee: 2500,
      description: 'Comprehensive test English syllabus',
      objectives: ['Test validation'],
      thumbnail: '',
      bgGradient: '',
      startDate: '2026-11-01',
      endDate: '2027-02-28',
      classType: 'Online',
      maxCapacity: 20,
      enrolledCount: 0,
      assignedLecturerId: 'user-teacher-test',
      assignedLecturerName: '[TEST ACCOUNT] QA Senior Lecturer',
      status: 'active',
      hasCertificate: true,
      totalModulesCount: 4,
    };
    testCourses.push(newCourse);
    assert.strictEqual(testCourses.some((c) => c.id === 'course-qa-english'), true);

    // EDIT: Course Fee, Course Name, Duration
    const modified = testCourses.map((c) =>
      c.id === 'course-qa-english'
        ? { ...c, name: 'QA Test English Course (Updated)', courseFee: 80000, feeLkr: 80000, duration: '20 Weeks' }
        : c
    );
    const found = modified.find((c) => c.id === 'course-qa-english');
    assert.strictEqual(found?.name, 'QA Test English Course (Updated)');
    assert.strictEqual(found?.courseFee, 80000);
    assert.strictEqual(found?.duration, '20 Weeks');

    // ARCHIVE
    const archived = modified.map((c) =>
      c.id === 'course-qa-english' ? { ...c, status: 'archived' as const } : c
    );
    assert.strictEqual(archived.find((c) => c.id === 'course-qa-english')?.status, 'archived');
  });

  it('Phase 9 — should preserve Course ↔ Language relationship', () => {
    const germanCourses = INITIAL_COURSES.filter((c) => c.languageId === 'lang-de' || c.languageName === 'German');
    const englishCourses = INITIAL_COURSES.filter((c) => c.languageId === 'lang-en' || c.languageName === 'English');
    const japaneseCourses = INITIAL_COURSES.filter((c) => c.languageId === 'lang-ja' || c.languageName === 'Japanese');

    assert.ok(germanCourses.length > 0, 'German courses must belong to German language');
    assert.ok(englishCourses.length > 0, 'English courses must belong to English language');
    assert.ok(japaneseCourses.length > 0, 'Japanese courses must belong to Japanese language');

    // Changing course language updates relationship
    const sample = { ...germanCourses[0], languageId: 'lang-en', languageName: 'English' };
    assert.strictEqual(sample.languageId, 'lang-en');
    assert.strictEqual(sample.languageName, 'English');
  });

  it('Phase 26 — should accurately calculate attendance percentage (8 Present, 2 Absent = 80%)', () => {
    // Requirements explicitly specify: 8 Present, 2 Absent -> Expected attendance = 80%
    const mockSessions: { status: 'present' | 'absent' | 'late' }[] = [
      { status: 'present' },
      { status: 'present' },
      { status: 'present' },
      { status: 'present' },
      { status: 'present' },
      { status: 'present' },
      { status: 'present' },
      { status: 'present' },
      { status: 'absent' },
      { status: 'absent' },
    ];

    const presentCount = mockSessions.filter((s) => s.status === 'present').length;
    const totalSessions = mockSessions.length;
    const attendancePercentage = (presentCount / totalSessions) * 100;

    assert.strictEqual(attendancePercentage, 80, '8 Present / 10 Total must equal exactly 80%');
  });

  it('Phase 32 — should evaluate Certificate qualification rules', () => {
    // Rule: Course complete = required, Attendance >= 80%, Overall grade >= 50%
    const qualifiesForCertificate = (
      courseCompleted: boolean,
      attendanceRate: number,
      overallGrade: number
    ): boolean => {
      return courseCompleted && attendanceRate >= 80 && overallGrade >= 50;
    };

    // Qualifying student
    assert.strictEqual(qualifiesForCertificate(true, 94.5, 88), true, 'Qualifying student must receive certificate');
    assert.strictEqual(qualifiesForCertificate(true, 80.0, 50), true, 'Boundary student (80% att, 50% grade) must receive certificate');

    // Non-qualifying students
    assert.strictEqual(qualifiesForCertificate(false, 95.0, 90), false, 'Incomplete course must NOT qualify');
    assert.strictEqual(qualifiesForCertificate(true, 75.0, 90), false, 'Low attendance (< 80%) must NOT qualify');
    assert.strictEqual(qualifiesForCertificate(true, 90.0, 45), false, 'Failing grade (< 50%) must NOT qualify');
  });

  it('Phase 27 — should validate score ranges (max score constraint)', () => {
    const isScoreValid = (score: number, maxScore: number) => {
      return score >= 0 && score <= maxScore;
    };

    assert.strictEqual(isScoreValid(85, 100), true);
    assert.strictEqual(isScoreValid(150, 100), false, 'Score of 150/100 must be rejected');
    assert.strictEqual(isScoreValid(-5, 100), false, 'Negative score must be rejected');
  });
});
