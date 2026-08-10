from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.auth.deps import get_current_user
from app.database.session import get_db
from app.schemas.outfit import OutfitCreate, OutfitUpdate, OutfitOut
from app.services.outfit import outfit_service

router = APIRouter()

@router.get("", response_model=List[OutfitOut])
def list_outfits(
    favorites_only: bool = Query(False),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """Get all outfits for the user. Supports filtering by favorites."""
    if favorites_only:
        return outfit_service.get_favorite_outfits(db, current_user_id, skip=skip, limit=limit)
    return outfit_service.get_all_outfits(db, current_user_id, skip=skip, limit=limit)

@router.post("", response_model=OutfitOut, status_code=status.HTTP_201_CREATED)
def create_outfit(
    outfit_in: OutfitCreate,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """
    Assemble and save a new outfit manually by selecting Topwear, 
    Bottomwear, Footwear, and optional Accessories.
    """
    return outfit_service.create_outfit(db, outfit_in, current_user_id)

@router.get("/{id}", response_model=OutfitOut)
def get_outfit_details(
    id: UUID,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """Get details of a specific outfit, listing all associated clothing items."""
    return outfit_service.get_outfit(db, id, current_user_id)

@router.put("/{id}", response_model=OutfitOut)
def update_outfit(
    id: UUID,
    outfit_in: OutfitUpdate,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """Update metadata or list of items inside an outfit."""
    return outfit_service.update_outfit(db, id, outfit_in, current_user_id)

@router.post("/{id}/duplicate", response_model=OutfitOut, status_code=status.HTTP_201_CREATED)
def duplicate_outfit(
    id: UUID,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """Duplicate an existing outfit and link the same items."""
    return outfit_service.duplicate_outfit(db, id, current_user_id)

@router.patch("/{id}/favorite", response_model=OutfitOut)
def patch_outfit_favorite(
    id: UUID,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """Toggle the favorite flag on an outfit."""
    return outfit_service.toggle_favorite(db, id, current_user_id)

@router.delete("/{id}", response_model=OutfitOut)
def delete_outfit(
    id: UUID,
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """Delete an outfit from the user closet database."""
    return outfit_service.delete_outfit(db, id, current_user_id)
