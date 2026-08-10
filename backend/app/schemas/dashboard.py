from typing import List
from pydantic import BaseModel, ConfigDict
from app.schemas.clothing import ClothingOut

class DashboardStatsOut(BaseModel):
    total_clothes: int
    total_outfits: int
    favorite_outfits_count: int
    laundry_items: int
    unavailable_items: int
    recent_uploads: List[ClothingOut]

    model_config = ConfigDict(from_attributes=True)
