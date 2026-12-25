# Project Bootstrap Skill & Templates

跨工具（Antigravity / ChatGPT / Codex / Claude）通用的三层项目规则与 Git 基线模板库，已按标准 Agent Skill 结构打包（`skills/project-bootstrap/SKILL.md`）。

## 安装为 Skill
```powershell
# Antigravity / Gemini CLI
gemini skills install https://github.com/snimasa/project-bootstrap-skill.git --path skills/project-bootstrap

# 通用 skills CLI（Claude / Codex / Antigravity）
npx skills@latest add snimasa/project-bootstrap-skill
```

## 目录说明
- `skills/project-bootstrap/SKILL.md`：Agent Skill 入口定义
- `skills/project-bootstrap/scripts/init-project.ps1`（根目录 `init-project.ps1` 为快捷入口）：一键初始化脚本（复制模板 + 合并 `.gitignore` + `git init` + 安装 `pre-commit` 防泄露钩子 + 跑通 `verify-all.mjs`）
- `skills/project-bootstrap/templates/base/`：通用底座（≤ 40 行 `AGENTS.md`、`GEMINI.md` 指针、`SPEC.md` / `HANDOFF.md` 骨架、`.gitignore`、`.agents/hooks.json`、`scripts/verify-base.mjs`、`scripts/git-pre-commit.sh`）
- `skills/project-bootstrap/templates/minigame/`：微信/抖音小游戏（Cocos 四层解耦、零 DDA、首包 `< 4096 KB`、零剪贴板、零 Emoji、`docs/KNOWN_PITFALLS.md`）
- `skills/project-bootstrap/templates/miniprogram/`：本地服务/行业微信小程序（零外部 AI 依赖检查、视觉调性规范、隐私合规）
- `skills/project-bootstrap/templates/webapp/`：垂直行业 Web / SaaS（禁 C++ 原生编译包检查、PII 脱敏、Docker 部署、`typecheck/test/build` 门禁）

## 开新项目（一行命令）
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\init-project.ps1 -Type minigame -Target "D:\my-new-game" -Name "项目名"
```
`-Type` 可选：`minigame` | `miniprogram` | `webapp` | `base`。

## 日常 Git 检查点与回滚
- **开工前 / 里程碑后打存档**：`git add -A; git commit -m "checkpoint: 完成xxx"`
- **单文件改坏回滚**：`git checkout -- <文件路径>`
- **整轮改坏一键回到上一个存档**：`git reset --hard HEAD`
- **看历史存档点**：`git log --oneline -n 10`
