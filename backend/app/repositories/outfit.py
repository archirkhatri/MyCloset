from datetime import datetime
from typing import List, Optional
from uuid import UUID
from sqlalchemy import select, func
from sqlalchemy.orm import Session, selectinload
from app.models.outfit import Outfit
from app.models.clothing import Clothing
from app.schemas.outfit import OutfitCreate, OutfitUpdate

class OutfitRepository:
    def get_by_id(self, db: Session, id: UUID, user_id: UUID) -> Optional[Outfit]:
        """Fetch a specific outfit with its associated clothing items."""
        return db.scalar(
            select(Outfit)
            .where(Outfit.id == id, Outfit.user_id == user_id)
            .options(selectinload(Outfit.items))
        )

    def get_multi(
        self,
        db: Session,
        user_id: UUID,
        *,
        skip: int = 0,
        limit: int = 100
    ) -> List[Outfit]:
        """Fetch a list of outfits with their associated clothing items."""
        query = (
            select(Outfit)
            .where(Outfit.user_id == user_id)
            .options(selectinload(Outfit.items))
            .order_by(Outfit.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(db.scalars(query).all())

    def get_favorites(
        self,
        db: Session,
        user_id: UUID,
        *,
        skip: int = 0,
        limit: int = 100
    ) -> List[Outfit]:
        """Fetch favorite outfits for a user."""
        query = (
            select(Outfit)
            .where(Outfit.user_id == user_id, Outfit.favorite == True)
            .options(selectinload(Outfit.items))
            .order_by(Outfit.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(db.scalars(query).all())

    def create(self, db: Session, obj_in: OutfitCreate, items: List[Clothing], user_id: UUID) -> Outfit:
        """Create an outfit and link associated clothing items."""
        db_obj = Outfit(
            user_id=user_id,
            name=obj_in.name,
            occasion=obj_in.occasion.value,
            notes=obj_in.notes,
            favorite=obj_in.favorite,
            items=items
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self, 
        db: Session, 
        db_obj: Outfit, 
        obj_in: OutfitUpdate, 
        items: Optional[List[Clothing]] = None
    ) -> Outfit:
        """Update an outfit's attributes and optionally refresh linked items."""
        update_data = obj_in.model_dump(exclude_unset=True)
        
        for field, value in update_data.items():
            if field != "item_ids":
                if hasattr(value, "value"):
                    setattr(db_obj, field, value.value)
                else:
                    setattr(db_obj, field, value)

        if items is not None:
            db_obj.items = items

        db_obj.updated_at = datetime.utcnow()
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def remove(self, db: Session, id: UUID, user_id: UUID) -> Optional[Outfit]:
        """Delete an outfit."""
        db_obj = self.get_by_id(db, id, user_id)
        if db_obj:
            db.delete(db_obj)
            db.commit()
        return db_obj

    def count_total(self, db: Session, user_id: UUID) -> int:
        """Count the total outfits for a user."""
        return db.scalar(
            select(func.count(Outfit.id))
            .where(Outfit.user_id == user_id)
        ) or 0

    def count_favorites(self, db: Session, user_id: UUID) -> int:
        """Count favorite outfits for a user."""
        return db.scalar(
            select(func.count(Outfit.id))
            .where(Outfit.user_id == user_id, Outfit.favorite == True)
        ) or 0

outfit_repo = OutfitRepository()
