from fastapi import HTTPException


class UserService:
    def __init__(self, repo):
        self.repo = repo

    def get_users(self, skip=0, limit=100):
        return self.repo.get_all(skip, limit)

    def get_user(self, user_id):
        user = self.repo.get_by_id(user_id)
        if not user:
            raise HTTPException(404, "User not found")
        return user

    def create_user(self, data):
        existing = self.repo.get_by_username(data.username)
        if existing:
            raise HTTPException(409, "Username already exists")
        return self.repo.create(data.model_dump())

    def update_user(self, user_id, data):
        user = self.get_user(user_id)
        update_data = data.model_dump(exclude_unset=True)
        if not update_data:
            raise HTTPException(400, "No fields to update")
        return self.repo.update(user, update_data)

    def delete_user(self, user_id):
        self.repo.delete(self.get_user(user_id))


class TeamService:
    def __init__(self, team_repo, member_repo, user_repo):
        self.team_repo = team_repo
        self.member_repo = member_repo
        self.user_repo = user_repo

    def get_teams(self):
        teams = self.team_repo.get_all()
        result = []
        for t in teams:
            members = self.member_repo.get_by_team(t.id)
            result.append({**{k: getattr(t, k) for k in ["id", "name", "description", "created_at"]}, "member_count": len(members)})
        return result

    def get_team(self, team_id):
        team = self.team_repo.get_by_id(team_id)
        if not team:
            raise HTTPException(404, "Team not found")
        members = self.member_repo.get_by_team(team_id)
        return {**{k: getattr(team, k) for k in ["id", "name", "description", "created_at"]}, "member_count": len(members)}

    def create_team(self, data):
        return self.team_repo.create(data.model_dump())

    def update_team(self, team_id, data):
        team = self.team_repo.get_by_id(team_id)
        if not team:
            raise HTTPException(404, "Team not found")
        return self.team_repo.update(team, data.model_dump(exclude_unset=True))

    def delete_team(self, team_id):
        team = self.team_repo.get_by_id(team_id)
        if not team:
            raise HTTPException(404, "Team not found")
        self.team_repo.delete(team)

    def get_members(self, team_id):
        if not self.team_repo.get_by_id(team_id):
            raise HTTPException(404, "Team not found")
        members = self.member_repo.get_by_team(team_id)
        result = []
        for m in members:
            user = self.user_repo.get_by_id(m.user_id)
            result.append({
                "id": str(m.id), "team_id": str(m.team_id), "user_id": str(m.user_id),
                "role": m.role, "username": user.username if user else "",
                "created_at": m.created_at.isoformat(),
            })
        return result

    def add_member(self, team_id, data):
        if not self.team_repo.get_by_id(team_id):
            raise HTTPException(404, "Team not found")
        if not self.user_repo.get_by_id(data.user_id):
            raise HTTPException(404, "User not found")
        existing = self.member_repo.get_by_user_and_team(data.user_id, team_id)
        if existing:
            raise HTTPException(409, "User already in team")
        return self.member_repo.add_member({"team_id": team_id, "user_id": data.user_id, "role": data.role})

    def remove_member(self, team_id, member_id):
        if not self.team_repo.get_by_id(team_id):
            raise HTTPException(404, "Team not found")
        members = self.member_repo.get_by_team(team_id)
        member = next((m for m in members if str(m.id) == member_id), None)
        if not member:
            raise HTTPException(404, "Member not found")
        self.member_repo.remove_member(member)
