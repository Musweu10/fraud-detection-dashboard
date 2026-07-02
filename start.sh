#!/bin/bash

# Change to the directory where the script is located
cd "$(dirname "$0")"

echo "========================================="
echo " Starting Fraud Detection System"
echo "========================================="

# Stop any existing processes first to prevent port conflicts
./stop.sh > /dev/null 2>&1

echo "[1/2] Starting FastAPI Backend..."
# Run the backend in the background and redirect output to fastapi.log
venv/bin/uvicorn main:app --port 8000 > fastapi.log 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > .backend.pid
echo "  -> Backend is running on http://127.0.0.1:8000 (PID: $BACKEND_PID)"

echo "[2/2] Starting Next.js Frontend..."
# Run the frontend in the background and redirect output to nextjs.log
pnpm dev > nextjs.log 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > .frontend.pid
echo "  -> Frontend is running on http://localhost:3000 (PID: $FRONTEND_PID)"

echo ""
echo "========================================="
echo " System is successfully running in the background!"
echo " - Dashboard UI: http://localhost:3000"
echo " - API Endpoints: http://127.0.0.1:8000"
echo ""
echo " To view logs, run:"
echo "   tail -f fastapi.log"
echo "   tail -f nextjs.log"
echo ""
echo " To stop the system, run: ./stop.sh"
echo "========================================="
