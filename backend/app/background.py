from fastapi import BackgroundTasks
from sqlalchemy.orm import Session

from app.config import settings
from app.repositories.activity_log_repository import ActivityLogRepository
from app.services.sms_provider import get_sms_provider
from app.services.telephony_provider import get_telephony_provider


def initiate_call_in_background(
    from_number: str, to_number: str,
    customer_id: str = None, user_id: str = None,
    db: Session = None,
):
    """Call telephony provider in background — doesn't block the response."""
    provider = get_telephony_provider()
    result = provider.initiate_call(from_number, to_number)
    if db and customer_id:
        repo = ActivityLogRepository(db)
        repo.create(
            customer_id=customer_id, user_id=user_id,
            action="call_made",
            description=f"Call initiated to {to_number} via {result.get('provider', 'mock')}",
        )


def send_sms_in_background(
    from_number: str, to_number: str, message: str,
    customer_id: str = None, user_id: str = None,
    db: Session = None,
):
    """Send SMS in background — doesn't block the response."""
    provider = get_sms_provider()
    result = provider.send_sms(from_number, to_number, message)
    if db and customer_id:
        repo = ActivityLogRepository(db)
        repo.create(
            customer_id=customer_id, user_id=user_id,
            action="message_sent",
            description=f"SMS sent to {to_number} via {result.get('provider', 'mock')}",
        )


def schedule_background_tasks(
    tasks: BackgroundTasks,
    call_from: str = None, call_to: str = None,
    sms_from: str = None, sms_to: str = None, sms_text: str = None,
    customer_id: str = None, user_id: str = None,
):
    """Schedule telephony/SMS tasks to run in the background."""
    if call_from and call_to:
        tasks.add_task(initiate_call_in_background, call_from, call_to, customer_id, user_id)
    if sms_from and sms_to and sms_text:
        tasks.add_task(send_sms_in_background, sms_from, sms_to, sms_text, customer_id, user_id)
