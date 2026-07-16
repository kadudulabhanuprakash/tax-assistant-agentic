@echo off
title Tax Assistant Backend
cd /d "%~dp0"

echo [1/5] Checking Python...
python --version
if errorlevel 1 (
    echo Python not found! Please install Python 3.10+
    pause
    exit
)

echo [2/5] Setting up Virtual Environment...
if not exist venv (
    echo Creating venv...
    python -m venv venv
) else (
    echo Venv exists.
)

echo [3/5] Activating Venv...
call venv\Scripts\activate.bat

echo [4/5] Installing Dependencies...
pip install -r requirements.txt

echo [5/5] Starting Server...
echo Connect to http://localhost:8000
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000

if errorlevel 1 (
    echo SERVER CRASHED. Review errors above.
    pause
)
