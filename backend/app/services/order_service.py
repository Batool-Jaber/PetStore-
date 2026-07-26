from sqlalchemy.orm import Session
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.product import Product
from app.schemas.order import OrderCreate
from app.models.order import OrderStatus

def get_orders_by_user(db: Session, user_id: int) -> list[Order]:
    return db.query(Order).filter(Order.user_id == user_id).all()


def get_order_by_id(db: Session, user_id: int, order_id: int) -> Order | None:
    return db.query(Order).filter(Order.id == order_id, Order.user_id == user_id).first()
def get_all_orders(db: Session) -> list[Order]:
    return db.query(Order).all()


def update_order_status(db: Session, order_id: int, new_status: str) -> Order:
    order = db.query(Order).filter(Order.id == order_id).first()
    if order is None:
        raise ValueError("الطلب غير موجود")

    try:
        status_enum = OrderStatus(new_status)
    except ValueError:
        raise ValueError("حالة الطلب غير صالحة")

    order.order_status = status_enum
    db.commit()
    db.refresh(order)
    return order

def create_order_from_cart(db: Session, user_id: int, order_data: OrderCreate) -> Order:
    cart = db.query(Cart).filter(Cart.user_id == user_id).first()
    if cart is None or len(cart.items) == 0:
        raise ValueError("السلة فارغة، أضف منتجات أولاً")

    for item in cart.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if product is None or item.quantity > product.stock_quantity:
            raise ValueError(
                f"الكمية المطلوبة من المنتج '{product.name if product else item.product_id}' غير متوفرة حاليًا"
            )

    total_amount = sum(
        db.query(Product).filter(Product.id == item.product_id).first().price * item.quantity
        for item in cart.items
    )


    new_order = Order(
    user_id=user_id,
    order_status="pending",
    payment_method=order_data.payment_method,
    payment_status="unpaid",
    total_amount=total_amount,
    shipping_address=order_data.shipping_address,
    phone=order_data.phone,
    )
    
    db.add(new_order)
    db.flush()

    for item in cart.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        order_item = OrderItem(
            order_id=new_order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            price_at_purchase=product.price,
        )
        db.add(order_item)
        product.stock_quantity -= item.quantity

    for item in cart.items:
        db.delete(item)

    db.commit()
    db.refresh(new_order)
    return new_order