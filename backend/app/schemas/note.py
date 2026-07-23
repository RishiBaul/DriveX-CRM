import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class NoteCreate(BaseModel):
    content: str = Field(..., min_length=1)
    type: str = "general"
    user_id: Optional[str] = None


class NoteResponse(BaseModel):
    id: uuid.UUID
    customer_id: uuid.UUID
    content: str
    type: str
    created_at: datetime
    user_name: str = ""

    model_config = {"from_attributes": True}
