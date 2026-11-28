import { execFileSync, execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');
const frontendDir = path.resolve(root, 'angular-frontend');
const ngBin = path.join(frontendDir, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');

// On Vercel, angular-frontend/node_modules may not exist yet
// (the installCommand can fail silently with --prefix on some Node versions).
// Install it here if missing.
if (!fs.existsSync(ngBin)) {
  console.log('[build-angular] @angular/cli not found — running npm install in angular-frontend/');
  execSync('npm install --include=dev', { cwd: frontendDir, stdio: 'inherit' });
}

execFileSync(process.execPath, [ngBin, 'build', '--project=angular-frontend'], {
  cwd: frontendDir,
  stdio: 'inherit',
});
