import uuid
from datetime import date, datetime
from typing import List, Optional
from sqlalchemy import String, Text, Boolean, Date, DateTime, Float, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base
from app.models.types import SafeFloatARRAY

class Clothing(Base):
    __tablename__ = "clothes"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(index=True, nullable=False)
    image: Mapped[str] = mapped_column(String(1000), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    category: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    subcategory: Mapped[str] = mapped_column(String(50), nullable=False)
    primary_color: Mapped[str] = mapped_column(String(50), nullable=False)
    secondary_color: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    pattern: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    material: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    brand: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    size: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    fit: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    season: Mapped[str] = mapped_column(String(50), nullable=False)
    occasion: Mapped[str] = mapped_column(String(50), nullable=False)
    purchase_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    favorite: Mapped[bool] = mapped_column(Boolean, default=False)
    status: Mapped[str] = mapped_column(String(50), default="Available", nullable=False, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)

    # Future AI Integration Reserved Fields
    ai_tags: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    ai_embedding: Mapped[Optional[List[float]]] = mapped_column(SafeFloatARRAY, nullable=True)
    ai_confidence: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    ai_metadata: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    # Relationships
    outfits: Mapped[List["Outfit"]] = relationship(
        secondary="outfit_items", 
        back_populates="items"
    )
