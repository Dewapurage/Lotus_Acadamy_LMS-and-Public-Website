# Lotus Academy LMS - Spring Boot Microservices Runner
param (
    [string]$Service = "all",
    [string]$Profile = ""
)

$services = @{
    "gateway"     = @{ module = "api-gateway"; port = 8080 }
    "identity"    = @{ module = "identity-user-service"; port = 8081 }
    "curriculum"  = @{ module = "curriculum-class-service"; port = 8082 }
    "academic"    = @{ module = "academic-operations-service"; port = 8083 }
    "cms"         = @{ module = "communication-cms-service"; port = 8084 }
}

$workspaceRoot = Split-Path -Parent $PSScriptRoot

# Ensure JAVA_HOME and Maven are available even in fresh terminal sessions
if ([string]::IsNullOrWhiteSpace($env:JAVA_HOME) -or -not (Test-Path "$($env:JAVA_HOME)\bin\java.exe")) {
    $jdkDir = Get-ChildItem "C:\Program Files\Java\jdk-17*", "C:\Program Files\Eclipse Adoptium\jdk-17*" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
    if ($jdkDir) { $env:JAVA_HOME = $jdkDir }
}
$envLocalPath = Join-Path $workspaceRoot ".env.local"
if (Test-Path $envLocalPath) {
    Get-Content $envLocalPath | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
            $parts = $line.Split("=", 2)
            $key = $parts[0].Trim()
            $val = $parts[1].Trim().Trim('"')
            if ($key -and $key -ne "PORT" -and [string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($key, "Process"))) {
                [Environment]::SetEnvironmentVariable($key, $val, "Process")
            }
        }
    }
}
Remove-Item Env:PORT -ErrorAction SilentlyContinue
$mavenBin = Join-Path $env:USERPROFILE "apache-maven\bin"
$mvnCmd = if (Get-Command mvn -ErrorAction SilentlyContinue) { "mvn" } elseif (Test-Path "$mavenBin\mvn.cmd") { "$mavenBin\mvn.cmd" } else { "mvn" }

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Lotus Academy LMS - Spring Boot Microservices Launcher " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

# Database target selection:
# 1. Production / Cloud PostgreSQL when SPRING_DATASOURCE_URL is provided
# 2. In-memory H2 when -Profile h2 is passed
# 3. Local PostgreSQL 17 (localhost:5432/lotus_academy) by default
if ($Profile -eq "h2") {
    Write-Host "[DB] Running in in-memory H2 profile." -ForegroundColor Yellow
} elseif (-not [string]::IsNullOrWhiteSpace($env:SPRING_DATASOURCE_URL)) {
    Write-Host "[DB] Using configured SPRING_DATASOURCE_URL ($env:SPRING_DATASOURCE_URL)" -ForegroundColor Green
} else {
    $pgStarter = Join-Path $workspaceRoot "database\start-postgres.ps1"
    if (Test-Path $pgStarter) {
        & $pgStarter
    }
    $env:SPRING_DATASOURCE_URL = "jdbc:postgresql://localhost:5432/lotus_academy"
    if ([string]::IsNullOrWhiteSpace($env:SPRING_DATASOURCE_USERNAME)) { $env:SPRING_DATASOURCE_USERNAME = "postgres" }
    if ([string]::IsNullOrWhiteSpace($env:SPRING_DATASOURCE_PASSWORD)) { $env:SPRING_DATASOURCE_PASSWORD = "postgres" }
    Write-Host "[DB] Connected to local PostgreSQL 17: $env:SPRING_DATASOURCE_URL" -ForegroundColor Green
}

$envPrefix = "Remove-Item Env:PORT -ErrorAction SilentlyContinue; "
if ($Profile) {
    $envPrefix += "`$env:SPRING_PROFILES_ACTIVE='$Profile'; "
}
if (-not [string]::IsNullOrWhiteSpace($env:SPRING_DATASOURCE_URL)) {
    $envPrefix += "`$env:SPRING_DATASOURCE_URL='$($env:SPRING_DATASOURCE_URL)'; `$env:SPRING_DATASOURCE_USERNAME='$($env:SPRING_DATASOURCE_USERNAME)'; `$env:SPRING_DATASOURCE_PASSWORD='$($env:SPRING_DATASOURCE_PASSWORD)'; "
}
if (-not [string]::IsNullOrWhiteSpace($env:JAVA_HOME)) {
    $envPrefix += "`$env:JAVA_HOME='$($env:JAVA_HOME)'; "
}

if ($Service -eq "all") {
    Write-Host "`n[0/5] Installing shared-kernel into local Maven repository..." -ForegroundColor Cyan
    & $mvnCmd -f backend\pom.xml install -pl shared-kernel -DskipTests -q
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Failed to build shared-kernel." -ForegroundColor Red
        exit 1
    }

    Write-Host "[1/5] Launching Identity & User Service (Port 8081)..." -ForegroundColor Yellow
    Start-Process powershell -WorkingDirectory $workspaceRoot -ArgumentList "-NoExit", "-Command", "$($envPrefix)& '$mvnCmd' -f backend\pom.xml spring-boot:run -pl identity-user-service"

    Write-Host "[2/5] Launching Curriculum & Class Service (Port 8082)..." -ForegroundColor Yellow
    Start-Process powershell -WorkingDirectory $workspaceRoot -ArgumentList "-NoExit", "-Command", "$($envPrefix)& '$mvnCmd' -f backend\pom.xml spring-boot:run -pl curriculum-class-service"

    Write-Host "[3/5] Launching Academic Operations Service (Port 8083)..." -ForegroundColor Yellow
    Start-Process powershell -WorkingDirectory $workspaceRoot -ArgumentList "-NoExit", "-Command", "$($envPrefix)& '$mvnCmd' -f backend\pom.xml spring-boot:run -pl academic-operations-service"

    Write-Host "[4/5] Launching Communication & CMS Service (Port 8084)..." -ForegroundColor Yellow
    Start-Process powershell -WorkingDirectory $workspaceRoot -ArgumentList "-NoExit", "-Command", "$($envPrefix)& '$mvnCmd' -f backend\pom.xml spring-boot:run -pl communication-cms-service"

    Start-Sleep -Seconds 3

    Write-Host "[5/5] Launching Spring Cloud API Gateway (Port 8080)..." -ForegroundColor Green
    Start-Process powershell -WorkingDirectory $workspaceRoot -ArgumentList "-NoExit", "-Command", "$($envPrefix)& '$mvnCmd' -f backend\pom.xml spring-boot:run -pl api-gateway"

    Write-Host "`n==========================================================" -ForegroundColor Cyan
    Write-Host " All 5 microservices successfully initiated!" -ForegroundColor Green
    Write-Host " API Gateway entry point: http://localhost:8080" -ForegroundColor Cyan
    Write-Host "==========================================================" -ForegroundColor Cyan
} else {
    if ($services.ContainsKey($Service)) {
        $svc = $services[$Service]
        Write-Host "Launching $($Service) on port $($svc.port)..." -ForegroundColor Yellow
        & $mvnCmd -f backend\pom.xml spring-boot:run -pl $svc.module
    } else {
        Write-Host "Unknown service: $Service. Choose from: all, gateway, identity, curriculum, academic, cms" -ForegroundColor Red
    }
}
