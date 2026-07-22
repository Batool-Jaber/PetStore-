from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.models.product import Product
from app.models.category import Category
from app.models.brand import Brand
from app.schemas.product import ProductCreate, ProductUpdate

def get_products(db: Session) -> list[Product]:
    return db.query(Product).all()


def get_product_by_id(db: Session, product_id: int) -> Product | None:
    return db.query(Product).filter(Product.id == product_id).first()


def create_product(db: Session, product_data: ProductCreate) -> Product:
    category = db.query(Category).filter(Category.id == product_data.category_id).first()
    if category is None:
        raise ValueError("الرجاء اختيار فئة موجودة")

    if product_data.brand_id is not None:
        brand = db.query(Brand).filter(Brand.id == product_data.brand_id).first()
        if brand is None:
            raise ValueError("الرجاء اختيار ماركة موجودة")

    new_product = Product(
        name=product_data.name,
        description=product_data.description,
        price=product_data.price,
        stock_quantity=product_data.stock_quantity,
        image_url=product_data.image_url,
        is_active=product_data.is_active,
        category_id=product_data.category_id,
        brand_id=product_data.brand_id,
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product


def update_product(db: Session, product_id: int, product_data: ProductUpdate) -> Product | None:
    product = get_product_by_id(db, product_id)
    if product is None:
        return None

    update_data = product_data.model_dump(exclude_unset=True)

    if "category_id" in update_data:
        category = db.query(Category).filter(Category.id == update_data["category_id"]).first()
        if category is None:
            raise ValueError("الرجاء اختيار فئة موجودة")

    if "brand_id" in update_data and update_data["brand_id"] is not None:
        brand = db.query(Brand).filter(Brand.id == update_data["brand_id"]).first()
        if brand is None:
            raise ValueError("الرجاء اختيار ماركة موجودة")

    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product

def delete_product(db: Session, product_id: int) -> bool:
    product = get_product_by_id(db, product_id)
    if product is None:
        return False

    db.delete(product)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ValueError("لا يمكن حذف المنتج لأنه مرتبط ببيانات أخرى")
    return True