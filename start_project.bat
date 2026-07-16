@echo off
cd /d "%~dp0"
echo ==============================================
echo        TAX ASSISTANT LAUNCHER
echo ==============================================

echo Starting Logic...
start "Backend Server" cmd /k "software\backend\run_backend.bat"
start "Frontend Client" cmd /k "cd software\frontend && npm install && npm run dev"

echo.
echo Windows opened.
echo If they close immediately, check for errors.
echo.
pause
