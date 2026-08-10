from datetime import datetime
from typing import List, Optional
from uuid import UUID
from sqlalchemy import or_, select, func
from sqlalchemy.orm import Session
from app.models.clothing import Clothing
from app.schemas.clothing import ClothingCreate, ClothingUpdate

class ClothingRepository:
    def get_by_id(self, db: Session, id: UUID, user_id: UUID) -> Optional[Clothing]:
        """Fetch a specific clothing item for a user."""
        return db.scalar(
            select(Clothing).where(Clothing.id == id, Clothing.user_id == user_id)
        )

    def get_multi(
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
        """
        Fetch a list of clothes for a user, applying search filters and sorting options.
        """
        query = select(Clothing).where(Clothing.user_id == user_id)

        # Apply Filters
        if category:
            query = query.where(Clothing.category == category)
        if subcategory:
            query = query.where(Clothing.subcategory == subcategory)
        if status:
            query = query.where(Clothing.status == status)
        if season:
            query = query.where(Clothing.season == season)
        if occasion:
            query = query.where(Clothing.occasion == occasion)
        if favorite is not None:
            query = query.where(Clothing.favorite == favorite)
        if color:
            query = query.where(
                or_(
                    Clothing.primary_color.ilike(f"%{color}%"),
                    Clothing.secondary_color.ilike(f"%{color}%")
                )
            )

        # Apply Search (Name, Category, Subcategory, Color, Brand, Material)
        if search:
            search_filter = f"%{search}%"
            query = query.where(
                or_(
                    Clothing.name.ilike(search_filter),
                    Clothing.category.ilike(search_filter),
                    Clothing.subcategory.ilike(search_filter),
                    Clothing.brand.ilike(search_filter),
                    Clothing.material.ilike(search_filter),
                    Clothing.primary_color.ilike(search_filter),
                    Clothing.secondary_color.ilike(search_filter)
                )
            )

        # Apply Sorting
        if sort_by == "newest":
            query = query.order_by(Clothing.created_at.desc())
        elif sort_by == "oldest":
            query = query.order_by(Clothing.created_at.asc())
        elif sort_by == "alphabetical":
            query = query.order_by(Clothing.name.asc())
        elif sort_by == "recently_updated":
            query = query.order_by(Clothing.updated_at.desc())
        else:
            query = query.order_by(Clothing.created_at.desc()) # default

        # Apply Pagination
        query = query.offset(skip).limit(limit)
        
        return list(db.scalars(query).all())

    def create(self, db: Session, obj_in: ClothingCreate, user_id: UUID) -> Clothing:
        """Create a new clothing item for a user."""
        db_obj = Clothing(
            user_id=user_id,
            name=obj_in.name,
            image=obj_in.image,
            description=obj_in.description,
            category=obj_in.category.value,
            subcategory=obj_in.subcategory,
            primary_color=obj_in.primary_color,
            secondary_color=obj_in.secondary_color,
            pattern=obj_in.pattern,
            material=obj_in.material,
            brand=obj_in.brand,
            size=obj_in.size,
            fit=obj_in.fit,
            season=obj_in.season.value,
            occasion=obj_in.occasion.value,
            purchase_date=obj_in.purchase_date,
            favorite=obj_in.favorite,
            status=obj_in.status.value,
            ai_tags=obj_in.ai_tags,
            ai_embedding=obj_in.ai_embedding,
            ai_confidence=obj_in.ai_confidence,
            ai_metadata=obj_in.ai_metadata
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, db_obj: Clothing, obj_in: ClothingUpdate) -> Clothing:
        """Update a clothing item's attributes."""
        update_data = obj_in.model_dump(exclude_unset=True)
        
        for field, value in update_data.items():
            if value is not None or field in ["description", "secondary_color", "pattern", "material", "brand", "size", "fit", "purchase_date"]:
                # If enum value is passed, store the underlying string value
                if hasattr(value, "value"):
                    setattr(db_obj, field, value.value)
                else:
                    setattr(db_obj, field, value)

        db_obj.updated_at = datetime.utcnow()
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def remove(self, db: Session, id: UUID, user_id: UUID) -> Optional[Clothing]:
        """Delete a clothing item."""
        db_obj = self.get_by_id(db, id, user_id)
        if db_obj:
            db.delete(db_obj)
            db.commit()
        return db_obj

    def count_by_status(self, db: Session, user_id: UUID, status: str) -> int:
        """Count the clothing items for a user filtered by status."""
        return db.scalar(
            select(func.count(Clothing.id))
            .where(Clothing.user_id == user_id, Clothing.status == status)
        ) or 0

    def count_total(self, db: Session, user_id: UUID) -> int:
        """Count the total clothing items for a user."""
        return db.scalar(
            select(func.count(Clothing.id))
            .where(Clothing.user_id == user_id)
        ) or 0

    def get_recent_uploads(self, db: Session, user_id: UUID, limit: int = 5) -> List[Clothing]:
        """Get the most recently created clothes."""
        return list(
            db.scalars(
                select(Clothing)
                .where(Clothing.user_id == user_id)
                .order_by(Clothing.created_at.desc())
                .limit(limit)
            ).all()
        )

clothing_repo = ClothingRepository()
