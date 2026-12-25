---
name: project-bootstrap
description: Bootstrap new projects with cross-tool universal rules (AGENTS.md <= 40 lines), category-specific SPEC.md & verify:all guardrails (minigame / miniprogram / webapp / base), and Git checkpoint & rollback hooks. Use whenever starting a new project, standardizing an existing folder's rules, or setting up cross-tool handoff (Antigravity / ChatGPT / Codex / Claude).
---

# Project Bootstrap Skill (`project-bootstrap`)

Initialize any new project with a 3-layer, cross-tool rule system and deterministic verification scripts.

## 1. Choose the Project Type
Pick exactly one template (do not mix rules from unrelated categories):
- `minigame`: WeChat / Douyin mini-games (Cocos Creator, 4-layer decoupling, zero DDA, `< 4096 KB` main package, zero clipboard API, zero UI/openDataContext Emoji, `docs/KNOWN_PITFALLS.md`).
- `miniprogram`: Local-service / vertical WeChat mini-programs (zero external AI dependency by default, bespoke art direction via `ui-ux-pro-max` / `hallmark`, privacy compliance).
- `webapp`: Vertical Web / SaaS tools (Next.js / TS, zero C++ native npm packages, PII masking before LLM calls, compliance guardrails, Docker Compose ready).
- `base`: General-purpose projects needing only the universal `AGENTS.md`, `SPEC.md`, `HANDOFF.md`, `.gitignore`, `.agents/hooks.json`, and `verify-base.mjs`.

## 2. Run the Bootstrap Script
Locate `init-project.ps1` (either in this skill's `scripts/` directory or `D:\project-templates\init-project.ps1`) and run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File <path-to-init-project.ps1> -Type <minigame|miniprogram|webapp|base> -Target "<project-dir>" -Name "<project-name>"
```

What this automatically does:
1. Copies universal `AGENTS.md` (≤ 40 lines), `GEMINI.md` pointer, `SPEC.md`, `HANDOFF.md`, `.gitignore`, `.agents/hooks.json`, and `scripts/verify-base.mjs`.
2. Overlays the chosen category's `SPEC.md`, `.gitignore` entries, and `scripts/verify-all.mjs`.
3. Initializes Git (`git init`), installs `.git/hooks/pre-commit` (blocks `.env`/`.key` commits and runs `verify-all.mjs`), and creates the initial baseline commit.
4. Runs `node scripts/verify-all.mjs` to confirm the baseline is green.

## 3. Standing Rules Enforced by This Skill
- **Commercial-Standard 3-Stage Gate**: Align on target users, scenarios, scope, and PRD first → design architecture & milestones only after owner confirms PRD → write business code only after owner explicitly says to start.
- **Hard Rules in Code, Not Prose**: Move every deterministic check (package size, secret scan, Emoji, clipboard, banned native packages, typecheck, tests) into `scripts/verify-all.mjs`. Run it before every commit or handoff.
- **Git Checkpoints & Rollback**: Commit a clean checkpoint before starting a feature or refactor (`git add -A && git commit -m "checkpoint: <note>"`); roll back broken changes with `git checkout -- <file>` or `git reset --hard HEAD`.
- **Cross-Tool Handoff**: `AGENTS.md` is the single entry point for Antigravity, Codex, and Claude Code. For web ChatGPT, paste `AGENTS.md` + `HANDOFF.md` (and `SPEC.md` when needed). Never edit or compress `SPEC.md` without explicit instruction.
