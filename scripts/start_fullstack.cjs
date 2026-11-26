const { spawn } = require('child_process');
const path = require('path');

console.log('[Fullstack] Starting ChessX Python Backend & React Frontend...');

// 1. Start Python Flask Backend Server
const pythonProcess = spawn('python', ['backend/run.py'], {
  stdio: 'inherit',
  shell: true,
  cwd: path.join(__dirname, '..'),
});

// 2. Start Vite Frontend Dev Server
const isWin = process.platform === 'win32';
const npxCmd = isWin ? 'npx.cmd' : 'npx';

const clientProcess = spawn(npxCmd, ['vite'], {
  stdio: 'inherit',
  shell: true,
  cwd: path.join(__dirname, '../frontend'),
});

function cleanup() {
  console.log('\n[Fullstack] Shutting down processes...');
  try { pythonProcess.kill(); } catch (_) {}
  try { clientProcess.kill(); } catch (_) {}
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

