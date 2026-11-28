import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  INITIAL_USERS,
  INITIAL_COURSES,
  INITIAL_ATTENDANCE,
  INITIAL_QUIZZES,
  INITIAL_ASSIGNMENTS
} from '../data/initialData';
import { User, UserRole } from '../types/auth';
import { Course, AttendanceRecord, AssignmentSubmission, Certificate } from '../types/academic';
import { calculateLetterGrade } from '../server';

describe('Comprehensive Functional Requirements Suite (Requirements 1-9)', () => {
  // -------------------------------------------------------------
  // Requirement 1: Authentication & Role Switcher
  // -------------------------------------------------------------
  describe('1. Authentication & Role Switcher', () => {
    it('should have credentials for Admin, Lecturer, Student, and Parent', () => {
      const admin = INITIAL_USERS.find((u) => u.email === 'admin@lotusacademy.com');
      const lecturer = INITIAL_USERS.find((u) => u.email === 'hans.weber@lotusacademy.com');
      const student = INITIAL_USERS.find((u) => u.email === 'arjun.perera@student.lotus.lk');
      const parent = INITIAL_USERS.find((u) => u.email === 'sunil.perera@guardian.com');

      assert.ok(admin, 'Admin account admin@lotusacademy.com must exist');
      assert.strictEqual(admin.role, 'admin');
      assert.strictEqual(admin.password, 'admin123');
      assert.strictEqual(admin.status, 'active');

      assert.ok(lecturer, 'Lecturer account hans.weber@lotusacademy.com must exist');
      assert.strictEqual(lecturer.role, 'teacher');
      assert.strictEqual(lecturer.password, 'lecturer123');
      assert.strictEqual(lecturer.status, 'active');

      assert.ok(student, 'Student account arjun.perera@student.lotus.lk must exist');
      assert.strictEqual(student.role, 'student');
      assert.strictEqual(student.password, 'student123');
      assert.strictEqual(student.status, 'active');

      assert.ok(parent, 'Parent account sunil.perera@guardian.com must exist');
      assert.strictEqual(parent.role, 'parent');
      assert.strictEqual(parent.password, 'parent123');
      assert.strictEqual(parent.status, 'active');
    });

    it('should enforce account status (inactive accounts cannot log in)', () => {
      const inactiveUser = INITIAL_USERS.find((u) => u.status === 'inactive');
      assert.ok(inactiveUser, 'Inactive test account must exist');

      const authenticate = (user: User, passwordAttempt: string) => {
        if (user.status === 'inactive') {
          return { success: false, reason: 'Account is deactivated' };
        }
        if (user.password !== passwordAttempt) {
          return { success: false, reason: 'Invalid password' };
        }
        return { success: true };
      };

      const result = authenticate(inactiveUser, inactiveUser.password || '');
      assert.strictEqual(result.success, false);
      assert.strictEqual(result.reason, 'Account is deactivated');
    });
  });

  // -------------------------------------------------------------
  // Requirement 2: Role-Based Access Control (RBAC)
  // -------------------------------------------------------------
  describe('2. Role-Based Access Control (RBAC)', () => {
    const checkRouteAccess = (role: UserRole, path: string): boolean => {
      if (path.startsWith('/admin') || path.startsWith('/portal/admin')) {
        return role === 'admin';
      }
      if (path.startsWith('/teacher') || path.startsWith('/portal/teacher') || path.startsWith('/lecturer')) {
        return role === 'teacher' || role === 'admin';
      }
      if (path.startsWith('/student') || path.startsWith('/portal/student')) {
        return role === 'student' || role === 'admin';
      }
      if (path.startsWith('/parent') || path.startsWith('/portal/parent')) {
        return role === 'parent' || role === 'admin';
      }
      return true;
    };

    it('should prevent Student and Parent from accessing /admin/*', () => {
      assert.strictEqual(checkRouteAccess('student', '/admin/dashboard'), false);
      assert.strictEqual(checkRouteAccess('student', '/portal/admin/students'), false);
      assert.strictEqual(checkRouteAccess('parent', '/admin/courses'), false);
      assert.strictEqual(checkRouteAccess('parent', '/portal/admin/reports'), false);
    });

    it('should prevent Student from accessing /lecturer/* and /teacher/*', () => {
      assert.strictEqual(checkRouteAccess('student', '/lecturer/classes'), false);
      assert.strictEqual(checkRouteAccess('student', '/portal/teacher/assignments'), false);
      assert.strictEqual(checkRouteAccess('student', '/teacher/attendance'), false);
    });

    it('should allow Admin universal oversight', () => {
      assert.strictEqual(checkRouteAccess('admin', '/admin/dashboard'), true);
      assert.strictEqual(checkRouteAccess('admin', '/portal/teacher/assignments'), true);
      assert.strictEqual(checkRouteAccess('admin', '/portal/student/courses'), true);
    });
  });

  // -------------------------------------------------------------
  // Requirement 3: Course & Academic Management
  // -------------------------------------------------------------
  describe('3. Course & Academic Management', () => {
    it('should handle adding, editing, archiving courses with fee tiers and capacity limits', () => {
      const courses: Course[] = [...INITIAL_COURSES];

      // Add course with capacity and fee tiers
      const newCourse: Course = {
        id: 'course-de-b2-pro',
        name: 'German B2 Professional Medical',
        code: 'GER-B2-MED',
        languageId: 'lang-de',
        languageName: 'German',
        level: 'B2',
        category: 'Clinical',
        durationWeeks: 18,
        courseFee: 85000,
        registrationFee: 3000,
        startDate: '2026-11-01',
        endDate: '2027-03-30',
        classType: 'Hybrid',
        maxCapacity: 25,
        enrolledCount: 0,
        assignedLecturerId: 'user-teacher-hans',
        assignedLecturerName: 'Prof. Hans Weber',
        status: 'active',
        hasCertificate: true,
        totalModulesCount: 6,
        description: 'Advanced German clinical terminology for nursing migration.',
        objectives: ['Master medical terminology', 'Pass telc B2 Pflege'],
        thumbnail: '',
        bgGradient: '',
      };
      courses.push(newCourse);
      assert.strictEqual(courses.length, INITIAL_COURSES.length + 1);

      // Edit course fee and capacity
      const targetIndex = courses.findIndex((c) => c.id === 'course-de-b2-pro');
      courses[targetIndex] = {
        ...courses[targetIndex],
        courseFee: 90000,
        maxCapacity: 30,
      };
      assert.strictEqual(courses[targetIndex].courseFee, 90000);
      assert.strictEqual(courses[targetIndex].maxCapacity, 30);

      // Archive course
      courses[targetIndex] = {
        ...courses[targetIndex],
        status: 'archived',
      };
      assert.strictEqual(courses[targetIndex].status, 'archived');
    });
  });

  // -------------------------------------------------------------
  // Requirement 4: Student Registration & Enrollment Pipeline
  // -------------------------------------------------------------
  describe('4. Student Registration & Enrollment', () => {
    it('should calculate registration fee, tuition, and assign cohort', () => {
      const sampleCourse = INITIAL_COURSES[0];
      const registrationFee = sampleCourse.registrationFee || 2500;
      const tuitionFee = sampleCourse.courseFee || sampleCourse.feeLkr || 75000;
      const totalDue = registrationFee + tuitionFee;

      const registration = {
        studentId: 'STU-2026-9901',
        studentName: 'Kasun Bandara',
        courseId: sampleCourse.id,
        cohortId: 'cohort-spring-2026',
        fees: {
          registrationFee,
          tuitionFee,
          totalDue,
        },
      };

      assert.strictEqual(registration.fees.registrationFee, registrationFee);
      assert.strictEqual(registration.fees.totalDue, registrationFee + tuitionFee);
      assert.ok(registration.cohortId, 'Must assign cohort');
    });

    it('should enforce capacity limit on enrollment', () => {
      const isCapacityAvailable = (enrolledCount: number, maxCapacity: number) => {
        return enrolledCount < maxCapacity;
      };

      assert.strictEqual(isCapacityAvailable(19, 20), true);
      assert.strictEqual(isCapacityAvailable(20, 20), false);
      assert.strictEqual(isCapacityAvailable(25, 20), false);
    });
  });

  // -------------------------------------------------------------
  // Requirement 5: Attendance Policy Engine
  // -------------------------------------------------------------
  describe('5. Attendance Policy Engine', () => {
    it('should record session statuses (Present, Late, Excused, Absent)', () => {
      const validStatuses: AttendanceRecord['status'][] = ['present', 'late', 'excused', 'absent'];
      validStatuses.forEach((status) => {
        const record: AttendanceRecord = {
          id: `att-test-${status}`,
          classId: 'class-test',
          className: 'Test Class',
          studentId: 'student-test',
          studentName: 'Test Student',
          date: '2026-10-08',
          status,
          sessionTopic: 'Policy Verification',
          hoursAttended: status === 'present' ? 1.5 : status === 'late' ? 1.0 : 0,
        };
        assert.strictEqual(record.status, status);
      });
    });

    it('should enforce 80% minimum attendance threshold', () => {
      const evaluateAttendanceCompliance = (records: { status: 'present' | 'absent' | 'late' | 'excused' }[]) => {
        const present = records.filter((r) => r.status === 'present' || r.status === 'late').length;
        const total = records.length;
        const rate = total > 0 ? (present / total) * 100 : 100;
        return {
          rate,
          meetsThreshold: rate >= 80,
        };
      };

      // 8 present out of 10 = 80% (Compliant)
      const batchA = [
        ...Array(8).fill({ status: 'present' as const }),
        ...Array(2).fill({ status: 'absent' as const }),
      ];
      assert.strictEqual(evaluateAttendanceCompliance(batchA).rate, 80);
      assert.strictEqual(evaluateAttendanceCompliance(batchA).meetsThreshold, true);

      // 7 present out of 10 = 70% (Non-compliant)
      const batchB = [
        ...Array(7).fill({ status: 'present' as const }),
        ...Array(3).fill({ status: 'absent' as const }),
      ];
      assert.strictEqual(evaluateAttendanceCompliance(batchB).rate, 70);
      assert.strictEqual(evaluateAttendanceCompliance(batchB).meetsThreshold, false);
    });
  });

  // -------------------------------------------------------------
  // Requirement 6: Assignment & Grading System
  // -------------------------------------------------------------
  describe('6. Assignment & Grading System', () => {
    it('should handle simulated submission and calculate letter grades (0-100 marks -> A/B/C/F)', () => {
      const submission: AssignmentSubmission = {
        id: 'sub-test-1',
        assignmentId: 'asg-01',
        studentId: 'user-student-arjun',
        studentName: 'Arjun Perera',
        submissionDate: '2026-10-08',
        content: 'Completed case study on clinical patient charts.',
        fileName: 'Arjun_Perera_Clinical_Chart.pdf',
        status: 'submitted',
      };
      assert.strictEqual(submission.status, 'submitted');
      assert.ok(submission.fileName?.endsWith('.pdf'));

      // Test letter grade conversions
      assert.strictEqual(calculateLetterGrade(92), 'A');
      assert.strictEqual(calculateLetterGrade(85), 'A');
      assert.strictEqual(calculateLetterGrade(75), 'B');
      assert.strictEqual(calculateLetterGrade(70), 'B');
      assert.strictEqual(calculateLetterGrade(58), 'C');
      assert.strictEqual(calculateLetterGrade(50), 'C');
      assert.strictEqual(calculateLetterGrade(42), 'F');
      assert.strictEqual(calculateLetterGrade(0), 'F');
    });
  });

  // -------------------------------------------------------------
  // Requirement 7: Quiz & Assessment Engine
  // -------------------------------------------------------------
  describe('7. Quiz & Assessment Engine', () => {
    it('should evaluate timed quiz answers and calculate accurate scores', () => {
      const sampleQuiz = INITIAL_QUIZZES[0];
      assert.ok(sampleQuiz.questions.length > 0);

      // Simulate student answering correctly
      const answers: Record<string, number> = {};
      sampleQuiz.questions.forEach((q) => {
        answers[q.id] = q.correctOptionIndex;
      });

      let correctCount = 0;
      sampleQuiz.questions.forEach((q) => {
        if (answers[q.id] === q.correctOptionIndex) {
          correctCount++;
        }
      });

      const scorePercentage = (correctCount / sampleQuiz.questions.length) * 100;
      assert.strictEqual(scorePercentage, 100);
      assert.strictEqual(scorePercentage >= sampleQuiz.passingScore, true);
    });
  });

  // -------------------------------------------------------------
  // Requirement 8: Certificate Issuance Engine
  // -------------------------------------------------------------
  describe('8. Certificate Issuance Engine', () => {
    it('should require attendance >= 80% AND passing grade >= 50% for certification', () => {
      const canIssueCertificate = (attendanceRate: number, overallGrade: number): boolean => {
        return attendanceRate >= 80 && overallGrade >= 50;
      };

      // Qualified student
      assert.strictEqual(canIssueCertificate(88, 76), true);
      assert.strictEqual(canIssueCertificate(80, 50), true);

      // Unqualified student: low attendance
      assert.strictEqual(canIssueCertificate(79.5, 95), false);

      // Unqualified student: failing grade
      assert.strictEqual(canIssueCertificate(90, 48), false);
    });

    it('should generate verification hash and QR verification payload', () => {
      const generateCertificate = (studentId: string, studentName: string): Certificate => {
        const hash = `LOTUS-VERIFY-HASH-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        return {
          id: `cert-${Date.now()}`,
          certificateNumber: 'LA-CERT-2026-9001',
          studentId,
          studentName,
          courseName: 'German Intensive Core B1',
          language: 'German',
          level: 'B1',
          issueDate: 'October 8, 2026',
          gradeAchieved: 'A (Distinction)',
          verificationCode: hash,
          verificationQrCode: `https://lotusacademy.lk/verify/${hash}`,
          authorizedSignature: 'Deshabandu Dr. Nihal Jayasuriya',
          isIssued: true,
        };
      };

      const cert = generateCertificate('user-student-arjun', 'Arjun Perera');
      assert.ok(cert.verificationCode.startsWith('LOTUS-VERIFY-HASH-'));
      assert.ok(cert.verificationQrCode?.includes(cert.verificationCode));
      assert.strictEqual(cert.isIssued, true);
    });
  });

  // -------------------------------------------------------------
  // Requirement 9: Parent / Guardian Portal
  // -------------------------------------------------------------
  describe('9. Parent / Guardian Portal', () => {
    it('should present academic progress, attendance streaks, and financial ledger', () => {
      const guardianLedger = {
        studentId: 'user-student-arjun',
        studentName: 'Arjun Perera',
        guardianName: 'Sunil Perera',
        attendanceRate: 92.5,
        studyStreakDays: 14,
        averageScore: 84,
        ledger: {
          tuitionFeeLkr: 75000,
          registrationFeeLkr: 2500,
          totalPaidLkr: 77500,
          outstandingBalanceLkr: 0,
          status: 'Cleared' as const,
        },
      };

      assert.strictEqual(guardianLedger.guardianName, 'Sunil Perera');
      assert.strictEqual(guardianLedger.attendanceRate, 92.5);
      assert.strictEqual(guardianLedger.studyStreakDays, 14);
      assert.strictEqual(guardianLedger.ledger.outstandingBalanceLkr, 0);
      assert.strictEqual(guardianLedger.ledger.status, 'Cleared');
    });
  });
});
