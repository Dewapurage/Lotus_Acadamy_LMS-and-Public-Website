import { execFileSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..', 'angular-frontend');
const ngBin = path.join(frontendDir, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');

execFileSync(process.execPath, [ngBin, 'build', '--project=angular-frontend'], {
  cwd: frontendDir,
  stdio: 'inherit',
});
