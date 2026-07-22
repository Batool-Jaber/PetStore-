from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.security import require_admin
from app.schemas.brand import BrandCreate, BrandUpdate, BrandResponse
from app.services.brand_service import (
    get_brands,
    get_brand_by_id,
    create_brand,
    update_brand,
    delete_brand,
)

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



@router.put("/{brand_id}", response_model=BrandResponse)
def update_existing_brand(
    brand_id: int,
    brand_data: BrandUpdate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    try:
        brand = update_brand(db, brand_id, brand_data)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    if brand is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="الماركة غير موجودة",
        )
    return brand


@router.delete("/{brand_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_brand(
    brand_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    try:
        deleted = delete_brand(db, brand_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="الماركة غير موجودة",
        )