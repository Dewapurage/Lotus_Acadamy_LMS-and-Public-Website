@echo off
setlocal EnableExtensions
title Lotus Academy LMS - One-Click Full Stack Launcher

for %%I in ("%~dp0.") do set "ROOT_DIR=%%~sI"
cd /d "%ROOT_DIR%"

echo ============================================================================
echo   LOTUS ACADEMY LMS ^& LANGUAGE SCHOOL - ONE-CLICK FULL STACK LAUNCHER
echo ============================================================================
echo   Workspace (8.3 Safe Path): %ROOT_DIR%
echo.

:: Load .env.local environment variables if present
if exist "%ROOT_DIR%\.env.local" (
  for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%ROOT_DIR%\.env.local") do (
    if not "%%A"=="" set "%%A=%%B"
  )
)

:: Locate Java 17+ executable (JAVA_HOME first, then JDK 17 folders, then PATH fallback)
set "JAVA_HOME_DIR="
set "JAVA_EXE="
if defined JAVA_HOME (
  if exist "%JAVA_HOME%\bin\java.exe" (
    for %%d in ("%JAVA_HOME%") do set "JAVA_HOME_DIR=%%~sd"
    set "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
  )
)
if not defined JAVA_EXE (
  for /d %%d in ("C:\Program Files\Java\jdk-17*" "C:\Program Files\Eclipse Adoptium\jdk-17*" "C:\Program Files\Microsoft\jdk-17*") do (
    if exist "%%~sd\bin\java.exe" (
      set "JAVA_HOME_DIR=%%~sd"
      set "JAVA_EXE=%%~sd\bin\java.exe"
    )
  )
)
if not defined JAVA_EXE (
  where java >nul 2>nul
  if %ERRORLEVEL% EQU 0 (
    for /f "delims=" %%j in ('where java') do (
      if not defined JAVA_EXE set "JAVA_EXE=%%j"
    )
  )
)
if defined JAVA_HOME_DIR (
  set "JAVA_HOME=%JAVA_HOME_DIR%"
  set "PATH=%JAVA_HOME_DIR%\bin;%PATH%"
)

:: Locate Maven if installed
set "MVN_EXE="
where mvn >nul 2>nul
if %ERRORLEVEL% EQU 0 (
  for /f "delims=" %%m in ('where mvn') do (
    if not defined MVN_EXE set "MVN_EXE=%%m"
  )
)
if not defined MVN_EXE (
  if exist "%USERPROFILE%\apache-maven\bin\mvn.cmd" set "MVN_EXE=%USERPROFILE%\apache-maven\bin\mvn.cmd"
)

if defined JAVA_EXE (
  for %%j in ("%JAVA_EXE%") do set "JAVA_EXE=%%~sj"
)
if defined MVN_EXE (
  for %%m in ("%MVN_EXE%") do set "MVN_EXE=%%~sm"
)

echo [1/5] Clearing stale application listeners on ports 3000, 4200, 8080-8084...
for %%p in (3000 4200 8080 8081 8082 8083 8084) do (
  for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":%%p " ^| findstr LISTENING 2^>nul') do (
    taskkill /F /PID %%a >nul 2>nul
  )
)

echo [2/5] Checking PostgreSQL 17 database on port 5432...
netstat -aon | findstr ":5432 " | findstr LISTENING >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  if exist "%ROOT_DIR%\database\start-postgres.ps1" (
    echo       Starting PostgreSQL database...
    powershell -NoProfile -ExecutionPolicy Bypass -File "%ROOT_DIR%\database\start-postgres.ps1"
    ping -n 5 127.0.0.1 >nul
  ) else (
    echo       [WARN] database\start-postgres.ps1 not found. Make sure PostgreSQL is running on port 5432.
  )
) else (
  echo       PostgreSQL is already online on port 5432.
)

if not exist "%ROOT_DIR%\node_modules" (
  echo [INFO] Installing root Node.js packages...
  call npm install
)
if not exist "%ROOT_DIR%\angular-frontend\node_modules" (
  echo [INFO] Installing Angular frontend packages...
  pushd "%ROOT_DIR%\angular-frontend"
  call npm install
  popd
)

echo [3/5] Starting Express Backend API Server (Port 3000)...
start "Lotus Academy - Express API (Port 3000)" /D "%ROOT_DIR%" cmd /k "set PORT=3000&& node node_modules/tsx/dist/cli.mjs server.ts"

echo [4/5] Starting Spring Boot Microservices (Ports 8080-8084)...
set "PORT="
if defined JAVA_EXE (
  echo       Using Java: "%JAVA_EXE%"

  if exist "%ROOT_DIR%\backend\identity-user-service\target\identity-user-service-1.0.0-SNAPSHOT.jar" (
    start "Lotus Spring - Identity Service (8081)" /MIN /D "%ROOT_DIR%" cmd /k "%JAVA_EXE% -jar backend\identity-user-service\target\identity-user-service-1.0.0-SNAPSHOT.jar --server.port=8081"
    ping -n 3 127.0.0.1 >nul
  ) else if defined MVN_EXE (
    start "Lotus Spring - Identity Service (8081)" /MIN /D "%ROOT_DIR%\backend" cmd /k "call %MVN_EXE% -pl identity-user-service spring-boot:run"
    ping -n 3 127.0.0.1 >nul
  )

  if exist "%ROOT_DIR%\backend\curriculum-class-service\target\curriculum-class-service-1.0.0-SNAPSHOT.jar" (
    start "Lotus Spring - Curriculum Service (8082)" /MIN /D "%ROOT_DIR%" cmd /k "%JAVA_EXE% -jar backend\curriculum-class-service\target\curriculum-class-service-1.0.0-SNAPSHOT.jar --server.port=8082"
    ping -n 3 127.0.0.1 >nul
  ) else if defined MVN_EXE (
    start "Lotus Spring - Curriculum Service (8082)" /MIN /D "%ROOT_DIR%\backend" cmd /k "call %MVN_EXE% -pl curriculum-class-service spring-boot:run"
    ping -n 3 127.0.0.1 >nul
  )

  if exist "%ROOT_DIR%\backend\academic-operations-service\target\academic-operations-service-1.0.0-SNAPSHOT.jar" (
    start "Lotus Spring - Academic Operations Service (8083)" /MIN /D "%ROOT_DIR%" cmd /k "%JAVA_EXE% -jar backend\academic-operations-service\target\academic-operations-service-1.0.0-SNAPSHOT.jar --server.port=8083"
    ping -n 3 127.0.0.1 >nul
  ) else if defined MVN_EXE (
    start "Lotus Spring - Academic Operations Service (8083)" /MIN /D "%ROOT_DIR%\backend" cmd /k "call %MVN_EXE% -pl academic-operations-service spring-boot:run"
    ping -n 3 127.0.0.1 >nul
  )

  if exist "%ROOT_DIR%\backend\communication-cms-service\target\communication-cms-service-1.0.0-SNAPSHOT.jar" (
    start "Lotus Spring - Communication CMS Service (8084)" /MIN /D "%ROOT_DIR%" cmd /k "%JAVA_EXE% -jar backend\communication-cms-service\target\communication-cms-service-1.0.0-SNAPSHOT.jar --server.port=8084"
    ping -n 3 127.0.0.1 >nul
  ) else if defined MVN_EXE (
    start "Lotus Spring - Communication CMS Service (8084)" /MIN /D "%ROOT_DIR%\backend" cmd /k "call %MVN_EXE% -pl communication-cms-service spring-boot:run"
    ping -n 3 127.0.0.1 >nul
  )

  if exist "%ROOT_DIR%\backend\api-gateway\target\api-gateway-1.0.0-SNAPSHOT.jar" (
    start "Lotus Spring - API Gateway (8080)" /MIN /D "%ROOT_DIR%" cmd /k "%JAVA_EXE% -jar backend\api-gateway\target\api-gateway-1.0.0-SNAPSHOT.jar --server.port=8080"
  ) else if defined MVN_EXE (
    start "Lotus Spring - API Gateway (8080)" /MIN /D "%ROOT_DIR%\backend" cmd /k "call %MVN_EXE% -pl api-gateway spring-boot:run"
  )
) else (
  echo       [WARN] Java 17+ was not found on PATH or in Program Files. Spring Boot services were skipped.
)

echo [5/5] Starting Angular Frontend Server (Port 4200)...
start "Lotus Academy - Angular Frontend (Port 4200)" /D "%ROOT_DIR%" cmd /k "node angular-frontend/node_modules/@angular/cli/bin/ng.js serve --project=angular-frontend --port=4200"

echo.
echo Waiting for services to warm up...
ping -n 8 127.0.0.1 >nul
if /I NOT "%~1"=="--no-pause" start "" "http://localhost:4200"

echo ============================================================================
echo   ALL SERVERS LAUNCHED!
echo   - Frontend UI (Angular)          : http://localhost:4200
echo   - Primary API Backend (Express)  : http://localhost:3000/api/health
echo   - Spring Boot API Gateway        : http://localhost:8080/actuator/health
echo   - Spring Identity Service        : http://localhost:8081
echo   - Spring Curriculum Service      : http://localhost:8082
echo   - Spring Academic Ops Service    : http://localhost:8083
echo   - Spring Communication CMS       : http://localhost:8084
echo   - PostgreSQL 17 Database         : localhost:5432 (lotus_academy)
echo ============================================================================
echo Close the spawned server windows when you want to stop the platform.
if /I NOT "%~1"=="--no-pause" pause
endlocal
