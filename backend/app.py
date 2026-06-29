import asyncio
import json
import socket
import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from collections import defaultdict

from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn

from database import (
    SessionLocal, create_detection, get_all_detections,
    wipe_detections, Base, engine
)

# ═══════════════════════════════════════════════════
# CONFIGURATION
# ═══════════════════════════════════════════════════

DEFAULT_NODE = socket.gethostname() or "webcam-0"  # Computer name
START_TIME = datetime.now(timezone.utc)  # When server started (for real uptime)

# ONLY THESE ANIMALS ARE ALLOWED IN THE SYSTEM
# Everything else is rejected at the server level
TARGET_ANIMALS = {
    "elephant", "deer", "tiger", "cow", "cattle", "buffalo",
    "boar", "wild boar", "lion", "leopard", "bear"
}

# ═══════════════════════════════════════════════════
# WEBSOCKET HUB (Broadcasts to all connected dashboards)
# ═══════════════════════════════════════════════════
class Hub:
    def __init__(self):
        self.clients = set()  # All connected website clients
        self.lock = asyncio.Lock()

    async def join(self, ws: WebSocket):
        await ws.accept()
        async with self.lock:
            self.clients.add(ws)

    async def leave(self, ws: WebSocket):
        async with self.lock:
            self.clients.discard(ws)

    async def broadcast(self, payload: dict):
        """Send data to ALL connected dashboards instantly."""
        dead = []
        for ws in list(self.clients):
            try:
                await ws.send_text(json.dumps(payload))
            except Exception:
                dead.append(ws)
        for ws in dead:
            await self.leave(ws)

hub = Hub()

# ═══════════════════════════════════════════════════
# LIFESPAN: Runs when server starts/stops
# ═══════════════════════════════════════════════════
@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)  # Ensure database exists
    yield

app = FastAPI(lifespan=lifespan)

# Allow ANY website to connect (needed for frontend on different port)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ═══════════════════════════════════════════════════
# API ENDPOINTS (URLs the frontend/camera can call)
# ═══════════════════════════════════════════════════

@app.get("/health")
def health():
    """Check if server is alive. Returns REAL uptime."""
    uptime = datetime.now(timezone.utc) - START_TIME
    return {
        "status": "online",
        "uptime_seconds": int(uptime.total_seconds()),
        "start_time": START_TIME.isoformat()
    }

@app.get("/config")
def get_config():
    """Tell the camera which animals to watch."""
    return {"targets": list(TARGET_ANIMALS)}

@app.post("/config")
def set_config(targets: list[str] = Body(...)):
    """Change target animals from the website."""
    global TARGET_ANIMALS
    TARGET_ANIMALS = set(t.lower().strip() for t in targets)
    return {"status": "ok", "targets": list(TARGET_ANIMALS)}

@app.post("/alert")
async def ingest(req: Request):
    """Receive detection from edge camera."""
    body = await req.json()
    species = str(body.get("species", "unknown")).strip().lower()
    confidence = float(body.get("confidence", 0))
    
    # ═══ CRITICAL FILTER ═══
    # Reject non-target animals at the SERVER level
    if species not in TARGET_ANIMALS:
        return {"status": "ignored", "reason": "Non-target animal"}
    
    location = str(body.get("location") or body.get("zone") or DEFAULT_NODE)
    image = body.get("image") or body.get("image_b64") or ""
    
    # Clean up image format if needed
    if image and isinstance(image, str) and image.startswith("data:"):
        image = image.split(",", 1)[-1]
    
    ts = body.get("timestamp") or datetime.now(timezone.utc).isoformat()

    db = SessionLocal()
    try:
        det = create_detection(
            db=db,
            animal_name=species.title(),  # Capitalize first letter
            confidence_score=confidence,
            location=location,
            time_str=ts,
            photo_b64=image
        )
        
        # Prepare data for broadcast
        payload = {
            "id": det.id,
            "species": det.animal_name,
            "confidence": det.confidence_score,
            "location": det.location,
            "image": det.photo,
            "timestamp": det.time,
        }
        
        # INSTANTLY push to all connected dashboards
        await hub.broadcast(payload)
        
        return {"status": "ok", "id": det.id, "triggered": True}
    finally:
        db.close()

@app.get("/alerts")
def alerts():
    """Get recent detections for the dashboard."""
    db = SessionLocal()
    try:
        rows = get_all_detections(db, limit=50)
        # Extra safety: only return target animals
        filtered = [r for r in rows if r.animal_name.lower() in TARGET_ANIMALS]
        
        return JSONResponse([
            {
                "id": r.id,
                "species": r.animal_name,
                "confidence": r.confidence_score,
                "location": r.location,
                "image": r.photo,
                "timestamp": r.time,
            }
            for r in filtered
        ])
    finally:
        db.close()

@app.get("/stats")
def get_stats():
    """Get dashboard statistics (numbers for the 4 cards)."""
    db = SessionLocal()
    try:
        rows = get_all_detections(db, limit=500)
        target_rows = [r for r in rows if r.animal_name.lower() in TARGET_ANIMALS]
        
        # Count detections per hour (for the bar chart)
        buckets = defaultdict(int)
        for r in target_rows:
            try:
                hour = int(r.time.split("T")[1].split(":")[0])
                buckets[hour] += 1
            except:
                pass
        
        hourly = [{"hour": h, "count": buckets.get(h, 0)} for h in range(24)]
        
        # Find top species
        species_counts = defaultdict(int)
        for r in target_rows:
            species_counts[r.animal_name] += 1
        
        top_species = max(species_counts, key=species_counts.get) if species_counts else "--"
        
        # Find peak hour
        peak = max(hourly, key=lambda x: x["count"]) if any(buckets.values()) else {"hour": 0, "count": 0}
        peak_str = f"{peak['hour']:02d}:00" if peak["count"] > 0 else "--"
        
        # REAL uptime calculation
        uptime = datetime.now(timezone.utc) - START_TIME
        
        return JSONResponse({
            "total_detections": len(target_rows),
            "top_species": top_species,
            "peak_hour": peak_str,
            "hourly": hourly,
            "status": "online",
            "uptime_seconds": int(uptime.total_seconds())
        })
    finally:
        db.close()

@app.get("/clear")
def clear():
    """Delete all records."""
    db = SessionLocal()
    try:
        wipe_detections(db)
        return {"status": "cleared"}
    except Exception as e:
        return JSONResponse({"status": "error", "detail": str(e)}, status_code=500)
    finally:
        db.close()

@app.websocket("/ws")
async def ws_endpoint(ws: WebSocket):
    """WebSocket endpoint for real-time updates."""
    await hub.join(ws)
    try:
        while True:
            await ws.receive_text()  # Keep connection alive
    except WebSocketDisconnect:
        await hub.leave(ws)
    except Exception:
        await hub.leave(ws)

# ═══════════════════════════════════════════════════
# START SERVER
# ═══════════════════════════════════════════════════
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)