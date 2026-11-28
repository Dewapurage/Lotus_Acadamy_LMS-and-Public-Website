@echo off
title Lotus Academy - Angular 19 Frontend (Port 4200)
color 0D
for %%I in ("%~dp0.") do cd /d "%%~sI"
echo ========================================================
echo   LOTUS ACADEMY  -  Angular 19 Frontend (Port 4200)
echo   App URL        :  http://localhost:4200
echo   API Proxy      :  http://localhost:3000
echo ========================================================
echo.
if exist "angular-frontend\.angular\cache" rmdir /s /q "angular-frontend\.angular\cache" >nul 2>&1
node angular-frontend/node_modules/@angular/cli/bin/ng.js serve --project=angular-frontend --port=4200
pause

