from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.repositories.user_repository import UserRepository
from app.schemas.team_user import UserCreate, UserResponse, UserUpdate
from app.services.team_user_service import UserService

router = APIRouter(prefix="/users", tags=["users"])


def get_service(db: Session = Depends(get_db)):
    return UserService(UserRepository(db))


@router.get("/")
def list_users(skip: int = 0, limit: int = 100, service: UserService = Depends(get_service)):
    users = service.get_users(skip, limit)
    return [
        UserResponse(
            id=str(u.id), username=u.username, email=u.email, role=u.role,
            phone=u.phone, is_active=u.is_active, created_at=u.created_at.isoformat(),
        )
        for u in users
    ]


@router.post("/", status_code=201)
def create_user(data: UserCreate, service: UserService = Depends(get_service)):
    u = service.create_user(data)
    return UserResponse(id=str(u.id), username=u.username, email=u.email, role=u.role, phone=u.phone, is_active=u.is_active, created_at=u.created_at.isoformat())


@router.get("/{user_id}")
def get_user(user_id: str, service: UserService = Depends(get_service)):
    u = service.get_user(user_id)
    return UserResponse(id=str(u.id), username=u.username, email=u.email, role=u.role, phone=u.phone, is_active=u.is_active, created_at=u.created_at.isoformat())


@router.put("/{user_id}")
def update_user(user_id: str, data: UserUpdate, service: UserService = Depends(get_service)):
    u = service.update_user(user_id, data)
    return UserResponse(id=str(u.id), username=u.username, email=u.email, role=u.role, phone=u.phone, is_active=u.is_active, created_at=u.created_at.isoformat())


@router.delete("/{user_id}", status_code=204)
def delete_user(user_id: str, service: UserService = Depends(get_service)):
    service.delete_user(user_id)
