import uuid

from fastapi import HTTPException

from app.repositories.activity_log_repository import ActivityLogRepository
from app.repositories.customer_repository import CustomerRepository
from app.repositories.note_repository import NoteRepository
from app.schemas.note import NoteCreate


class NoteService:
    def __init__(
        self,
        note_repo: NoteRepository,
        customer_repo: CustomerRepository,
        activity_log_repo: ActivityLogRepository,
    ):
        self.note_repo = note_repo
        self.customer_repo = customer_repo
        self.activity_log_repo = activity_log_repo

    def get_notes_by_customer(self, customer_id: uuid.UUID):
        customer = self.customer_repo.get_by_id(customer_id)
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")
        return self.note_repo.get_by_customer_id(customer_id)

    def create_note(self, customer_id: uuid.UUID, data: NoteCreate):
        customer = self.customer_repo.get_by_id(customer_id)
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")
        note_data = data.model_dump()
        if note_data.get("user_id"):
            note_data["user_id"] = uuid.UUID(note_data["user_id"])
        note = self.note_repo.create(customer_id, note_data)
        type_label = data.type.capitalize() if data.type else "General"
        log_user_id = uuid.UUID(data.user_id) if data.user_id else None
        self.activity_log_repo.create(
            customer_id=customer_id, user_id=log_user_id,
            action="note_created",
            description=f"{type_label} note added",
        )
        return note

    def delete_note(self, note_id: uuid.UUID):
        note = self.note_repo.get_by_id(note_id)
        if not note:
            raise HTTPException(status_code=404, detail="Note not found")
        self.note_repo.delete(note)
