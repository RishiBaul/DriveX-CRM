import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.repositories.activity_log_repository import ActivityLogRepository
from app.repositories.customer_repository import CustomerRepository
from app.repositories.note_repository import NoteRepository
from app.services.activity_service import ActivityService

router = APIRouter(prefix="/customers", tags=["timeline"])


def get_activity_service(db: Session = Depends(get_db)):
    return ActivityService(
        ActivityLogRepository(db), CustomerRepository(db), NoteRepository(db)
    )


@router.get("/{customer_id}/timeline")
def get_timeline(
    customer_id: uuid.UUID,
    service: ActivityService = Depends(get_activity_service),
):
    return service.get_timeline(customer_id)
