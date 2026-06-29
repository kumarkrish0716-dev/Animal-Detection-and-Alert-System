from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# ─── Detection Schemas ────────────────────────────────────────────────────────

class DetectionCreate(BaseModel):
    animal_name: str = Field(..., max_length=100)
    confidence: float = Field(..., ge=0.0, le=1.0)
    location: str = Field(..., max_length=200)
    image_base64: Optional[str] = None
    alert_triggered: bool = False


class DetectionOut(BaseModel):
    id: int
    timestamp: datetime
    animal_name: str
    confidence: float
    location: str
    image_base64: Optional[str] = None
    alert_triggered: bool
    severity: str

    model_config = {"from_attributes": True}


class DetectionListOut(BaseModel):
    id: int
    timestamp: datetime
    animal_name: str
    confidence: float
    location: str
    alert_triggered: bool
    severity: str

    model_config = {"from_attributes": True}


class PaginatedDetections(BaseModel):
    total: int
    items: list[DetectionListOut]


# ─── Heartbeat Schemas ────────────────────────────────────────────────────────

class HeartbeatCreate(BaseModel):
    node_id: str = Field(..., max_length=100)
    status: str = Field(..., pattern="^(ONLINE|OFFLINE|DEGRADED)$")


class HeartbeatOut(BaseModel):
    received: bool
    timestamp: str


# ─── Analytics Schemas ────────────────────────────────────────────────────────

class HourlyActivity(BaseModel):
    hour: int
    count: int


class AnalyticsSummary(BaseModel):
    total_detections: int
    detections_today: int
    peak_hour: int
    top_species: str
    system_uptime_seconds: int
    alerts_triggered: int
    species_breakdown: dict[str, int]
    hourly_activity: list[HourlyActivity]


class TrendPoint(BaseModel):
    date: str
    count: int


# ─── Health Schema ────────────────────────────────────────────────────────────

class HealthOut(BaseModel):
    status: str
    db_connected: bool
    websocket_clients: int
    uptime_seconds: int
    version: str
