from datetime import datetime, date
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete

from backend.database import get_db
from backend.models import Detection
from backend.schemas import DetectionCreate, DetectionOut, DetectionListOut, PaginatedDetections
from backend.websocket_manager import manager

router = APIRouter(prefix="/api/detections", tags=["detections"])

SEVERITY_MAP = {
    "asian elephant": "HIGH",
    "wild boar": "HIGH",
    "leopard": "MEDIUM",
    "tiger": "MEDIUM",
    "wolf": "MEDIUM",
    "hyena": "MEDIUM",
    "spotted deer": "LOW",
    "cow": "LOW",
    "cattle": "LOW",
    "monkey": "LOW",
    "canine": "MEDIUM",
    "dog": "LOW",
}


def compute_severity(animal_name: str) -> str:
    lower = animal_name.lower()
    return SEVERITY_MAP.get(lower, "LOW")


@router.post("", status_code=201, response_model=DetectionOut)
async def create_detection(payload: DetectionCreate, db: AsyncSession = Depends(get_db)):
    severity = compute_severity(payload.animal_name)
    detection = Detection(
        animal_name=payload.animal_name,
        confidence=payload.confidence,
        location=payload.location,
        image_base64=payload.image_base64,
        alert_triggered=payload.alert_triggered,
        severity=severity,
        timestamp=datetime.utcnow(),
    )
    db.add(detection)
    await db.commit()
    await db.refresh(detection)

    # Broadcast to all WS clients
    await manager.broadcast("new_detection", {
        "id": detection.id,
        "timestamp": detection.timestamp.isoformat(),
        "animal_name": detection.animal_name,
        "confidence": detection.confidence,
        "location": detection.location,
        "severity": detection.severity,
        "alert_triggered": detection.alert_triggered,
        "image_base64": detection.image_base64,
    })

    return detection


@router.get("", response_model=PaginatedDetections)
async def list_detections(
    limit: int = Query(50, le=200),
    offset: int = Query(0, ge=0),
    animal_name: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    alert_triggered: Optional[bool] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Detection)
    count_stmt = select(func.count()).select_from(Detection)

    if animal_name:
        stmt = stmt.where(Detection.animal_name.ilike(f"%{animal_name}%"))
        count_stmt = count_stmt.where(Detection.animal_name.ilike(f"%{animal_name}%"))
    if severity:
        stmt = stmt.where(Detection.severity == severity.upper())
        count_stmt = count_stmt.where(Detection.severity == severity.upper())
    if start_date:
        stmt = stmt.where(Detection.timestamp >= datetime.combine(start_date, datetime.min.time()))
        count_stmt = count_stmt.where(Detection.timestamp >= datetime.combine(start_date, datetime.min.time()))
    if end_date:
        stmt = stmt.where(Detection.timestamp <= datetime.combine(end_date, datetime.max.time()))
        count_stmt = count_stmt.where(Detection.timestamp <= datetime.combine(end_date, datetime.max.time()))
    if alert_triggered is not None:
        stmt = stmt.where(Detection.alert_triggered == alert_triggered)
        count_stmt = count_stmt.where(Detection.alert_triggered == alert_triggered)

    total_result = await db.execute(count_stmt)
    total = total_result.scalar_one()

    stmt = stmt.order_by(Detection.timestamp.desc()).offset(offset).limit(limit)
    result = await db.execute(stmt)
    items = result.scalars().all()

    return PaginatedDetections(total=total, items=items)


@router.get("/{detection_id}", response_model=DetectionOut)
async def get_detection(detection_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Detection).where(Detection.id == detection_id))
    detection = result.scalar_one_or_none()
    if not detection:
        raise HTTPException(status_code=404, detail="Detection not found")
    return detection


@router.delete("/{detection_id}")
async def delete_detection(detection_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Detection).where(Detection.id == detection_id))
    detection = result.scalar_one_or_none()
    if not detection:
        raise HTTPException(status_code=404, detail="Detection not found")
    await db.execute(delete(Detection).where(Detection.id == detection_id))
    await db.commit()
    return {"success": True}
