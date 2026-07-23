import uuid
from typing import Optional

from sqlalchemy.orm import Session

from app.models.deal import Deal


class DealRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 100):
        return self.db.query(Deal).order_by(Deal.created_at.desc()).offset(skip).limit(limit).all()

    def get_by_id(self, deal_id: uuid.UUID) -> Optional[Deal]:
        return self.db.query(Deal).filter(Deal.id == deal_id).first()

    def get_by_customer_id(self, customer_id: uuid.UUID):
        return self.db.query(Deal).filter(Deal.customer_id == customer_id).order_by(Deal.created_at.desc()).all()

    def get_by_stage(self, stage: str):
        return self.db.query(Deal).filter(Deal.stage == stage).all()

    def get_stage_counts(self):
        from sqlalchemy import func
        return self.db.query(Deal.stage, func.count(Deal.id), func.coalesce(func.sum(Deal.value), 0)).group_by(Deal.stage).all()

    def get_total_value(self):
        from sqlalchemy import func
        return self.db.query(func.coalesce(func.sum(Deal.value), 0)).scalar()

    def count(self):
        return self.db.query(Deal).count()

    def create(self, data: dict) -> Deal:
        deal = Deal(**data)
        self.db.add(deal)
        self.db.commit()
        self.db.refresh(deal)
        return deal

    def update(self, deal: Deal, data: dict) -> Deal:
        for key, value in data.items():
            setattr(deal, key, value)
        self.db.commit()
        self.db.refresh(deal)
        return deal

    def delete(self, deal: Deal) -> None:
        self.db.delete(deal)
        self.db.commit()
