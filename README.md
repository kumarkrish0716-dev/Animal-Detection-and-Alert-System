# WildGuard 🐘🌿

**Real-time Animal Detection & Alert System Dashboard**

A production-ready full-stack web dashboard for monitoring wildlife intrusions, powered by a YOLOv8n + Arduino hardware pipeline.

---

## Quick Start (One Command)

```bash
chmod +x setup.sh && ./setup.sh
```

This will:
1. Create a Python virtual environment
2. Install backend dependencies
3. Seed the database with 200 realistic fake detections
4. Start the FastAPI backend on `http://localhost:8000`
5. Install frontend dependencies
6. Start the React dashboard on `http://localhost:5173`

---

## Manual Setup

### Backend

```bash
# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
cd backend
pip install -r requirements.txt

# Seed the database (run from project root)
cd ..
PYTHONPATH=. python backend/seed.py

# Start the backend
PYTHONPATH=. uvicorn backend.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Dashboard available at: **http://localhost:5173**  
API docs (Swagger): **http://localhost:8000/docs**

---

## Simulate a Detection (No Hardware Needed)

### Option A: Python simulator (recommended for live demo)
```bash
source .venv/bin/activate
python simulate_detection.py
```
Sends a new random detection every 3-8 seconds and heartbeats every 10 seconds.

### Option B: Single curl command
```bash
curl -X POST http://localhost:8000/api/detections \
  -H "Content-Type: application/json" \
  -d '{
    "animal_name": "Asian Elephant",
    "confidence": 0.94,
    "location": "North Perimeter",
    "alert_triggered": true
  }'
```

---

## Simulate a Tamper Alert

```bash
curl -X POST http://localhost:8000/api/heartbeat \
  -H "Content-Type: application/json" \
  -d '{"node_id": "edge-node-01", "status": "OFFLINE"}'
```

This triggers the `system_alert` WebSocket event — the dashboard will show a red "OFFLINE / POTENTIAL TAMPER" indicator in the navbar.

---

## Seed Database Manually

```bash
source .venv/bin/activate
cd backend && python seed.py
```

---

## Project Structure

```
wildguard/
├── backend/
│   ├── main.py              # FastAPI app entry
│   ├── database.py          # Async SQLAlchemy + SQLite
│   ├── models.py            # ORM models
│   ├── schemas.py           # Pydantic schemas
│   ├── websocket_manager.py # WS connection manager
│   ├── routers/
│   │   ├── detections.py    # Detection CRUD
│   │   ├── analytics.py     # Summary + trends
│   │   └── health.py        # Health + heartbeat
│   ├── seed.py              # 200 fake detections
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── hooks/           # useWebSocket, useDetections
│       ├── components/      # All UI components
│       ├── pages/           # Overview, Detections, Analytics, Emergency, Settings
│       ├── services/api.js  # Axios API client
│       ├── store/           # Zustand global state
│       └── utils/           # Formatters and severity helpers
├── simulate_detection.py    # Live demo script
├── setup.sh                 # One-command setup
├── progress.md              # Build log
└── PROJECT_OVERVIEW.md      # Architecture documentation
```

---

## Architecture

```
[Webcam] → [YOLOv8n Python Script] → [Arduino (Buzzer + LED)]
                    ↓
           [POST /api/detections]
                    ↓
          [FastAPI + SQLite Backend]
          ├── Stores detection in DB
          └── Broadcasts via WebSocket
                    ↓
          [React Dashboard (Vite)]
          ├── Overview: Live feed + charts
          ├── Detections: Full paginated log
          ├── Analytics: Trend analysis
          ├── Emergency: Helplines + report form
          └── Settings: Thresholds + preferences
```

See [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) for the full technical deep-dive.
