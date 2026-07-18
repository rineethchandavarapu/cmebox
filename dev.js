/**
 * SeeMe — single server launcher
 * Usage: node dev.js
 *
 * Everything runs on http://localhost:5000
 *  - /api/*  → Express API routes
 *  - /*      → React app (served as static files from server/public)
 *
 * In dev mode, Vite watches client/src and rebuilds automatically.
 * Refresh your browser after saving a file to see changes.
 */

const { spawn } = require('child_process');
const path = require('path');

const ROOT = __dirname;

const colors = {
  reset: '\x1b[0m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

function log(label, color, msg) {
  console.log(`${color}[${label}]${colors.reset} ${msg}`);
}

function spawnProc(label, color, cmd, args, cwd) {
  log(label, color, `Starting: ${cmd} ${args.join(' ')}`);
  const proc = spawn(cmd, args, { cwd, shell: true, stdio: ['ignore', 'pipe', 'pipe'] });
  proc.stdout.on('data', (d) => d.toString().split('\n').filter(Boolean).forEach((l) => log(label, color, l)));
  proc.stderr.on('data', (d) => d.toString().split('\n').filter(Boolean).forEach((l) => log(label, color, l)));
  proc.on('close', (code) => { log(label, color, `exited with code ${code}`); process.exit(code ?? 1); });
  return proc;
}

// 1. Express server — serves API + built React app on port 5000
const server = spawnProc(
  'server', colors.cyan,
  path.join(ROOT, 'server', 'node_modules', '.bin', 'tsx.cmd'),
  ['watch', 'src/index.ts'],
  path.join(ROOT, 'server')
);

// 2. Vite in build-watch mode — rebuilds client/src into server/public on every save
const watcher = spawnProc(
  'client', colors.magenta,
  path.join(ROOT, 'client', 'node_modules', '.bin', 'vite.cmd'),
  ['build', '--watch'],
  path.join(ROOT, 'client')
);

process.on('SIGINT', () => {
  server.kill();
  watcher.kill();
  process.exit(0);
});
