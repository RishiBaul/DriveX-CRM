import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class CustomerCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(None, max_length=50)
    company: Optional[str] = Field(None, max_length=255)
    status: str = "active"
    fields: Optional[dict] = None
    assigned_to: Optional[str] = None


class CustomerUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, max_length=50)
    company: Optional[str] = Field(None, max_length=255)
    status: Optional[str] = None
    fields: Optional[dict] = None
    assigned_to: Optional[str] = None


class CustomerResponse(BaseModel):
    id: uuid.UUID
    name: str
    email: str
    phone: Optional[str]
    company: Optional[str]
    status: str
    fields: Optional[dict] = None
    assigned_to: Optional[str] = None
    assigned_to_name: Optional[str] = None
    stage: Optional[str] = None
    is_lead: bool = True
    notes_count: int = 0
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PaginatedCustomerResponse(BaseModel):
    items: list[CustomerResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class ErrorResponse(BaseModel):
    error: str
    code: int
    detail: Optional[str] = None
