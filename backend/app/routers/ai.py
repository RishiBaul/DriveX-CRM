from fastapi import APIRouter, Depends

from app.schemas.ai import (
    FollowUpEmailRequest,
    FollowUpEmailResponse,
    MeetingSummaryRequest,
    MeetingSummaryResponse,
    NextBestActionRequest,
    NextBestActionResponse,
    SummarizeNotesRequest,
    SummarizeNotesResponse,
)
from app.services.ai_service import AIService

router = APIRouter(prefix="/ai", tags=["ai"])


async def get_ai_service():
    return AIService()


@router.post("/followup-email", response_model=FollowUpEmailResponse)
async def generate_followup_email(
    request: FollowUpEmailRequest,
    service: AIService = Depends(get_ai_service),
):
    raw = await service.generate_followup_email(
        customer_name=request.customer_name,
        customer_company=request.customer_company,
        context=request.context,
    )
    lines = raw.split("\n", 1)
    subject = lines[0].replace("Subject:", "").replace("Subject :", "").strip() if lines else ""
    body = lines[1].strip() if len(lines) > 1 else raw
    return FollowUpEmailResponse(subject=subject, body=body)


@router.post("/summarize-notes", response_model=SummarizeNotesResponse)
async def summarize_notes(
    request: SummarizeNotesRequest,
    service: AIService = Depends(get_ai_service),
):
    summary = await service.summarize_notes(request.notes)
    return SummarizeNotesResponse(summary=summary)


@router.post("/next-best-action", response_model=NextBestActionResponse)
async def next_best_action(
    request: NextBestActionRequest,
    service: AIService = Depends(get_ai_service),
):
    result = await service.next_best_action(
        customer_name=request.customer_name,
        customer_status=request.customer_status,
        recent_notes=request.recent_notes,
    )
    return NextBestActionResponse(action=result, reasoning="")


@router.post("/meeting-summary", response_model=MeetingSummaryResponse)
async def generate_meeting_summary(
    request: MeetingSummaryRequest,
    service: AIService = Depends(get_ai_service),
):
    summary = await service.generate_meeting_summary(request.meeting_notes)
    return MeetingSummaryResponse(
        summary=summary,
        action_items=[],
        key_decisions=[],
    )
