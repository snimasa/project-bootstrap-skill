param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('base', 'minigame', 'miniprogram', 'webapp')]
  [string]$Type,

  [Parameter(Mandatory = $true)]
  [string]$Target,

  [string]$Name = ''
)

$ErrorActionPreference = 'Stop'
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path; $TemplateRoot = Join-Path (Split-Path -Parent $ScriptDir) "templates"
$Utf8NoBom = New-Object System.Text.UTF8Encoding $false

if (-not (Test-Path $Target)) {
  New-Item -ItemType Directory -Force -Path $Target | Out-Null
}
$TargetFull = (Resolve-Path $Target).Path

function Copy-Tree([string]$Src, [string]$Dst) {
  if (-not (Test-Path $Src)) { return }
  Get-ChildItem -Path $Src -Force | ForEach-Object {
    if ($_.Name -eq '.gitignore.append') { return }
    $destPath = Join-Path $Dst $_.Name
    if ($_.PSIsContainer) {
      if (-not (Test-Path $destPath)) { New-Item -ItemType Directory -Force -Path $destPath | Out-Null }
      Copy-Tree $_.FullName $destPath
    } else {
      Copy-Item -Path $_.FullName -Destination $destPath -Force
    }
  }
}

# 1. Copy base + type overlay
Copy-Tree (Join-Path $TemplateRoot 'base') $TargetFull
if ($Type -ne 'base') {
  Copy-Tree (Join-Path $TemplateRoot $Type) $TargetFull
}

# 2. Merge .gitignore.append (UTF-8 no BOM)
$appendFile = Join-Path (Join-Path $TemplateRoot $Type) '.gitignore.append'
$giFile = Join-Path $TargetFull '.gitignore'
if (($Type -ne 'base') -and (Test-Path $appendFile) -and (Test-Path $giFile)) {
  $baseGi = [System.IO.File]::ReadAllText($giFile, $Utf8NoBom).TrimEnd()
  $extraGi = [System.IO.File]::ReadAllText($appendFile, $Utf8NoBom).Trim()
  [System.IO.File]::WriteAllText($giFile, "$baseGi`n`n$extraGi`n", $Utf8NoBom)
}

# 3. Ensure scripts/verify-all.mjs exists for base type
$verifyAll = Join-Path $TargetFull 'scripts\verify-all.mjs'
if (-not (Test-Path $verifyAll)) {
  [System.IO.File]::WriteAllText($verifyAll, "import { execSync } from 'node:child_process';`nexecSync('node scripts/verify-base.mjs', { stdio: 'inherit' });`n", $Utf8NoBom)
}

# 4. Replace project name placeholder in SPEC.md if -Name provided
if ($Name) {
  $specFile = Join-Path $TargetFull 'SPEC.md'
  if (Test-Path $specFile) {
    $spec = [System.IO.File]::ReadAllText($specFile, $Utf8NoBom)
    $spec = $spec -replace '项目名称：<填写>', "项目名称：$Name"
    [System.IO.File]::WriteAllText($specFile, $spec, $Utf8NoBom)
  }
}

# 5. Initialize Git + install pre-commit hook + initial commit
$gitCmd = Get-Command git -ErrorAction SilentlyContinue
if ($gitCmd) {
  Push-Location $TargetFull
  try {
    if (-not (Test-Path '.git')) {
      git init -b main 2>$null
      if ($LASTEXITCODE -ne 0) { git init }
    }
    $hookSrc = Join-Path $TargetFull 'scripts\git-pre-commit.sh'
    $hookDst = Join-Path $TargetFull '.git\hooks\pre-commit'
    if (Test-Path $hookSrc) {
      Copy-Item -Path $hookSrc -Destination $hookDst -Force
    }
    $hasName = git config user.name 2>$null
    $hasEmail = git config user.email 2>$null
    if (-not $hasName) { git config user.name 'Owner' }
    if (-not $hasEmail) { git config user.email 'owner@local' }

    git add -A
    git commit -m "chore: init project from $Type template"
    Write-Host "[OK] Git initialized with pre-commit hook and baseline commit."
  } finally {
    Pop-Location
  }
} else {
  Write-Warning "Git is not installed or not on PATH. Project files were created, but Git init was skipped."
  Write-Host "Install Git (run once in PowerShell): winget install --id Git.Git -e --source winget"
  Write-Host "Then reopen terminal and re-run this command to initialize Git & pre-commit hook."
}

# 6. Run initial verification
Push-Location $TargetFull
try {
  node scripts/verify-all.mjs
} finally {
  Pop-Location
}

Write-Host "[DONE] Project ready at: $TargetFull (template: $Type)"
