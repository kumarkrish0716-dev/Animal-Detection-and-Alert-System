from datetime import datetime, timedelta
from collections import Counter
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from backend.database import get_db
from backend.models import Detection
from backend.schemas import AnalyticsSummary, HourlyActivity, TrendPoint
import time

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

_start_time = time.time()


@router.get("/summary", response_model=AnalyticsSummary)
async def get_summary(db: AsyncSession = Depends(get_db)):
    # Total detections
    total_result = await db.execute(select(func.count()).select_from(Detection))
    total = total_result.scalar_one()

    # Today's detections
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_result = await db.execute(
        select(func.count()).select_from(Detection).where(Detection.timestamp >= today_start)
    )
    detections_today = today_result.scalar_one()

    # Alerts triggered
    alerts_result = await db.execute(
        select(func.count()).select_from(Detection).where(Detection.alert_triggered == True)  # noqa: E712
    )
    alerts_triggered = alerts_result.scalar_one()

    # All detections for breakdown
    all_result = await db.execute(select(Detection.animal_name, Detection.timestamp))
    rows = all_result.all()

    # Species breakdown
    species_counter: Counter = Counter()
    hour_counter: Counter = Counter()

    for animal_name, ts in rows:
        species_counter[animal_name] += 1
        if ts:
            hour_counter[ts.hour] += 1

    top_species = species_counter.most_common(1)[0][0] if species_counter else "N/A"
    peak_hour = hour_counter.most_common(1)[0][0] if hour_counter else 0
    species_breakdown = dict(species_counter)

    hourly_activity = [
        HourlyActivity(hour=h, count=hour_counter.get(h, 0)) for h in range(24)
    ]

    uptime = int(time.time() - _start_time)

    return AnalyticsSummary(
        total_detections=total,
        detections_today=detections_today,
        peak_hour=peak_hour,
        top_species=top_species,
        system_uptime_seconds=uptime,
        alerts_triggered=alerts_triggered,
        species_breakdown=species_breakdown,
        hourly_activity=hourly_activity,
    )


@router.get("/trends", response_model=list[TrendPoint])
async def get_trends(days: int = Query(7, ge=1, le=90), db: AsyncSession = Depends(get_db)):
    cutoff = datetime.utcnow() - timedelta(days=days)
    result = await db.execute(
        select(Detection.timestamp).where(Detection.timestamp >= cutoff)
    )
    rows = result.scalars().all()

    day_counter: Counter = Counter()
    for ts in rows:
        if ts:
            day_str = ts.strftime("%Y-%m-%d")
            day_counter[day_str] += 1

    trend_points = []
    for i in range(days):
        day = (datetime.utcnow() - timedelta(days=days - 1 - i)).strftime("%Y-%m-%d")
        trend_points.append(TrendPoint(date=day, count=day_counter.get(day, 0)))

    return trend_points
