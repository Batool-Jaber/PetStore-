from sqlalchemy.orm import Session
from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.product import Product
from app.schemas.cart import CartItemCreate


def get_cart_by_user(db: Session, user_id: int) -> Cart | None:
    return db.query(Cart).filter(Cart.user_id == user_id).first()


def add_item_to_cart(db: Session, user_id: int, item_data: CartItemCreate) -> Cart:
    product = db.query(Product).filter(Product.id == item_data.product_id).first()
    if product is None:
        raise ValueError("المنتج غير موجود")

    cart = get_cart_by_user(db, user_id)
    if cart is None:
        cart = Cart(user_id=user_id)
        db.add(cart)
        db.flush()

    existing_item = (
        db.query(CartItem)
        .filter(CartItem.cart_id == cart.id, CartItem.product_id == product.id)
        .first()
    )

    if existing_item:
        new_quantity = existing_item.quantity + item_data.quantity
        if new_quantity > product.stock_quantity:
            raise ValueError("الكمية المطلوبة أكبر من المتوفر بالمخزون")
        existing_item.quantity = new_quantity
    else:
        if item_data.quantity > product.stock_quantity:
            raise ValueError("الكمية المطلوبة أكبر من المتوفر بالمخزون")
        new_item = CartItem(
            cart_id=cart.id,
            product_id=product.id,
            quantity=item_data.quantity,
        )
        db.add(new_item)

    db.commit()
    db.refresh(cart)
    return cart

def update_cart_item(db: Session, user_id: int, cart_item_id: int, new_quantity: int) -> Cart:
    if new_quantity < 0:
        raise ValueError("الكمية يجب أن تكون رقمًا موجبًا")

    cart = get_cart_by_user(db, user_id)
    if cart is None:
        raise ValueError("لا توجد سلة لهذا المستخدم")

    item = (
        db.query(CartItem)
        .filter(CartItem.id == cart_item_id, CartItem.cart_id == cart.id)
        .first()
    )
    if item is None:
        raise ValueError("العنصر غير موجود بالسلة")

    if new_quantity == 0:
        db.delete(item)
        db.commit()
        db.refresh(cart)
        return cart

    product = db.query(Product).filter(Product.id == item.product_id).first()
    if new_quantity > product.stock_quantity:
        raise ValueError("الكمية المطلوبة أكبر من المتوفر بالمخزون")

    item.quantity = new_quantity
    db.commit()
    db.refresh(cart)
    return cart


def remove_cart_item(db: Session, user_id: int, cart_item_id: int) -> Cart:
    cart = get_cart_by_user(db, user_id)
    if cart is None:
        raise ValueError("لا توجد سلة لهذا المستخدم")

    item = (
        db.query(CartItem)
        .filter(CartItem.id == cart_item_id, CartItem.cart_id == cart.id)
        .first()
    )
    if item is None:
        raise ValueError("العنصر غير موجود بالسلة")

    db.delete(item)
    db.commit()
    db.refresh(cart)
    return cart