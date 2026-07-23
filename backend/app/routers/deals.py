import uuid
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.repositories.customer_repository import CustomerRepository
from app.repositories.deal_repository import DealRepository
from app.schemas.deal import DealCreate, DealResponse, DealUpdate
from app.services.deal_service import DealService

router = APIRouter(prefix="/deals", tags=["deals"])


def get_deal_service(db: Session = Depends(get_db)):
    return DealService(DealRepository(db), CustomerRepository(db))


@router.get("/", response_model=list[DealResponse])
def list_deals(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1),
    stage: Optional[str] = Query(None),
    service: DealService = Depends(get_deal_service),
):
    deals = service.get_deals(skip=skip, limit=limit, stage=stage)
    result = []
    for d in deals:
        customer = d.customer
        result.append(DealResponse(
            id=d.id, customer_id=d.customer_id, title=d.title,
            value=d.value, stage=d.stage, probability=d.probability,
            expected_close_date=d.expected_close_date,
            created_at=d.created_at, updated_at=d.updated_at,
            customer_name=customer.name if customer else "",
        ))
    return result


@router.post("/", response_model=DealResponse, status_code=201)
def create_deal(data: DealCreate, service: DealService = Depends(get_deal_service)):
    deal = service.create_deal(data)
    return DealResponse(
        id=deal.id, customer_id=deal.customer_id, title=deal.title,
        value=deal.value, stage=deal.stage, probability=deal.probability,
        expected_close_date=deal.expected_close_date,
        created_at=deal.created_at, updated_at=deal.updated_at,
        customer_name=deal.customer.name if deal.customer else "",
    )


@router.get("/{deal_id}", response_model=DealResponse)
def get_deal(deal_id: uuid.UUID, service: DealService = Depends(get_deal_service)):
    deal = service.get_deal(deal_id)
    return DealResponse(
        id=deal.id, customer_id=deal.customer_id, title=deal.title,
        value=deal.value, stage=deal.stage, probability=deal.probability,
        expected_close_date=deal.expected_close_date,
        created_at=deal.created_at, updated_at=deal.updated_at,
        customer_name=deal.customer.name if deal.customer else "",
    )


@router.put("/{deal_id}", response_model=DealResponse)
def update_deal(
    deal_id: uuid.UUID, data: DealUpdate, service: DealService = Depends(get_deal_service),
):
    deal = service.update_deal(deal_id, data)
    return DealResponse(
        id=deal.id, customer_id=deal.customer_id, title=deal.title,
        value=deal.value, stage=deal.stage, probability=deal.probability,
        expected_close_date=deal.expected_close_date,
        created_at=deal.created_at, updated_at=deal.updated_at,
        customer_name=deal.customer.name if deal.customer else "",
    )


@router.delete("/{deal_id}", status_code=204)
def delete_deal(deal_id: uuid.UUID, service: DealService = Depends(get_deal_service)):
    service.delete_deal(deal_id)
