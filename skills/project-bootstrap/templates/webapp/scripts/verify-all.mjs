import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const errors = [];

// 1. Run base verification
execSync('node scripts/verify-base.mjs', { stdio: 'inherit' });

// 2. Block banned native C++ npm packages
const BANNED_PKGS = ['better-sqlite3', 'sharp', 'canvas', 'sqlite3', 'bcrypt'];
const pkgPath = path.join(root, 'package.json');
if (fs.existsSync(pkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8').replace(/^\uFEFF/, ''));
  const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  for (const name of BANNED_PKGS) {
    if (allDeps[name]) {
      errors.push(`Banned native C++ package in package.json: ${name}`);
    }
  }
  const scripts = pkg.scripts || {};
  if (scripts.typecheck) execSync('npm run typecheck', { stdio: 'inherit' });
  if (scripts.test) execSync('npm test', { stdio: 'inherit' });
  if (scripts.build) execSync('npm run build', { stdio: 'inherit' });
}

if (errors.length > 0) {
  for (const e of errors) console.error(`[FAIL] ${e}`);
  process.exit(1);
}
console.log('[OK] webapp verify-all passed.');
