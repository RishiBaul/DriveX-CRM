from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.repositories.team_repository import TeamMemberRepository, TeamRepository
from app.repositories.user_repository import UserRepository
from app.schemas.team_user import TeamCreate, TeamMemberAdd, TeamMemberResponse, TeamResponse, TeamUpdate
from app.services.team_user_service import TeamService

router = APIRouter(prefix="/teams", tags=["teams"])


def get_service(db: Session = Depends(get_db)):
    return TeamService(TeamRepository(db), TeamMemberRepository(db), UserRepository(db))


@router.get("/")
def list_teams(service: TeamService = Depends(get_service)):
    return service.get_teams()


@router.post("/", status_code=201)
def create_team(data: TeamCreate, service: TeamService = Depends(get_service)):
    t = service.create_team(data)
    return TeamResponse(id=str(t.id), name=t.name, description=t.description, member_count=0, created_at=t.created_at.isoformat())


@router.get("/{team_id}")
def get_team(team_id: str, service: TeamService = Depends(get_service)):
    return service.get_team(team_id)


@router.put("/{team_id}")
def update_team(team_id: str, data: TeamUpdate, service: TeamService = Depends(get_service)):
    t = service.update_team(team_id, data)
    return TeamResponse(id=str(t.id), name=t.name, description=t.description, member_count=0, created_at=t.created_at.isoformat())


@router.delete("/{team_id}", status_code=204)
def delete_team(team_id: str, service: TeamService = Depends(get_service)):
    service.delete_team(team_id)


@router.get("/{team_id}/members")
def list_members(team_id: str, service: TeamService = Depends(get_service)):
    return service.get_members(team_id)


@router.post("/{team_id}/members", status_code=201)
def add_member(team_id: str, data: TeamMemberAdd, service: TeamService = Depends(get_service)):
    m = service.add_member(team_id, data)
    return TeamMemberResponse(id=str(m.id), team_id=str(m.team_id), user_id=str(m.user_id), role=m.role, username="", created_at=m.created_at.isoformat())


@router.delete("/{team_id}/members/{member_id}", status_code=204)
def remove_member(team_id: str, member_id: str, service: TeamService = Depends(get_service)):
    service.remove_member(team_id, member_id)
