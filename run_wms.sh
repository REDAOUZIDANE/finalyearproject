#!/bin/bash

# ==========================================
#   WMS DOUNITEX - Robust Launcher (Linux)
# ==========================================

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}==========================================${NC}"
echo -e "${BLUE}   WMS DOUNITEX - System Startup        ${NC}"
echo -e "${BLUE}==========================================${NC}"

# 1. Configuration & Paths
PROJECT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
cd "$PROJECT_DIR"

# Mode Selection
MODE=${1:-"dev"} # default to dev mode

# 2. Dependency Checks
echo -e "${YELLOW}[1/5] Checking System Dependencies...${NC}"

check_cmd() {
    if ! command -v "$1" &> /dev/null; then
        echo -e "${RED}[ERROR] $1 is not installed. Please install it first.${NC}"
        exit 1
    fi
}

check_cmd python3
check_cmd node
check_cmd npm

# 3. Backend Setup (Virtual Environment)
echo -e "${YELLOW}[2/5] Setting up Backend (Python)...${NC}"

# Check if venv exists and is functional (not copied from another path)
VENV_OK=true
if [ -d "venv" ]; then
    # Try to run python from venv to see if its paths are correct
    if ! ./venv/bin/python3 --version &> /dev/null; then
        echo -e "      ${YELLOW}Warning: Existing venv is broken or moved. Recreating...${NC}"
        rm -rf venv
        VENV_OK=false
    fi
else
    VENV_OK=false
fi

if [ "$VENV_OK" = false ]; then
    echo -e "      ${BLUE}Creating virtual environment...${NC}"
    python3 -m venv venv || { echo -e "${RED}Failed to create venv${NC}"; exit 1; }
fi

echo -e "      ${BLUE}Updating dependencies...${NC}"
./venv/bin/pip install --upgrade pip > /dev/null
./venv/bin/pip install -r requirements.txt > /dev/null || { echo -e "${RED}Failed to install requirements${NC}"; exit 1; }

# 4. Frontend Setup
echo -e "${YELLOW}[3/5] Setting up Frontend (Node.js)...${NC}"

if [ ! -d "frontend/node_modules" ]; then
    echo -e "      ${BLUE}Installing node_modules (this may take a while)...${NC}"
    cd frontend && npm install && cd .. || { echo -e "${RED}Failed to install frontend dependencies${NC}"; exit 1; }
fi

if [ "$MODE" == "prod" ]; then
    echo -e "      ${BLUE}Building frontend for production...${NC}"
    cd frontend && npm run build && cd .. || { echo -e "${RED}Failed to build frontend${NC}"; exit 1; }
fi

# 5. Backup Utility
echo -e "${YELLOW}[4/5] Securing Data (Backup)...${NC}"
mkdir -p backups
BACKUP_DATE=$(date +"%Y%m%d_%H%M")
if [ -f "dounitex_stock.db" ]; then
    cp "dounitex_stock.db" "backups/db_backup_$BACKUP_DATE.db"
    echo -e "      ${GREEN}Backup created: backups/db_backup_$BACKUP_DATE.db${NC}"
fi

# 6. Launch Processes
echo -e "${YELLOW}[5/5] Launching Application in ${MODE^^} mode...${NC}"

# Function to cleanup on exit
cleanup() {
    echo -e "\n${YELLOW}Stopping processes...${NC}"
    [ -n "$BACKEND_PID" ] && kill $BACKEND_PID 2>/dev/null
    [ -n "$FRONTEND_PID" ] && kill $FRONTEND_PID 2>/dev/null
    exit
}

trap cleanup SIGINT SIGTERM

# Start Backend
export PYTHONPATH=$PYTHONPATH:.
cd "$PROJECT_DIR"
./venv/bin/python3 backend/app.py > backend.log 2>&1 &
BACKEND_PID=$!
echo -e "      ${GREEN}Backend started (PID: $BACKEND_PID)${NC}"

if [ "$MODE" == "dev" ]; then
    # Start Frontend Dev Server
    cd frontend
    npm start > ../frontend.log 2>&1 &
    FRONTEND_PID=$!
    echo -e "      ${GREEN}Frontend Dev Server started (PID: $FRONTEND_PID)${NC}"
    cd ..
    
    echo -e "${BLUE}------------------------------------------${NC}"
    echo -e "${GREEN}System is running!${NC}"
    echo -e "Backend:  http://localhost:5000"
    echo -e "Frontend: http://localhost:3000"
    echo -e "${YELLOW}Press Ctrl+C to stop the system.${NC}"
    echo -e "${BLUE}------------------------------------------${NC}"
    
    # Wait for processes
    wait $BACKEND_PID $FRONTEND_PID
else
    # Prod mode: Frontend is served by Backend
    echo -e "${BLUE}------------------------------------------${NC}"
    echo -e "${GREEN}System is running in PRODUCTION mode!${NC}"
    echo -e "URL: http://localhost:5000"
    echo -e "${YELLOW}Press Ctrl+C to stop the system.${NC}"
    echo -e "${BLUE}------------------------------------------${NC}"
    
    # Open browser to backend port which serves the build
    sleep 2
    xdg-open http://localhost:5000 2>/dev/null || open http://localhost:5000 2>/dev/null
    
    wait $BACKEND_PID
fi
