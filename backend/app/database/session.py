from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# Set up engine with pool pre-ping to handle network drops/disconnects gracefully (vital for remote databases like Supabase)
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    """
    FastAPI dependency that yields a database session and ensures it is closed 
    once the request finishes.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
