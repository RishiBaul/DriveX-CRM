import uuid
from abc import ABC, abstractmethod

from app.config import settings


class TelephonyProvider(ABC):
    @abstractmethod
    def initiate_call(self, from_number: str, to_number: str, **kwargs) -> dict:
        pass

    @abstractmethod
    def get_call_status(self, call_sid: str) -> dict:
        pass


class MockTelephonyProvider(TelephonyProvider):
    def initiate_call(self, from_number: str, to_number: str, **kwargs) -> dict:
        return {"call_sid": f"mock-call-{uuid.uuid4().hex[:12]}", "status": "queued", "provider": "mock"}

    def get_call_status(self, call_sid: str) -> dict:
        return {"call_sid": call_sid, "status": "completed", "duration": 45, "provider": "mock"}


class ExotelTelephonyProvider(TelephonyProvider):
    def __init__(self):
        self.api_key = settings.exotel_api_key or ""
        self.api_token = settings.exotel_api_token or ""
        self.base_url = f"https://{self.api_key}:{self.api_token}@api.exotel.com/v1/Accounts/{settings.exotel_account_sid}"

    def initiate_call(self, from_number: str, to_number: str, **kwargs) -> dict:
        import httpx
        response = httpx.post(
            f"{self.base_url}/Calls/connect",
            data={"From": from_number, "To": to_number, "CallerId": settings.exotel_caller_id},
            timeout=15,
        )
        response.raise_for_status()
        return {"call_sid": response.json().get("Call", {}).get("Sid"), "provider": "exotel"}

    def get_call_status(self, call_sid: str) -> dict:
        import httpx
        response = httpx.get(f"{self.base_url}/Calls/{call_sid}", timeout=10)
        response.raise_for_status()
        data = response.json().get("Call", {})
        return {"call_sid": call_sid, "status": data.get("Status"), "duration": data.get("Duration", 0), "provider": "exotel"}


class TwilioTelephonyProvider(TelephonyProvider):
    def __init__(self):
        from twilio.rest import Client
        self.client = Client(settings.twilio_account_sid, settings.twilio_auth_token)

    def initiate_call(self, from_number: str, to_number: str, **kwargs) -> dict:
        call = self.client.calls.create(from_=from_number, to=to_number, url=kwargs.get("url", ""))
        return {"call_sid": call.sid, "status": call.status, "provider": "twilio"}

    def get_call_status(self, call_sid: str) -> dict:
        call = self.client.calls(call_sid).fetch()
        return {"call_sid": call.sid, "status": call.status, "duration": call.duration, "provider": "twilio"}


def get_telephony_provider() -> TelephonyProvider:
    provider = settings.telephony_provider or "mock"
    if provider == "exotel":
        return ExotelTelephonyProvider()
    if provider == "twilio":
        return TwilioTelephonyProvider()
    return MockTelephonyProvider()
