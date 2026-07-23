from typing import Optional

from sqlalchemy.orm import Session

from app.models.phone_call import PhoneCall


class PhoneCallRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 100, customer_id: Optional[str] = None, user_id: Optional[str] = None):
        query = self.db.query(PhoneCall)
        if customer_id:
            query = query.filter(PhoneCall.customer_id == customer_id)
        if user_id:
            query = query.filter(PhoneCall.user_id == user_id)
        total = query.count()
        calls = query.order_by(PhoneCall.created_at.desc()).offset(skip).limit(limit).all()
        return calls, total

    def get_by_id(self, call_id: str) -> Optional[PhoneCall]:
        return self.db.query(PhoneCall).filter(PhoneCall.id == call_id).first()

    def create(self, data: dict) -> PhoneCall:
        call = PhoneCall(**data)
        self.db.add(call)
        self.db.commit()
        self.db.refresh(call)
        return call

    def count(self) -> int:
        return self.db.query(PhoneCall).count()
