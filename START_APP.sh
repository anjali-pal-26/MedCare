#!/bin/bash
# MedCare v2 - Start App (Mac/Linux)
cd "$(dirname "$0")"
echo -e "\n🌿 Starting MedCare v2...\n"
[ ! -f server/.env ] && echo "❌ Run INSTALL.sh first." && exit 1
[ ! -d server/node_modules ] || [ ! -d client/node_modules ] && echo "❌ Packages missing — run INSTALL.sh first." && exit 1

echo "🚀 Starting backend on port 5000..."
(cd server && node index.js) &
SERVER_PID=$!
trap "kill $SERVER_PID 2>/dev/null" EXIT
sleep 3

echo "🌐 Starting React on port 3000..."
echo "✅ App: http://localhost:3000"
echo "Press Ctrl+C to stop everything."
cd client && npm start
