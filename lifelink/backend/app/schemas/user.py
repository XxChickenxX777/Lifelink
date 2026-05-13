from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from app.models.user import UserRole, BloodType


# === AUTH ===
class UserRegister(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=6, max_length=100)
    full_name: str = Field(..., min_length=2, max_length=200)
    phone: Optional[str] = None
    role: UserRole = UserRole.SOLICITANTE


class UserLogin(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"


# === PERFIL ===
class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    bio: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    blood_type: Optional[BloodType] = None
    is_blood_donor: Optional[bool] = None


class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: str
    phone: Optional[str] = None
    role: UserRole
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    blood_type: Optional[BloodType] = None
    is_blood_donor: bool = False
    is_active: bool = True
    is_verified: bool = False
    rating_avg: float = 0.0
    rating_count: int = 0
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserPublic(BaseModel):
    id: int
    username: str
    full_name: str
    avatar_url: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    blood_type: Optional[BloodType] = None
    is_blood_donor: bool = False
    rating_avg: float = 0.0
    rating_count: int = 0

    class Config:
        from_attributes = True


# Resolver referencia circular
Token.model_rebuild()
