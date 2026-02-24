@echo off
setlocal enabledelayedexpansion
title WMS DOUNITEX - INSTALLATION DOCKER

echo ==========================================
echo   INSTALLATION PROFESSIONNELLE DOCKER
echo ==========================================
echo.

:: 1. Check for Docker
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Docker n'est pas installe.Installation en cours...
    winget install --id Docker.DockerDesktop --exact --silent --accept-source-agreements --accept-package-agreements
    echo.
    echo [IMPORTANT] Docker Desktop a ete installe.
    echo VEUILLEZ REDEMARRER VOTRE ORDINATEUR.
    echo Relancez ce script APRES le redemarrage.
    pause
    exit /b
)

echo [OK] Docker est installe.

:: 2. Build Docker Images
echo.
echo [1/3] Construction des images (cela peut prendre 5-10 min)...
docker-compose build

:: 3. Create Launcher Shortcut
echo.
echo [2/3] Creation du raccourci sur le Bureau...
set "PROJECT_DIR=%~dp0"
set "SCRIPT_PATH=%PROJECT_DIR%dist\WMS_App.exe"
set "SHORTCUT_NAME=WMS App.lnk"
set "DESKTOP_PATH=%USERPROFILE%\Desktop"

:: Build the EXE if it doesn't exist
if not exist "dist\WMS_App.exe" (
    echo      Compilation du lanceur...
    call build_docker_exe.bat
)

powershell -Command "$s=(New-Object -COM WScript.Shell).CreateShortcut('%DESKTOP_PATH%\%SHORTCUT_NAME%');$s.TargetPath='%SCRIPT_PATH%';$s.WorkingDirectory='%PROJECT_DIR%';$s.Save()"

echo.
echo [3/3] Finalisation...
echo.
echo ==========================================
echo   INSTALLATION TERMINEE !
echo.
echo   Utilisez le raccourci "WMS App" sur votre Bureau.
echo   Note: Assurez-vous que Docker Desktop est lance.
echo ==========================================
pause
