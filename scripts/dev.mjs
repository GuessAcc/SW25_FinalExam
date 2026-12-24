import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

console.log('Starting Coza Store API (http://localhost:3000/swagger)...');
console.log('Starting Coza Store Web (http://localhost:4200)...\n');

const api = spawn(npmCmd, ['--prefix', 'api', 'run', 'dev'], {
  stdio: 'inherit',
  shell: isWindows,
});

const web = spawn(npmCmd, ['start'], {
  stdio: 'inherit',
  shell: isWindows,
});

const shutdown = () => {
  api.kill('SIGINT');
  web.kill('SIGINT');
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

api.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`API exited with code ${code}`);
  }
});

web.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`Web exited with code ${code}`);
  }
});
