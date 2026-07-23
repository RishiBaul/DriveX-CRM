import uuid
from typing import Optional

from sqlalchemy.orm import Session

from app.models.activity_log import ActivityLog


class ActivityLogRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_customer_id(self, customer_id: uuid.UUID):
        return (
            self.db.query(ActivityLog)
            .filter(ActivityLog.customer_id == customer_id)
            .order_by(ActivityLog.created_at.desc())
            .all()
        )

    def create(self, customer_id: uuid.UUID, action: str, description: Optional[str] = None, user_id: Optional[str] = None, extra_data: Optional[str] = None) -> ActivityLog:
        log = ActivityLog(customer_id=customer_id, action=action, description=description, user_id=user_id, extra_data=extra_data)
        self.db.add(log)
        self.db.commit()
        self.db.refresh(log)
        return log
