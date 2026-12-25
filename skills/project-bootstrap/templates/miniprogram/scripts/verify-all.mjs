import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const errors = [];

// 1. Run base verification
execSync('node scripts/verify-base.mjs', { stdio: 'inherit' });

// 2. Enforce zero external AI API dependency (unless SPEC.md explicitly opts out)
const specText = fs.existsSync(path.join(root, 'SPEC.md'))
  ? fs.readFileSync(path.join(root, 'SPEC.md'), 'utf8')
  : '';
const enforceZeroAI = !specText.includes('ALLOW_EXTERNAL_AI: true');

if (enforceZeroAI) {
  const AI_PATTERNS = [
    /api\.openai\.com/i,
    /generativelanguage\.googleapis\.com/i,
    /api\.anthropic\.com/i,
    /['"]@google\/genai['"]/,
    /['"]openai['"]/,
    /['"]@anthropic-ai\/sdk['"]/,
  ];
  const IGNORE = new Set(['.git', 'node_modules', 'dist', 'unpackage', 'miniprogram_npm', 'scripts']);
  function scan(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (IGNORE.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) scan(full);
      else if (/\.(ts|tsx|js|jsx|vue|wxs|json)$/i.test(entry.name)) {
        const text = fs.readFileSync(full, 'utf8');
        for (const re of AI_PATTERNS) {
          if (re.test(text)) {
            errors.push(`Zero-AI violation (${re}) in ${path.relative(root, full)}`);
          }
        }
      }
    }
  }
  scan(root);
}

// 3. Run package.json typecheck / test / build if defined
const pkgPath = path.join(root, 'package.json');
if (fs.existsSync(pkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8').replace(/^\uFEFF/, ''));
  const scripts = pkg.scripts || {};
  if (scripts.typecheck) execSync('npm run typecheck', { stdio: 'inherit' });
  if (scripts.test) execSync('npm test', { stdio: 'inherit' });
}

if (errors.length > 0) {
  for (const e of errors) console.error(`[FAIL] ${e}`);
  process.exit(1);
}
console.log('[OK] miniprogram verify-all passed.');
