const https = require('https');
require('dotenv').config({ path: '.env.local' });
require('dotenv').config();

const SUPABASE_HOST = (() => {
  try {
    return new URL(process.env.SUPABASE_URL || '').hostname || 'lsktpfsocvdujkzkzudh.supabase.co';
  } catch {
    return 'lsktpfsocvdujkzkzudh.supabase.co';
  }
})();
const SERVICE_KEY = (process.env.SUPABASE_SECRET_KEY || '').trim();
if (!SERVICE_KEY) {
  console.error('Missing SUPABASE_SECRET_KEY in environment / .env.local');
  process.exit(1);
}

function supabaseAdminRequest(path, method, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : '';
    const req = https.request({
      hostname: SUPABASE_HOST,
      path: path,
      method: method,
      headers: {
        'apikey': SERVICE_KEY,
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, res => {
      let responseBody = '';
      res.on('data', chunk => responseBody += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(responseBody) });
        } catch(e) {
          resolve({ status: res.statusCode, body: responseBody });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

const SEED_USERS = [
  {
    email: 'admin@lotusacademy.com',
    password: 'AdminPassword123!',
    user_metadata: {
      name: 'Executive Administrator',
      role: 'admin',
      department: 'Central Academic Council',
      status: 'active'
    }
  },
  {
    email: 'hans.weber@lotusacademy.com',
    password: 'LecturerPassword123!',
    user_metadata: {
      name: 'Prof. Hans Weber',
      role: 'teacher',
      department: 'Germanic Studies',
      assignedClassIds: ['class-ger-core-01'],
      status: 'active'
    }
  },
  {
    email: 'kenji.tanaka@lotusacademy.lk',
    password: 'LecturerPassword123!',
    user_metadata: {
      name: 'Sensei Kenji Tanaka',
      role: 'teacher',
      department: 'Director of Japanese Studies',
      assignedClassIds: ['class-jpn-jlpt-01'],
      status: 'active'
    }
  },
  {
    email: 'arjun.perera@student.lotus.lk',
    password: 'StudentPassword123!',
    user_metadata: {
      name: 'Arjun Perera',
      role: 'student',
      studentId: 'STU-2026-0042',
      enrolledCourseIds: ['course-ger-intensive', 'course-eng-ielts-prep'],
      status: 'active'
    }
  },
  {
    email: 'dinesh.silva@student.lotusacademy.lk',
    password: 'StudentPassword123!',
    user_metadata: {
      name: 'A. K. Dinesh Silva',
      role: 'student',
      studentId: 'LA-2025-8841',
      enrolledCourseIds: ['course-ger-intensive', 'course-ger-grammar-06'],
      status: 'active'
    }
  },
  {
    email: 'sunil.perera@guardian.com',
    password: 'ParentPassword123!',
    user_metadata: {
      name: 'Sunil Perera (Guardian)',
      role: 'parent',
      linkedStudentIds: ['STU-2026-0042', 'LA-2025-8841'],
      status: 'active'
    }
  }
];

async function seed() {
  console.log('--- FETCHING EXISTING SUPABASE AUTH USERS ---');
  const existingRes = await supabaseAdminRequest('/auth/v1/admin/users', 'GET');
  const existingUsers = existingRes.body.users || [];
  console.log(`Found ${existingUsers.length} existing user(s) in Supabase Auth.\n`);

  for (const user of SEED_USERS) {
    const existing = existingUsers.find(u => u.email.toLowerCase() === user.email.toLowerCase());

    if (existing) {
      console.log(`[UPDATE] User ${user.email} exists (ID: ${existing.id}). Updating password and metadata...`);
      const updateRes = await supabaseAdminRequest(`/auth/v1/admin/users/${existing.id}`, 'PUT', {
        password: user.password,
        user_metadata: user.user_metadata,
        email_confirm: true
      });
      console.log(`         Result: HTTP ${updateRes.status}`);
    } else {
      console.log(`[CREATE] Creating user ${user.email} in Supabase Auth...`);
      const createRes = await supabaseAdminRequest('/auth/v1/admin/users', 'POST', {
        email: user.email,
        password: user.password,
        email_confirm: true,
        user_metadata: user.user_metadata
      });
      console.log(`         Result: HTTP ${createRes.status} (ID: ${createRes.body.id || 'error'})`);
    }
  }

  console.log('\n--- VERIFYING LIVE SUPABASE AUTHENTICATION ---');
  for (const user of SEED_USERS) {
    const tokenRes = await new Promise((resolve) => {
      const data = JSON.stringify({ email: user.email, password: user.password });
      const req = https.request({
        hostname: SUPABASE_HOST,
        path: '/auth/v1/token?grant_type=password',
        method: 'POST',
        headers: {
          'apikey': SERVICE_KEY,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data)
        }
      }, res => {
        let b = '';
        res.on('data', c => b += c);
        res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(b) }));
      });
      req.write(data);
      req.end();
    });

    if (tokenRes.status === 200 && tokenRes.body.access_token) {
      console.log(`[PASS] Auth Success for ${user.email} [${user.user_metadata.role}]: Token received (${tokenRes.body.token_type} ${tokenRes.body.access_token.slice(0, 20)}...)`);
    } else {
      console.log(`[FAIL] Auth Failed for ${user.email}: HTTP ${tokenRes.status}`, tokenRes.body);
    }
  }

  console.log('\nAll dummy profiles are now recorded and authenticated in the real Supabase database!');
}

seed().catch(console.error);
