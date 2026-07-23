import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ActivityLogResponse(BaseModel):
    id: uuid.UUID
    customer_id: uuid.UUID
    action: str
    description: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class TimelineResponse(BaseModel):
    customer_id: uuid.UUID
    customer_name: str
    customer_email: str
    customer_company: Optional[str]
    customer_status: str
    customer_created_at: datetime
    customer_updated_at: datetime
    events: list[ActivityLogResponse]
    notes: list
