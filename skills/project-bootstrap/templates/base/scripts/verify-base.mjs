import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const warnings = [];

// 1. Check AGENTS.md line count (keep <= 45 lines so context stays lean)
const agentsPath = path.join(root, 'AGENTS.md');
if (fs.existsSync(agentsPath)) {
  const lines = fs.readFileSync(agentsPath, 'utf8').split(/\r?\n/).length;
  if (lines > 45) {
    warnings.push(`AGENTS.md has ${lines} lines (recommended <= 40). Move playbooks into .agents/skills/.`);
  }
}

// 2. Check HANDOFF.md length (< 1200 chars soft guard)
const handoffPath = path.join(root, 'HANDOFF.md');
if (fs.existsSync(handoffPath)) {
  const len = fs.readFileSync(handoffPath, 'utf8').length;
  if (len > 1500) {
    warnings.push(`HANDOFF.md has ${len} chars (recommended < 1000). Trim completed details.`);
  }
}

// 3. Scan source files for obvious leaked secrets / keys
const IGNORE_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', '.next', 'library', 'local', 'temp', 'profiles', 'unpackage']);
const SECRET_PATTERNS = [
  { name: 'Google/Gemini API Key', re: /AIza[0-9A-Za-z\-_]{35}/ },
  { name: 'OpenAI API Key', re: /sk-[a-zA-Z0-9]{20,}/ },
  { name: 'Private Key Block', re: /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/ },
];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (/\.(ts|tsx|js|jsx|mjs|cjs|json|md|yml|yaml|toml)$/i.test(entry.name)) {
      if (entry.name.startsWith('.env')) continue;
      const text = fs.readFileSync(full, 'utf8');
      for (const p of SECRET_PATTERNS) {
        if (p.re.test(text)) {
          errors.push(`Possible leaked ${p.name} in ${path.relative(root, full)}`);
        }
      }
    }
  }
}
walk(root);

// 4. Verify .gitignore protects .env and *.key
const giPath = path.join(root, '.gitignore');
if (!fs.existsSync(giPath)) {
  errors.push('Missing .gitignore file.');
} else {
  const gi = fs.readFileSync(giPath, 'utf8');
  if (!gi.includes('.env') || !gi.includes('*.key')) {
    errors.push('.gitignore must exclude .env and *.key files.');
  }
}

for (const w of warnings) console.warn(`[WARN] ${w}`);
if (errors.length > 0) {
  for (const e of errors) console.error(`[FAIL] ${e}`);
  process.exit(1);
}
console.log('[OK] verify-base passed.');
