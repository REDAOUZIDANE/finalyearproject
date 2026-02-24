@echo off
title WMS DOUNITEX - Demarrage
color 0A

echo.
echo  ==========================================
echo    WMS DOUNITEX - Lancement Automatique
echo  ==========================================
echo.

:: ── Check if Docker Desktop is installed ──────────────────────────────
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo  [!] Docker n'est pas installe.
    echo  Installez Docker Desktop depuis:
    echo  https://www.docker.com/products/docker-desktop/
    pause
    exit /b 1
)

:: ── Start Docker Desktop if not already running ──────────────────────
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo  [1/4] Demarrage de Docker Desktop...
    start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe" 2>nul
    :: Wait for Docker to be ready
    echo  Veuillez patienter (jusqu'a 60 secondes)...
    :wait_docker
    timeout /t 5 /nobreak >nul
    docker info >nul 2>&1
    if %errorlevel% neq 0 goto wait_docker
    echo  [OK] Docker est pret.
) else (
    echo  [1/4] Docker est deja en cours d'execution. [OK]
)

:: ── Free port 5000 ──────────────────────────────────────────────────
echo  [2/4] Liberation des ports 5000 et 3000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5000 " 2^>nul') do (
    taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000 " 2^>nul') do (
    taskkill /F /PID %%a >nul 2>&1
)
echo  [OK] Ports liberes.

:: ── Start containers ────────────────────────────────────────────────
echo  [3/4] Lancement des conteneurs WMS...
cd /d "%~dp0"
docker-compose up -d
if %errorlevel% neq 0 (
    echo.
    echo  [ERREUR] Impossible de lancer les conteneurs.
    echo  Essayez: docker-compose up --build -d
    pause
    exit /b 1
)
echo  [OK] Conteneurs demarres.

:: ── Wait for backend and open browser ────────────────────────────────
echo  [4/4] Attente de l'application (15 secondes)...
timeout /t 15 /nobreak >nul

echo.
echo  Ouverture de http://localhost:3000 ...
start http://localhost:3000

echo.
echo  ==========================================
echo    WMS DOUNITEX est pret !
echo    URL: http://localhost:3000
echo  ==========================================
echo.
timeout /t 5 /nobreak >nul
