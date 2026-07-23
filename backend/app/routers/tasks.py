import uuid
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.repositories.customer_repository import CustomerRepository
from app.repositories.task_repository import TaskRepository
from app.schemas.task import TaskCreate, TaskResponse, TaskUpdate
from app.services.task_service import TaskService

router = APIRouter(prefix="/tasks", tags=["tasks"])


def get_task_service(db: Session = Depends(get_db)):
    return TaskService(TaskRepository(db), CustomerRepository(db))


@router.get("/", response_model=list[TaskResponse])
def list_tasks(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1),
    status: Optional[str] = Query(None),
    service: TaskService = Depends(get_task_service),
):
    tasks = service.get_tasks(skip=skip, limit=limit, status=status)
    return [
        TaskResponse(
            id=t.id, customer_id=t.customer_id, title=t.title,
            description=t.description, status=t.status, priority=t.priority,
            due_date=t.due_date, created_at=t.created_at, updated_at=t.updated_at,
            customer_name=t.customer.name if t.customer else "",
        )
        for t in tasks
    ]


@router.post("/", response_model=TaskResponse, status_code=201)
def create_task(data: TaskCreate, service: TaskService = Depends(get_task_service)):
    task = service.create_task(data)
    return TaskResponse(
        id=task.id, customer_id=task.customer_id, title=task.title,
        description=task.description, status=task.status, priority=task.priority,
        due_date=task.due_date, created_at=task.created_at, updated_at=task.updated_at,
        customer_name=task.customer.name if task.customer else "",
    )


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(task_id: uuid.UUID, service: TaskService = Depends(get_task_service)):
    task = service.get_task(task_id)
    return TaskResponse(
        id=task.id, customer_id=task.customer_id, title=task.title,
        description=task.description, status=task.status, priority=task.priority,
        due_date=task.due_date, created_at=task.created_at, updated_at=task.updated_at,
        customer_name=task.customer.name if task.customer else "",
    )


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: uuid.UUID, data: TaskUpdate, service: TaskService = Depends(get_task_service),
):
    task = service.update_task(task_id, data)
    return TaskResponse(
        id=task.id, customer_id=task.customer_id, title=task.title,
        description=task.description, status=task.status, priority=task.priority,
        due_date=task.due_date, created_at=task.created_at, updated_at=task.updated_at,
        customer_name=task.customer.name if task.customer else "",
    )


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: uuid.UUID, service: TaskService = Depends(get_task_service)):
    service.delete_task(task_id)
