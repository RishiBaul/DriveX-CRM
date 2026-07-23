from typing import Optional

from sqlalchemy.orm import Session

from app.models.team import Team, TeamMember


class TeamRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self):
        return self.db.query(Team).order_by(Team.created_at.desc()).all()

    def get_by_id(self, team_id: str) -> Optional[Team]:
        return self.db.query(Team).filter(Team.id == team_id).first()

    def count(self) -> int:
        return self.db.query(Team).count()

    def create(self, data: dict) -> Team:
        team = Team(**data)
        self.db.add(team)
        self.db.commit()
        self.db.refresh(team)
        return team

    def update(self, team: Team, data: dict) -> Team:
        for key, value in data.items():
            setattr(team, key, value)
        self.db.commit()
        self.db.refresh(team)
        return team

    def delete(self, team: Team) -> None:
        self.db.delete(team)
        self.db.commit()


class TeamMemberRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_team(self, team_id: str):
        return self.db.query(TeamMember).filter(TeamMember.team_id == team_id).all()

    def get_by_user_and_team(self, user_id: str, team_id: str) -> Optional[TeamMember]:
        return self.db.query(TeamMember).filter(TeamMember.user_id == user_id, TeamMember.team_id == team_id).first()

    def add_member(self, data: dict) -> TeamMember:
        tm = TeamMember(**data)
        self.db.add(tm)
        self.db.commit()
        self.db.refresh(tm)
        return tm

    def remove_member(self, team_member: TeamMember) -> None:
        self.db.delete(team_member)
        self.db.commit()
