@echo off
setlocal enabledelayedexpansion
title WMS DOUNITEX - Startup Script

echo ==========================================
echo   Systeme WMS DOUNITEX - Windows
echo ==========================================

:: Base directory
set PROJECT_DIR=%~dp0
cd /d "%PROJECT_DIR%"

:: 1. Check for Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Python n'est pas installe. Tentative d'installation automatique...
    winget install --id Python.Python.3.11 --exact --silent --accept-source-agreements --accept-package-agreements
    if %errorlevel% neq 0 (
        echo [ERROR] L'installation automatique a echoue.
        echo Veuillez installer Python manuellement : https://www.python.org/
        pause
        exit /b
    )
    echo [OK] Python installe. Veuillez relancer le programme.
    pause
    exit /b
)

:: 2. Check for Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Node.js n'est pas installe. Tentative d'installation automatique...
    winget install --id OpenJS.NodeJS --exact --silent --accept-source-agreements --accept-package-agreements
    if %errorlevel% neq 0 (
        echo [ERROR] L'installation automatique a echoue.
        echo Veuillez installer Node.js manuellement : https://nodejs.org/
        pause
        exit /b
    )
    echo [OK] Node.js installe. Veuillez relancer le programme.
    pause
    exit /b
)

:: 3. Database Security/Backup
echo [0/4] Securisation des donnees...
if not exist "backups" mkdir "backups"
for /f "tokens=2-4 delims=/ " %%a in ('date /t') do (set mydate=%%c%%a%%b)
for /f "tokens=1-2 delims=: " %%a in ('time /t') do (set mytime=%%a%%b)
if exist "dounitex_stock.db" (
    copy "dounitex_stock.db" "backups\db_backup_%mydate%_%mytime%.db" /y >nul
)

:: 4. Backend Setup
echo [1/4] Verification du Backend (Python)...
if not exist "venv" (
    echo [!] venv non trouve. Creation du venv...
    python -m venv venv
)

echo [2/4] Installation des dependances Python...
call venv\Scripts\activate
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Echec de l'installation des dependances Python.
    pause
    exit /b
)

:: Start Backend minimized
echo [!] Demarrage du Backend...
start "WMS_Backend" /min cmd /c "cd backend && ..\venv\Scripts\python app.py"

:: 5. Frontend Setup
echo [3/4] Verification du Frontend (React)...
if not exist "frontend\node_modules" (
    echo [!] node_modules non trouve. Installation (cela peut prendre du temps)...
    cd frontend && npm install && cd ..
)

:: Start Frontend minimized
echo [!] Demarrage du Frontend...
start "WMS_Frontend" /min cmd /c "cd frontend && npm start"

:: 6. Launch Browser
echo [4/4] Finalisation...
echo Attente du demarrage des services (15s)...
timeout /t 15 /nobreak > nul
start http://localhost:3000

echo ==========================================
echo   Le systeme est pret !
echo   URL: http://localhost:3000
echo   Ne fermez pas les fenetres reduites.
echo ==========================================
pause
