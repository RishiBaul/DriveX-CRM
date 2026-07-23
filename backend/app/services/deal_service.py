import uuid
from typing import Optional

from fastapi import HTTPException

from app.repositories.customer_repository import CustomerRepository
from app.repositories.deal_repository import DealRepository
from app.schemas.deal import DealCreate, DealUpdate


class DealService:
    def __init__(self, deal_repo: DealRepository, customer_repo: CustomerRepository):
        self.deal_repo = deal_repo
        self.customer_repo = customer_repo

    def get_deals(self, skip: int = 0, limit: int = 100, stage: Optional[str] = None):
        if stage:
            return self.deal_repo.get_by_stage(stage)
        return self.deal_repo.get_all(skip, limit)

    def get_deal(self, deal_id: uuid.UUID):
        deal = self.deal_repo.get_by_id(deal_id)
        if not deal:
            raise HTTPException(status_code=404, detail="Deal not found")
        return deal

    def create_deal(self, data: DealCreate):
        customer = self.customer_repo.get_by_id(data.customer_id)
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")
        return self.deal_repo.create(data.model_dump())

    def update_deal(self, deal_id: uuid.UUID, data: DealUpdate):
        deal = self.get_deal(deal_id)
        update_data = data.model_dump(exclude_unset=True)
        if not update_data:
            raise HTTPException(status_code=400, detail="No fields to update")
        return self.deal_repo.update(deal, update_data)

    def delete_deal(self, deal_id: uuid.UUID):
        deal = self.get_deal(deal_id)
        self.deal_repo.delete(deal)
