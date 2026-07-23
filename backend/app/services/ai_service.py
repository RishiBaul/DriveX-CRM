from abc import ABC, abstractmethod
from typing import Optional

import httpx

from app.config import settings


class LLMProvider(ABC):
    @abstractmethod
    async def generate(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        ...


class OpenAIProvider(LLMProvider):
    def __init__(self):
        self.api_key = settings.openai_api_key
        self.model = settings.openai_model
        self.base_url = "https://api.openai.com/v1"

    async def generate(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": self.model,
                    "messages": messages,
                    "temperature": 0.7,
                    "max_tokens": 1000,
                },
                timeout=30,
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"].strip()


class OllamaProvider(LLMProvider):
    def __init__(self):
        self.base_url = settings.ollama_base_url or "http://localhost:11434"
        self.model = settings.ollama_model

    async def generate(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
        }
        if system_prompt:
            payload["system"] = system_prompt

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/api/generate",
                json=payload,
                timeout=30,
            )
            response.raise_for_status()
            data = response.json()
            return data.get("response", "").strip()


class MockProvider(LLMProvider):
    async def generate(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        return "[Mock AI Response] This is a simulated response. Configure OPENAI_API_KEY or OLLAMA_BASE_URL for real AI responses."


class AIService:
    def __init__(self):
        self.provider = self._create_provider()

    def _create_provider(self) -> LLMProvider:
        if settings.openai_api_key:
            return OpenAIProvider()
        if settings.ollama_base_url:
            return OllamaProvider()
        return MockProvider()

    async def generate_followup_email(self, customer_name: str, customer_company: Optional[str] = None, context: str = ""):
        system_prompt = "You are a professional CRM assistant helping a sales executive write follow-up emails."
        prompt = f"""Write a concise, professional follow-up email for a sales executive to send to a customer.

Customer Name: {customer_name}
Customer Company: {customer_company or 'N/A'}
Context: {context or 'General follow-up after a recent conversation'}

Generate:
1. A subject line
2. Email body (2-3 short paragraphs)

Format the response as:
Subject: <subject line>

<body>
"""
        return await self.provider.generate(prompt, system_prompt)

    async def summarize_notes(self, notes: list[str]):
        system_prompt = "You are a CRM assistant specializing in summarizing customer interactions."
        prompt = f"""Summarize the following customer interaction notes concisely, highlighting key points, decisions, and action items.

Notes:
{chr(10).join(f'- {note}' for note in notes)}

Provide a structured summary covering:
- Key Topics Discussed
- Decisions Made
- Action Items
- Overall Sentiment
"""
        return await self.provider.generate(prompt, system_prompt)

    async def next_best_action(self, customer_name: str, customer_status: str, recent_notes: list[str]):
        system_prompt = "You are a strategic CRM advisor suggesting next best actions for sales executives."
        prompt = f"""Based on the following customer information and recent interactions, suggest the next best action for the sales executive.

Customer Name: {customer_name}
Customer Status: {customer_status}
Recent Notes:
{chr(10).join(f'- {note}' for note in recent_notes) if recent_notes else 'No recent notes available'}

Provide:
1. Recommended Next Action (specific and actionable)
2. Reasoning (why this action is recommended now)
3. Suggested Timing (when to take this action)

Format:
Action: <action>
Reasoning: <reasoning>
Timing: <timing>
"""
        return await self.provider.generate(prompt, system_prompt)

    async def generate_meeting_summary(self, meeting_notes: str):
        system_prompt = "You are a CRM assistant that creates structured meeting summaries from raw notes."
        prompt = f"""Transform the following raw meeting notes into a structured meeting summary.

Raw Notes:
{meeting_notes}

Generate a structured summary with:
1. Executive Summary (2-3 sentences)
2. Key Discussion Points (bullet points)
3. Decisions Made (bullet points)
4. Action Items (bullet points with owners if mentioned)
5. Next Steps

Format as clean markdown.
"""
        return await self.provider.generate(prompt, system_prompt)
