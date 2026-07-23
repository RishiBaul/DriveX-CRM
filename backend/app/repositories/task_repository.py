import uuid
from typing import Optional

from sqlalchemy.orm import Session

from app.models.task import Task


class TaskRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 100):
        return self.db.query(Task).order_by(Task.created_at.desc()).offset(skip).limit(limit).all()

    def get_by_id(self, task_id: uuid.UUID) -> Optional[Task]:
        return self.db.query(Task).filter(Task.id == task_id).first()

    def get_by_customer_id(self, customer_id: uuid.UUID):
        return self.db.query(Task).filter(Task.customer_id == customer_id).order_by(Task.created_at.desc()).all()

    def get_pending(self):
        return self.db.query(Task).filter(Task.status.in_(["pending", "in_progress"])).order_by(Task.due_date.asc().nullslast()).all()

    def count_pending(self):
        return self.db.query(Task).filter(Task.status.in_(["pending", "in_progress"])).count()

    def count(self):
        return self.db.query(Task).count()

    def create(self, data: dict) -> Task:
        task = Task(**data)
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return task

    def update(self, task: Task, data: dict) -> Task:
        for key, value in data.items():
            setattr(task, key, value)
        self.db.commit()
        self.db.refresh(task)
        return task

    def delete(self, task: Task) -> None:
        self.db.delete(task)
        self.db.commit()
