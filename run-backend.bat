@echo off
title Lotus Academy - Express Backend API (Port 3000)
color 0B
for %%I in ("%~dp0.") do cd /d "%%~sI"
echo ========================================================
echo   LOTUS ACADEMY  -  Express Backend API (Port 3000)
echo   API Health     :  http://localhost:3000/api/health
echo   Database       :  PostgreSQL 17 (localhost:5432/lotus_academy)
echo ========================================================
echo.
netstat -aon | findstr ":5432 " | findstr LISTENING >nul 2>nul
if %errorlevel% neq 0 (
  if exist "database\start-postgres.ps1" (
    powershell -NoProfile -ExecutionPolicy Bypass -File "database\start-postgres.ps1"
  )
)
node node_modules/tsx/dist/cli.mjs server.ts
pause

