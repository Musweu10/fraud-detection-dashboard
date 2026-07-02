#!/bin/bash

# Change to the directory where the script is located
cd "$(dirname "$0")"

echo "========================================="
echo " Restarting Fraud Detection System"
echo "========================================="

./stop.sh
echo "Waiting for processes to fully terminate..."
sleep 2
./start.sh
