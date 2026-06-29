import asyncio
import logging
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from backend.database import init_db
from backend.routers import detections, analytics, health
from backend.websocket_manager import manager

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("wildguard")

_start_time = time.time()


async def log_clients_periodically():
    """Background task: log WS client count every 30 seconds."""
    while True:
        await asyncio.sleep(30)
        logger.info(f"[Heartbeat] Active WebSocket clients: {manager.client_count()}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("WildGuard backend starting up...")
    await init_db()
    logger.info("Database initialized.")
    task = asyncio.create_task(log_clients_periodically())
    yield
    task.cancel()
    logger.info("WildGuard backend shutting down.")


app = FastAPI(
    title="WildGuard API",
    description="Real-time Animal Detection and Alert System",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(detections.router)
app.include_router(analytics.router)
app.include_router(health.router)


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive; client can send pings
            data = await websocket.receive_text()
            logger.debug(f"WS received: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.warning(f"WS error: {e}")
        manager.disconnect(websocket)
