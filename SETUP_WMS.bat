@echo off
setlocal enabledelayedexpansion
title WMS DOUNITEX - Configuration Initiale

echo ==========================================
echo   Configuration de WMS DOUNITEX
echo ==========================================
echo.

:: Get current directory
set "PROJECT_DIR=%~dp0"
set "SCRIPT_PATH=%PROJECT_DIR%Lancez_WMS.vbs"
set "SHORTCUT_NAME=WMS DOUNITEX.lnk"
set "DESKTOP_PATH=%USERPROFILE%\Desktop"

echo [1/2] Creation du raccourci sur le Bureau...

:: Use PowerShell to create the shortcut
powershell -Command "$s=(New-Object -COM WScript.Shell).CreateShortcut('%DESKTOP_PATH%\%SHORTCUT_NAME%');$s.TargetPath='%SCRIPT_PATH%';$s.WorkingDirectory='%PROJECT_DIR%';$s.WindowStyle=7;$s.Save()"

if %errorlevel% equ 0 (
    echo      Succes : Raccourci cree sur le Bureau.
) else (
    echo      [ERREUR] Impossible de creer le raccourci.
)

echo.
echo [2/2] Verification des composants...
echo      Le systeme installera Python et Node.js automatiquement 
echo      lors du premier lancement si necessaire.
echo.
echo ==========================================
echo   Configuration terminee !
echo   Vous pouvez maintenant fermer cette fenetre
echo   et utiliser le bouton "WMS DOUNITEX" sur votre Bureau.
echo ==========================================
pause
