# SPEC.md — 微信/抖音小游戏（Cocos Creator）

> 静态铁律：未经明确指令严禁改动或压缩。

## 1. 项目定位与目标用户
- 项目名称：<填写>
- 平台目标：微信小游戏 / 抖音小游戏（代码层预留跨端适配）
- 核心玩法循环：<填写>

## 2. 架构与目录铁律（四层解耦）
- `assets/scripts/configs/`：纯数据配置表（关卡、数值、广告、主题、合规）
- `assets/scripts/core/`：纯逻辑层，严禁 import `cc` 或任何平台 API（保证 Node/Vitest 可直接单测与跑批）
- `assets/scripts/platform/`：统一 `PlatformManager` 转发 `wx`/`tt`/`xhs`/`web` 能力
- `assets/scripts/view/`：引擎表现与 UI 视图层
- `docs/KNOWN_PITFALLS.md`：防回归踩坑记录（同类问题修一次记一条）

## 3. 不可动摇的核心约束（红线）
1. **零 DDA**：严禁暗调难度、暗改掉落或隐藏机制。
2. **IAA 克制红线**：激励视频为主，禁止滥弹插屏与诱导点击；具体广告位规则以 PRD 定稿为准。
3. **美术与字体**：所有出图走 Gemini（先 2–3 版定调再批量）；游戏内所有 UI 文字必须使用贴合画风的风格化字体，严禁裸用默认 Canvas 文本。
4. **微信首包与提审硬线**：
   - 首包严格 `< 4096 KB`；
   - 单机模式业务 JS/TS 严禁调用剪贴板 API；
   - UI 与开放数据域严禁出现 Emoji；
   - 每轮迭代前先做 **Scope Freeze**，超出范围的需求入待改清单。
5. **安全与密钥**：`.env.wx.local` 必须 UTF-8 无 BOM，且与 `private.*.key` 严禁入 Git。
