from typing import List, Optional, Dict, Any
from uuid import UUID
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.clothing import Clothing
from app.repositories.clothing import clothing_repo
from app.schemas.clothing import ClothingCreate, ClothingUpdate, StatusEnum

class ClothingService:
    def get_clothing(self, db: Session, id: UUID, user_id: UUID) -> Clothing:
        """Retrieve a clothing item and check if it exists and belongs to the user."""
        clothing = clothing_repo.get_by_id(db, id, user_id)
        if not clothing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Clothing item not found or you do not have access to it."
            )
        return clothing

    def get_all_clothing(
        self,
        db: Session,
        user_id: UUID,
        *,
        category: Optional[str] = None,
        subcategory: Optional[str] = None,
        status: Optional[str] = None,
        season: Optional[str] = None,
        occasion: Optional[str] = None,
        favorite: Optional[bool] = None,
        color: Optional[str] = None,
        search: Optional[str] = None,
        sort_by: str = "newest",
        skip: int = 0,
        limit: int = 100
    ) -> List[Clothing]:
        """Fetch clothing items with filters applied."""
        return clothing_repo.get_multi(
            db,
            user_id,
            category=category,
            subcategory=subcategory,
            status=status,
            season=season,
            occasion=occasion,
            favorite=favorite,
            color=color,
            search=search,
            sort_by=sort_by,
            skip=skip,
            limit=limit
        )

    def create_clothing(self, db: Session, obj_in: ClothingCreate, user_id: UUID) -> Clothing:
        """Create a new clothing item."""
        return clothing_repo.create(db, obj_in, user_id)

    def update_clothing(self, db: Session, id: UUID, obj_in: ClothingUpdate, user_id: UUID) -> Clothing:
        """Update properties of an existing clothing item."""
        clothing = self.get_clothing(db, id, user_id)
        return clothing_repo.update(db, clothing, obj_in)

    def update_status(self, db: Session, id: UUID, target_status: StatusEnum, user_id: UUID) -> Clothing:
        """Partially update clothing status without altering other fields."""
        clothing = self.get_clothing(db, id, user_id)
        # Create a partial update container
        update_schema = ClothingUpdate(status=target_status)
        return clothing_repo.update(db, clothing, update_schema)

    def toggle_favorite(self, db: Session, id: UUID, user_id: UUID) -> Clothing:
        """Toggle the favorite status of a clothing item."""
        clothing = self.get_clothing(db, id, user_id)
        update_schema = ClothingUpdate(favorite=not clothing.favorite)
        return clothing_repo.update(db, clothing, update_schema)

    def delete_clothing(self, db: Session, id: UUID, user_id: UUID) -> Clothing:
        """Delete a clothing item."""
        self.get_clothing(db, id, user_id) # validates ownership
        return clothing_repo.remove(db, id, user_id)

    def get_dashboard_statistics(self, db: Session, user_id: UUID) -> Dict[str, Any]:
        """
        Aggregate dashboard counts: Total Clothes, Laundry Items, Unavailable Items, Recent Uploads.
        Other outfit-related stats are compiled in OutfitService.
        """
        total_clothes = clothing_repo.count_total(db, user_id)
        laundry_items = clothing_repo.count_by_status(db, user_id, StatusEnum.IN_LAUNDRY.value)
        unavailable_items = clothing_repo.count_by_status(db, user_id, StatusEnum.UNAVAILABLE.value)
        recent_uploads = clothing_repo.get_recent_uploads(db, user_id, limit=5)
        
        return {
            "total_clothes": total_clothes,
            "laundry_items": laundry_items,
            "unavailable_items": unavailable_items,
            "recent_uploads": recent_uploads
        }

clothing_service = ClothingService()
