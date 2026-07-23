from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.security import get_current_user
from app.schemas.cart import CartItemCreate, CartResponse
from app.services.cart_service import get_cart_by_user, add_item_to_cart
from app.services.cart_service import update_cart_item, remove_cart_item


router = APIRouter(prefix="/cart", tags=["Cart"])


@router.get("/", response_model=CartResponse)
def get_my_cart(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    cart = get_cart_by_user(db, current_user.id)
    if cart is None:
        return {"id": 0, "user_id": current_user.id, "items": [], "created_at": None, "updated_at": None}
    return cart


@router.post("/items", response_model=CartResponse, status_code=status.HTTP_201_CREATED)
def add_to_cart(
    item_data: CartItemCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return add_item_to_cart(db, current_user.id, item_data)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))




@router.put("/items/{cart_item_id}", response_model=CartResponse)
def update_item(
    cart_item_id: int,
    quantity: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return update_cart_item(db, current_user.id, cart_item_id, quantity)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.delete("/items/{cart_item_id}", response_model=CartResponse)
def delete_item(
    cart_item_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return remove_cart_item(db, current_user.id, cart_item_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))