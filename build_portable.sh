#!/bin/bash

# ==========================================
#   WMS DOUNITEX - Standalone Builder
# ==========================================

GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}==========================================${NC}"
echo -e "${BLUE}   Building Standalone WMS Executable    ${NC}"
echo -e "${BLUE}==========================================${NC}"

# 1. Setup Environment
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
./venv/bin/pip install pyinstaller -r requirements.txt

# 2. Build Frontend
echo -e "${GREEN}[1/3] Building Frontend...${NC}"
cd frontend
npm run build
cd ..

# 3. Bundle with PyInstaller
echo -e "${GREEN}[2/3] Bundling with PyInstaller...${NC}"
rm -rf build dist
./venv/bin/pyinstaller wms_app.spec

# 4. Create Desktop Entry
echo -e "${GREEN}[3/3] Creating Desktop Launcher...${NC}"
cat > WMS_DOUNITEX.desktop <<EOF
[Desktop Entry]
Version=1.0
Type=Application
Name=WMS DOUNITEX
Comment=Stock Management System
Exec=$(pwd)/dist/WMS_DOUNITEX/WMS_DOUNITEX
Icon=$(pwd)/frontend/public/favicon.ico
Terminal=true
Categories=Office;Business;
EOF

chmod +x WMS_DOUNITEX.desktop

echo -e "${BLUE}==========================================${NC}"
echo -e "${GREEN}   Build Complete!${NC}"
echo -e "   Executable: dist/WMS_DOUNITEX/WMS_DOUNITEX"
echo -e "   Desktop Launcher: WMS_DOUNITEX.desktop"
echo -e "${BLUE}==========================================${NC}"
