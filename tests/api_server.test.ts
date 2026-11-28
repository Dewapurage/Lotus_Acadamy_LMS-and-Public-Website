import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import http from 'http';
import { app, initDb } from '../server';

describe('Express REST API Endpoints Test Suite', () => {
  let server: http.Server;
  let baseUrl: string;

  before(async () => {
    const { saveDb } = await import('../server');
    const {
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
      INITIAL_AUDIT_LOGS
    } = await import('../data/initialData');

    saveDb({
      users: [...INITIAL_USERS],
      studentProfile: { ...INITIAL_STUDENT_PROFILE },
      languages: [...INITIAL_LANGUAGES],
      courses: JSON.parse(JSON.stringify(INITIAL_COURSES)),
      modules: JSON.parse(JSON.stringify(INITIAL_MODULES)),
      classes: JSON.parse(JSON.stringify(INITIAL_CLASSES)),
      schedule: [...INITIAL_SCHEDULE_EVENTS],
      assignments: [...INITIAL_ASSIGNMENTS],
      submissions: JSON.parse(JSON.stringify(INITIAL_SUBMISSIONS)),
      quizzes: [...INITIAL_QUIZZES],
      attendance: JSON.parse(JSON.stringify(INITIAL_ATTENDANCE)),
      certificates: [...INITIAL_CERTIFICATES],
      announcements: [...INITIAL_ANNOUNCEMENTS],
      siteSettings: { ...INITIAL_SITE_SETTINGS },
      pageBlocks: [...INITIAL_PAGE_BLOCKS],
      gallery: [...INITIAL_GALLERY],
      auditLogs: [...INITIAL_AUDIT_LOGS],
      registrations: [],
    });

    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const address = server.address() as { port: number };
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(() => {
    if (server) {
      server.close();
    }
  });

  it('GET /api/health should return ok status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.status, 'ok');
  });

  it('POST /api/auth/login should authenticate Admin (admin@lotusacademy.com)', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin@lotusacademy.com', password: 'admin123' }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.user.role, 'admin');
    assert.ok(data.token);
  });

  it('POST /api/auth/login should authenticate Lecturer (hans.weber@lotusacademy.com)', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'hans.weber@lotusacademy.com', password: 'lecturer123' }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.user.role, 'teacher');
  });

  it('POST /api/auth/login should authenticate Student (arjun.perera@student.lotus.lk)', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'arjun.perera@student.lotus.lk', password: 'student123' }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.user.role, 'student');
  });

  it('POST /api/auth/login should authenticate Parent (sunil.perera@guardian.com)', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'sunil.perera@guardian.com', password: 'parent123' }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.user.role, 'parent');
  });

  it('POST /api/auth/login should reject deactivated/inactive accounts with 403', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'inactive@lotusacademy.com', password: 'inactive123' }),
    });
    assert.strictEqual(res.status, 403);
    const data = await res.json();
    assert.ok(data.error.includes('deactivated'));
  });

  it('GET /api/courses and POST /api/courses should support course management', async () => {
    const listRes = await fetch(`${baseUrl}/api/courses`);
    assert.strictEqual(listRes.status, 200);
    const courses = await listRes.json();
    assert.ok(Array.isArray(courses) && courses.length > 0);

    const newCourseRes = await fetch(`${baseUrl}/api/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'French A1 Intensive',
        code: 'FRA-A1-101',
        languageId: 'french',
        level: 'A1',
        category: 'Flagship',
        courseFee: 65000,
        registrationFee: 2500,
        maxCapacity: 20,
        enrolledCount: 0,
        assignedLecturerId: 'user-teacher-hans',
        assignedLecturerName: 'Prof. Hans Weber',
        status: 'active',
      }),
    });
    assert.strictEqual(newCourseRes.status, 201);
    const created = await newCourseRes.json();
    assert.strictEqual(created.name, 'French A1 Intensive');
  });

  it('POST /api/registrations should require guardian details and calculate tuition when registering student', async () => {
    const unlinkedRes = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Unlinked Student Test',
        email: 'unlinked@student.lotus.lk',
        courseId: 'course-ger-grammar-06',
        cohortId: 'cohort-ger-morning-01',
      }),
    });
    assert.strictEqual(unlinkedRes.status, 400);

    const res = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Nimali Senanayake',
        email: 'nimali@student.lotus.lk',
        phone: '+94 77 123 9999',
        courseId: 'course-ger-grammar-06',
        cohortId: 'cohort-ger-morning-01',
        guardianName: 'Ranjith Senanayake',
        guardianEmail: 'ranjith.s@gmail.com',
        guardianPhone: '+94 71 222 8899',
        requireGuardian: true,
      }),
    });
    assert.strictEqual(res.status, 201);
    const reg = await res.json();
    assert.ok(reg.studentId);
    assert.ok(reg.guardianUserId);
    assert.ok(reg.fees.totalDue > 0);
  });

  it('POST /api/attendance and GET /api/attendance/summary/:id should enforce 80% policy', async () => {
    const studentId = 'test-attendance-student';
    // Record 8 present and 2 absent
    for (let i = 0; i < 8; i++) {
      await fetch(`${baseUrl}/api/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classId: 'test-class',
          studentId,
          status: 'present',
          sessionTopic: `Session ${i + 1}`,
        }),
      });
    }
    for (let i = 0; i < 2; i++) {
      await fetch(`${baseUrl}/api/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classId: 'test-class',
          studentId,
          status: 'absent',
          sessionTopic: `Session ${i + 9}`,
        }),
      });
    }

    const summaryRes = await fetch(`${baseUrl}/api/attendance/summary/${studentId}`);
    assert.strictEqual(summaryRes.status, 200);
    const summary = await summaryRes.json();
    assert.strictEqual(summary.attendancePercentage, 80);
    assert.strictEqual(summary.meetsEightyPercentThreshold, true);
  });

  it('POST /api/grades/submit and PUT /api/grades/:id should grade and assign letter grade', async () => {
    // Submit
    const submitRes = await fetch(`${baseUrl}/api/grades/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assignmentId: 'asg-01',
        studentId: 'user-student-arjun',
        studentName: 'Arjun Perera',
        content: 'Clinical essay answer',
        fileName: 'Arjun_Essay.pdf',
      }),
    });
    assert.strictEqual(submitRes.status, 201);
    const submission = await submitRes.json();

    // Grade with 88 marks -> should be 'A'
    const gradeRes = await fetch(`${baseUrl}/api/grades/${submission.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        marksAwarded: 88,
        feedbackComment: 'Excellent analysis of patient charts.',
        gradedBy: 'Prof. Hans Weber',
      }),
    });
    assert.strictEqual(gradeRes.status, 200);
    const graded = await gradeRes.json();
    assert.strictEqual(graded.marksAwarded, 88);
    assert.strictEqual(graded.letterGrade, 'A');
    assert.strictEqual(graded.status, 'graded');
  });

  it('POST /api/quizzes/:id/submit should evaluate answers and score accurately', async () => {
    const listRes = await fetch(`${baseUrl}/api/quizzes`);
    const quizzes = await listRes.json();
    const targetQuiz = quizzes[0];

    const answers: Record<string, number> = {};
    targetQuiz.questions.forEach((q: any) => {
      answers[q.id] = q.correctOptionIndex ?? 0;
    });

    const evalRes = await fetch(`${baseUrl}/api/quizzes/${targetQuiz.id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: 'user-student-arjun',
        answers,
      }),
    });
    assert.strictEqual(evalRes.status, 200);
    const result = await evalRes.json();
    assert.strictEqual(result.score, 100);
    assert.strictEqual(result.passed, true);
  });

  it('POST /api/certificates/validate-and-issue should require Admin role, validate >=80% att & >=50% grade, and isolate student views', async () => {
    // 1. Unauthenticated issuance must be denied (401)
    const unauthRes = await fetch(`${baseUrl}/api/certificates/validate-and-issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: 'user-student-arjun',
        studentName: 'Arjun Perera',
        courseName: 'German Intensive B2',
        attendanceRate: 92,
        overallGrade: 86,
      }),
    });
    assert.strictEqual(unauthRes.status, 401);

    // 2. Student cannot issue certificates (403)
    const stuLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'arjun.perera@student.lotus.lk', password: 'student123' }),
    });
    const stuToken = ((await stuLoginRes.json()) as any).token;

    const stuIssueRes = await fetch(`${baseUrl}/api/certificates/validate-and-issue`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${stuToken}`,
      },
      body: JSON.stringify({
        studentId: 'user-student-arjun',
        studentName: 'Arjun Perera',
        courseName: 'German Intensive B2',
        attendanceRate: 92,
        overallGrade: 86,
      }),
    });
    assert.strictEqual(stuIssueRes.status, 403);

    // Newly enrolled / uncertified student must have 0 certificates (no dummy data)
    const emptyCertRes = await fetch(`${baseUrl}/api/certificates`, {
      headers: { Authorization: `Bearer ${stuToken}` },
    });
    assert.strictEqual(emptyCertRes.status, 200);
    assert.deepStrictEqual(await emptyCertRes.json(), []);

    // 3. Admin login & validation rules
    const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin@lotusacademy.com', password: 'admin123' }),
    });
    const adminToken = ((await adminLoginRes.json()) as any).token;

    // Failing attendance (<80%)
    const failRes = await fetch(`${baseUrl}/api/certificates/validate-and-issue`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId: 'stu-fail',
        studentName: 'Fail Student',
        courseName: 'German B1',
        attendanceRate: 75,
        overallGrade: 85,
      }),
    });
    assert.strictEqual(failRes.status, 400);

    // Qualified student issued by Admin
    const passRes = await fetch(`${baseUrl}/api/certificates/validate-and-issue`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentId: 'user-student-arjun',
        studentName: 'Arjun Perera',
        courseName: 'German Intensive B2',
        language: 'German',
        level: 'B2',
        attendanceRate: 92,
        overallGrade: 86,
      }),
    });
    assert.strictEqual(passRes.status, 201);
    const cert = (await passRes.json()) as any;
    assert.ok(cert.verificationCode);
    assert.ok(cert.verificationQrCode);
    assert.strictEqual(cert.isIssued, true);
    assert.strictEqual(cert.issuedByRole, 'admin');

    // Arjun now sees his 1 issued certificate, while another student (Dinesh) sees 0
    const arjunCertsRes = await fetch(`${baseUrl}/api/certificates`, {
      headers: { Authorization: `Bearer ${stuToken}` },
    });
    const arjunCerts = (await arjunCertsRes.json()) as any[];
    assert.strictEqual(arjunCerts.length, 1);
    assert.strictEqual(arjunCerts[0].id, cert.id);

    const dineshLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'dinesh.silva@student.lotusacademy.lk', password: 'student123' }),
    });
    const dineshToken = ((await dineshLoginRes.json()) as any).token;
    const dineshCertsRes = await fetch(`${baseUrl}/api/certificates`, {
      headers: { Authorization: `Bearer ${dineshToken}` },
    });
    const dineshCerts = (await dineshCertsRes.json()) as any[];
    assert.strictEqual(dineshCerts.length, 0);
  });

  it('GET /api/parent/:studentId should return academic overview and ledger', async () => {
    const res = await fetch(`${baseUrl}/api/parent/user-student-arjun`);
    assert.strictEqual(res.status, 200);
    const data: any = await res.json();
    assert.ok(data.student);
    assert.ok(data.academicOverview);
    assert.ok(data.financialLedger);
    assert.strictEqual(data.financialLedger.paymentStatus, 'Cleared');
  });

  it('Batch materials, batch quiz creation, quiz persistence, and lecturer mark review should work end-to-end', async () => {
    const matRes = await fetch(`${baseUrl}/api/materials`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        classId: 'class-ger-core-01',
        courseId: 'course-ger-intensive',
        title: 'Batch A Grammar Deck',
        materialType: 'PDF',
        fileUrl: 'https://lotusacademy.lk/files/batch-a-deck.pdf',
      }),
    });
    assert.strictEqual(matRes.status, 201);

    const listMatRes = await fetch(`${baseUrl}/api/materials?classId=class-ger-core-01`);
    const mats: any = await listMatRes.json();
    assert.ok(mats.some((m: any) => m.title === 'Batch A Grammar Deck'));

    const quizRes = await fetch(`${baseUrl}/api/quizzes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        classId: 'class-ger-core-01',
        courseId: 'course-ger-intensive',
        title: 'Batch A Week 3 Quiz',
        timeLimitMinutes: 15,
        passingScore: 50,
        questions: [
          { id: 'bq1', prompt: 'Translate "Good morning"', options: ['Guten Morgen', 'Gute Nacht'], correctOptionIndex: 0 },
          { id: 'bq2', prompt: 'Article for Buch?', options: ['der', 'das'], correctOptionIndex: 1 },
        ],
      }),
    });
    assert.strictEqual(quizRes.status, 201);
    const createdQuiz: any = await quizRes.json();

    const attemptRes = await fetch(`${baseUrl}/api/quizzes/${createdQuiz.id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: 'user-student-arjun',
        studentName: 'Arjun Perera',
        answers: { bq1: 0, bq2: 0 },
      }),
    });
    assert.strictEqual(attemptRes.status, 200);
    const attempt: any = await attemptRes.json();
    assert.strictEqual(attempt.score, 50);

    const reviewRes = await fetch(`${baseUrl}/api/quiz-attempts/${attempt.id}/review`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        score: 75,
        lecturerFeedback: 'Partial credit granted for question 2.',
        reviewedBy: 'Prof. Hans Weber',
      }),
    });
    assert.strictEqual(reviewRes.status, 200);
    const reviewed: any = await reviewRes.json();
    assert.strictEqual(reviewed.score, 75);
    assert.strictEqual(reviewed.passed, true);
  });

  it('Linked Student + Guardian registration, personal email login, password change, and strict parent isolation should work', async () => {
    const regRes = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Arjuna Wijesinghe',
        email: 'arjuna@gmail.com',
        phone: '+94 77 555 1111',
        courseId: 'course-ger-intensive',
        cohortId: 'class-ger-core-01',
        guardianName: 'Sumith Wijesinghe',
        guardianEmail: 'sumith@gmail.com',
        guardianPhone: '+94 71 555 2222',
        requireGuardian: true,
      }),
    });
    assert.strictEqual(regRes.status, 201);
    const reg: any = await regRes.json();
    assert.ok(reg.studentCredentials?.tempPassword);
    assert.ok(reg.guardianCredentials?.tempPassword);
    assert.strictEqual(reg.emailDispatches.length, 2);

    // Login as guardian using personal email & temp password
    const gLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'sumith@gmail.com',
        password: reg.guardianCredentials.tempPassword,
      }),
    });
    assert.strictEqual(gLoginRes.status, 200);
    const gLogin: any = await gLoginRes.json();
    assert.strictEqual(gLogin.user.role, 'parent');
    assert.ok(gLogin.user.linkedStudentIds.includes(reg.studentUserId));

    // Change guardian password and verify new password works
    const pwRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: gLogin.user.id,
        currentPassword: reg.guardianCredentials.tempPassword,
        newPassword: 'NewSecurePassword99',
      }),
    });
    assert.strictEqual(pwRes.status, 200);

    const gLoginNewRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'sumith@gmail.com', password: 'NewSecurePassword99' }),
    });
    assert.strictEqual(gLoginNewRes.status, 200);

    // Strict parent ward overview shows ONLY Sumith's linked child Arjuna
    const wardRes = await fetch(`${baseUrl}/api/parent/ward/${gLogin.user.id}`);
    assert.strictEqual(wardRes.status, 200);
    const wardData: any = await wardRes.json();
    assert.strictEqual(wardData.linkedStudents.length, 1);
    assert.strictEqual(wardData.linkedStudents[0].student.email, 'arjuna@gmail.com');

    // Unlinked student request by Sumith must be denied (403)
    const unlinkedRes = await fetch(`${baseUrl}/api/parent/user-student-dinesh?parentId=${gLogin.user.id}`);
    assert.strictEqual(unlinkedRes.status, 403);
  });

  it('Every program should have scheduled batches with start dates, and public NIC/receipt application approval & rejection should email personal emails', async () => {
    const [coursesRes, classesRes] = await Promise.all([
      fetch(`${baseUrl}/api/courses`),
      fetch(`${baseUrl}/api/classes`),
    ]);
    const courses = (await coursesRes.json()) as any[];
    const classes = (await classesRes.json()) as any[];
    for (const c of courses) {
      const batches = classes.filter((cl) => cl.courseId === c.id);
      assert.ok(batches.length >= 2, `Expected at least 2 annual batches for ${c.id}, found ${batches.length}`);
      assert.ok(batches.every((b) => Boolean(b.startDate)), `Expected startDate on batches for ${c.id}`);
    }

    // 1. Submit pending public application with NIC and Payment Receipt
    const applyRes = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Kasun Rajapaksha',
        callingName: 'Kasun',
        nicPassport: '200145678912',
        personalEmail: 'kasun.personal@gmail.com',
        phone: '+94 77 444 5555',
        courseId: 'course-jpn-jlpt',
        cohortId: 'class-jpn-jlpt-01',
        guardianName: 'Nimal Rajapaksha',
        guardianEmail: 'nimal.guardian@gmail.com',
        guardianPhone: '+94 71 444 6666',
        paymentMethod: 'slip',
        bankSlipRef: 'BOC-2026-0091',
        nicDocumentName: 'kasun-nic.png',
        nicDocumentDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
        paymentReceiptName: 'kasun-slip.png',
        paymentReceiptDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
        requireGuardian: true,
        requiresAdminApproval: true,
      }),
    });
    assert.strictEqual(applyRes.status, 201);
    const pendingApp: any = await applyRes.json();
    assert.strictEqual(pendingApp.status, 'Pending');
    assert.strictEqual(pendingApp.nicDocumentName, 'kasun-nic.png');
    assert.strictEqual(pendingApp.paymentReceiptName, 'kasun-slip.png');
    assert.strictEqual(pendingApp.batchStartDate, '2026-03-02');

    // Pending student cannot log in yet
    const preApproveLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'kasun.personal@gmail.com', password: 'any' }),
    });
    assert.strictEqual(preApproveLogin.status, 404);

    // 2. Admin approves application -> creates system login email & sends credentials to personal emails
    const approveRes = await fetch(`${baseUrl}/api/registrations/${pendingApp.id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewedBy: 'Dr. Nihal Jayasuriya' }),
    });
    assert.strictEqual(approveRes.status, 200);
    const approved: any = await approveRes.json();
    assert.strictEqual(approved.status, 'Approved');
    assert.ok(approved.systemLoginEmail.endsWith('@student.lotusacademy.lk'));
    assert.ok(approved.guardianCredentials?.loginEmail.endsWith('@guardian.lotusacademy.lk'));
    assert.strictEqual(approved.emailDispatches[0].toEmail, 'kasun.personal@gmail.com');
    assert.ok(approved.emailDispatches[0].bodyPreview.includes('/login'));
    assert.strictEqual(approved.emailDispatches[1].toEmail, 'nimal.guardian@gmail.com');
    assert.ok(approved.emailDispatches[1].bodyPreview.includes('/login'));

    // Resend endpoint dispatches again to both student and guardian
    const resendApprovedRes = await fetch(`${baseUrl}/api/registrations/${pendingApp.id}/resend-email`, {
      method: 'POST',
    });
    assert.strictEqual(resendApprovedRes.status, 200);
    const resentApproved: any = await resendApprovedRes.json();
    assert.strictEqual(resentApproved.emailDispatches.length, 2);
    assert.strictEqual(resentApproved.emailDispatches[0].toEmail, 'kasun.personal@gmail.com');
    assert.strictEqual(resentApproved.emailDispatches[1].toEmail, 'nimal.guardian@gmail.com');

    // Login works with institutional LMS email + temp password
    const postApproveLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: approved.systemLoginEmail,
        password: approved.studentCredentials.tempPassword,
      }),
    });
    assert.strictEqual(postApproveLogin.status, 200);
    const loginBody: any = await postApproveLogin.json();
    assert.strictEqual(loginBody.user.personalEmail, 'kasun.personal@gmail.com');

    // 3. Submit another pending application & reject -> sends rejection email to personal email
    const apply2Res = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Dilani Fernando',
        nicPassport: '199911122233',
        personalEmail: 'dilani.f@gmail.com',
        phone: '+94 77 333 2222',
        courseId: 'course-eng-ielts',
        cohortId: 'class-eng-ielts-01',
        guardianName: 'Kamal Fernando',
        guardianEmail: 'kamal.f@gmail.com',
        guardianPhone: '+94 71 333 1111',
        nicDocumentName: 'blurry-nic.jpg',
        paymentReceiptName: 'receipt.jpg',
        requireGuardian: true,
        requiresAdminApproval: true,
      }),
    });
    assert.strictEqual(apply2Res.status, 201);
    const app2: any = await apply2Res.json();

    const rejectRes = await fetch(`${baseUrl}/api/registrations/${app2.id}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'NIC scan is blurry; please re-upload.' }),
    });
    assert.strictEqual(rejectRes.status, 200);
    const rejected: any = await rejectRes.json();
    assert.strictEqual(rejected.status, 'Rejected');
    assert.strictEqual(rejected.emailDispatches.length, 2);
    assert.strictEqual(rejected.emailDispatches[0].toEmail, 'dilani.f@gmail.com');
    assert.ok(rejected.emailDispatches[0].bodyPreview.includes('NIC scan is blurry'));
    assert.strictEqual(rejected.emailDispatches[1].toEmail, 'kamal.f@gmail.com');
    assert.ok(rejected.emailDispatches[1].bodyPreview.includes('NIC scan is blurry'));
    assert.ok(rejected.emailDispatches[1].bodyPreview.includes('Dilani Fernando'));
  });

  it('POST /api/registrations should block duplicate personalEmail and NIC (409) while allowing Rejected applicants to re-apply', async () => {
    const uniqueSuffix = Date.now();
    const studentEmail = `dup.check.${uniqueSuffix}@gmail.com`;
    const nicNumber = `200599${String(uniqueSuffix).slice(-6)}`;

    const pendingRes = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Tharindu Bandara',
        nicPassport: nicNumber,
        personalEmail: studentEmail,
        phone: '+94 77 111 2233',
        courseId: 'course-eng-ielts',
        guardianName: 'Sena Bandara',
        guardianEmail: `sena.bandara.${uniqueSuffix}@gmail.com`,
        requiresAdminApproval: true,
      }),
    });
    assert.strictEqual(pendingRes.status, 201);
    const created: any = await pendingRes.json();

    // Duplicate Pending email -> 409
    const dupPendingEmail = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Tharindu Bandara',
        nicPassport: `999999${String(uniqueSuffix).slice(-6)}`,
        personalEmail: studentEmail.toUpperCase(),
        courseId: 'course-eng-ielts',
        guardianName: 'Sena Bandara',
        guardianEmail: `other.guardian.${uniqueSuffix}@gmail.com`,
        requiresAdminApproval: true,
      }),
    });
    assert.strictEqual(dupPendingEmail.status, 409);

    // Approve first application -> provisions user + stores normalized nicPassport
    const approveRes = await fetch(`${baseUrl}/api/registrations/${created.id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewedBy: 'Registrar Test' }),
    });
    assert.strictEqual(approveRes.status, 200);
    const approved: any = await approveRes.json();

    // Duplicate NIC against enrolled student -> 409
    const dupNicRes = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Tharindu Copy',
        nicPassport: nicNumber,
        personalEmail: `another.${uniqueSuffix}@gmail.com`,
        courseId: 'course-eng-ielts',
        guardianName: 'Sena Bandara',
        guardianEmail: `another.g.${uniqueSuffix}@gmail.com`,
        requiresAdminApproval: true,
      }),
    });
    assert.strictEqual(dupNicRes.status, 409);
    const dupNicBody: any = await dupNicRes.json();
    assert.strictEqual(dupNicBody.code, 'DUPLICATE_NIC');

    // Rejected applicant (Dilani Fernando from previous test) CAN re-apply with corrected docs
    const reapplyRes = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Dilani Fernando',
        nicPassport: '199911122233',
        personalEmail: 'dilani.f@gmail.com',
        courseId: 'course-jpn-jlpt',
        guardianName: 'Kamal Fernando',
        guardianEmail: 'kamal.f@gmail.com',
        requiresAdminApproval: true,
      }),
    });
    assert.strictEqual(reapplyRes.status, 201);
    assert.ok(approved.systemLoginEmail);
  });

  it('POST /api/auth/forgot-password & /api/auth/reset-password should send OTP to personal email and reset login password', async () => {
    const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'kasun.personal@gmail.com' }),
    });
    assert.strictEqual(forgotRes.status, 200);
    const forgotBody: any = await forgotRes.json();
    assert.strictEqual(forgotBody.success, true);
    assert.ok(forgotBody.devCode && forgotBody.devCode.length === 6);
    assert.ok(forgotBody.loginEmail.endsWith('@student.lotusacademy.lk'));

    const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'kasun.personal@gmail.com',
        code: forgotBody.devCode,
        newPassword: 'UpdatedNewPassword2026!',
      }),
    });
    assert.strictEqual(resetRes.status, 200);
    const resetBody: any = await resetRes.json();
    assert.strictEqual(resetBody.success, true);

    // Sign in with personalEmail AND new password
    const personalLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'kasun.personal@gmail.com',
        password: 'UpdatedNewPassword2026!',
      }),
    });
    assert.strictEqual(personalLoginRes.status, 200);
    const personalLoginBody: any = await personalLoginRes.json();
    assert.strictEqual(personalLoginBody.user.email, forgotBody.loginEmail);
  });

  it('POST /api/teachers/onboard should auto-generate @lotusacademy.lk email, save avatar, support manual/auto password, and email credentials', async () => {
    const samplePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const suffix = Date.now();
    const onboardRes = await fetch(`${baseUrl}/api/teachers/onboard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Sampath Gamage',
        personalEmail: `sampath.gamage.${suffix}@gmail.com`,
        language: 'German',
        title: 'Senior Lecturer in German',
        qualifications: 'Goethe C2 Examiner',
        avatarData: samplePng,
        passwordMode: 'auto',
        sendCredentialEmail: true,
      }),
    });
    assert.strictEqual(onboardRes.status, 201);
    const onboardBody: any = await onboardRes.json();
    assert.ok(onboardBody.credentials.loginEmail.endsWith('@lotusacademy.lk'));
    assert.strictEqual(onboardBody.emailDispatch.toEmail, `sampath.gamage.${suffix}@gmail.com`);
    assert.ok(onboardBody.emailDispatch.bodyPreview.includes(onboardBody.credentials.loginEmail));
    assert.ok(onboardBody.teacher.avatarUrl.includes('/avatar'));

    const avatarRes = await fetch(`${baseUrl}${onboardBody.teacher.avatarUrl}`);
    assert.strictEqual(avatarRes.status, 200);
    assert.strictEqual(avatarRes.headers.get('content-type'), 'image/png');

    // Verify new lecturer can log in with auto-generated LMS email and temp password
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: onboardBody.credentials.loginEmail,
        password: onboardBody.credentials.tempPassword,
      }),
    });
    assert.strictEqual(loginRes.status, 200);

    // Verify DELETE /api/teachers/:id removes both public directory profile and linked teacher login account
    const deleteRes = await fetch(
      `${baseUrl}/api/teachers/${encodeURIComponent(onboardBody.teacher.id)}?userId=${encodeURIComponent(onboardBody.user.id)}`,
      { method: 'DELETE' }
    );
    assert.strictEqual(deleteRes.status, 200);
    const deleteBody: any = await deleteRes.json();
    assert.strictEqual(deleteBody.success, true);

    const afterTeachersRes = await fetch(`${baseUrl}/api/teachers`);
    const afterTeachers: any[] = await afterTeachersRes.json();
    assert.strictEqual(afterTeachers.some((t) => t.id === onboardBody.teacher.id), false);

    const afterUsersRes = await fetch(`${baseUrl}/api/auth/users`);
    const afterUsers: any[] = await afterUsersRes.json();
    assert.strictEqual(afterUsers.some((u) => u.id === onboardBody.user.id), false);

    // Deleting a user-only legacy lecturer (such as Dr. Aruni Fernando) by userId removes them from users directory
    const deleteLegacyRes = await fetch(`${baseUrl}/api/teachers/user-teacher-aruni`, { method: 'DELETE' });
    assert.strictEqual(deleteLegacyRes.status, 200);
    const afterLegacyUsersRes = await fetch(`${baseUrl}/api/auth/users`);
    const afterLegacyUsers: any[] = await afterLegacyUsersRes.json();
    assert.strictEqual(afterLegacyUsers.some((u) => u.id === 'user-teacher-aruni'), false);
  });

  it('GET/POST/PUT/DELETE /api/cms/gallery and /api/cms/settings should persist visibility toggles and Sri Lankan hero slides', async () => {
    const settingsRes = await fetch(`${baseUrl}/api/cms/settings`);
    assert.strictEqual(settingsRes.status, 200);
    const settings: any = await settingsRes.json();
    assert.ok(Array.isArray(settings.heroSlides) && settings.heroSlides.length >= 4);
    assert.ok(settings.heroSlides.some((s: any) => String(s.imageUrl).includes('lotus-classroom-')));

    const createGal = await fetch(`${baseUrl}/api/cms/gallery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'German Cultural Evening Aluthgama',
        category: 'Cultural Events',
        description: 'Student performances and speech Showcase.',
        imageUrl: '/assets/images/banners/lotus-classroom-branded.jpg',
        isVisible: true,
      }),
    });
    assert.strictEqual(createGal.status, 201);
    const createdCard: any = await createGal.json();
    assert.strictEqual(createdCard.isVisible, true);

    const toggleGal = await fetch(`${baseUrl}/api/cms/gallery/${createdCard.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isVisible: false }),
    });
    assert.strictEqual(toggleGal.status, 200);
    const updatedCard: any = await toggleGal.json();
    assert.strictEqual(updatedCard.isVisible, false);

    const delGal = await fetch(`${baseUrl}/api/cms/gallery/${createdCard.id}`, {
      method: 'DELETE',
    });
    assert.strictEqual(delGal.status, 200);
  });

  it('GET /api/email-logs/status should report configured mail provider without exposing API secrets', async () => {
    const res = await fetch(`${baseUrl}/api/email-logs/status`);
    assert.strictEqual(res.status, 200);
    const body: any = await res.json();
    assert.strictEqual(typeof body.configured, 'boolean');
    assert.ok(['resend', 'smtp', 'none'].includes(body.provider));
    assert.strictEqual(JSON.stringify(body).includes('re_'), false);
    assert.strictEqual(JSON.stringify(body).includes('sb_secret'), false);
  });
});
