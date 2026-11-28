const https = require('https');
require('dotenv').config({ path: '.env.local' });
require('dotenv').config();

const SUPABASE_HOST = (() => {
  try {
    return new URL(process.env.SUPABASE_URL || '').hostname || 'wjpiowwyfxullbilkfgc.supabase.co';
  } catch {
    return 'wjpiowwyfxullbilkfgc.supabase.co';
  }
})();
const SERVICE_KEY = (process.env.SUPABASE_SECRET_KEY || '').trim();

function testEndpoint(path, method, payload) {
  return new Promise((resolve) => {
    if (!SERVICE_KEY) {
      resolve({ error: 'SUPABASE_SECRET_KEY is not set in environment/.env.local' });
      return;
    }
    const data = payload ? JSON.stringify(payload) : '';
    const options = {
      hostname: SUPABASE_HOST,
      port: 443,
      path: path,
      method: method,
      headers: {
        'apikey': SERVICE_KEY,
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        resolve({ status: res.statusCode, body });
      });
    });
    req.on('error', (e) => resolve({ error: e.message }));
    if (data) req.write(data);
    req.end();
  });
}

async function run() {
  console.log('Testing /pg/query:');
  const res1 = await testEndpoint('/pg/query', 'POST', { query: 'SELECT 1;' });
  console.log('pg/query:', res1.status, res1.body.slice(0, 100));

  console.log('Testing /rest/v1/:');
  const res2 = await testEndpoint('/rest/v1/', 'GET');
  console.log('rest/v1:', res2.status);
}

run();
