from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class PhoneCallCreate(BaseModel):
    customer_id: Optional[str] = None
    user_id: str = Field(...)
    caller_number: str = Field(...)
    receiver_number: str = Field(...)
    direction: str = "outbound"
    duration: float = 0.0
    recording_url: Optional[str] = None
    status: str = "completed"
    call_sid: Optional[str] = None
    provider: str = "mock"


class PhoneCallResponse(BaseModel):
    id: str
    customer_id: Optional[str]
    user_id: str
    caller_number: str
    receiver_number: str
    direction: str
    duration: float
    recording_url: Optional[str]
    status: str
    call_sid: Optional[str]
    provider: str
    created_at: str
    customer_name: str = ""
    user_name: str = ""

    model_config = {"from_attributes": True}
