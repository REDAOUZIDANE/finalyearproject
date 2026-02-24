@echo off
setlocal enabledelayedexpansion
title WMS DOUNITEX - Build Standalone Executable
set PROJECT_DIR=%~dp0
cd /d "%PROJECT_DIR%"

echo ==========================================
echo   Build WMS DOUNITEX Standalone (.exe)
echo ==========================================

:: 1. Check for Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed. Please install it from python.org
    pause
    exit /b
)

:: 2. Check for Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed. Please install it from nodejs.org
    pause
    exit /b
)

:: 3. Setup Virtual Environment
echo [1/4] Preparing Python Environment...
if not exist "venv" (
    echo      Creating virtual environment...
    python -m venv venv
)

:: Verify venv sanity
if not exist "venv\Scripts\python.exe" (
    echo [!] venv is broken. Recreating...
    rmdir /s /q venv
    python -m venv venv
)

echo      Installing/Updating build tools...
venv\Scripts\python -m pip install --upgrade pip >nul
venv\Scripts\python -m pip install pyinstaller -r requirements.txt >nul

:: 4. Build Frontend
echo [2/4] Building Frontend (React)...
cd frontend
if not exist "node_modules" (
    echo      Installing node_modules...
    call npm install
)
echo      Creating production build...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Frontend build failed.
    cd ..
    pause
    exit /b
)
cd ..

:: 5. Create Standalone Executable
echo [3/4] Bundling with PyInstaller...
if exist "dist" rmdir /s /q "dist"
if exist "build" rmdir /s /q "build"

venv\Scripts\pyinstaller wms_app.spec

if %errorlevel% neq 0 (
    echo [ERROR] PyInstaller build failed.
    pause
    exit /b
)

:: 6. Create One-Click Launcher for the final user
echo [4/4] Finalizing...
copy /y "frontend\public\favicon.ico" "dist\WMS_DOUNITEX\icon.ico" >nul

echo @echo off > "dist\WMS_DOUNITEX\LAUNCH_WMS.bat"
echo title WMS DOUNITEX >> "dist\WMS_DOUNITEX\LAUNCH_WMS.bat"
echo start "" "WMS_DOUNITEX.exe" >> "dist\WMS_DOUNITEX\LAUNCH_WMS.bat"

echo ==========================================
echo   SUCCESS! 
echo   Your portable application is in: dist\WMS_DOUNITEX
echo   To run: Double-click LAUNCH_WMS.bat inside that folder.
echo ==========================================
pause
