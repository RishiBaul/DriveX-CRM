import uuid
from typing import Optional

from fastapi import HTTPException

from app.repositories.customer_repository import CustomerRepository
from app.repositories.task_repository import TaskRepository
from app.schemas.task import TaskCreate, TaskUpdate


class TaskService:
    def __init__(self, task_repo: TaskRepository, customer_repo: CustomerRepository):
        self.task_repo = task_repo
        self.customer_repo = customer_repo

    def get_tasks(self, skip: int = 0, limit: int = 100, status: Optional[str] = None):
        if status:
            return [t for t in self.task_repo.get_all(skip, limit) if t.status == status]
        return self.task_repo.get_all(skip, limit)

    def get_task(self, task_id: uuid.UUID):
        task = self.task_repo.get_by_id(task_id)
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        return task

    def create_task(self, data: TaskCreate):
        if data.customer_id:
            customer = self.customer_repo.get_by_id(data.customer_id)
            if not customer:
                raise HTTPException(status_code=404, detail="Customer not found")
        return self.task_repo.create(data.model_dump(exclude_unset=True))

    def update_task(self, task_id: uuid.UUID, data: TaskUpdate):
        task = self.get_task(task_id)
        update_data = data.model_dump(exclude_unset=True)
        if not update_data:
            raise HTTPException(status_code=400, detail="No fields to update")
        return self.task_repo.update(task, update_data)

    def delete_task(self, task_id: uuid.UUID):
        task = self.get_task(task_id)
        self.task_repo.delete(task)
