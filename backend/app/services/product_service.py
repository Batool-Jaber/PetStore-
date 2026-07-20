from sqlalchemy.orm import Session
from app.models.product import Product
from app.models.category import Category
from app.schemas.product import ProductCreate


def get_products(db: Session) -> list[Product]:
    return db.query(Product).all()


def get_product_by_id(db: Session, product_id: int) -> Product | None:
    return db.query(Product).filter(Product.id == product_id).first()


def create_product(db: Session, product_data: ProductCreate) -> Product:
    category = db.query(Category).filter(Category.id == product_data.category_id).first()
    if category is None:
        raise ValueError("الرجاء اختيار فئة موجودة")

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