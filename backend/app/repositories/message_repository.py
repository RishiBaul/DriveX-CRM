from typing import Optional

from sqlalchemy.orm import Session

from app.models.message import Message
from app.models.message_template import MessageTemplate


class MessageRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 100, customer_id: Optional[str] = None, user_id: Optional[str] = None):
        query = self.db.query(Message)
        if customer_id:
            query = query.filter(Message.customer_id == customer_id)
        if user_id:
            query = query.filter(Message.user_id == user_id)
        total = query.count()
        msgs = query.order_by(Message.created_at.desc()).offset(skip).limit(limit).all()
        return msgs, total

    def get_by_id(self, msg_id: str) -> Optional[Message]:
        return self.db.query(Message).filter(Message.id == msg_id).first()

    def create(self, data: dict) -> Message:
        msg = Message(**data)
        self.db.add(msg)
        self.db.commit()
        self.db.refresh(msg)
        return msg

    def count(self) -> int:
        return self.db.query(Message).count()


class MessageTemplateRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, category: Optional[str] = None):
        query = self.db.query(MessageTemplate)
        if category:
            query = query.filter(MessageTemplate.category == category)
        return query.order_by(MessageTemplate.created_at.desc()).all()

    def get_by_id(self, tmpl_id: str) -> Optional[MessageTemplate]:
        return self.db.query(MessageTemplate).filter(MessageTemplate.id == tmpl_id).first()

    def create(self, data: dict) -> MessageTemplate:
        tmpl = MessageTemplate(**data)
        self.db.add(tmpl)
        self.db.commit()
        self.db.refresh(tmpl)
        return tmpl

    def update(self, tmpl: MessageTemplate, data: dict) -> MessageTemplate:
        for key, value in data.items():
            setattr(tmpl, key, value)
        self.db.commit()
        self.db.refresh(tmpl)
        return tmpl

    def delete(self, tmpl: MessageTemplate) -> None:
        self.db.delete(tmpl)
        self.db.commit()
