from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.repositories.customer_repository import CustomerRepository
from app.repositories.activity_log_repository import ActivityLogRepository
from app.repositories.user_repository import UserRepository
from app.repositories.message_repository import MessageRepository, MessageTemplateRepository
from app.schemas.message import MessageCreate, MessageResponse, MessageTemplateCreate, MessageTemplateResponse, MessageTemplateUpdate
from app.services.communication_service import MessageService, MessageTemplateService
from app.services.sms_provider import get_sms_provider

router = APIRouter(prefix="/messages", tags=["messages"])


def get_msg_service(db: Session = Depends(get_db)):
    return MessageService(
        MessageRepository(db), CustomerRepository(db), UserRepository(db),
        ActivityLogRepository(db), get_sms_provider(),
    )


def get_tmpl_service(db: Session = Depends(get_db)):
    return MessageTemplateService(MessageTemplateRepository(db))


@router.get("/")
def list_messages(
    skip: int = Query(0, ge=0), limit: int = Query(100, ge=1),
    customer_id: str = None, user_id: str = None,
    service: MessageService = Depends(get_msg_service),
):
    items, total = service.get_messages(skip, limit, customer_id, user_id)
    return {"items": items, "total": total}


@router.post("/", status_code=201)
def send_message(data: MessageCreate, service: MessageService = Depends(get_msg_service)):
    return service.send_message(data)


@router.post("/templates", status_code=201)
def create_template(data: MessageTemplateCreate, service: MessageTemplateService = Depends(get_tmpl_service)):
    t = service.create_template(data)
    return MessageTemplateResponse(id=str(t.id), name=t.name, content=t.content, category=t.category, created_at=t.created_at.isoformat())


@router.get("/templates")
def list_templates(category: str = None, service: MessageTemplateService = Depends(get_tmpl_service)):
    templates = service.get_templates(category)
    return [MessageTemplateResponse(id=str(t.id), name=t.name, content=t.content, category=t.category, created_at=t.created_at.isoformat()) for t in templates]


@router.put("/templates/{template_id}")
def update_template(template_id: str, data: MessageTemplateUpdate, service: MessageTemplateService = Depends(get_tmpl_service)):
    t = service.update_template(template_id, data)
    return MessageTemplateResponse(id=str(t.id), name=t.name, content=t.content, category=t.category, created_at=t.created_at.isoformat())


@router.delete("/templates/{template_id}", status_code=204)
def delete_template(template_id: str, service: MessageTemplateService = Depends(get_tmpl_service)):
    service.delete_template(template_id)
