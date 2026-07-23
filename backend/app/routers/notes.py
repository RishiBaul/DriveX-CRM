import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.repositories.activity_log_repository import ActivityLogRepository
from app.repositories.customer_repository import CustomerRepository
from app.repositories.note_repository import NoteRepository
from app.schemas.note import NoteCreate, NoteResponse
from app.services.note_service import NoteService

router = APIRouter(prefix="/notes", tags=["notes"])


def get_note_service(db: Session = Depends(get_db)):
    return NoteService(NoteRepository(db), CustomerRepository(db), ActivityLogRepository(db))


@router.get("/{customer_id}", response_model=list[NoteResponse])
def list_notes(
    customer_id: uuid.UUID,
    service: NoteService = Depends(get_note_service),
    db: Session = Depends(get_db),
):
    notes = service.get_notes_by_customer(customer_id)
    return [
        NoteResponse(
            id=n.id, customer_id=n.customer_id,
            content=n.content, type=n.type, created_at=n.created_at,
            user_name=db.query(User).filter(User.id == n.user_id).first().username
            if n.user_id and db.query(User).filter(User.id == n.user_id).first() else "",
        )
        for n in notes
    ]


@router.post("/{customer_id}", response_model=NoteResponse, status_code=201)
def create_note(
    customer_id: uuid.UUID, data: NoteCreate,
    service: NoteService = Depends(get_note_service),
    db: Session = Depends(get_db),
):
    note = service.create_note(customer_id, data)
    user = db.query(User).filter(User.id == note.user_id).first() if note.user_id else None
    return NoteResponse(
        id=note.id, customer_id=note.customer_id,
        content=note.content, type=note.type, created_at=note.created_at,
        user_name=user.username if user else "",
    )


@router.delete("/{note_id}", status_code=204)
def delete_note(note_id: uuid.UUID, service: NoteService = Depends(get_note_service)):
    service.delete_note(note_id)
