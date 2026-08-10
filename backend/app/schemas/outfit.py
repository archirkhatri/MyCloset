from datetime import datetime
from typing import List, Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.clothing import OccasionEnum, ClothingOut

class OutfitBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    occasion: OccasionEnum
    notes: Optional[str] = None
    favorite: bool = False

class OutfitCreate(OutfitBase):
    # Expect a list of UUIDs representing the clothing items to link
    item_ids: List[UUID] = Field(..., min_length=1, description="List of clothing item UUIDs representing this outfit")

class OutfitUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    occasion: Optional[OccasionEnum] = None
    notes: Optional[str] = None
    favorite: Optional[bool] = None
    item_ids: Optional[List[UUID]] = None

class OutfitOut(OutfitBase):
    id: UUID
    user_id: UUID
    items: List[ClothingOut] = []
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
