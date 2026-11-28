@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ======================================================
echo   ChooseLove - Local Zero-Token Visual Evolution Studio
echo ======================================================
echo.
where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [Notice] Node.js not found. Opening zero-install standalone offline edition...
  start "" "%~dp0dist\chooselove-standalone.html"
  exit /b 0
)
start "" http://127.0.0.1:4173
node server.mjs --port=4173
pause
