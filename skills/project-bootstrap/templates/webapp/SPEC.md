# SPEC.md — 垂直行业 Web / SaaS 工具

> 静态铁律：未经明确指令严禁改动或压缩。

## 1. 项目定位与目标用户
- 项目名称：<填写>
- 行业与核心业务流：<填写>
- 部署形态：单机 / Docker Compose 一键部署

## 2. 技术栈与目录结构
- 推荐栈：Next.js + React + TypeScript + Tailwind CSS + Zod + Vitest
- 核心目录：`src/app/`、`src/lib/`、`data/`、`scripts/`

## 3. 不可动摇的核心约束（红线）
1. **禁 C++ 原生编译依赖**：严禁引入 `better-sqlite3`、`sharp`、`canvas` 等需本机 C++ 编译工具链的 npm 包，保证 Windows / Docker 零编译痛点。
2. **数据隐私与行业合规**：任何敏感业务数据（PII）在出站调用外部模型前必须完成本地可逆脱敏；保留防提示词注入与行业合规话术拦截。
3. **配置驱动与可热切**：多租户规则与模型提供方均通过配置/环境变量热切换，严禁硬编码 API Key。
4. **交付验收门禁**：每次提交必须通过 `npm run typecheck`、`npm test`、`npm run build` 及 `node scripts/verify-all.mjs`。
