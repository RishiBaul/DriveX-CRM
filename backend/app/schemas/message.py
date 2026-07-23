from typing import Optional

from pydantic import BaseModel, Field


class MessageCreate(BaseModel):
    customer_id: Optional[str] = None
    user_id: str = Field(...)
    from_number: str = Field(...)
    to_number: str = Field(...)
    content: str = Field(..., min_length=1)
    direction: str = "outbound"
    provider: str = "mock"


class MessageResponse(BaseModel):
    id: str
    customer_id: Optional[str]
    user_id: str
    from_number: str
    to_number: str
    content: str
    direction: str
    status: str
    provider: str
    created_at: str
    customer_name: str = ""
    user_name: str = ""

    model_config = {"from_attributes": True}


class MessageTemplateCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    content: str = Field(..., min_length=1)
    category: str = "general"


class MessageTemplateUpdate(BaseModel):
    name: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None


class MessageTemplateResponse(BaseModel):
    id: str
    name: str
    content: str
    category: str
    created_at: str

    model_config = {"from_attributes": True}
