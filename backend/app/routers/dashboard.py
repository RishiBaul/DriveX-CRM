from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.activity_log import ActivityLog
from app.models.customer import Customer
from app.models.deal import Deal
from app.models.note import Note
from app.models.task import Task

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_customers = db.query(Customer).count()
    active_customers = db.query(Customer).filter(Customer.status == "active").count()
    total_notes = db.query(Note).count()
    total_deals = db.query(Deal).count()
    deals_value = db.query(func.coalesce(func.sum(Deal.value), 0)).scalar()
    tasks_pending = db.query(Task).filter(Task.status.in_(["pending", "in_progress"])).count()

    stage_data = db.query(Deal.stage, func.count(Deal.id), func.coalesce(func.sum(Deal.value), 0)).group_by(Deal.stage).all()
    deals_by_stage = [{"stage": row[0], "count": row[1], "value": float(row[2])} for row in stage_data]

    recent_raw = (
        db.query(ActivityLog, Customer.name)
        .join(Customer, ActivityLog.customer_id == Customer.id)
        .order_by(ActivityLog.created_at.desc())
        .limit(10)
        .all()
    )
    recent_activity = [
        {"customer_name": name, "action": log.action, "description": log.description, "created_at": log.created_at.isoformat()}
        for log, name in recent_raw
    ]

    return {
        "total_customers": total_customers,
        "active_customers": active_customers,
        "total_notes": total_notes,
        "total_deals": total_deals,
        "deals_value": deals_value,
        "tasks_pending": tasks_pending,
        "deals_by_stage": deals_by_stage,
        "recent_activity": recent_activity,
    }
