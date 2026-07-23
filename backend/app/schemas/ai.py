from typing import Optional

from pydantic import BaseModel


class FollowUpEmailRequest(BaseModel):
    customer_name: str
    customer_company: Optional[str] = None
    context: str = ""


class FollowUpEmailResponse(BaseModel):
    subject: str
    body: str


class SummarizeNotesRequest(BaseModel):
    notes: list[str]


class SummarizeNotesResponse(BaseModel):
    summary: str


class NextBestActionRequest(BaseModel):
    customer_name: str
    customer_status: str
    recent_notes: list[str]


class NextBestActionResponse(BaseModel):
    action: str
    reasoning: str


class MeetingSummaryRequest(BaseModel):
    meeting_notes: str


class MeetingSummaryResponse(BaseModel):
    summary: str
    action_items: list[str]
    key_decisions: list[str]
