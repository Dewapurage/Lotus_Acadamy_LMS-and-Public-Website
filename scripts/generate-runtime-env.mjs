import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const targetFile = path.resolve(__dirname, '..', 'angular-frontend', 'public', 'env.js');

const runtimeEnv = {};
if (process.env.API_URL) runtimeEnv.apiUrl = process.env.API_URL;
if (process.env.PUBLIC_API_URL) runtimeEnv.publicApiUrl = process.env.PUBLIC_API_URL;
if (process.env.LMS_API_URL) runtimeEnv.lmsApiUrl = process.env.LMS_API_URL;
if (process.env.BACKEND_API_URL) runtimeEnv.backendApiUrl = process.env.BACKEND_API_URL;
if (process.env.SUPABASE_URL) runtimeEnv.supabaseUrl = process.env.SUPABASE_URL;
if (process.env.SUPABASE_ANON_KEY) runtimeEnv.supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

const content = `// Auto-generated at build time from environment variables\nwindow.__LOTUS_ENV__ = ${JSON.stringify(runtimeEnv, null, 2)};\n`;
fs.writeFileSync(targetFile, content, 'utf-8');
console.log(`Generated runtime env at ${targetFile}`);
