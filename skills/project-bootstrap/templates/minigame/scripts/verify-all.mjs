import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const errors = [];

// 1. Run base verification
execSync('node scripts/verify-base.mjs', { stdio: 'inherit' });

// 2. Scan assets/scripts for clipboard APIs and Emoji in UI/openDataContext
const CLIPBOARD_RE = /\b(setClipboardData|getClipboardData|navigator\.clipboard)\b/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function scanDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(full);
    } else if (/\.(ts|js)$/i.test(entry.name)) {
      const rel = path.relative(root, full);
      const text = fs.readFileSync(full, 'utf8');
      if (CLIPBOARD_RE.test(text)) {
        errors.push(`Forbidden clipboard API found in ${rel}`);
      }
      if (EMOJI_RE.test(text)) {
        errors.push(`Forbidden Emoji found in ${rel}`);
      }
    }
  }
}
scanDir(path.join(root, 'assets', 'scripts'));
scanDir(path.join(root, 'openDataContext'));

// 3. Check WeChat main package size (< 4096 KB) if build/wechatgame exists
const wxDir = path.join(root, 'build', 'wechatgame');
if (fs.existsSync(wxDir)) {
  let totalBytes = 0;
  function sumDir(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'subpackages' || e.name === 'remote') continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) sumDir(p);
      else totalBytes += fs.statSync(p).size;
    }
  }
  sumDir(wxDir);
  const kb = (totalBytes / 1024).toFixed(1);
  if (totalBytes >= 4096 * 1024) {
    errors.push(`WeChat main package too large: ${kb} KB (limit < 4096 KB)`);
  } else {
    console.log(`[OK] WeChat main package size: ${kb} KB / 4096 KB`);
  }
}

// 4. Run package.json typecheck & test if defined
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
console.log('[OK] minigame verify-all passed.');
