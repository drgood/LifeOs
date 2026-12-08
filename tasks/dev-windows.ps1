# Windows dev bootstrap for LifeOS.
# Usage: from repo root, run:  .\tasks\dev-windows.ps1
# Then: npx pm2 status / npx pm2 logs

$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $repo

# --- Tool paths (mise installs) ---
$pythonBin = "C:\Users\sungs\AppData\Local\mise\installs\python\3.13.0"
$nodeBin   = "C:\Users\sungs\AppData\Local\mise\installs\node\22.14.0"
if (-not (Test-Path (Join-Path $pythonBin "python.exe"))) { throw "Python 3.13 not found at $pythonBin" }
if (-not (Test-Path (Join-Path $nodeBin "node.exe"))) { throw "Node 22.14 not found at $nodeBin" }
$env:PATH = "$pythonBin;$nodeBin;$env:PATH"

# --- Secrets must exist before services run ---
$secretsDir = Join-Path $repo "secrets"
$secretsFile = Join-Path $secretsDir "Config.secrets"
if (-not (Test-Path $secretsDir)) { New-Item -ItemType Directory -Path $secretsDir | Out-Null }
if (-not (Test-Path $secretsFile)) { New-Item -ItemType File -Path $secretsFile | Out-Null; Write-Host "Created empty secrets/Config.secrets" }

# --- Run dir ---
$runDir = Join-Path $repo ".build-cache\run\dev"
if (-not (Test-Path $runDir)) { New-Item -ItemType Directory -Path $runDir -Force | Out-Null }

# --- Start via pm2 ---
npx pm2 start (Join-Path $repo "tasks\ecosystem.config.js")
Write-Host ""
Write-Host "Services starting. Check status with: npx pm2 status"
Write-Host "WebUI: http://localhost:10020   WebAPI: http://localhost:8004"