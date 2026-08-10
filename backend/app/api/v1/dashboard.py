from uuid import UUID
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.auth.deps import get_current_user
from app.database.session import get_db
from app.schemas.dashboard import DashboardStatsOut
from app.services.outfit import outfit_service

router = APIRouter()

@router.get("/stats", response_model=DashboardStatsOut)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user_id: UUID = Depends(get_current_user)
):
    """
    Retrieve consolidated metrics for the User Dashboard including:
    Total Clothes, Total Outfits, Favorite Outfits, Laundry Items, Unavailable Items, and Recent Uploads.
    """
    stats = outfit_service.get_dashboard_summary(db, current_user_id)
    return stats
