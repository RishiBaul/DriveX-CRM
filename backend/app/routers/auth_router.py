from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config import settings
from app.auth import (
    LoginRequest,
    TokenResponse,
    create_access_token,
    get_current_user,
    hash_password,
    require_user,
    verify_password,
)
from app.database import get_db
from app.models.user import User
from app.repositories.user_repository import UserRepository

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    # Dummy auth via env vars — any matching username/password works, no DB needed
    if settings.dummy_auth_username and settings.dummy_auth_password:
        if data.username == settings.dummy_auth_username and data.password == settings.dummy_auth_password:
            token = create_access_token("dummy-user-id")
            return TokenResponse(
                access_token=token,
                user={"id": "dummy", "username": data.username, "email": f"{data.username}@drivex.local", "role": "sales_executive"},
            )
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # Real JWT auth with DB
    repo = UserRepository(db)
    user = repo.get_by_username(data.username)
    if not user:
        user = repo.create({
            "username": data.username,
            "email": f"{data.username}@drivex.local",
            "password_hash": hash_password(data.password or "password"),
            "role": "sales_executive",
        })
    elif not verify_password(data.password or "", user.password_hash or ""):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token(str(user.id))
    return TokenResponse(
        access_token=token,
        user={"id": str(user.id), "username": user.username, "email": user.email, "role": user.role},
    )


@router.get("/me")
def get_me(user: User = Depends(require_user)):
    return {
        "id": str(user.id),
        "username": user.username,
        "email": user.email,
        "role": user.role,
    }
