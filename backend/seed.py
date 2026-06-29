"""
seed.py — Inserts 200 realistic fake detections spread over the last 7 days.
Run from the backend directory: python seed.py
"""
import asyncio
import random
from datetime import datetime, timedelta

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import Integer, String, Float, Boolean, DateTime, Text
from sqlalchemy.orm import Mapped, mapped_column


DATABASE_URL = "sqlite+aiosqlite:///./wildguard.db"

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)


class Base(DeclarativeBase):
    pass


class Detection(Base):
    __tablename__ = "detections"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime)
    animal_name: Mapped[str] = mapped_column(String(100))
    confidence: Mapped[float] = mapped_column(Float)
    location: Mapped[str] = mapped_column(String(200))
    image_base64: Mapped[str | None] = mapped_column(Text, nullable=True)
    alert_triggered: Mapped[bool] = mapped_column(Boolean)
    severity: Mapped[str] = mapped_column(String(20))


class SystemHeartbeat(Base):
    __tablename__ = "system_heartbeats"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime)
    node_id: Mapped[str] = mapped_column(String(100))
    status: Mapped[str] = mapped_column(String(20))


ANIMALS = [
    ("Asian Elephant", "HIGH"),
    ("Wild Boar", "HIGH"),
    ("Leopard", "MEDIUM"),
    ("Wolf", "MEDIUM"),
    ("Hyena", "MEDIUM"),
    ("Spotted Deer", "LOW"),
    ("Cow", "LOW"),
    ("Monkey", "LOW"),
    ("Tiger", "MEDIUM"),
    ("Cattle", "LOW"),
]

LOCATIONS = [
    "North Perimeter",
    "South Fence Line",
    "Highway Sector 3",
    "East Boundary",
    "West Watchtower",
]

# Weighted animal selection (elephants & boars more common for realistic data)
WEIGHTS = [20, 18, 12, 8, 6, 15, 10, 8, 5, 8]


def random_timestamp(days_back: int = 7) -> datetime:
    """Generate a timestamp within the last N days with realistic hour distribution."""
    base = datetime.utcnow() - timedelta(days=random.uniform(0, days_back))
    # Weight towards active hours (6am-10pm)
    hour = random.choices(
        range(24),
        weights=[1, 1, 1, 1, 1, 2, 4, 5, 5, 5, 6, 6, 5, 5, 7, 8, 7, 6, 5, 5, 4, 3, 2, 1],
    )[0]
    return base.replace(hour=hour, minute=random.randint(0, 59), second=random.randint(0, 59), microsecond=0)


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Check existing count
        from sqlalchemy import select, func
        result = await session.execute(select(func.count()).select_from(Detection))
        existing = result.scalar_one()
        if existing >= 200:
            print(f"Already have {existing} detections — skipping seed.")
            return

        detections = []
        for _ in range(200):
            animal, severity = random.choices(ANIMALS, weights=WEIGHTS)[0]
            confidence = round(random.uniform(0.75, 0.99), 2)
            alert = severity in ("HIGH", "MEDIUM") and confidence > 0.85

            detections.append(Detection(
                timestamp=random_timestamp(),
                animal_name=animal,
                confidence=confidence,
                location=random.choice(LOCATIONS),
                image_base64=None,
                alert_triggered=alert,
                severity=severity,
            ))

        session.add_all(detections)

        # Seed some heartbeats
        for i in range(20):
            session.add(SystemHeartbeat(
                timestamp=datetime.utcnow() - timedelta(minutes=i * 5),
                node_id="edge-node-01",
                status="ONLINE",
            ))

        await session.commit()
        print(f"✅ Seeded 200 detections and 20 heartbeats into wildguard.db")


if __name__ == "__main__":
    asyncio.run(seed())
