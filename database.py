import os
from sqlalchemy import Column, Float, Integer, String, Text, create_engine, func
from sqlalchemy.orm import declarative_base, sessionmaker

# Get the folder where this file is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Create the database file path: Animal_Detection/backend/wildguard.db
DB_PATH = os.path.join(BASE_DIR, "wildguard.db")

# Create the database URL for SQLAlchemy
DATABASE_URL = f"sqlite:///{DB_PATH}"

# Create the database engine (the connection to the file)
engine = create_engine(
    DATABASE_URL, 
    connect_args={"check_same_thread": False}  # Allow multiple threads to access
)

# Create a session factory (creates database sessions when needed)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

# Base class for all database tables
Base = declarative_base()

# ═══════════════════════════════════════════════════
# DATABASE TABLE DEFINITION
# ═══════════════════════════════════════════════════
class Detection(Base):
    __tablename__ = "detections"  # Table name in the database
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    time = Column(String, nullable=False)           # When detected (ISO timestamp)
    location = Column(String, nullable=False)       # Where detected
    photo = Column(Text, nullable=False)            # Base64 encoded image
    animal_name = Column(String, nullable=False)    # Animal type
    confidence_score = Column(Float, nullable=False) # How sure AI is (0.0 to 1.0)

# Create the actual database file and tables (runs once)
Base.metadata.create_all(bind=engine)

# ═══════════════════════════════════════════════════
# HELPER FUNCTIONS
# ═══════════════════════════════════════════════════

def get_db():
    """Create a new database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_detection(db, animal_name: str, confidence_score: float, location: str, time_str: str, photo_b64: str):
    """Save a new animal detection to the database."""
    detection = Detection(
        time=time_str,
        location=location,
        photo=photo_b64,
        animal_name=animal_name,
        confidence_score=confidence_score
    )
    db.add(detection)      # Add to session
    db.commit()            # Save to disk
    db.refresh(detection)  # Get the ID that was auto-assigned
    return detection

def get_all_detections(db, limit=500):
    """Get recent detections, newest first."""
    return db.query(Detection).order_by(Detection.id.desc()).limit(limit).all()

def wipe_detections(db):
    """Delete all records (for reset)."""
    try:
        num_deleted = db.query(Detection).delete()
        db.commit()
        return num_deleted
    except Exception as e:
        db.rollback()
        raise e