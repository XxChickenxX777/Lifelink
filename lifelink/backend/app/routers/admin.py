from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.supply import Supply, SupplyStatus
from app.models.request import ContactRequest, RequestStatus
from app.schemas.user import UserResponse
from app.utils.dependencies import get_current_admin

router = APIRouter(prefix="/api/admin", tags=["Administración"])


@router.get("/dashboard")
def get_dashboard(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Panel de estadísticas generales."""
    return {
        "total_users": db.query(User).count(),
        "active_users": db.query(User).filter(User.is_active == True).count(),
        "total_supplies": db.query(Supply).count(),
        "available_supplies": db.query(Supply).filter(Supply.status == SupplyStatus.DISPONIBLE).count(),
        "total_requests": db.query(ContactRequest).count(),
        "pending_requests": db.query(ContactRequest).filter(ContactRequest.status == RequestStatus.PENDIENTE).count(),
        "completed_requests": db.query(ContactRequest).filter(ContactRequest.status == RequestStatus.COMPLETADA).count(),
        "blood_donors": db.query(User).filter(User.is_blood_donor == True).count(),
    }


@router.get("/users", response_model=List[UserResponse])
def list_users(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Listar todos los usuarios."""
    return db.query(User).offset((page - 1) * limit).limit(limit).all()


@router.put("/users/{user_id}/toggle-active")
def toggle_user_active(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Activar/desactivar un usuario."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    user.is_active = not user.is_active
    db.commit()
    return {"detail": f"Usuario {'activado' if user.is_active else 'desactivado'}", "is_active": user.is_active}


@router.delete("/supplies/{supply_id}")
def admin_delete_supply(
    supply_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Eliminar cualquier publicación (admin)."""
    supply = db.query(Supply).filter(Supply.id == supply_id).first()
    if not supply:
        raise HTTPException(status_code=404, detail="Insumo no encontrado")
    db.delete(supply)
    db.commit()
    return {"detail": "Insumo eliminado"}
