from datetime import date, datetime
from enum import Enum
from typing import List, Optional, Any
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field, model_validator

# Enums matching spec
class CategoryEnum(str, Enum):
    TOPWEAR = "Topwear"
    BOTTOMWEAR = "Bottomwear"
    FOOTWEAR = "Footwear"
    OUTERWEAR = "Outerwear"
    ACCESSORIES = "Accessories"
    ETHNIC = "Ethnic"
    SPORTSWEAR = "Sportswear"
    SLEEPWEAR = "Sleepwear"
    FORMAL = "Formal"

class TopwearSubcategoryEnum(str, Enum):
    TSHIRT = "T-Shirt"
    SHIRT = "Shirt"
    HOODIE = "Hoodie"
    SWEATER = "Sweater"
    TANKTOP = "Tank Top"
    KURTA = "Kurta"
    POLO = "Polo"
    JACKET = "Jacket"

class BottomwearSubcategoryEnum(str, Enum):
    JEANS = "Jeans"
    CARGO = "Cargo"
    TROUSER = "Trouser"
    JOGGER = "Jogger"
    SHORTS = "Shorts"
    SKIRT = "Skirt"
    LEGGINGS = "Leggings"

class FootwearSubcategoryEnum(str, Enum):
    SNEAKERS = "Sneakers"
    BOOTS = "Boots"
    SANDALS = "Sandals"
    FORMAL_SHOES = "Formal Shoes"
    SLIPPERS = "Slippers"

class SeasonEnum(str, Enum):
    SUMMER = "Summer"
    WINTER = "Winter"
    MONSOON = "Monsoon"
    SPRING = "Spring"
    AUTUMN = "Autumn"
    ALL_SEASON = "All Season"

class OccasionEnum(str, Enum):
    CASUAL = "Casual"
    FORMAL = "Formal"
    OFFICE = "Office"
    PARTY = "Party"
    WEDDING = "Wedding"
    GYM = "Gym"
    TRAVEL = "Travel"
    COLLEGE = "College"
    FESTIVAL = "Festival"

class StatusEnum(str, Enum):
    AVAILABLE = "Available"
    IN_LAUNDRY = "In Laundry"
    UNAVAILABLE = "Unavailable"
    DONATED = "Donated"
    ARCHIVED = "Archived"


class ClothingBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    image: str = Field(..., description="Public URL of the stored image in Supabase Storage")
    description: Optional[str] = None
    category: CategoryEnum
    subcategory: str = Field(..., min_length=1, max_length=50)
    primary_color: str = Field(..., min_length=1, max_length=50)
    secondary_color: Optional[str] = Field(None, max_length=50)
    pattern: Optional[str] = Field(None, max_length=50)
    material: Optional[str] = Field(None, max_length=50)
    brand: Optional[str] = Field(None, max_length=100)
    size: Optional[str] = Field(None, max_length=50)
    fit: Optional[str] = Field(None, max_length=50)
    season: SeasonEnum
    occasion: OccasionEnum
    purchase_date: Optional[date] = None
    favorite: bool = False
    status: StatusEnum = StatusEnum.AVAILABLE

    # Future AI Reserved Fields (Optional in API, validated if provided)
    ai_tags: Optional[dict] = None
    ai_embedding: Optional[List[float]] = None
    ai_confidence: Optional[float] = None
    ai_metadata: Optional[dict] = None

    @model_validator(mode="after")
    def validate_subcategory(self) -> "ClothingBase":
        cat = self.category
        sub = self.subcategory
        
        # Validations for categories with strict subcategory lists
        if cat == CategoryEnum.TOPWEAR:
            valid_subs = [s.value for s in TopwearSubcategoryEnum]
            if sub not in valid_subs:
                raise ValueError(f"Subcategory '{sub}' is not valid for category Topwear. Allowed values: {valid_subs}")
        elif cat == CategoryEnum.BOTTOMWEAR:
            valid_subs = [s.value for s in BottomwearSubcategoryEnum]
            if sub not in valid_subs:
                raise ValueError(f"Subcategory '{sub}' is not valid for category Bottomwear. Allowed values: {valid_subs}")
        elif cat == CategoryEnum.FOOTWEAR:
            valid_subs = [s.value for s in FootwearSubcategoryEnum]
            if sub not in valid_subs:
                raise ValueError(f"Subcategory '{sub}' is not valid for category Footwear. Allowed values: {valid_subs}")
        return self


class ClothingCreate(ClothingBase):
    pass


class ClothingUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    image: Optional[str] = None
    description: Optional[str] = None
    category: Optional[CategoryEnum] = None
    subcategory: Optional[str] = Field(None, min_length=1, max_length=50)
    primary_color: Optional[str] = Field(None, min_length=1, max_length=50)
    secondary_color: Optional[str] = Field(None, max_length=50)
    pattern: Optional[str] = Field(None, max_length=50)
    material: Optional[str] = Field(None, max_length=50)
    brand: Optional[str] = Field(None, max_length=100)
    size: Optional[str] = Field(None, max_length=50)
    fit: Optional[str] = Field(None, max_length=50)
    season: Optional[SeasonEnum] = None
    occasion: Optional[OccasionEnum] = None
    purchase_date: Optional[date] = None
    favorite: Optional[bool] = None
    status: Optional[StatusEnum] = None

    # Future AI Reserved Fields
    ai_tags: Optional[dict] = None
    ai_embedding: Optional[List[float]] = None
    ai_confidence: Optional[float] = None
    ai_metadata: Optional[dict] = None

    @model_validator(mode="after")
    def validate_subcategory(self) -> "ClothingUpdate":
        cat = self.category
        sub = self.subcategory
        
        # Only validate if both category and subcategory are being updated,
        # or if we have category details to check.
        if cat and sub:
            if cat == CategoryEnum.TOPWEAR:
                valid_subs = [s.value for s in TopwearSubcategoryEnum]
                if sub not in valid_subs:
                    raise ValueError(f"Subcategory '{sub}' is not valid for category Topwear")
            elif cat == CategoryEnum.BOTTOMWEAR:
                valid_subs = [s.value for s in BottomwearSubcategoryEnum]
                if sub not in valid_subs:
                    raise ValueError(f"Subcategory '{sub}' is not valid for category Bottomwear")
            elif cat == CategoryEnum.FOOTWEAR:
                valid_subs = [s.value for s in FootwearSubcategoryEnum]
                if sub not in valid_subs:
                    raise ValueError(f"Subcategory '{sub}' is not valid for category Footwear")
        return self


class ClothingStatusUpdate(BaseModel):
    status: StatusEnum


class ClothingFavoriteUpdate(BaseModel):
    favorite: bool


class ClothingOut(ClothingBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
