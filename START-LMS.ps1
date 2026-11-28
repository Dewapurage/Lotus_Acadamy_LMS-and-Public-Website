# Lotus Academy LMS & Language School - PowerShell Launcher
$Host.UI.RawUI.WindowTitle = "Lotus Academy LMS Launcher"
Write-Host "======================================================" -ForegroundColor Cyan
Write-Host "       LOTUS ACADEMY LMS & LANGUAGE SCHOOL" -ForegroundColor Green
Write-Host "               PowerShell Launcher" -ForegroundColor Green
Write-Host "======================================================" -ForegroundColor Cyan
Write-Host "  Frontend : http://localhost:4200 (Angular 19)"
Write-Host "  Backend  : http://localhost:3000 (Express API)"
Write-Host "======================================================"
Write-Host ""

# 1. Ensure local PostgreSQL 17 is running on port 5432
$pgListening = Get-NetTCPConnection -LocalPort 5432 -State Listen -ErrorAction SilentlyContinue
if (-not $pgListening -and (Test-Path (Join-Path $PSScriptRoot "database\start-postgres.ps1"))) {
    Write-Host "[1/5] Starting local PostgreSQL 17 on port 5432..." -ForegroundColor Yellow
    & (Join-Path $PSScriptRoot "database\start-postgres.ps1")
} else {
    Write-Host "[1/5] PostgreSQL 17 already running on port 5432." -ForegroundColor Green
}

# 2. Kill existing processes on 3000 and 4200
Write-Host "[2/5] Clearing ports 3000 and 4200..." -ForegroundColor Yellow
$ports = @(3000, 4200)
foreach ($port in $ports) {
    $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    if ($conns) {
        foreach ($c in $conns) {
            Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
        }
    }
}
Start-Sleep -Seconds 2
Write-Host "[2/5] Ports cleared OK." -ForegroundColor Green

# 3. Check Node.js
$nodeVersion = & node -v
Write-Host "[3/5] Node.js $nodeVersion found." -ForegroundColor Green

$rootDir = $PSScriptRoot
try {
    $fso = New-Object -ComObject Scripting.FileSystemObject
    $rootDir = $fso.GetFolder($PSScriptRoot).ShortPath
} catch {
    $rootDir = $PSScriptRoot
}

# 4. Start Backend
Write-Host "[4/5] Starting Express Backend (Port 3000)..." -ForegroundColor Yellow
Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "`"$rootDir\run-backend.bat`""

Start-Sleep -Seconds 3

# 5. Start Frontend
Write-Host "[5/5] Starting Angular Frontend (Port 4200)..." -ForegroundColor Yellow
Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "`"$rootDir\run-frontend.bat`""

Write-Host "Waiting for initial compilation (~15s)..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# Open browser
Write-Host "Opening browser at http://localhost:4200 ..." -ForegroundColor Cyan
Start-Process "http://localhost:4200"

Write-Host ""
Write-Host "======================================================" -ForegroundColor Green
Write-Host "  ALL SERVICES STARTED!" -ForegroundColor Green
Write-Host "  - Angular Dev App : http://localhost:4200"
Write-Host "  - Production/API  : http://localhost:3000"
Write-Host "  - Health Check    : http://localhost:3000/api/health"
Write-Host "======================================================" -ForegroundColor Green
Write-Host "Press any key to close this launcher..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

