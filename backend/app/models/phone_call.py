import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, Float, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID

from app.database import Base


class PhoneCall(Base):
    __tablename__ = "phone_calls"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    customer_id = Column(UUID(as_uuid=True), ForeignKey("customers.id", ondelete="SET NULL"), nullable=True, index=True)
    user_id = Column(UUID(as_uuid=True), nullable=False, index=True)
    caller_number = Column(String(50), nullable=False)
    receiver_number = Column(String(50), nullable=False)
    direction = Column(String(20), default="outbound")
    duration = Column(Float, default=0.0)
    recording_url = Column(String(500))
    status = Column(String(50), default="completed")
    call_sid = Column(String(255))
    provider = Column(String(50), default="mock")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
