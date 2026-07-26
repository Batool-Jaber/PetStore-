from pydantic import BaseModel
from datetime import datetime
from decimal import Decimal


class OrderCreate(BaseModel):
    shipping_address: str
    payment_method: str   
    phone: str | None = None

class OrderStatusUpdate(BaseModel):
    order_status: str

class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    price_at_purchase: Decimal

    class Config:
        from_attributes = True


class OrderResponse(BaseModel):
    id: int
    user_id: int
    order_status: str
    payment_method: str
    payment_status: str
    total_amount: Decimal
    shipping_address: str
    phone: str | None = None
    items: list[OrderItemResponse]
    created_at: datetime
    updated_at: datetime | None = None

    class Config:
        from_attributes = True