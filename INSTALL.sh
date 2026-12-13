#!/bin/bash
# MedCare v2 - Install Script for Mac/Linux
GREEN='\033[0;32m'; RED='\033[0;31m'; YELLOW='\033[1;33m'; NC='\033[0m'
echo -e "\n${GREEN}=========================================="
echo " 🌿 MedCare v2 - One Click Setup"
echo -e "==========================================${NC}\n"

if ! command -v node &>/dev/null; then
  echo -e "${RED}❌ Node.js not found!"
  echo "Mac: brew install node  OR  download from nodejs.org"
  echo -e "Linux: sudo apt install nodejs npm${NC}\n"; exit 1
fi
echo -e "${GREEN}✅ Node.js: $(node --version)${NC}"

echo -e "\n📦 Installing React frontend..."
cd "$(dirname "$0")"
cd client && npm install && cd ..
echo -e "${GREEN}✅ Frontend ready!${NC}"

echo -e "\n📦 Installing Node.js backend..."
cd server && npm install && cd ..
echo -e "${GREEN}✅ Backend ready!${NC}"

[ ! -f server/.env ] && cp server/.env.example server/.env && echo -e "${GREEN}✅ server/.env created${NC}"
[ ! -f client/.env.development ] && echo "REACT_APP_API_URL=http://localhost:5000/api" > client/.env.development && echo -e "${GREEN}✅ client/.env.development created${NC}"

echo -e "\n${GREEN}==========================================\n 🎉 Done! Now:"
echo " 1. Install & start MongoDB - see README.md"
echo " 2. Fill server/.env with your API keys"
echo -e " 3. Run:  bash START_APP.sh\n==========================================${NC}\n"
