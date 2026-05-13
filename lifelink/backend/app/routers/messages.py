from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import List
from pydantic import BaseModel
from datetime import datetime
from app.database import get_db
from app.models.user import User
from app.models.message import Message
from app.models.request import ContactRequest, RequestStatus
from app.models.notification import Notification, NotificationType
from app.utils.dependencies import get_current_user

router = APIRouter(prefix="/api/messages", tags=["Mensajes"])


class MessageCreate(BaseModel):
    request_id: int
    content: str


class MessageResponse(BaseModel):
    id: int
    request_id: int
    sender_id: int
    content: str
    is_read: bool
    created_at: datetime | None = None

    class Config:
        from_attributes = True


@router.post("/", response_model=MessageResponse, status_code=201)
def send_message(
    data: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Enviar mensaje en una solicitud aceptada."""
    req = db.query(ContactRequest).filter(
        ContactRequest.id == data.request_id,
        ContactRequest.status == RequestStatus.ACEPTADA,
        or_(
            ContactRequest.sender_id == current_user.id,
            ContactRequest.receiver_id == current_user.id
        )
    ).first()
    if not req:
        raise HTTPException(status_code=404, detail="Conversación no encontrada o no autorizada")

    msg = Message(
        request_id=data.request_id,
        sender_id=current_user.id,
        content=data.content
    )
    db.add(msg)

    # Notificar al otro usuario
    other_id = req.receiver_id if req.sender_id == current_user.id else req.sender_id
    notif = Notification(
        user_id=other_id,
        type=NotificationType.MENSAJE_NUEVO,
        title="Nuevo mensaje",
        content=f"{current_user.full_name}: {data.content[:80]}...",
        link=f"/messages/{data.request_id}"
    )
    db.add(notif)
    db.commit()
    db.refresh(msg)
    return msg


@router.get("/{request_id}", response_model=List[MessageResponse])
def get_messages(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Obtener mensajes de una conversación."""
    req = db.query(ContactRequest).filter(
        ContactRequest.id == request_id,
        or_(
            ContactRequest.sender_id == current_user.id,
            ContactRequest.receiver_id == current_user.id
        )
    ).first()
    if not req:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")

    # Marcar como leídos los mensajes del otro usuario
    db.query(Message).filter(
        Message.request_id == request_id,
        Message.sender_id != current_user.id,
        Message.is_read == False
    ).update({"is_read": True})
    db.commit()

    return db.query(Message).filter(
        Message.request_id == request_id
    ).order_by(Message.created_at.asc()).all()


@router.get("/", response_model=list)
def get_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Listar todas mis conversaciones activas."""
    requests = db.query(ContactRequest).filter(
        ContactRequest.status == RequestStatus.ACEPTADA,
        or_(
            ContactRequest.sender_id == current_user.id,
            ContactRequest.receiver_id == current_user.id
        )
    ).all()

    conversations = []
    for req in requests:
        other_id = req.receiver_id if req.sender_id == current_user.id else req.sender_id
        other_user = db.query(User).filter(User.id == other_id).first()
        last_msg = db.query(Message).filter(
            Message.request_id == req.id
        ).order_by(Message.created_at.desc()).first()
        unread = db.query(Message).filter(
            Message.request_id == req.id,
            Message.sender_id != current_user.id,
            Message.is_read == False
        ).count()

        conversations.append({
            "request_id": req.id,
            "other_user": {
                "id": other_user.id,
                "full_name": other_user.full_name,
                "avatar_url": other_user.avatar_url,
                "username": other_user.username
            },
            "last_message": last_msg.content if last_msg else None,
            "last_message_at": last_msg.created_at.isoformat() if last_msg else None,
            "unread_count": unread
        })

    return sorted(conversations, key=lambda x: x["last_message_at"] or "", reverse=True)
