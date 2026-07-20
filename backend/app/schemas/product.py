from pydantic import BaseModel
from datetime import datetime
from decimal import Decimal


class ProductCreate(BaseModel):
    name: str
    description: str | None = None
    price: Decimal
    stock_quantity: int = 0
    image_url: str | None = None
    is_active: bool = True
    category_id: int
    brand_id: int | None = None


class ProductResponse(BaseModel):
    id: int
    name: str
    description: str | None = None
    price: Decimal
    stock_quantity: int
    image_url: str | None = None
    is_active: bool
    category_id: int
    brand_id: int | None = None
    created_at: datetime
    updated_at: datetime | None = None

    class Config:
        from_attributes = True