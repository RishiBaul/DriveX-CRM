import uuid
from typing import Optional

from sqlalchemy.orm import Session

from app.models.note import Note


class NoteRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_customer_id(self, customer_id: uuid.UUID) -> list[Note]:
        return (
            self.db.query(Note)
            .filter(Note.customer_id == customer_id)
            .order_by(Note.created_at.desc())
            .all()
        )

    def create(self, customer_id: uuid.UUID, data: dict) -> Note:
        note = Note(customer_id=customer_id, **data)
        self.db.add(note)
        self.db.commit()
        self.db.refresh(note)
        return note

    def get_by_id(self, note_id: uuid.UUID) -> Optional[Note]:
        return self.db.query(Note).filter(Note.id == note_id).first()

    def delete(self, note: Note) -> None:
        self.db.delete(note)
        self.db.commit()
