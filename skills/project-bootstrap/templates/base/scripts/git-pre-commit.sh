#!/bin/sh
# Installed by D:\project-templates\init-project.ps1
# 1. Block staging secret files
FORBIDDEN=$(git diff --cached --name-only | grep -iE '(^|/)\.env(\..+)?$|\.key$|\.pem$|private\.[^/]+\.key$')
if [ -n "$FORBIDDEN" ]; then
  echo "[BLOCKED] Refusing to commit secret/env files:"
  echo "$FORBIDDEN"
  exit 1
fi

# 2. Run project verify-all script if available
if [ -f "scripts/verify-all.mjs" ]; then
  node scripts/verify-all.mjs || exit 1
fi
