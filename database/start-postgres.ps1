# Starts local PostgreSQL 17 server if not already listening on port 5432
param(
    [switch]$Stop,
    [switch]$ApplySchema
)

$pgBin = Join-Path $env:USERPROFILE "postgresql\pgsql\bin"
$pgData = Join-Path $env:USERPROFILE "postgresql\data"
$pgLog = Join-Path $env:USERPROFILE "postgresql\postgres.log"
$workspaceRoot = Split-Path -Parent $PSScriptRoot

if (-not (Test-Path "$pgBin\pg_ctl.exe")) {
    $programPg = Get-ChildItem "C:\Program Files\PostgreSQL\*\bin" -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
    if ($programPg -and (Test-Path "$programPg\pg_ctl.exe")) {
        $pgBin = $programPg
        $pgData = Join-Path (Split-Path -Parent $programPg) "data"
    }
}

if (-not (Test-Path "$pgBin\pg_ctl.exe")) {
    Write-Host "[ERROR] Local PostgreSQL binaries not found at $pgBin" -ForegroundColor Red
    exit 1
}

if ($Stop) {
    & "$pgBin\pg_ctl.exe" -D $pgData stop -m fast
    exit $LASTEXITCODE
}

$pgRunning = $false
if (Test-Path (Join-Path $pgData "postmaster.pid")) {
    & "$pgBin\pg_ctl.exe" -D $pgData status *> $null
    if ($LASTEXITCODE -eq 0) { $pgRunning = $true }
}
if (-not $pgRunning) {
    $portListening = Get-NetTCPConnection -LocalPort 5432 -State Listen -ErrorAction SilentlyContinue
    if ($portListening) { $pgRunning = $true }
}
if (-not $pgRunning) {
    Write-Host "[POSTGRES] Starting local PostgreSQL 17 on port 5432..." -ForegroundColor Cyan
    & "$pgBin\pg_ctl.exe" -D $pgData -l $pgLog start
    for ($i = 0; $i -lt 15; $i++) {
        if (Test-Path "$pgBin\pg_isready.exe") {
            & "$pgBin\pg_isready.exe" -h localhost -p 5432 -U postgres *> $null
            if ($LASTEXITCODE -eq 0) { break }
        }
        Start-Sleep -Seconds 1
    }
} else {
    Write-Host "[POSTGRES] PostgreSQL already running on port 5432." -ForegroundColor Green
}

if ($ApplySchema) {
    $env:PGPASSWORD = if ($env:SPRING_DATASOURCE_PASSWORD) { $env:SPRING_DATASOURCE_PASSWORD } else { "postgres" }
    $dbExists = & "$pgBin\psql.exe" -h localhost -p 5432 -U postgres -tAc "SELECT 1 FROM pg_database WHERE datname='lotus_academy'"
    if ($dbExists -ne "1") {
        Write-Host "[POSTGRES] Creating database lotus_academy..." -ForegroundColor Cyan
        & "$pgBin\createdb.exe" -h localhost -p 5432 -U postgres lotus_academy
    }
    $sqlFile = Join-Path $PSScriptRoot "lotus_academy_postgres.sql"
    Write-Host "[POSTGRES] Applying schema $sqlFile to lotus_academy..." -ForegroundColor Cyan
    & "$pgBin\psql.exe" -h localhost -p 5432 -U postgres -d lotus_academy -v ON_ERROR_STOP=1 -f $sqlFile
}
