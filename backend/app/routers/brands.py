from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.security import require_admin
from app.schemas.brand import BrandCreate, BrandResponse
from app.services.brand_service import get_brands, get_brand_by_id, create_brand

router = APIRouter(prefix="/brands", tags=["Brands"])


@router.get("/", response_model=list[BrandResponse])
def list_brands(db: Session = Depends(get_db)):
    return get_brands(db)


@router.get("/{brand_id}", response_model=BrandResponse)
def get_brand(brand_id: int, db: Session = Depends(get_db)):
    brand = get_brand_by_id(db, brand_id)
    if brand is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="الماركة غير موجودة",
        )
    return brand


@router.post("/", response_model=BrandResponse, status_code=status.HTTP_201_CREATED)
def create_new_brand(
    brand_data: BrandCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    try:
        return create_brand(db, brand_data)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))