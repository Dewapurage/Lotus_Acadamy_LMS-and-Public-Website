@echo off
title Lotus Academy LMS - Angular & Express
color 0A
for %%I in ("%~dp0.") do cd /d "%%~sI"
echo ========================================================
echo   Ensuring ports 3000 and 4200 are free...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000 " ^| findstr LISTENING 2^>nul') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":4200 " ^| findstr LISTENING 2^>nul') do taskkill /f /pid %%a >nul 2>&1
timeout /t 2 /nobreak >nul
echo ========================================================
echo   Starting Lotus Academy LMS Backend + Angular 19
echo   Backend API: http://localhost:3000
echo   Angular App: http://localhost:4200
echo ========================================================
start "Lotus Academy API Server (Port 3000)" cmd /c "run-backend.bat"
start "Lotus Academy Angular Frontend (Port 4200)" cmd /c "run-frontend.bat"
timeout /t 15 /nobreak >nul
start "" "http://localhost:4200"
