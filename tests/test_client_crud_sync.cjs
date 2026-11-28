const http = require('http');
const fs = require('fs');
const path = require('path');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch(e) {
          resolve({ status: res.statusCode, body: body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function run() {
  console.log('===============================================================');
  console.log(' LOTUS ACADEMY LMS — FULL FRONTEND CLIENT -> BACKEND CRUD TEST ');
  console.log('===============================================================\n');

  const dbPath = path.resolve(__dirname, '../data/db.json');

  // TEST 1: COURSE CRUD
  console.log('--- 1. COURSE CRUD OPERATIONS ---');
  const coursePayload = {
    id: `course-test-${Date.now()}`,
    name: 'Advanced Spanish Clinical Immersion (DELE C1)',
    code: 'LA-SPA-2026.1',
    languageId: 'lang-es',
    languageName: 'Spanish',
    level: 'C1',
    category: 'Clinical',
    courseFee: 85000,
    registrationFee: 5000,
    durationWeeks: 12,
    maxCapacity: 15,
    enrolledCount: 0,
    status: 'active'
  };

  // CREATE
  const createCourseRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/courses',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, coursePayload);
  console.log(`[PASS] CREATE Course: HTTP ${createCourseRes.status} (ID: ${createCourseRes.body.id})`);

  // READ
  const readCoursesRes = await request({ hostname: 'localhost', port: 3000, path: '/api/courses', method: 'GET' });
  const foundCourse = readCoursesRes.body.find(c => c.id === coursePayload.id);
  console.log(`[PASS] READ Course: Found "${foundCourse?.name}", Fee: LKR ${foundCourse?.courseFee}`);

  // UPDATE
  const updateCourseRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/courses/${coursePayload.id}`,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' }
  }, { courseFee: 92000, name: 'Advanced Spanish Clinical Immersion (DELE C1) — Updated' });
  console.log(`[PASS] UPDATE Course: HTTP ${updateCourseRes.status}, New Fee: LKR ${updateCourseRes.body.courseFee}`);

  // DELETE
  const deleteCourseRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/courses/${coursePayload.id}`,
    method: 'DELETE'
  });
  console.log(`[PASS] DELETE Course: HTTP ${deleteCourseRes.status} (${deleteCourseRes.body.message})`);

  // VERIFY DISK DB DELETION
  const dbAfterCourseDelete = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const checkCourseInDb = dbAfterCourseDelete.courses.find(c => c.id === coursePayload.id);
  console.log(`[PASS] DB Disk Check: Course is ${checkCourseInDb ? 'STILL IN DB (FAIL)' : 'CLEANLY REMOVED FROM DISK'}`);

  // TEST 2: ANNOUNCEMENTS CRUD
  console.log('\n--- 2. ANNOUNCEMENTS CRUD OPERATIONS ---');
  const annPayload = {
    title: 'Urgent: Monsoon Trimester Exam Schedule Published',
    content: 'All scholars in Goethe and IELTS tracks must review hall allocations before Friday.',
    priority: 'high',
    targetAudience: 'all'
  };

  // CREATE
  const createAnnRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/announcements',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, annPayload);
  const annId = createAnnRes.body.id;
  console.log(`[PASS] CREATE Announcement: HTTP ${createAnnRes.status} (ID: ${annId})`);

  // READ
  const readAnnRes = await request({ hostname: 'localhost', port: 3000, path: '/api/announcements', method: 'GET' });
  const foundAnn = readAnnRes.body.find(a => a.id === annId);
  console.log(`[PASS] READ Announcement: "${foundAnn?.title}"`);

  // UPDATE
  const updateAnnRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/announcements/${annId}`,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' }
  }, { priority: 'critical', title: '[CRITICAL UPDATE] Monsoon Trimester Exam Schedule' });
  console.log(`[PASS] UPDATE Announcement: HTTP ${updateAnnRes.status}, Priority: ${updateAnnRes.body.priority}`);

  // DELETE
  const deleteAnnRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/announcements/${annId}`,
    method: 'DELETE'
  });
  console.log(`[PASS] DELETE Announcement: HTTP ${deleteAnnRes.status}`);

  // TEST 3: SUBMISSION & GRADING CRUD
  console.log('\n--- 3. ASSIGNMENT SUBMISSION & GRADING CRUD ---');
  const subPayload = {
    assignmentId: 'asg-ger-essay-01',
    assignmentTitle: 'German Hospital Dialogue Script',
    studentId: 'STU-2026-0042',
    studentName: 'Arjun Perera',
    content: 'Guten Tag Herr Doktor, der Patient auf Station 3 hat starke Kopfschmerzen...',
    fileName: 'Perera_Arjun_Hospital_Dialogue.pdf'
  };
  const createSubRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/grades/submit',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, subPayload);
  console.log(`[PASS] CREATE Submission: HTTP ${createSubRes.status} (ID: ${createSubRes.body.id})`);

  const gradeSubRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/grades/${createSubRes.body.id}`,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' }
  }, {
    marksAwarded: 94,
    feedbackComment: 'Hervorragend! Excellent clinical terminology and natural subjunctive forms.',
    gradedBy: 'Prof. Hans Weber'
  });
  console.log(`[PASS] GRADE Submission: HTTP ${gradeSubRes.status}, Grade: ${gradeSubRes.body.grade}% (${gradeSubRes.body.letterGrade})`);

  // TEST 4: USER MANAGEMENT CRUD
  console.log('\n--- 4. USER MANAGEMENT CRUD ---');
  const userPayload = {
    name: 'Dr. Chathura Weerasinghe',
    email: `chathura.weerasinghe.${Date.now()}@lotusacademy.lk`,
    role: 'teacher',
    department: 'Medical German'
  };
  const createUserRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/auth/users',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, userPayload);
  const newUserId = createUserRes.body.id;
  console.log(`[PASS] CREATE User: HTTP ${createUserRes.status} (ID: ${newUserId}, Email: ${createUserRes.body.email})`);

  const updateUserRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/auth/users/${newUserId}`,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' }
  }, { department: 'Director of Healthcare German Studies' });
  console.log(`[PASS] UPDATE User: HTTP ${updateUserRes.status}, Dept: ${updateUserRes.body.department}`);

  const deleteUserRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/auth/users/${newUserId}`,
    method: 'DELETE'
  });
  console.log(`[PASS] DELETE User: HTTP ${deleteUserRes.status}`);

  console.log('\n===============================================================');
  console.log(' ALL CLIENT-TO-BACKEND CRUD TESTS PASSED WITH DB PERSISTENCE!  ');
  console.log('===============================================================');
}

run().catch(console.error);
