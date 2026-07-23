import uuid
from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, Field


class DealCreate(BaseModel):
    customer_id: uuid.UUID
    title: str = Field(..., min_length=1, max_length=255)
    value: float = 0.0
    stage: str = "lead"
    probability: int = Field(0, ge=0, le=100)
    expected_close_date: Optional[date] = None


class DealUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    value: Optional[float] = None
    stage: Optional[str] = None
    probability: Optional[int] = Field(None, ge=0, le=100)
    expected_close_date: Optional[date] = None


class DealResponse(BaseModel):
    id: uuid.UUID
    customer_id: uuid.UUID
    title: str
    value: float
    stage: str
    probability: int
    expected_close_date: Optional[date]
    created_at: datetime
    updated_at: datetime
    customer_name: str = ""

    model_config = {"from_attributes": True}
