import uuid
from abc import ABC, abstractmethod

from app.config import settings


class SMSProvider(ABC):
    @abstractmethod
    def send_sms(self, from_number: str, to_number: str, message: str, **kwargs) -> dict:
        pass

    @abstractmethod
    def get_sms_status(self, message_sid: str) -> dict:
        pass


class MockSMSProvider(SMSProvider):
    def send_sms(self, from_number: str, to_number: str, message: str, **kwargs) -> dict:
        return {"message_sid": f"mock-msg-{uuid.uuid4().hex[:12]}", "status": "sent", "provider": "mock"}

    def get_sms_status(self, message_sid: str) -> dict:
        return {"message_sid": message_sid, "status": "delivered", "provider": "mock"}


class ExotelSMSProvider(SMSProvider):
    def __init__(self):
        self.api_key = settings.exotel_api_key or ""
        self.api_token = settings.exotel_api_token or ""
        self.base_url = f"https://{self.api_key}:{self.api_token}@api.exotel.com/v1/Accounts/{settings.exotel_account_sid}"

    def send_sms(self, from_number: str, to_number: str, message: str, **kwargs) -> dict:
        import httpx
        response = httpx.post(
            f"{self.base_url}/Sms/send",
            data={"From": from_number, "To": to_number, "Body": message},
            timeout=15,
        )
        response.raise_for_status()
        return {"message_sid": response.json().get("SMSMessage", {}).get("Sid"), "provider": "exotel"}

    def get_sms_status(self, message_sid: str) -> dict:
        import httpx
        response = httpx.get(f"{self.base_url}/Sms/{message_sid}", timeout=10)
        response.raise_for_status()
        return {"message_sid": message_sid, "status": "delivered", "provider": "exotel"}


class TwilioSMSProvider(SMSProvider):
    def __init__(self):
        from twilio.rest import Client
        self.client = Client(settings.twilio_account_sid, settings.twilio_auth_token)

    def send_sms(self, from_number: str, to_number: str, message: str, **kwargs) -> dict:
        msg = self.client.messages.create(from_=from_number, to=to_number, body=message)
        return {"message_sid": msg.sid, "status": msg.status, "provider": "twilio"}

    def get_sms_status(self, message_sid: str) -> dict:
        msg = self.client.messages(message_sid).fetch()
        return {"message_sid": msg.sid, "status": msg.status, "provider": "twilio"}


def get_sms_provider() -> SMSProvider:
    provider = settings.sms_provider or "mock"
    if provider == "exotel":
        return ExotelSMSProvider()
    if provider == "twilio":
        return TwilioSMSProvider()
    return MockSMSProvider()
