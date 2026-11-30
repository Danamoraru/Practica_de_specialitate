import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backend = spawn(process.execPath, ['server/index.js'], { cwd: projectRoot, stdio: 'inherit', env: process.env });
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1'], { cwd: projectRoot, stdio: 'inherit', env: process.env });
let shuttingDown = false;

function stopAll(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  backend.kill('SIGTERM');
  vite.kill('SIGTERM');
  process.exitCode = exitCode;
}

for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stopAll(0));
backend.on('error', error => { console.error('[dev] Nu am putut porni backendul:', error.message); stopAll(1); });
vite.on('error', error => { console.error('[dev] Nu am putut porni Vite:', error.message); stopAll(1); });
backend.on('exit', code => { if (!shuttingDown) { console.error('[dev] Backendul s-a oprit.'); stopAll(code || 1); } });
vite.on('exit', code => { if (!shuttingDown) { console.error('[dev] Serverul Vite s-a oprit.'); stopAll(code || 1); } });
