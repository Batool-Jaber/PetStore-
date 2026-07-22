from pydantic import BaseModel
from datetime import datetime


class BrandCreate(BaseModel):
    name: str


class BrandResponse(BaseModel):
    id: int
    name: str
    created_at: datetime

    class Config:
        from_attributes = True

class BrandUpdate(BaseModel):
    name: str | None = None