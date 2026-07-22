from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.models.brand import Brand
from app.schemas.brand import BrandCreate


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