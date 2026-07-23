from fastapi import HTTPException


class PhoneCallService:
    def __init__(self, call_repo, customer_repo, user_repo, activity_log_repo, telephony_provider):
        self.call_repo = call_repo
        self.customer_repo = customer_repo
        self.user_repo = user_repo
        self.activity_log_repo = activity_log_repo
        self.telephony = telephony_provider

    def get_calls(self, skip=0, limit=100, customer_id=None, user_id=None):
        calls, total = self.call_repo.get_all(skip, limit, customer_id, user_id)
        result = []
        for c in calls:
            customer = self.customer_repo.get_by_id(c.customer_id) if c.customer_id else None
            user = self.user_repo.get_by_id(c.user_id) if c.user_id else None
            result.append({
                "id": str(c.id), "customer_id": str(c.customer_id) if c.customer_id else None,
                "user_id": str(c.user_id), "caller_number": c.caller_number,
                "receiver_number": c.receiver_number, "direction": c.direction,
                "duration": c.duration, "recording_url": c.recording_url,
                "status": c.status, "call_sid": c.call_sid, "provider": c.provider,
                "created_at": c.created_at.isoformat(),
                "customer_name": customer.name if customer else "",
                "user_name": user.username if user else "",
            })
        return result, total

    def log_call(self, data):
        provider_data = self.telephony.initiate_call(data.caller_number, data.receiver_number)
        call_data = data.model_dump()
        if provider_data.get("call_sid"):
            call_data["call_sid"] = provider_data["call_sid"]
        call_data["provider"] = provider_data.get("provider", "mock")
        call = self.call_repo.create(call_data)
        if call.customer_id:
            user = self.user_repo.get_by_id(call.user_id) if call.user_id else None
            username = user.username if user else "Unknown"
            self.activity_log_repo.create(
                customer_id=call.customer_id, user_id=call.user_id,
                action="call_made",
                description=f"{username} made a {call.direction} call to {call.receiver_number} ({call.duration}s)",
            )
        customer = self.customer_repo.get_by_id(call.customer_id) if call.customer_id else None
        user = self.user_repo.get_by_id(call.user_id) if call.user_id else None
        return {
            "id": str(call.id), "customer_id": str(call.customer_id) if call.customer_id else None,
            "user_id": str(call.user_id), "caller_number": call.caller_number,
            "receiver_number": call.receiver_number, "direction": call.direction,
            "duration": call.duration, "recording_url": call.recording_url,
            "status": call.status, "call_sid": call.call_sid, "provider": call.provider,
            "created_at": call.created_at.isoformat(),
            "customer_name": customer.name if customer else "",
            "user_name": user.username if user else "",
        }


class MessageService:
    def __init__(self, msg_repo, customer_repo, user_repo, activity_log_repo, sms_provider):
        self.msg_repo = msg_repo
        self.customer_repo = customer_repo
        self.user_repo = user_repo
        self.activity_log_repo = activity_log_repo
        self.sms = sms_provider

    def get_messages(self, skip=0, limit=100, customer_id=None, user_id=None):
        msgs, total = self.msg_repo.get_all(skip, limit, customer_id, user_id)
        result = []
        for m in msgs:
            customer = self.customer_repo.get_by_id(m.customer_id) if m.customer_id else None
            user = self.user_repo.get_by_id(m.user_id) if m.user_id else None
            result.append({
                "id": str(m.id), "customer_id": str(m.customer_id) if m.customer_id else None,
                "user_id": str(m.user_id), "from_number": m.from_number, "to_number": m.to_number,
                "content": m.content, "direction": m.direction, "status": m.status,
                "provider": m.provider, "created_at": m.created_at.isoformat(),
                "customer_name": customer.name if customer else "",
                "user_name": user.username if user else "",
            })
        return result, total

    def send_message(self, data):
        provider_data = self.sms.send_sms(data.from_number, data.to_number, data.content)
        msg_data = data.model_dump()
        if provider_data.get("message_sid"):
            msg_data["message_sid"] = provider_data["message_sid"]
        msg_data["provider"] = provider_data.get("provider", "mock")
        msg = self.msg_repo.create(msg_data)
        if msg.customer_id:
            user = self.user_repo.get_by_id(msg.user_id) if msg.user_id else None
            username = user.username if user else "Unknown"
            self.activity_log_repo.create(
                customer_id=msg.customer_id, user_id=msg.user_id,
                action="message_sent",
                description=f"{username} sent SMS to {msg.to_number}",
            )
        customer = self.customer_repo.get_by_id(msg.customer_id) if msg.customer_id else None
        user = self.user_repo.get_by_id(msg.user_id) if msg.user_id else None
        return {
            "id": str(msg.id), "customer_id": str(msg.customer_id) if msg.customer_id else None,
            "user_id": str(msg.user_id), "from_number": msg.from_number, "to_number": msg.to_number,
            "content": msg.content, "direction": msg.direction, "status": msg.status,
            "provider": msg.provider, "created_at": msg.created_at.isoformat(),
            "customer_name": customer.name if customer else "",
            "user_name": user.username if user else "",
        }


class MessageTemplateService:
    def __init__(self, repo):
        self.repo = repo

    def get_templates(self, category=None):
        return self.repo.get_all(category)

    def create_template(self, data):
        return self.repo.create(data.model_dump())

    def update_template(self, tmpl_id, data):
        tmpl = self.repo.get_by_id(tmpl_id)
        if not tmpl:
            raise HTTPException(404, "Template not found")
        return self.repo.update(tmpl, data.model_dump(exclude_unset=True))

    def delete_template(self, tmpl_id):
        tmpl = self.repo.get_by_id(tmpl_id)
        if not tmpl:
            raise HTTPException(404, "Template not found")
        self.repo.delete(tmpl)
