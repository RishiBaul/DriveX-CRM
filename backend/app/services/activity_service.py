import uuid

from fastapi import HTTPException

from app.repositories.activity_log_repository import ActivityLogRepository
from app.repositories.customer_repository import CustomerRepository
from app.repositories.note_repository import NoteRepository


class ActivityService:
    def __init__(
        self,
        activity_log_repo: ActivityLogRepository,
        customer_repo: CustomerRepository,
        note_repo: NoteRepository,
    ):
        self.activity_log_repo = activity_log_repo
        self.customer_repo = customer_repo
        self.note_repo = note_repo

    def get_timeline(self, customer_id: uuid.UUID) -> dict:
        customer = self.customer_repo.get_by_id(customer_id)
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")

        logs = self.activity_log_repo.get_by_customer_id(customer_id)
        notes = self.note_repo.get_by_customer_id(customer_id)

        return {
            "customer_id": customer.id,
            "customer_name": customer.name,
            "customer_email": customer.email,
            "customer_company": customer.company,
            "customer_status": customer.status,
            "customer_created_at": customer.created_at.isoformat(),
            "customer_updated_at": customer.updated_at.isoformat(),
            "events": [
                {
                    "id": str(log.id),
                    "action": log.action,
                    "description": log.description,
                    "created_at": log.created_at.isoformat(),
                }
                for log in logs
            ],
            "notes": [
                {
                    "id": str(note.id),
                    "content": note.content,
                    "type": note.type,
                    "created_at": note.created_at.isoformat(),
                }
                for note in notes
            ],
        }
