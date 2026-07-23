from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.repositories.customer_repository import CustomerRepository
from app.repositories.phone_call_repository import PhoneCallRepository
from app.repositories.activity_log_repository import ActivityLogRepository
from app.repositories.user_repository import UserRepository
from app.schemas.phone_call import PhoneCallCreate, PhoneCallResponse
from app.services.communication_service import PhoneCallService
from app.services.telephony_provider import get_telephony_provider

router = APIRouter(prefix="/calls", tags=["calls"])


def get_service(db: Session = Depends(get_db)):
    return PhoneCallService(
        PhoneCallRepository(db), CustomerRepository(db), UserRepository(db),
        ActivityLogRepository(db), get_telephony_provider(),
    )


@router.get("/")
def list_calls(
    skip: int = Query(0, ge=0), limit: int = Query(100, ge=1),
    customer_id: str = None, user_id: str = None,
    service: PhoneCallService = Depends(get_service),
):
    calls, total = service.get_calls(skip, limit, customer_id, user_id)
    return {"items": calls, "total": total}


@router.post("/", status_code=201)
def log_call(data: PhoneCallCreate, service: PhoneCallService = Depends(get_service)):
    return service.log_call(data)
