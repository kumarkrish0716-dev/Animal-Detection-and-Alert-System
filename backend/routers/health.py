from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text

from backend.database import get_db
from backend.schemas import HeartbeatCreate, HeartbeatOut
from backend.models import SystemHeartbeat
from backend.websocket_manager import manager
from backend.schemas import HealthOut
import time

router = APIRouter(tags=["system"])

_start_time = time.time()


@router.post("/api/heartbeat", response_model=HeartbeatOut)
async def post_heartbeat(payload: HeartbeatCreate, db: AsyncSession = Depends(get_db)):
    hb = SystemHeartbeat(
        timestamp=datetime.utcnow(),
        node_id=payload.node_id,
        status=payload.status,
    )
    db.add(hb)
    await db.commit()

    now_iso = datetime.utcnow().isoformat()

    if payload.status == "OFFLINE":
        await manager.broadcast("system_alert", {
            "type": "NODE_OFFLINE",
            "node_id": payload.node_id,
            "timestamp": now_iso,
            "message": f"Edge node '{payload.node_id}' has gone offline — possible tampering detected",
        })
    else:
        await manager.broadcast("heartbeat_ack", {"timestamp": now_iso})

    return HeartbeatOut(received=True, timestamp=now_iso)


@router.get("/api/health", response_model=HealthOut)
async def health_check(db: AsyncSession = Depends(get_db)):
    db_ok = False
    try:
        await db.execute(text("SELECT 1"))
        db_ok = True
    except Exception:
        pass

    uptime = int(time.time() - _start_time)

    return HealthOut(
        status="ok",
        db_connected=db_ok,
        websocket_clients=manager.client_count(),
        uptime_seconds=uptime,
        version="1.0.0",
    )
