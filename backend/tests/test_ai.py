import pytest

from app.services.ai_service import AIService


class TestAIService:
    def test_mock_provider_returns_response(self):
        service = AIService()
        assert service.provider is not None

    @pytest.mark.asyncio
    async def test_followup_email(self):
        service = AIService()
        result = await service.generate_followup_email(
            customer_name="Test User",
            customer_company="Test Corp",
            context="Discussed pricing options",
        )
        assert result is not None
        assert len(result) > 0

    @pytest.mark.asyncio
    async def test_summarize_notes(self):
        service = AIService()
        result = await service.summarize_notes([
            "First meeting went well",
            "Customer interested in premium plan",
        ])
        assert result is not None
        assert len(result) > 0

    @pytest.mark.asyncio
    async def test_next_best_action(self):
        service = AIService()
        result = await service.next_best_action(
            customer_name="Test User",
            customer_status="active",
            recent_notes=["Discussed upgrade options"],
        )
        assert result is not None
        assert len(result) > 0

    @pytest.mark.asyncio
    async def test_meeting_summary(self):
        service = AIService()
        result = await service.generate_meeting_summary(
            "Discussed budget approval timeline and technical requirements"
        )
        assert result is not None
        assert len(result) > 0
