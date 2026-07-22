from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.models.brand import Brand
from app.schemas.brand import BrandCreate, BrandUpdate

def get_brands(db: Session) -> list[Brand]:
    return db.query(Brand).all()


def get_brand_by_id(db: Session, brand_id: int) -> Brand | None:
    return db.query(Brand).filter(Brand.id == brand_id).first()


def create_brand(db: Session, brand_data: BrandCreate) -> Brand:
    new_brand = Brand(name=brand_data.name)
    db.add(new_brand)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ValueError("اسم الماركة مستخدم بالفعل، الرجاء اختيار اسم آخر")
    db.refresh(new_brand)
    return new_brand


def update_brand(db: Session, brand_id: int, brand_data: BrandUpdate) -> Brand | None:
    brand = get_brand_by_id(db, brand_id)
    if brand is None:
        return None

    update_data = brand_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(brand, field, value)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ValueError("اسم الماركة مستخدم بالفعل، الرجاء اختيار اسم آخر")
    db.refresh(brand)
    return brand


def delete_brand(db: Session, brand_id: int) -> bool:
    brand = get_brand_by_id(db, brand_id)
    if brand is None:
        return False

    db.delete(brand)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ValueError("لا يمكن حذف الماركة لأنها مرتبطة بمنتجات موجودة")
    return True