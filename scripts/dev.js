import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const env = { ...process.env };
const envFile = path.join(root, '.env');

if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (match && !(match[1] in env)) env[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
}

const extraWebArgs = process.argv.slice(2);

const isWindows = process.platform === 'win32';

const services = [
  {
    name: 'api',
    color: '\u001b[36m',
    command: isWindows ? 'cmd.exe' : npm,
    args: isWindows
      ? ['/c', 'npm.cmd', '--prefix', 'backend', 'run', 'dev']
      : ['--prefix', 'backend', 'run', 'dev'],
  },
  {
    name: 'web',
    color: '\u001b[35m',
    command: isWindows ? 'cmd.exe' : npm,
    args: isWindows
      ? ['/c', 'npm.cmd', '--prefix', 'frontend', 'run', 'dev', ...extraWebArgs]
      : ['--prefix', 'frontend', 'run', 'dev', ...(extraWebArgs.length ? ['--', ...extraWebArgs] : [])],
  },
];

const reset = '\u001b[0m';
const children = new Map();
let shuttingDown = false;

function writePrefix(name, color, chunk, stream) {
  const text = chunk.toString('utf8');
  for (const line of text.split(/\r?\n/)) {
    if (!line) continue;
    stream.write(`${color}[${name}]${reset} ${line}\n`);
  }
}

function stopAll(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children.values()) {
    if (!child.killed) child.kill('SIGTERM');
  }
  setTimeout(() => {
    for (const child of children.values()) {
      if (!child.killed) child.kill('SIGKILL');
    }
    process.exit(code);
  }, 350).unref();
}

console.log('\nSCHOLARLY - Karnataka Scholarship & Government Scheme Checker');
console.log('-------------------------------------------------------------');
console.log('Web: http://localhost:5173');
console.log('API: http://localhost:5000/api');
console.log('Health: http://localhost:5000/api/health');
console.log('Stop: Ctrl+C\n');

for (const service of services) {
  const child = spawn(service.command, service.args, {
    cwd: root,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  children.set(service.name, child);

  child.stdout.on('data', (chunk) => writePrefix(service.name, service.color, chunk, process.stdout));
  child.stderr.on('data', (chunk) => writePrefix(service.name, service.color, chunk, process.stderr));

  child.on('exit', (code, signal) => {
    if (shuttingDown) return;
    console.error(`\n[${service.name}] stopped ${signal ? `by ${signal}` : `with code ${code}`}.`);
    console.error('Check the error above for the failing service.\n');
    stopAll(code || 1);
  });
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => stopAll(0));
}
