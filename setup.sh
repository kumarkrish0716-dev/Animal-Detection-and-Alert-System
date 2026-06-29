#!/bin/bash
# WildGuard Setup Script
# Usage: chmod +x setup.sh && ./setup.sh

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "================================================"
echo "   WildGuard — Setup Script"
echo "================================================"

# ─── Backend ─────────────────────────────────────
echo ""
echo "[1/4] Creating Python virtual environment..."
python3 -m venv .venv
source .venv/bin/activate

echo "[2/4] Installing backend dependencies..."
pip install -r backend/requirements.txt -q

echo "[3/4] Seeding database with 200 fake detections..."
cd backend && python seed.py && cd ..

echo "[4/4] Starting backend (uvicorn on port 8000)..."
PYTHONPATH="$SCRIPT_DIR" .venv/bin/uvicorn backend.main:app --reload --port 8000 &
BACKEND_PID=$!
echo "Backend started with PID $BACKEND_PID"
sleep 2

# ─── Frontend ────────────────────────────────────
echo ""
echo "[5/4] Installing frontend dependencies..."
cd frontend
npm install -q

echo "[6/4] Starting frontend dev server (Vite on port 5173)..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "================================================"
echo "✅ WildGuard is running!"
echo "   Dashboard:   http://localhost:5173"
echo "   API docs:    http://localhost:8000/docs"
echo ""
echo "To simulate live detections (no hardware needed):"
echo "   source .venv/bin/activate && python simulate_detection.py"
echo ""
echo "Press Ctrl+C to stop both servers."
echo "================================================"

# Wait for Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" INT
wait
