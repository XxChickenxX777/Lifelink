from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User, BloodType
from app.schemas.user import UserResponse, UserUpdate, UserPublic
from app.utils.dependencies import get_current_user
from app.config import get_settings
import os
import uuid

router = APIRouter(prefix="/api/users", tags=["Usuarios"])
settings = get_settings()


@router.get("/me", response_model=UserResponse)
def get_my_profile(current_user: User = Depends(get_current_user)):
    """Obtener perfil del usuario actual."""
    return current_user


@router.put("/me", response_model=UserResponse)
def update_profile(
    data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Actualizar perfil del usuario."""
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(current_user, field, value)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.post("/me/avatar", response_model=UserResponse)
async def upload_avatar(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Subir foto de perfil."""
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Solo se permiten imágenes JPG, PNG o WebP")

    os.makedirs(f"{settings.UPLOAD_DIR}/avatars", exist_ok=True)
    ext = file.filename.split(".")[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    filepath = f"{settings.UPLOAD_DIR}/avatars/{filename}"

    with open(filepath, "wb") as f:
        content = await file.read()
        if len(content) > settings.MAX_FILE_SIZE:
            raise HTTPException(status_code=400, detail="La imagen excede 5MB")
        f.write(content)

    current_user.avatar_url = f"/uploads/avatars/{filename}"
    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/{user_id}", response_model=UserPublic)
def get_user_public(user_id: int, db: Session = Depends(get_db)):
    """Ver perfil público de un usuario."""
    user = db.query(User).filter(User.id == user_id, User.is_active == True).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return user


@router.get("/donors/blood", response_model=List[UserPublic])
def search_blood_donors(
    blood_type: BloodType = None,
    city: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Buscar donantes de sangre."""
    query = db.query(User).filter(User.is_blood_donor == True, User.is_active == True)
    if blood_type:
        query = query.filter(User.blood_type == blood_type)
    if city:
        query = query.filter(User.city.ilike(f"%{city}%"))
    return query.all()
