from pydantic import BaseModel
from datetime import datetime


class CategoryCreate(BaseModel):
    name: str
    description: str | None = None


class CategoryResponse(BaseModel):
    id: int
    name: str
    description: str | None = None
    created_at: datetime

class CategoryUpdate(BaseModel):
    name: str | None = None
    description: str | None = None


    class Config:
        from_attributes = True