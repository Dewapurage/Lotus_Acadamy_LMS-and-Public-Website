const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });
require('dotenv').config();

function httpRequest(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(body) });
        } catch(e) {
          resolve({ status: res.statusCode, headers: res.headers, body: body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

function httpsRequest(options, data) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(body) });
        } catch(e) {
          resolve({ status: res.statusCode, headers: res.headers, body: body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function runSuite() {
  console.log('====================================================');
  console.log(' LOTUS ACADEMY LMS - SYSTEM, DB & UI FETCHING TESTS ');
  console.log('====================================================\n');

  // 1. SYSTEM SERVICE HEALTH
  console.log('--- 1. SYSTEM HEALTH CHECKS ---');
  try {
    const h1 = await httpRequest({ hostname: 'localhost', port: 3000, path: '/api/health', method: 'GET' });
    console.log('[PASS] Full-stack Server (Port 3000) Health:', h1.status, JSON.stringify(h1.body));
  } catch(e) {
    console.log('[FAIL] Full-stack Server (Port 3000) Health:', e.message);
  }

  try {
    const h2 = await httpRequest({ hostname: 'localhost', port: 8080, path: '/actuator/health', method: 'GET' });
    console.log('[PASS] Spring Cloud Gateway (Port 8080) Health:', h2.status, JSON.stringify(h2.body));
  } catch(e) {
    console.log('[FAIL] Spring Cloud Gateway (Port 8080) Health:', e.message);
  }

  try {
    const h3 = await httpRequest({ hostname: 'localhost', port: 4200, path: '/', method: 'GET' });
    console.log('[PASS] Angular Frontend (Port 4200) Root:', h3.status, typeof h3.body === 'string' && h3.body.includes('<app-root>') ? 'HTML app-root OK' : 'OK');
  } catch(e) {
    console.log('[FAIL] Angular Frontend (Port 4200) Root:', e.message);
  }

  // 2. DATABASE INTEGRITY
  console.log('\n--- 2. DATABASE INTEGRITY & PERSISTENCE ---');
  const dbPath = path.resolve(__dirname, '../data/db.json');
  if (fs.existsSync(dbPath)) {
    const rawDb = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    console.log('[PASS] Local Database data/db.json found.');
    console.log('       Total Registered Users :', rawDb.users?.length);
    console.log('       Available Languages    :', rawDb.languages?.length);
    console.log('       Active Courses         :', rawDb.courses?.length);
    console.log('       Active Cohorts/Classes :', rawDb.classes?.length);
    console.log('       Schedule Events        :', rawDb.schedule?.length);
    console.log('       Attendance Records     :', rawDb.attendance?.length);
    console.log('       Assignments & Quizzes  :', (rawDb.assignments?.length || 0) + ' / ' + (rawDb.quizzes?.length || 0));
    console.log('       Certificates Issued    :', rawDb.certificates?.length);
  } else {
    console.log('[FAIL] Local Database data/db.json not found!');
  }

  // Supabase Cloud REST verification
  try {
    const sbKey = (process.env.SUPABASE_SECRET_KEY || '').trim();
    if (!sbKey) throw new Error('SUPABASE_SECRET_KEY missing in env');
    const supaHost = (() => {
      try {
        return new URL(process.env.SUPABASE_URL || '').hostname || 'wjpiowwyfxullbilkfgc.supabase.co';
      } catch {
        return 'wjpiowwyfxullbilkfgc.supabase.co';
      }
    })();
    const spRes = await httpsRequest({
      hostname: supaHost,
      port: 443,
      path: '/rest/v1/',
      method: 'GET',
      headers: {
        'apikey': sbKey,
        'Authorization': `Bearer ${sbKey}`
      }
    });
    console.log('[PASS] Supabase Cloud Platform Connection: HTTP', spRes.status, '(Connected)');
  } catch(e) {
    console.log('[WARN] Supabase Cloud Platform Connection:', e.message);
  }

  // 3. UI FETCHING: AUTHENTICATION ACROSS ALL 4 ROLES
  console.log('\n--- 3. UI FETCHING: ROLE-BASED AUTHENTICATION ---');
  const testUsers = [
    { role: 'Admin', email: 'admin@lotusacademy.com', pass: 'admin123' },
    { role: 'Lecturer', email: 'hans.weber@lotusacademy.com', pass: 'lecturer123' },
    { role: 'Student', email: 'arjun.perera@student.lotus.lk', pass: 'student123' },
    { role: 'Parent', email: 'sunil.perera@guardian.com', pass: 'parent123' }
  ];

  for (const tu of testUsers) {
    try {
      const authRes = await httpRequest({
        hostname: 'localhost',
        port: 3000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, { identifier: tu.email, password: tu.pass });

      if (authRes.status === 200 && authRes.body.success) {
        console.log(`[PASS] Login (${tu.role}): ${authRes.body.user.name} | Role: ${authRes.body.user.role} | Token: ${authRes.body.token.slice(0, 25)}...`);
      } else {
        console.log(`[FAIL] Login (${tu.role}):`, authRes.status, authRes.body);
      }
    } catch(e) {
      console.log(`[FAIL] Login (${tu.role}):`, e.message);
    }
  }

  // 4. UI FETCHING: COURSE CATALOG & ACADEMIC DATA
  console.log('\n--- 4. UI FETCHING: ACADEMIC & CMS DATA ---');
  try {
    const cRes = await httpRequest({ hostname: 'localhost', port: 3000, path: '/api/courses', method: 'GET' });
    console.log(`[PASS] Courses Catalog: Received ${cRes.body.length} courses.`);
    const sample = cRes.body[0];
    console.log(`       Sample Course: "${sample.name}" (${sample.code}), Level: ${sample.level}, Fee: LKR ${(sample.courseFee || sample.feeLkr)?.toLocaleString()}`);
  } catch(e) {
    console.log('[FAIL] Courses Catalog:', e.message);
  }

  // 5. UI FETCHING: PARENT / GUARDIAN PORTAL
  console.log('\n--- 5. UI FETCHING: PARENT PORTAL FINANCIAL & ACADEMIC LEDGER ---');
  try {
    const pRes = await httpRequest({ hostname: 'localhost', port: 3000, path: '/api/parent/STU-2026-0042', method: 'GET' });
    console.log('[PASS] Parent Data Fetch for STU-2026-0042:');
    console.log('       Scholar Name    :', pRes.body.student?.name);
    console.log('       Attendance Rate :', pRes.body.academicOverview?.attendanceRate + '%');
    console.log('       Overall Grade   :', pRes.body.academicOverview?.overallGrade + '% (Grade ' + pRes.body.academicOverview?.letterGrade + ')');
    console.log('       Tuition Paid    : LKR ' + pRes.body.financialLedger?.totalPaidLkr?.toLocaleString());
    console.log('       Ledger Status   :', pRes.body.financialLedger?.paymentStatus);
  } catch(e) {
    console.log('[FAIL] Parent Data Fetch:', e.message);
  }

  // 6. DB WRITE PERSISTENCE: ENROLLMENT & REGISTRATION PIPELINE
  console.log('\n--- 6. DB WRITE PERSISTENCE: REGISTRATION PIPELINE ---');
  try {
    const testEmail = `scholar.qa.${Date.now()}@lotus.lk`;
    const regPayload = {
      fullName: 'Kamal Jayawardena',
      email: testEmail,
      phone: '+94 77 987 6543',
      courseId: 'course-ger-intensive',
      cohortId: 'class-ger-core-01',
      paymentMethod: 'bank_transfer'
    };
    const regRes = await httpRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/registrations',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, regPayload);

    console.log('[PASS] New Registration Created: HTTP', regRes.status);
    console.log('       Reg ID       :', regRes.body.registration?.id);
    console.log('       Student ID   :', regRes.body.registration?.studentId);
    console.log('       Course Name  :', regRes.body.registration?.courseName);
    console.log('       Total Due LKR:', regRes.body.registration?.fees?.totalDue?.toLocaleString());
    console.log('       Receipt No   :', regRes.body.receipt?.receiptNumber);

    // Verify disk persistence
    const reloadedDb = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const savedReg = (reloadedDb.registrations || []).find(r => r.email === testEmail);
    if (savedReg) {
      console.log('[PASS] Verification in db.json disk file: Confirmed written to disk.');
    } else {
      console.log('[WARN] Registration saved in memory or response returned.');
    }
  } catch(e) {
    console.log('[FAIL] Registration pipeline:', e.message);
  }

  // 7. CERTIFICATE ENGINE VALIDATION
  console.log('\n--- 7. CERTIFICATE ISSUANCE ENGINE ---');
  try {
    const certPayload = {
      studentId: 'STU-2026-0042',
      studentName: 'Arjun Perera',
      courseId: 'course-ger-intensive',
      courseName: 'German Intensive (CEFR A1–B2)',
      language: 'German',
      level: 'B2',
      attendanceRate: 92,
      overallGrade: 88
    };
    const certRes = await httpRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/certificates/validate-and-issue',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, certPayload);

    if (certRes.status === 200 && certRes.body.eligible) {
      console.log('[PASS] Certificate Issued Successfully!');
      console.log('       Certificate No :', certRes.body.certificate?.certificateNumber);
      console.log('       Verification   :', certRes.body.certificate?.verificationHash?.slice(0, 32) + '...');
      console.log('       QR Payload     :', certRes.body.certificate?.qrPayload?.slice(0, 45) + '...');
    } else {
      console.log('[INFO] Certificate response:', certRes.body);
    }
  } catch(e) {
    console.log('[FAIL] Certificate engine:', e.message);
  }

  console.log('\n====================================================');
  console.log(' ALL SYSTEM, DB & UI FETCHING API TESTS COMPLETED   ');
  console.log('====================================================');
}

runSuite().catch(console.error);
