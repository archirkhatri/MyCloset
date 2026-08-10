from fastapi import APIRouter
from app.api.v1.clothes import router as clothes_router
from app.api.v1.outfits import router as outfits_router
from app.api.v1.dashboard import router as dashboard_router

v1_router = APIRouter()

# Register resource sub-routes under standard prefixes
v1_router.include_router(clothes_router, prefix="/clothes", tags=["Clothes"])
v1_router.include_router(outfits_router, prefix="/outfits", tags=["Outfits"])
v1_router.include_router(dashboard_router, prefix="/dashboard", tags=["Dashboard"])
