@echo off
setlocal
title Lotus Academy LMS - Application Launcher
color 0A
for %%I in ("%~dp0.") do cd /d "%%~sI"
cls
echo.
echo  ======================================================
echo         LOTUS ACADEMY LMS ^& LANGUAGE SCHOOL
echo                 One-Click Launcher
echo  ======================================================
echo    Frontend  :  http://localhost:4200   (Angular 19)
echo    Backend   :  http://localhost:3000   (Express API)
echo    Database  :  PostgreSQL 17           (localhost:5432/lotus_academy)
echo  ======================================================
echo.

echo  [1/5] Ensuring local PostgreSQL 17 is running on port 5432...
netstat -aon | findstr ":5432 " | findstr LISTENING >nul 2>nul
if %errorlevel% neq 0 (
    if exist "database\start-postgres.ps1" (
        powershell -NoProfile -ExecutionPolicy Bypass -File "database\start-postgres.ps1"
    )
)

echo  [2/5] Clearing ports 3000 and 4200, and cleaning cache...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000 " ^| findstr LISTENING 2^>nul') do (
    if not "%%a"=="" if not "%%a"=="0" taskkill /f /pid %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":4200 " ^| findstr LISTENING 2^>nul') do (
    if not "%%a"=="" if not "%%a"=="0" taskkill /f /pid %%a >nul 2>&1
)
if exist "angular-frontend\.angular\cache" rmdir /s /q "angular-frontend\.angular\cache" >nul 2>&1
timeout /t 2 /nobreak >nul
echo  [2/5] Ports and cache cleared OK.
echo.

echo  [3/5] Checking prerequisites...
where node >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo  [ERROR] Node.js is NOT installed or not in PATH.
    echo          Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo  [3/5] Node.js %NODE_VER% found.
echo.

echo  [4/5] Starting Express Backend (Port 3000)...
start "Lotus Academy - Express Backend (Port 3000)" cmd /c "run-backend.bat"
echo  [4/5] Backend window opened.
timeout /t 4 /nobreak >nul
echo.

echo  [5/5] Starting Angular Frontend (Port 4200)...
start "Lotus Academy - Angular Frontend (Port 4200)" cmd /c "run-frontend.bat"
echo  [5/5] Angular window opened. Compiling application (waiting ~15s)...
timeout /t 15 /nobreak >nul
echo.

echo  Opening browser at http://localhost:4200 ...
start "" "http://localhost:4200"

echo.
echo  ======================================================
echo    ALL SERVICES STARTED!
echo    - Angular Dev App :  http://localhost:4200
echo    - Production/API  :  http://localhost:3000
echo    - Health Check    :  http://localhost:3000/api/health
echo.
echo    If port 4200 was still compiling when opened, 
echo    simply refresh (F5) your browser!
echo.
echo    To STOP: Close the two opened service terminal windows.
echo  ======================================================
echo.
pause
