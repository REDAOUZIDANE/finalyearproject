@echo off
title Build WMS Docker Launcher EXE
echo.
echo ==========================================
echo   Building WMS Docker Launcher (.exe)
echo ==========================================
echo.

:: Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH.
    echo Download from: https://www.python.org/downloads/
    pause
    exit /b 1
)

:: Install PyInstaller
echo [1/3] Installing PyInstaller...
pip install pyinstaller >nul 2>&1

:: Install required packages for the launcher
echo [2/3] Installing launcher dependencies...
pip install requests >nul 2>&1

:: Build the EXE with icon (no console window for clean look)
echo [3/3] Building WMS_DOUNITEX.exe...
pyinstaller --onefile --console --name WMS_DOUNITEX ^
    --add-data "docker-compose.yml;." ^
    launcher.py

echo.
if exist "dist\WMS_DOUNITEX.exe" (
    echo ==========================================
    echo   SUCCESS! Executable created at:
    echo   dist\WMS_DOUNITEX.exe
    echo.
    echo   Copy this file anywhere on Windows and
    echo   double-click to launch WMS with Docker!
    echo ==========================================
) else (
    echo [ERROR] Build failed. See output above.
)
pause
