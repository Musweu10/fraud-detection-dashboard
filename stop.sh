#!/bin/bash

# Change to the directory where the script is located
cd "$(dirname "$0")"

echo "========================================="
echo " Stopping Fraud Detection System"
echo "========================================="

# Stop Backend
if [ -f .backend.pid ]; then
    BACKEND_PID=$(cat .backend.pid)
    echo "Stopping Backend (PID: $BACKEND_PID)..."
    kill $BACKEND_PID 2>/dev/null
    rm .backend.pid
else
    # Fallback if PID file is missing
    echo "Searching for processes on port 8000..."
    lsof -ti:8000 | xargs kill -9 2>/dev/null
fi

# Stop Frontend
if [ -f .frontend.pid ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    echo "Stopping Frontend (PID: $FRONTEND_PID)..."
    # Kill the main node process and any child processes Next.js spawns
    pkill -P $FRONTEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    rm .frontend.pid
else
    # Fallback if PID file is missing
    echo "Searching for processes on port 3000..."
    lsof -ti:3000 | xargs kill -9 2>/dev/null
fi

echo "========================================="
echo " System stopped successfully."
echo "========================================="
