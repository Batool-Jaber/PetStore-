from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryUpdate

def get_categories(db: Session) -> list[Category]:
    return db.query(Category).all()


def get_category_by_id(db: Session, category_id: int) -> Category | None:
    return db.query(Category).filter(Category.id == category_id).first()


def create_category(db: Session, category_data: CategoryCreate) -> Category:
    new_category = Category(
        name=category_data.name,
        description=category_data.description,
    )
    db.add(new_category)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ValueError("اسم الفئة مستخدم بالفعل، الرجاء اختيار اسم آخر")
    db.refresh(new_category)
    return new_category



def update_category(db: Session, category_id: int, category_data: CategoryUpdate) -> Category | None:
    category = get_category_by_id(db, category_id)
    if category is None:
        return None

    update_data = category_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ValueError("اسم الفئة مستخدم بالفعل، الرجاء اختيار اسم آخر")
    db.refresh(category)
    return category


def delete_category(db: Session, category_id: int) -> bool:
    category = get_category_by_id(db, category_id)
    if category is None:
        return False

    db.delete(category)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ValueError("لا يمكن حذف الفئة لأنها مرتبطة بمنتجات موجودة")
    return True

