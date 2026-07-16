@echo off
setlocal
title Tax Assistant - One-Click Setup & Run

echo ========================================================
echo   Tax Assistant: AI-Powered Document Analysis
echo   One-Click Setup & Run Script
echo ========================================================
echo.

:: 1. Check Prerequisites
echo [STEP 1/4] Checking Prerequisites...
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH.
    echo Please install Python 3.8+ and try again.
    pause
    exit /b
)
echo   * Python found.

where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js/npm is not installed or not in PATH.
    echo Please install Node.js and try again.
    pause
    exit /b
)
echo   * Node.js/npm found.
echo.

:: 2. Setup Backend
echo [STEP 2/4] Setting up Backend...
cd backend
if not exist venv (
    echo   * Creating virtual environment...
    python -m venv venv
)

if not exist venv\Scripts\activate.bat (
    echo [ERROR] Virtual environment creation failed.
    pause
    exit /b
)

echo   * Activating virtual environment...
call venv\Scripts\activate

echo   * Installing dependencies...
pip install -r requirements.txt >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Some dependencies might have failed. Running verbose install...
    pip install -r requirements.txt
) else (
    echo   * Dependencies installed successfully.
)
cd ..
echo.

:: 3. Setup Frontend
echo [STEP 3/4] Setting up Frontend...
cd frontend
if not exist node_modules (
    echo   * Installing npm packages (this may take a minute)...
    call npm install >nul 2>&1
) else (
    echo   * Node modules already exist. Skipping install.
)
cd ..
echo.

:: 4. Launch Application
echo [STEP 4/4] Launching Application...
echo.
echo   [INFO] Starting Backend on http://localhost:8000
echo   [INFO] Starting Frontend on http://localhost:3000
echo.
echo   Please wait for both windows to initialize...
echo.

start "Tax Assistant Backend" cmd /k "cd backend && venv\Scripts\activate && uvicorn main:app --reload"
start "Tax Assistant Frontend" cmd /k "cd frontend && npm run dev"

echo   Done! The application should open shortly.
echo   Press any key to exit this launcher (servers will keep running).
pause >nul
exit
