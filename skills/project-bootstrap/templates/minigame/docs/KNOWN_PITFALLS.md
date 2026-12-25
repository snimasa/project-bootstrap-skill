# KNOWN_PITFALLS.md（防回归踩坑库）

> 每次修复真机/提审/构建坑后，用 3 行记下「现象 → 根因 → 永久防线（已写入哪条测试或检查）」。

- **示例：`.env.wx.local` 带 UTF-8 BOM 导致 `miniprogram-ci` 读取变量失败**
  - 根因：Windows PowerShell 5.1 `Set-Content -Encoding UTF8` 默认写入 BOM。
  - 防线：写配置文件统一用 `[System.IO.File]::WriteAllText($p, $s, (New-Object System.Text.UTF8Encoding $false))` 或 Node `fs.writeFileSync`。
