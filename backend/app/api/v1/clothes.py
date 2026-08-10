from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.auth.deps import get_current_user
from app.database.session import get_db
from app.schemas.clothing import (
    ClothingCreate,
    ClothingUpdate,
    ClothingStatusUpdate,
    ClothingFavoriteUpdate,
    ClothingOut,
    CategoryEnum,
    StatusEnum,
    SeasonEnum,
    OccasionEnum,
)
from app.services.clothing import clothing_service

router = APIRouter()

@router.get("", response_model=List[ClothingOut])
def list_clothes(
    category: Optional[CategoryEnum] = None,
    subcategory: Optional[str] = Query(None, max_length=50),
    status: Optional[StatusEnum] = None,
    season: Optional[SeasonEnum] = None,
    occasion: Optional[OccasionEnum] = None,
    favorite: Optional[bool] = None,
    color: Optional[str] = Query(None, max_length=50),
    search: Optional[str] = Query(None, max_length=100),
    sort_by: str = Query("newest", pattern="^(newest|oldest|alphabetical|recently_updated)$"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """
    Get a list of clothing items for the authenticated user, 
    with optional filtering, searching, and sorting.
    """
    return clothing_service.get_all_clothing(
        db,
        current_user_id,
        category=category.value if category else None,
        subcategory=subcategory,
        status=status.value if status else None,
        season=season.value if season else None,
        occasion=occasion.value if occasion else None,
        favorite=favorite,
        color=color,
        search=search,
        sort_by=sort_by,
        skip=skip,
        limit=limit
    )

@router.post("", response_model=ClothingOut, status_code=status.HTTP_201_CREATED)
def create_clothing(
    clothing_in: ClothingCreate,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """
    Create a new clothing item. The user_id is automatically associated 
    from the validated JWT.
    """
    return clothing_service.create_clothing(db, clothing_in, current_user_id)

@router.get("/{id}", response_model=ClothingOut)
def get_clothing_details(
    id: UUID,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """Get details of a specific clothing item."""
    return clothing_service.get_clothing(db, id, current_user_id)

@router.put("/{id}", response_model=ClothingOut)
def update_clothing(
    id: UUID,
    clothing_in: ClothingUpdate,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """Update general clothing item details."""
    return clothing_service.update_clothing(db, id, clothing_in, current_user_id)

@router.patch("/{id}/status", response_model=ClothingOut)
def patch_clothing_status(
    id: UUID,
    status_in: ClothingStatusUpdate,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """Partially update status (e.g., toggle Available/In Laundry) without resubmitting everything."""
    return clothing_service.update_status(db, id, status_in.status, current_user_id)

@router.patch("/{id}/favorite", response_model=ClothingOut)
def patch_clothing_favorite(
    id: UUID,
    fav_in: ClothingFavoriteUpdate,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """Explicitly set or toggle clothing favorite status."""
    # We can use the explicit value sent in body
    clothing = clothing_service.get_clothing(db, id, current_user_id)
    update_schema = ClothingUpdate(favorite=fav_in.favorite)
    from app.repositories.clothing import clothing_repo
    return clothing_repo.update(db, clothing, update_schema)

@router.delete("/{id}", response_model=ClothingOut)
def delete_clothing(
    id: UUID,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """Delete a clothing item from the database."""
    return clothing_service.delete_clothing(db, id, current_user_id)
