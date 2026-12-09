<#
.SYNOPSIS
  Zero-terminal-popup local launcher for LifeOS on Windows.
  Runs only the services you need for personal use:
    - WebAPI (http://127.0.0.1:8004)
    - WebUI  (http://localhost:10020) served from a clean production Remix build
    - MCP    (http://127.0.0.1:8030)  for Claude / AI integration
    - Gen    (no port) hourly job that creates habit/chore tasks and keeps
             habit time blocks on the calendar two weeks ahead

.USAGE
  .\tasks\lifeos.ps1 start      # Build WebUI if needed, start all services hidden (no popup terminals)
  .\tasks\lifeos.ps1 stop       # Stop all LifeOS background processes
  .\tasks\lifeos.ps1 restart    # Restart all 3 services
  .\tasks\lifeos.ps1 rebuild    # Rebuild WebUI assets and restart
  .\tasks\lifeos.ps1 status     # Show running status and URLs
#>
param(
    [ValidateSet("start", "stop", "restart", "rebuild", "status")]
    [string]$Command = "start",
    [switch]$OpenBrowser,
    [switch]$Wait
)

$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$runDir = Join-Path $repo ".build-cache\run\dev"
$pidFile = Join-Path $runDir "lifeos-pids.json"

$pythonVenv = Join-Path $repo ".build-cache\venv\Scripts\python.exe"
$nodeDir = "C:\Users\sungs\AppData\Local\mise\installs\node\22.14.0"
$nodeExe = Join-Path $nodeDir "node.exe"

if (-not (Test-Path $pythonVenv)) { throw "Python venv not found at $pythonVenv" }
if (-not (Test-Path $nodeExe)) {
    $foundNode = Get-Command node -ErrorAction SilentlyContinue
    if (-not $foundNode) { throw "Node.js not found" }
    $nodeExe = $foundNode.Source
    $nodeDir = Split-Path $nodeExe -Parent
}
$env:PATH = "$nodeDir;$env:PATH"

# Ensure required directories & secrets file exist
$secretsDir = Join-Path $repo "secrets"
$secretsFile = Join-Path $secretsDir "Config.secrets"
if (-not (Test-Path $secretsDir)) { New-Item -ItemType Directory -Path $secretsDir -Force | Out-Null }
if (-not (Test-Path $secretsFile)) { New-Item -ItemType File -Path $secretsFile -Force | Out-Null }
if (-not (Test-Path $runDir)) { New-Item -ItemType Directory -Path $runDir -Force | Out-Null }

function Stop-LifeOs {
    # Stop any old pm2 processes if pm2 is running
    $pm2 = Get-Command npx -ErrorAction SilentlyContinue
    if ($pm2) {
        try {
            & npx pm2 delete all 2>$null | Out-Null
        } catch {}
    }

    if (Test-Path $pidFile) {
        try {
            $pids = Get-Content $pidFile -Raw | ConvertFrom-Json
            foreach ($prop in $pids.PSObject.Properties) {
                $procId = [int]$prop.Value
                if ($procId -gt 0) {
                    $p = Get-Process -Id $procId -ErrorAction SilentlyContinue
                    if ($p) {
                        Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
                        Write-Host "Stopped $($prop.Name) (PID $procId)"
                    }
                }
            }
        } catch {}
        Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
    }

    # Also ensure nothing lingers on LifeOS ports (8004, 8030, 10020)
    foreach ($port in @(8004, 8030, 10020)) {
        $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
        foreach ($c in $conns) {
            if ($c.OwningProcess -gt 0) {
                Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
            }
        }
    }
}

function Build-WebUi {
    Write-Host "Building WebUI..."
    Push-Location (Join-Path $repo "src\webui")
    try {
        & $nodeExe (Join-Path $repo "node_modules\@remix-run\dev\dist\cli.js") build
        if ($LASTEXITCODE -ne 0) { throw "Remix build failed with exit code $LASTEXITCODE" }
    } finally {
        Pop-Location
    }
    Write-Host "WebUI build complete."
}

function Start-HiddenProcess {
    param(
        [string]$FilePath,
        [string[]]$ArgumentList,
        [string]$WorkingDirectory,
        [hashtable]$Environment,
        [string]$StdOutPath,
        [string]$StdErrPath
    )
    $saved = @{}
    foreach ($k in $Environment.Keys) {
        $saved[$k] = [System.Environment]::GetEnvironmentVariable($k, "Process")
        [System.Environment]::SetEnvironmentVariable($k, $Environment[$k], "Process")
    }
    try {
        $proc = Start-Process -FilePath $FilePath `
            -ArgumentList $ArgumentList `
            -WorkingDirectory $WorkingDirectory `
            -WindowStyle Hidden `
            -RedirectStandardOutput $StdOutPath `
            -RedirectStandardError $StdErrPath `
            -PassThru
        return $proc.Id
    } finally {
        foreach ($k in $saved.Keys) {
            [System.Environment]::SetEnvironmentVariable($k, $saved[$k], "Process")
        }
    }
}

function Wait-Port {
    param([int]$Port, [int]$TimeoutSeconds = 30)
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
        if ($conn) { return $true }
        Start-Sleep -Milliseconds 300
    }
    return $false
}

function Show-Status {
    $services = @(
        @{ Name = "WebAPI"; Port = 8004; Url = "http://127.0.0.1:8004/healthz" },
        @{ Name = "WebUI "; Port = 10020; Url = "http://localhost:10020/" },
        @{ Name = "MCP   "; Port = 8030; Url = "http://127.0.0.1:8030/" }
    )
    foreach ($svc in $services) {
        $conn = Get-NetTCPConnection -LocalPort $svc.Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($conn) {
            Write-Host "[RUNNING] $($svc.Name)  PID=$($conn.OwningProcess)  $($svc.Url)" -ForegroundColor Green
        } else {
            Write-Host "[STOPPED] $($svc.Name)  port $($svc.Port)" -ForegroundColor Yellow
        }
    }

    # The generator has no port; check it by the PID we recorded.
    $genProc = $null
    if (Test-Path $pidFile) {
        $genId = (Get-Content $pidFile -Raw | ConvertFrom-Json).gen
        if ($genId) { $genProc = Get-Process -Id $genId -ErrorAction SilentlyContinue }
    }
    if ($genProc) {
        Write-Host "[RUNNING] Gen     PID=$($genProc.Id)  hourly habit/chore generation" -ForegroundColor Green
    } else {
        Write-Host "[STOPPED] Gen     hourly habit/chore generation" -ForegroundColor Yellow
    }
}

function Start-LifeOs {
    param([switch]$ForceRebuild)

    Stop-LifeOs

    $buildIndex = Join-Path $repo "src\webui\build\index.js"
    $publicBuild = Join-Path $repo "src\webui\public\build"
    $publicBuildCount = if (Test-Path $publicBuild) { (Get-ChildItem $publicBuild -Force).Count } else { 0 }

    if ($ForceRebuild -or -not (Test-Path $buildIndex) -or $publicBuildCount -eq 0) {
        Build-WebUi
    }

    $pyPathWebApi = "$repo\src\webapi\srv;$repo\src\core;$repo\src\alib\py\framework"
    $pyPathMcp    = "$repo\src\mcp;$repo\src\core;$repo\src\alib\py\framework"

    $webApiPid = Start-HiddenProcess `
        -FilePath $pythonVenv `
        -ArgumentList @("-m", "jupiter.webapi.jupiter") `
        -WorkingDirectory (Join-Path $repo "src\webapi\srv") `
        -Environment @{
            ENV = "local"
            INSTANCE = "dev"
            PYTHONPATH = $pyPathWebApi
            SQLITE_DB_URL = "sqlite+aiosqlite:///../../../.build-cache/run/dev/jupiter.sqlite"
            PORT = "8004"
            WEBAPI_STORAGE_ENGINE = "sqlite"
            AUTH_PROVIDER = "local"
            EMAIL_VERIFICATION_STRATEGY = "none"
            TELEMETRY = "local"
            WEBAPI_SEARCH = "sql"
            CRM = "noop"
            WEBAPI_EMAIL_SENDER = "noop"
            POSTGRES_DB_URL = "postgresql+asyncpg://jupiter:secret@127.0.0.1:1/disabled"
            ALEMBIC_INI_PATH = "../../core/migrations/alembic.sqlite.ini"
            ALEMBIC_MIGRATIONS_PATH = "../../core/migrations/sqlite"
        } `
        -StdOutPath (Join-Path $runDir "webapi.out.log") `
        -StdErrPath (Join-Path $runDir "webapi.err.log")

    $mcpPid = Start-HiddenProcess `
        -FilePath $pythonVenv `
        -ArgumentList @("-m", "jupiter.mcp.jupiter") `
        -WorkingDirectory (Join-Path $repo "src\mcp") `
        -Environment @{
            ENV = "local"
            INSTANCE = "dev"
            PORT = "8030"
            PYTHONPATH = $pyPathMcp
            WEBAPI_SERVER_HOST = "127.0.0.1"
            WEBAPI_SERVER_PORT = "8004"
            AUTH_PROVIDER = "local"
            EMAIL_VERIFICATION_STRATEGY = "none"
            TELEMETRY = "local"
            CRM = "noop"
        } `
        -StdOutPath (Join-Path $runDir "mcp.out.log") `
        -StdErrPath (Join-Path $runDir "mcp.err.log")

    # Hourly generator: habit/chore tasks + habit calendar time blocks.
    $genPid = Start-HiddenProcess `
        -FilePath $pythonVenv `
        -ArgumentList @("-m", "jupiter_webapi_gen_do_all.jupiter") `
        -WorkingDirectory (Join-Path $repo "src\webapi\gen-do-all") `
        -Environment @{
            ENV = "local"
            INSTANCE = "dev"
            PYTHONPATH = "$repo\src\webapi\gen-do-all;$repo\src\core;$repo\src\alib\py\framework"
            SQLITE_DB_URL = "sqlite+aiosqlite:///../../../.build-cache/run/dev/jupiter.sqlite"
            WEBAPI_STORAGE_ENGINE = "sqlite"
            WEBAPI_CRON_EXECUTION_MODE = "run-forever"
            AUTH_PROVIDER = "local"
            EMAIL_VERIFICATION_STRATEGY = "none"
            TELEMETRY = "local"
            WEBAPI_SEARCH = "sql"
            CRM = "noop"
            WEBAPI_EMAIL_SENDER = "noop"
            POSTGRES_DB_URL = "postgresql+asyncpg://jupiter:secret@127.0.0.1:1/disabled"
            ALEMBIC_INI_PATH = "../../core/migrations/alembic.sqlite.ini"
            ALEMBIC_MIGRATIONS_PATH = "../../core/migrations/sqlite"
        } `
        -StdOutPath (Join-Path $runDir "gen.out.log") `
        -StdErrPath (Join-Path $runDir "gen.err.log")

    $remixServeCli = Join-Path $repo "node_modules\@remix-run\serve\dist\cli.js"
    $webUiPid = Start-HiddenProcess `
        -FilePath $nodeExe `
        -ArgumentList @($remixServeCli, "build/index.js") `
        -WorkingDirectory (Join-Path $repo "src\webui") `
        -Environment @{
            NODE_ENV = "production"
            INSTANCE = "dev"
            VERSION = "1.3.3"
            AUTH_PROVIDER = "local"
            EMAIL_VERIFICATION_STRATEGY = "none"
            TELEMETRY = "local"
            CRM = "noop"
            WEBAPI_SERVER_HOST = "127.0.0.1"
            WEBAPI_SERVER_PORT = "8004"
            WEBAPI_PROGRESS_REPORTER_URL = "ws://localhost:8004/progress-reporter"
            WEBAPI_URL = "http://localhost:8004"
            API_URL = "http://localhost:8020"
            MCP_URL = "http://localhost:8030"
            WEBUI_URL = "http://localhost:10020"
            PUBLISHED_URL = "http://localhost:10040"
            DOCS_URL = "http://localhost:8000"
            PORT = "10020"
        } `
        -StdOutPath (Join-Path $runDir "webui.out.log") `
        -StdErrPath (Join-Path $runDir "webui.err.log")

    @{
        webapi = $webApiPid
        mcp    = $mcpPid
        webui  = $webUiPid
        gen    = $genPid
    } | ConvertTo-Json | Set-Content $pidFile

    Write-Host "Waiting for LifeOS services..."
    $apiOk = Wait-Port -Port 8004 -TimeoutSeconds 30
    $uiOk  = Wait-Port -Port 10020 -TimeoutSeconds 20
    $mcpOk = Wait-Port -Port 8030 -TimeoutSeconds 20

    Show-Status

    if (-not ($apiOk -and $uiOk)) {
        Write-Warning "One or more core services did not come up in time. Check logs in $runDir"
        exit 1
    }

    if ($OpenBrowser) {
        Start-Process "http://localhost:10020/"
    }

    if ($Wait) {
        Write-Host "Holding services open (Ctrl+C to stop)..."
        try {
            while ($true) { Start-Sleep -Seconds 5 }
        } finally {
            Stop-LifeOs
        }
    }
}

switch ($Command) {
    "start"   { Start-LifeOs }
    "stop"    { Stop-LifeOs; Show-Status }
    "restart" { Start-LifeOs }
    "rebuild" { Start-LifeOs -ForceRebuild }
    "status"  { Show-Status }
}
