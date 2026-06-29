# WildGuard — Project Overview

## What Is WildGuard?

WildGuard is a real-time animal intrusion detection and alert system built for wildlife-human conflict zones — specifically designed for environments near forest edges, agricultural lands, and protected perimeters in India. It serves as the centralized monitoring dashboard for a full hardware+AI pipeline.

### End-to-End System Flow

```
[Webcam] → [Python + YOLOv8n] → [Arduino Uno (Buzzer + LED)]
                                ↓
                        [FastAPI Backend]
                        ├── SQLite DB (persists detections)
                        └── WebSocket broadcast
                                ↓
                        [React Dashboard]
                        ├── Live feed of events
                        ├── Charts and analytics
                        ├── Alert banners for HIGH severity
                        └── Emergency contact system
```

1. A laptop webcam continuously streams frames into a Python detection script.
2. YOLOv8n (nano, fast) processes each frame. If confidence ≥ 0.75 for an animal class, it triggers.
3. Python sends byte `'1'` over USB serial at 9600 baud to Arduino Uno.
4. Arduino activates a buzzer (Pin 13) and strobe LED (Pin 2, 150ms toggle).
5. Python simultaneously POSTs detection metadata to the FastAPI backend.
6. FastAPI stores it in SQLite and broadcasts a WebSocket event to all connected clients.
7. The React dashboard updates in real-time: live feed, charts, alerts.

---

## Full Tech Stack

### Backend

| Technology | Why Chosen |
|---|---|
| **FastAPI** | Async-native Python framework with automatic OpenAPI docs, perfect for WebSocket + REST coexistence |
| **SQLAlchemy (async)** | ORM with async support via `asyncpg`/`aiosqlite`, type-safe models, easy migrations |
| **aiosqlite** | Async SQLite driver — SQLite is ideal here: embedded, no separate server, sufficient for edge deployment |
| **SQLite** | Zero-ops database. For a field-deployed wildlife monitoring station, a managed DB would be overkill |
| **Pydantic v2** | Input validation and serialization — FastAPI's native schema layer, great DX |
| **uvicorn** | ASGI server for FastAPI, supports WebSockets natively |
| **Faker** | Realistic seed data generation for testing the dashboard without hardware |

### Frontend

| Technology | Why Chosen |
|---|---|
| **React 18** | Component model, hooks ecosystem, vast community — ideal for real-time dashboards |
| **Vite** | Extremely fast HMR and build tool for React; superior to CRA for development speed |
| **Tailwind CSS** | Utility-first CSS with a design system built-in — ideal for dark theme dashboards |
| **Recharts** | Composable React charting library — lightweight, responsive, works well with Tailwind |
| **Zustand** | Minimal global state management — no boilerplate compared to Redux, ideal for real-time event store |
| **Axios** | HTTP client with interceptors, cleaner error handling than fetch |
| **React Router v6** | Client-side routing for multi-page dashboard |

---

## System Architecture

The system follows a clean three-tier architecture:

### Tier 1: Edge Hardware (Out of scope for this codebase)
- Webcam + laptop running YOLOv8n Python script
- Arduino Uno connected via USB serial

### Tier 2: Backend (FastAPI + SQLite)
- Single `main.py` wires up the app with routers and CORS
- `database.py` creates the async SQLAlchemy engine and session factory
- `models.py` defines ORM models (`Detection`, `SystemHeartbeat`)
- `schemas.py` defines Pydantic I/O schemas
- `routers/detections.py`: CRUD for detections + triggers WebSocket broadcast
- `routers/analytics.py`: Aggregated statistics computed from DB queries
- `routers/health.py`: System health check endpoint
- `websocket_manager.py`: Manages all open WebSocket connections, fan-out broadcast
- On detection POST: store in DB → get severity → broadcast `new_detection` event
- On heartbeat POST with OFFLINE status: store heartbeat → broadcast `system_alert`
- A background task logs connected WebSocket client count every 30 seconds

### Tier 3: Frontend (React + Vite)
- `useWebSocket.js`: Hook that maintains WS connection with exponential backoff reconnect
- `useStore.js` (Zustand): Global state — `detections`, `liveEvents`, `systemStatus`, `activeAlert`
- On `new_detection` WS event: add to `detections` and `liveEvents`, optionally trigger `activeAlert`
- On `system_alert` WS event: set `systemStatus = 'OFFLINE'`, show banner
- Pages: Overview, Detections (paginated table), Analytics (charts), Emergency, Settings

---

## API Contract

### POST /api/detections
**Request Body:**
```json
{
  "animal_name": "Asian Elephant",
  "confidence": 0.94,
  "location": "North Perimeter",
  "image_base64": "...(optional base64 JPEG)...",
  "alert_triggered": true
}
```
**Response 201:**
```json
{
  "id": 42,
  "timestamp": "2026-06-29T14:32:11",
  "animal_name": "Asian Elephant",
  "confidence": 0.94,
  "location": "North Perimeter",
  "image_base64": null,
  "alert_triggered": true,
  "severity": "HIGH"
}
```

### GET /api/detections
**Query Params:** `limit=50`, `offset=0`, `animal_name=`, `severity=`, `start_date=`, `end_date=`
**Response 200:** Array of detection objects (no `image_base64`)

### GET /api/detections/{id}
**Response 200:** Single detection with full `image_base64`

### DELETE /api/detections/{id}
**Response 200:** `{ "success": true }`

### GET /api/analytics/summary
**Response 200:**
```json
{
  "total_detections": 200,
  "detections_today": 12,
  "peak_hour": 14,
  "top_species": "Asian Elephant",
  "system_uptime_seconds": 3600,
  "alerts_triggered": 45,
  "species_breakdown": { "Asian Elephant": 80, "Wild Boar": 60 },
  "hourly_activity": [{ "hour": 0, "count": 3 }, ...]
}
```

### GET /api/analytics/trends
**Query:** `?days=7`
**Response 200:** `[{ "date": "2026-06-22", "count": 28 }, ...]`

### POST /api/heartbeat
**Request:** `{ "node_id": "edge-node-01", "status": "ONLINE" }`
**Response 200:** `{ "received": true, "timestamp": "2026-06-29T14:35:10" }`

### GET /api/health
**Response 200:**
```json
{
  "status": "ok",
  "db_connected": true,
  "websocket_clients": 3,
  "uptime_seconds": 7200,
  "version": "1.0.0"
}
```

---

## WebSocket Event Schema

**Endpoint:** `ws://localhost:8000/ws`

### new_detection
```json
{
  "event": "new_detection",
  "data": {
    "id": 42,
    "timestamp": "2026-06-29T14:32:11",
    "animal_name": "Asian Elephant",
    "confidence": 0.94,
    "location": "North Perimeter",
    "severity": "HIGH",
    "alert_triggered": true,
    "image_base64": "..."
  }
}
```

### system_alert
```json
{
  "event": "system_alert",
  "data": {
    "type": "NODE_OFFLINE",
    "node_id": "edge-node-01",
    "timestamp": "2026-06-29T14:35:00",
    "message": "Edge node has gone offline — possible tampering detected"
  }
}
```

### heartbeat_ack
```json
{
  "event": "heartbeat_ack",
  "data": { "timestamp": "2026-06-29T14:35:10" }
}
```

---

## Database Schema

### Table: detections
| Column | Type | Notes |
|---|---|---|
| id | INTEGER | PK, AUTOINCREMENT |
| timestamp | DATETIME | default=now, indexed |
| animal_name | VARCHAR(100) | e.g. "Asian Elephant" |
| confidence | FLOAT | 0.75–1.0 |
| location | VARCHAR(200) | e.g. "North Perimeter" |
| image_base64 | TEXT | nullable, base64 JPEG |
| alert_triggered | BOOLEAN | Arduino was activated |
| severity | VARCHAR(20) | "LOW" / "MEDIUM" / "HIGH" |

### Table: system_heartbeats
| Column | Type | Notes |
|---|---|---|
| id | INTEGER | PK, AUTOINCREMENT |
| timestamp | DATETIME | default=now |
| node_id | VARCHAR(100) | e.g. "edge-node-01" |
| status | VARCHAR(20) | "ONLINE" / "OFFLINE" / "DEGRADED" |

### Severity Logic
- `Asian Elephant`, `Wild Boar` → **HIGH**
- `Leopard`, `Tiger`, `Wolf`, `Hyena` → **MEDIUM**
- `Spotted Deer`, `Cow`, `Cattle`, `Monkey` → **LOW**

---

## How to Run Locally

### Quick Setup (One Command)
```bash
cd /home/piyush/Downloads/krish
chmod +x setup.sh && ./setup.sh
```

### Manual Setup — Backend
```bash
cd backend
pip install -r requirements.txt
python seed.py          # Insert 200 fake detections
uvicorn main:app --reload --port 8000
```

### Manual Setup — Frontend
```bash
cd frontend
npm install
npm run dev             # Starts on http://localhost:5173
```

### Simulate Live Detections (No Hardware Needed)
```bash
python simulate_detection.py
```

### Seed Database Manually
```bash
cd backend && python seed.py
```

### Test API via curl
```bash
# Simulate a detection
curl -X POST http://localhost:8000/api/detections \
  -H "Content-Type: application/json" \
  -d '{"animal_name":"Asian Elephant","confidence":0.94,"location":"North Perimeter","alert_triggered":true}'

# Simulate a tamper alert
curl -X POST http://localhost:8000/api/heartbeat \
  -H "Content-Type: application/json" \
  -d '{"node_id":"edge-node-01","status":"OFFLINE"}'
```

---

## Known Limitations

| Limitation | Future Enhancement |
|---|---|
| SQLite doesn't support concurrent writes at scale | Migrate to PostgreSQL with asyncpg for production deployments |
| No authentication — any POST can inject detections | Add JWT-based auth for hardware node registration |
| Image base64 stored in DB | Move to object storage (S3/MinIO), store URL instead |
| Single-node WebSocket — no horizontal scaling | Add Redis pub/sub for multi-instance WS fan-out |
| YOLOv8n model not included in repo | Add model download script / Docker container |
| No persistent alert history | Add `alerts` table with acknowledgment workflow |
| Emergency contacts are static | Add admin panel to manage contacts dynamically |
| Settings only in localStorage | Sync settings to backend for multi-device access |
