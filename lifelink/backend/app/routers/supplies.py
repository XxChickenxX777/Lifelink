from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_
from typing import List, Optional
from app.database import get_db
from app.models.user import User
from app.models.supply import Supply, SupplyImage, SupplyStatus, SupplyCategory, SupplyType, SupplyCondition, Favorite
from app.schemas.supply import SupplyCreate, SupplyUpdate, SupplyResponse, SupplyList
from app.utils.dependencies import get_current_user
from app.config import get_settings
import os
import uuid
import math

router = APIRouter(prefix="/api/supplies", tags=["Insumos Médicos"])
settings = get_settings()


@router.post("/", response_model=SupplyResponse, status_code=201)
def create_supply(
    data: SupplyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Publicar un nuevo insumo médico."""
    supply = Supply(**data.model_dump(), owner_id=current_user.id)
    db.add(supply)
    db.commit()
    db.refresh(supply)
    return db.query(Supply).options(
        joinedload(Supply.owner), joinedload(Supply.images)
    ).filter(Supply.id == supply.id).first()


@router.get("/", response_model=SupplyList)
def list_supplies(
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    query: Optional[str] = None,
    category: Optional[SupplyCategory] = None,
    supply_type: Optional[SupplyType] = None,
    condition: Optional[SupplyCondition] = None,
    city: Optional[str] = None,
    state: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    is_urgent: Optional[bool] = None,
    sort_by: str = "created_at",
    order: str = "desc",
    db: Session = Depends(get_db)
):
    """Buscar y listar insumos con filtros."""
    q = db.query(Supply).options(
        joinedload(Supply.owner), joinedload(Supply.images)
    ).filter(Supply.status == SupplyStatus.DISPONIBLE)

    # Filtros
    if query:
        q = q.filter(or_(
            Supply.title.ilike(f"%{query}%"),
            Supply.description.ilike(f"%{query}%"),
            Supply.brand.ilike(f"%{query}%")
        ))
    if category:
        q = q.filter(Supply.category == category)
    if supply_type:
        q = q.filter(Supply.supply_type == supply_type)
    if condition:
        q = q.filter(Supply.condition == condition)
    if city:
        q = q.filter(Supply.city.ilike(f"%{city}%"))
    if state:
        q = q.filter(Supply.state.ilike(f"%{state}%"))
    if min_price is not None:
        q = q.filter(Supply.price >= min_price)
    if max_price is not None:
        q = q.filter(Supply.price <= max_price)
    if is_urgent is not None:
        q = q.filter(Supply.is_urgent == is_urgent)

    # Ordenamiento
    sort_field = getattr(Supply, sort_by, Supply.created_at)
    q = q.order_by(sort_field.desc() if order == "desc" else sort_field.asc())

    # Urgentes primero
    q = q.order_by(Supply.is_urgent.desc())

    total = q.count()
    items = q.offset((page - 1) * limit).limit(limit).all()

    return SupplyList(
        items=items,
        total=total,
        page=page,
        pages=math.ceil(total / limit) if total > 0 else 1
    )


@router.get("/my", response_model=List[SupplyResponse])
def get_my_supplies(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Obtener mis publicaciones."""
    return db.query(Supply).options(
        joinedload(Supply.owner), joinedload(Supply.images)
    ).filter(Supply.owner_id == current_user.id).order_by(Supply.created_at.desc()).all()


@router.get("/{supply_id}", response_model=SupplyResponse)
def get_supply(supply_id: int, db: Session = Depends(get_db)):
    """Ver detalle de un insumo."""
    supply = db.query(Supply).options(
        joinedload(Supply.owner), joinedload(Supply.images)
    ).filter(Supply.id == supply_id).first()
    if not supply:
        raise HTTPException(status_code=404, detail="Insumo no encontrado")
    supply.views_count += 1
    db.commit()
    return supply


@router.put("/{supply_id}", response_model=SupplyResponse)
def update_supply(
    supply_id: int,
    data: SupplyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Actualizar un insumo propio."""
    supply = db.query(Supply).filter(Supply.id == supply_id, Supply.owner_id == current_user.id).first()
    if not supply:
        raise HTTPException(status_code=404, detail="Insumo no encontrado o no autorizado")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(supply, field, value)
    db.commit()
    db.refresh(supply)
    return db.query(Supply).options(
        joinedload(Supply.owner), joinedload(Supply.images)
    ).filter(Supply.id == supply.id).first()


@router.delete("/{supply_id}", status_code=204)
def delete_supply(
    supply_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Eliminar un insumo propio."""
    supply = db.query(Supply).filter(Supply.id == supply_id, Supply.owner_id == current_user.id).first()
    if not supply:
        raise HTTPException(status_code=404, detail="Insumo no encontrado o no autorizado")
    db.delete(supply)
    db.commit()


@router.post("/{supply_id}/images", response_model=SupplyResponse)
async def upload_supply_images(
    supply_id: int,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Subir imágenes a un insumo."""
    supply = db.query(Supply).filter(Supply.id == supply_id, Supply.owner_id == current_user.id).first()
    if not supply:
        raise HTTPException(status_code=404, detail="Insumo no encontrado")

    os.makedirs(f"{settings.UPLOAD_DIR}/supplies", exist_ok=True)

    for i, file in enumerate(files[:5]):  # Máximo 5 imágenes
        if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
            continue
        ext = file.filename.split(".")[-1]
        filename = f"{uuid.uuid4()}.{ext}"
        filepath = f"{settings.UPLOAD_DIR}/supplies/{filename}"
        with open(filepath, "wb") as f:
            f.write(await file.read())

        image = SupplyImage(
            supply_id=supply.id,
            image_url=f"/uploads/supplies/{filename}",
            is_primary=(i == 0 and not supply.images)
        )
        db.add(image)

    db.commit()
    return db.query(Supply).options(
        joinedload(Supply.owner), joinedload(Supply.images)
    ).filter(Supply.id == supply.id).first()


# === FAVORITOS ===
@router.post("/{supply_id}/favorite", status_code=201)
def toggle_favorite(
    supply_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Agregar/quitar de favoritos."""
    existing = db.query(Favorite).filter(
        Favorite.user_id == current_user.id, Favorite.supply_id == supply_id
    ).first()
    if existing:
        db.delete(existing)
        db.commit()
        return {"detail": "Eliminado de favoritos", "is_favorite": False}

    fav = Favorite(user_id=current_user.id, supply_id=supply_id)
    db.add(fav)
    db.commit()
    return {"detail": "Agregado a favoritos", "is_favorite": True}


@router.get("/favorites/my", response_model=List[SupplyResponse])
def get_my_favorites(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Obtener mis insumos favoritos."""
    fav_ids = [f.supply_id for f in db.query(Favorite).filter(Favorite.user_id == current_user.id).all()]
    return db.query(Supply).options(
        joinedload(Supply.owner), joinedload(Supply.images)
    ).filter(Supply.id.in_(fav_ids)).all()
