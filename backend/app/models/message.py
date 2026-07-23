import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID

from app.database import Base


class Message(Base):
    __tablename__ = "messages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    customer_id = Column(UUID(as_uuid=True), ForeignKey("customers.id", ondelete="SET NULL"), nullable=True, index=True)
    user_id = Column(UUID(as_uuid=True), nullable=False, index=True)
    from_number = Column(String(50), nullable=False)
    to_number = Column(String(50), nullable=False)
    content = Column(Text, nullable=False)
    direction = Column(String(20), default="outbound")
    status = Column(String(50), default="sent")
    message_sid = Column(String(255))
    provider = Column(String(50), default="mock")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
