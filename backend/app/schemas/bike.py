from typing import Optional

from pydantic import BaseModel, Field


class BikeResponse(BaseModel):
    id: str
    brand: str
    model: str
    year: Optional[int]
    price: float

    model_config = {"from_attributes": True}


class StockCreate(BaseModel):
    bike_id: str = Field(...)
    vin: Optional[str] = None
    registration: Optional[str] = None
    price: float = 0.0
    min_price: float = 0.0
    max_price: float = 0.0
    status: str = "available"
    condition: str = "new"
    km_driven: float = 0.0
    owner_number: str = "1st"
    color: Optional[str] = None
    notes: Optional[str] = None


class StockResponse(BaseModel):
    id: str
    bike_id: str
    vin: Optional[str]
    registration: Optional[str]
    price: float
    min_price: float
    max_price: float
    status: str
    condition: str
    km_driven: float
    owner_number: str = "1st"
    color: Optional[str]
    notes: Optional[str]
    created_at: str
    bike_brand: str = ""
    bike_model: str = ""

    model_config = {"from_attributes": True}
