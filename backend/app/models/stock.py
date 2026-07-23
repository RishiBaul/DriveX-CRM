import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import Column, DateTime, Float, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID

from app.database import Base


class Stock(Base):
    __tablename__ = "stock"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    bike_id = Column(UUID(as_uuid=True), nullable=False, index=True)
    vin = Column(String(100))
    registration = Column(String(50))
    price = Column(Float, default=0.0)
    min_price = Column(Float, default=0.0)
    max_price = Column(Float, default=0.0)
    status = Column(String(50), default="available")
    condition = Column(String(50), default="new")
    km_driven = Column(Float, default=0.0)
    owner_number = Column(String(20), default="1st")
    color = Column(String(50))
    notes = Column(String(500))
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
