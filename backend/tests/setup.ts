import { execFileSync } from 'node:child_process';
import path from 'node:path';

process.env.GEMINI_API_KEY = '';

const backendRoot = process.cwd();
const prismaCli = path.join(backendRoot, 'node_modules', 'prisma', 'build', 'index.js');
const ensureSqliteFile = path.join(backendRoot, 'scripts', 'ensure-sqlite-file.mjs');

execFileSync(process.execPath, [ensureSqliteFile], {
  cwd: backendRoot,
  env: process.env,
  stdio: 'pipe',
});

execFileSync(process.execPath, [prismaCli, 'db', 'push', '--skip-generate'], {
  cwd: backendRoot,
  env: process.env,
  stdio: 'pipe',
});
