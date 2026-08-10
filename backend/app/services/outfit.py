from typing import List, Optional, Dict, Any
from uuid import UUID
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.outfit import Outfit
from app.models.clothing import Clothing
from app.repositories.outfit import outfit_repo
from app.repositories.clothing import clothing_repo
from app.schemas.outfit import OutfitCreate, OutfitUpdate
from app.schemas.clothing import OccasionEnum

class OutfitService:
    def get_outfit(self, db: Session, id: UUID, user_id: UUID) -> Outfit:
        """Fetch an outfit and verify that it exists and belongs to the user."""
        outfit = outfit_repo.get_by_id(db, id, user_id)
        if not outfit:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Outfit not found or you do not have permission to view it."
            )
        return outfit

    def get_all_outfits(
        self,
        db: Session,
        user_id: UUID,
        *,
        skip: int = 0,
        limit: int = 100
    ) -> List[Outfit]:
        """Fetch list of outfits for a user."""
        return outfit_repo.get_multi(db, user_id, skip=skip, limit=limit)

    def get_favorite_outfits(
        self,
        db: Session,
        user_id: UUID,
        *,
        skip: int = 0,
        limit: int = 100
    ) -> List[Outfit]:
        """Fetch favorite outfits for a user."""
        return outfit_repo.get_favorites(db, user_id, skip=skip, limit=limit)

    def _resolve_clothing_items(self, db: Session, item_ids: List[UUID], user_id: UUID) -> List[Clothing]:
        """Verify clothing items exist, belong to user, and compile them into a list."""
        resolved_items = []
        for item_id in item_ids:
            item = clothing_repo.get_by_id(db, item_id, user_id)
            if not item:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Clothing item {item_id} not found or access denied."
                )
            resolved_items.append(item)
        return resolved_items

    def create_outfit(self, db: Session, obj_in: OutfitCreate, user_id: UUID) -> Outfit:
        """Create a new outfit, validating and linking selected clothing items."""
        resolved_items = self._resolve_clothing_items(db, obj_in.item_ids, user_id)
        return outfit_repo.create(db, obj_in, resolved_items, user_id)

    def update_outfit(self, db: Session, id: UUID, obj_in: OutfitUpdate, user_id: UUID) -> Outfit:
        """Update outfit metadata and optionally update linked clothing items."""
        outfit = self.get_outfit(db, id, user_id)
        
        resolved_items = None
        if obj_in.item_ids is not None:
            resolved_items = self._resolve_clothing_items(db, obj_in.item_ids, user_id)
            
        return outfit_repo.update(db, outfit, obj_in, resolved_items)

    def toggle_favorite(self, db: Session, id: UUID, user_id: UUID) -> Outfit:
        """Toggle favorite flag on outfit."""
        outfit = self.get_outfit(db, id, user_id)
        update_schema = OutfitUpdate(favorite=not outfit.favorite)
        return outfit_repo.update(db, outfit, update_schema)

    def duplicate_outfit(self, db: Session, id: UUID, user_id: UUID) -> Outfit:
        """
        Duplicate an existing outfit.
        Creates a new outfit copy referencing the same underlying clothing items.
        """
        original = self.get_outfit(db, id, user_id)
        
        # Build create request schemas. Occasion needs conversion to Enum
        try:
            occasion_enum = OccasionEnum(original.occasion)
        except ValueError:
            occasion_enum = OccasionEnum.CASUAL # fallback
            
        dup_create = OutfitCreate(
            name=f"{original.name} (Copy)",
            occasion=occasion_enum,
            notes=original.notes,
            favorite=original.favorite,
            item_ids=[item.id for item in original.items]
        )
        return self.create_outfit(db, dup_create, user_id)

    def delete_outfit(self, db: Session, id: UUID, user_id: UUID) -> Outfit:
        """Delete an outfit."""
        self.get_outfit(db, id, user_id) # validates ownership
        return outfit_repo.remove(db, id, user_id)

    def get_dashboard_summary(self, db: Session, user_id: UUID) -> Dict[str, Any]:
        """Collect all key closet statistics to feed the user dashboard."""
        from app.services.clothing import clothing_service
        
        clothing_stats = clothing_service.get_dashboard_statistics(db, user_id)
        total_outfits = outfit_repo.count_total(db, user_id)
        favorite_outfits_count = outfit_repo.count_favorites(db, user_id)
        
        return {
            "total_clothes": clothing_stats["total_clothes"],
            "total_outfits": total_outfits,
            "favorite_outfits_count": favorite_outfits_count,
            "laundry_items": clothing_stats["laundry_items"],
            "unavailable_items": clothing_stats["unavailable_items"],
            "recent_uploads": clothing_stats["recent_uploads"]
        }

outfit_service = OutfitService()
