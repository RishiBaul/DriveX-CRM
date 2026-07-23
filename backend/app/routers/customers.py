import uuid
from typing import Optional

from fastapi import APIRouter, Depends, File, Query, UploadFile
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.customer import Customer
from app.models.deal import Deal
from app.models.user import User
from app.repositories.activity_log_repository import ActivityLogRepository
from app.repositories.customer_repository import CustomerRepository
from app.repositories.note_repository import NoteRepository
from app.schemas.customer import CustomerCreate, CustomerResponse, CustomerUpdate, PaginatedCustomerResponse
from app.services.customer_service import CustomerService

router = APIRouter(prefix="/customers", tags=["customers"])


def get_customer_service(db: Session = Depends(get_db)):
    return CustomerService(
        CustomerRepository(db), NoteRepository(db), ActivityLogRepository(db)
    )


def _build_customer_response(c: Customer, db: Session) -> CustomerResponse:
    assigned_user = db.query(User).filter(User.id == c.assigned_to).first() if c.assigned_to else None
    first_deal = (
        db.query(Deal).filter(Deal.customer_id == c.id)
        .order_by(Deal.created_at.desc()).first()
    )
    return CustomerResponse(
        id=c.id, name=c.name, email=c.email, phone=c.phone,
        company=c.company, status=c.status, fields=c.fields,
        assigned_to=str(c.assigned_to) if c.assigned_to else None,
        assigned_to_name=assigned_user.username if assigned_user else None,
        stage=first_deal.stage if first_deal else None,
        is_lead=c.is_lead, notes_count=len(c.notes) if c.notes else 0,
        created_at=c.created_at, updated_at=c.updated_at,
    )


@router.get("/", response_model=PaginatedCustomerResponse)
def list_customers(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    company: Optional[str] = Query(None),
    stage: Optional[str] = Query(None),
    interested_model: Optional[str] = Query(None),
    stock_search: Optional[str] = Query(None),
    service: CustomerService = Depends(get_customer_service),
    db: Session = Depends(get_db),
):
    raw_customers, total, _, _, _ = service.get_customers(
        page=1, page_size=10000, search=search, status=status, company=company
    )
    # Eager load notes to prevent N+1
    customer_ids = [c.id for c in raw_customers]
    customers_with_notes = (
        db.query(Customer)
        .options(joinedload(Customer.notes))
        .filter(Customer.id.in_(customer_ids))
        .all()
    ) if customer_ids else []
    c_map = {c.id: c for c in customers_with_notes}

    all_items = []
    for c in raw_customers:
        enriched = c_map.get(c.id, c)
        deal_stage = None
        first_deal = db.query(Deal).filter(Deal.customer_id == c.id).order_by(Deal.created_at.desc()).first()
        if first_deal:
            deal_stage = first_deal.stage
        model = ((c.fields or {}).get("interested_model", "") or "").lower()
        fields_str = str(c.fields or {}).lower()

        if stage and deal_stage != stage:
            continue
        if interested_model and interested_model.lower() not in model:
            continue
        if stock_search and stock_search.lower() not in model and stock_search.lower() not in fields_str:
            continue

        assigned_user = db.query(User).filter(User.id == c.assigned_to).first() if c.assigned_to else None
        all_items.append(CustomerResponse(
            id=c.id, name=c.name, email=c.email, phone=c.phone,
            company=c.company, status=c.status, fields=c.fields,
            assigned_to=str(c.assigned_to) if c.assigned_to else None,
            assigned_to_name=assigned_user.username if assigned_user else None,
            stage=deal_stage, is_lead=c.is_lead,
            notes_count=len(enriched.notes) if enriched.notes else 0,
            created_at=c.created_at, updated_at=c.updated_at,
        ))

    filtered_total = len(all_items)
    total_pages = max(1, (filtered_total + page_size - 1) // page_size)
    start = (page - 1) * page_size
    return PaginatedCustomerResponse(
        items=all_items[start:start + page_size],
        total=filtered_total, page=page, page_size=page_size, total_pages=total_pages,
    )


@router.post("/", response_model=CustomerResponse, status_code=201)
def create_customer(data: CustomerCreate, service: CustomerService = Depends(get_customer_service)):
    customer = service.create_customer(data)
    return CustomerResponse(
        id=customer.id, name=customer.name, email=customer.email,
        phone=customer.phone, company=customer.company, status=customer.status,
        fields=customer.fields, is_lead=customer.is_lead,
        created_at=customer.created_at, updated_at=customer.updated_at,
    )


@router.get("/export/csv", response_class=PlainTextResponse)
def export_customers_csv(service: CustomerService = Depends(get_customer_service)):
    return service.export_csv()


@router.post("/import/csv")
def import_customers_csv(file: UploadFile = File(...), service: CustomerService = Depends(get_customer_service)):
    content = file.file.read().decode("utf-8")
    return service.import_csv(content)


@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer(customer_id: uuid.UUID, service: CustomerService = Depends(get_customer_service), db: Session = Depends(get_db)):
    customer = service.get_customer(customer_id)
    return _build_customer_response(customer, db)


@router.put("/{customer_id}", response_model=CustomerResponse)
def update_customer(
    customer_id: uuid.UUID, data: CustomerUpdate,
    user_id: Optional[str] = Query(None),
    service: CustomerService = Depends(get_customer_service),
    db: Session = Depends(get_db),
):
    customer = service.update_customer(customer_id, data, user_id=user_id)
    return _build_customer_response(customer, db)


@router.delete("/{customer_id}", status_code=204)
def delete_customer(customer_id: uuid.UUID, service: CustomerService = Depends(get_customer_service)):
    service.delete_customer(customer_id)
