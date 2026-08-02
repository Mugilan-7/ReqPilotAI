param(
  [switch]$FullCheck
)

$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectRoot

$ErrorActionPreference = "Continue"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ReqPilot AI - Dev Environment Starter" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Kill stale Node processes on port 3000 (from crashed runs)
$existing = netstat -ano | findstr ":3000"
if ($existing) {
  $pids = @($existing | ForEach-Object { $_ -split '\s+' | Select-Object -Last 1 } | Where-Object { $_ -ne '0' })
  foreach ($pid in $pids) {
    $proc = Get-Process -Id $pid -ErrorAction SilentlyContinue
    if ($proc -and $proc.ProcessName -eq "node") {
      Write-Host "Killing stale node process PID $pid on port 3000..." -ForegroundColor Yellow
      Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
    }
  }
  Start-Sleep -Seconds 1
}

# 2. Start PostgreSQL if not running
$pgPort = "5434"
$pgListening = netstat -ano | findstr ":$pgPort"
if (-not $pgListening) {
  Write-Host "PostgreSQL is not running. Attempting to start..." -ForegroundColor Yellow
  $pgCtlPaths = @(
    "$env:USERPROFILE\scoop\apps\postgresql\current\bin\pg_ctl.exe",
    "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe",
    "C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe",
    "C:\Program Files\PostgreSQL\16\bin\pg_ctl.exe"
  )
  $pgCtl = $pgCtlPaths | Where-Object { Test-Path $_ } | Select-Object -First 1
  if ($pgCtl) {
    $pgData = Join-Path (Split-Path (Split-Path $pgCtl)) "data"
    if (Test-Path $pgData) {
      Remove-Item (Join-Path $pgData "postmaster.pid") -Force -ErrorAction SilentlyContinue
      Start-Process -NoNewWindow -FilePath $pgCtl -ArgumentList "start -D `"$pgData`" -o `"-p $pgPort`"" -Wait
      Start-Sleep -Seconds 2
      Write-Host "PostgreSQL started." -ForegroundColor Green
    }
  } else {
    Write-Host "PostgreSQL binary not found. Start it manually." -ForegroundColor Yellow
  }
} else {
  Write-Host "PostgreSQL is running on port $pgPort." -ForegroundColor Green
}

# 3. Check node_modules
if (-not (Test-Path "node_modules/next")) {
  Write-Host "node_modules missing. Installing dependencies..." -ForegroundColor Yellow
  npm install
  if ($LASTEXITCODE -ne 0) { Write-Host "npm install failed!" -ForegroundColor Red; exit 1 }
  Write-Host "Dependencies installed." -ForegroundColor Green
}

# 4. Generate Prisma client (fast, only stale check)
Write-Host "Checking Prisma client..." -NoNewline
npx prisma generate 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) { Write-Host " ready." -ForegroundColor Green }
else { Write-Host " failed!" -ForegroundColor Red; exit 1 }

# 5. Clear stale .next cache from previously crashed runs (fast, prevents OOM)
if (Test-Path ".next/dev/cache/turbopack") {
  Write-Host "Clearing stale Turbopack cache (prevents OOM)..." -ForegroundColor Yellow
  Remove-Item -Path ".next/dev/cache" -Recurse -Force -ErrorAction SilentlyContinue
  Write-Host "Done." -ForegroundColor Green
}

# 6. Run full check if requested
if ($FullCheck) {
  Write-Host "Running full build validation..." -ForegroundColor Yellow
  npx tsc --noEmit
  if ($LASTEXITCODE -ne 0) { Write-Host "TypeScript errors found!" -ForegroundColor Red; exit 1 }
  Write-Host "TypeScript OK." -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Next.js dev server" -ForegroundColor Cyan
Write-Host "  http://localhost:3000" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

npm run dev
