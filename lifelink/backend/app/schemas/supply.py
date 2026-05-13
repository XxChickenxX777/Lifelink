from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.models.supply import SupplyType, SupplyCategory, SupplyCondition, SupplyStatus
from app.schemas.user import UserPublic


class SupplyCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    description: str = Field(..., min_length=10)
    supply_type: SupplyType
    category: SupplyCategory
    condition: Optional[SupplyCondition] = None
    price: Optional[float] = None
    currency: str = "MXN"
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    quantity: int = 1
    brand: Optional[str] = None
    model: Optional[str] = None
    is_urgent: bool = False


class SupplyUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    supply_type: Optional[SupplyType] = None
    category: Optional[SupplyCategory] = None
    condition: Optional[SupplyCondition] = None
    status: Optional[SupplyStatus] = None
    price: Optional[float] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    quantity: Optional[int] = None
    is_urgent: Optional[bool] = None


class SupplyImageResponse(BaseModel):
    id: int
    image_url: str
    is_primary: bool

    class Config:
        from_attributes = True


class SupplyResponse(BaseModel):
    id: int
    title: str
    description: str
    supply_type: SupplyType
    category: SupplyCategory
    condition: Optional[SupplyCondition] = None
    status: SupplyStatus
    price: Optional[float] = None
    currency: str = "MXN"
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    quantity: int
    brand: Optional[str] = None
    model: Optional[str] = None
    is_urgent: bool
    views_count: int = 0
    owner: UserPublic
    images: List[SupplyImageResponse] = []
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class SupplyList(BaseModel):
    items: List[SupplyResponse]
    total: int
    page: int
    pages: int


class SupplySearch(BaseModel):
    query: Optional[str] = None
    category: Optional[SupplyCategory] = None
    supply_type: Optional[SupplyType] = None
    condition: Optional[SupplyCondition] = None
    city: Optional[str] = None
    state: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    is_urgent: Optional[bool] = None
    sort_by: str = "created_at"
    order: str = "desc"
