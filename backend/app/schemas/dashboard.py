from pydantic import BaseModel


class StageCount(BaseModel):
    stage: str
    count: int
    value: float


class DashboardStats(BaseModel):
    total_customers: int
    active_customers: int
    total_notes: int
    total_deals: int
    deals_value: float
    tasks_pending: int
    deals_by_stage: list[StageCount]
    recent_activity: list
