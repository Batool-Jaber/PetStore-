from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.schemas.order import OrderCreate, OrderResponse
from app.services.order_service import get_orders_by_user, get_order_by_id, create_order_from_cart
from app.services.order_service import get_all_orders, update_order_status
from app.schemas.order import OrderStatusUpdate
from app.core.security import get_current_user, require_admin

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.get("/", response_model=list[OrderResponse])
def list_my_orders(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_orders_by_user(db, current_user.id)

@router.get("/admin/all", response_model=list[OrderResponse])
def list_all_orders(
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    return get_all_orders(db)


@router.put("/{order_id}/status", response_model=OrderResponse)
def change_order_status(
    order_id: int,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    try:
        return update_order_status(db, order_id, status_data.order_status)
    except ValueError as e:
        detail = str(e)
        code = status.HTTP_404_NOT_FOUND if detail == "الطلب غير موجود" else status.HTTP_400_BAD_REQUEST
        raise HTTPException(status_code=code, detail=detail)




@router.post("/checkout", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def checkout(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return create_order_from_cart(db, current_user.id, order_data)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))