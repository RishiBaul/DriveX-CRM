import csv
import io
import uuid
from typing import Optional

from fastapi import HTTPException

from app.repositories.activity_log_repository import ActivityLogRepository
from app.repositories.customer_repository import CustomerRepository
from app.repositories.note_repository import NoteRepository
from app.schemas.customer import CustomerCreate, CustomerUpdate


class CustomerService:
    def __init__(
        self,
        customer_repo: CustomerRepository,
        note_repo: NoteRepository,
        activity_log_repo: ActivityLogRepository,
    ):
        self.customer_repo = customer_repo
        self.note_repo = note_repo
        self.activity_log_repo = activity_log_repo

    def get_customers(
        self,
        page: int = 1,
        page_size: int = 20,
        search: Optional[str] = None,
        status: Optional[str] = None,
        company: Optional[str] = None,
    ):
        skip = (page - 1) * page_size
        customers, total = self.customer_repo.get_all(
            skip=skip, limit=page_size, search=search, status=status, company=company
        )
        total_pages = max(1, (total + page_size - 1) // page_size)
        return customers, total, page, page_size, total_pages

    def get_customer(self, customer_id: uuid.UUID):
        customer = self.customer_repo.get_by_id(customer_id)
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")
        return customer

    def create_customer(self, data: CustomerCreate):
        existing = self.customer_repo.get_by_email(data.email)
        if existing:
            raise HTTPException(status_code=409, detail="A customer with this email already exists")
        payload = data.model_dump(exclude_unset=True)
        if payload.get("assigned_to"):
            payload["assigned_to"] = uuid.UUID(payload["assigned_to"])
        customer = self.customer_repo.create(payload)
        self.activity_log_repo.create(
            customer_id=customer.id, user_id=None,
            action="customer_created",
            description=f"Customer {customer.name} was created",
        )
        return customer

    def update_customer(self, customer_id: uuid.UUID, data: CustomerUpdate, user_id: Optional[str] = None):
        customer = self.get_customer(customer_id)
        update_data = data.model_dump(exclude_unset=True)
        if not update_data:
            raise HTTPException(status_code=400, detail="No fields to update")
        if "email" in update_data:
            existing = self.customer_repo.get_by_email(update_data["email"])
            if existing and existing.id != customer_id:
                raise HTTPException(status_code=409, detail="A customer with this email already exists")
        updated = self.customer_repo.update(customer, update_data)
        changes = []
        for key, value in update_data.items():
            old_val = getattr(customer, key, None)
            if key == "fields" and isinstance(value, dict) and isinstance(old_val, dict):
                for fk, fv in value.items():
                    old_fv = old_val.get(fk)
                    if str(old_fv or "") != str(fv or ""):
                        changes.append(f"{fk}: {old_fv or 'empty'} → {fv or 'empty'}")
            elif str(old_val or "") != str(value or ""):
                changes.append(f"{key}: {old_val or 'empty'} → {value or 'empty'}")
        change_str = "; ".join(changes) if changes else ", ".join(update_data.keys())
        self.activity_log_repo.create(
            customer_id=customer_id, user_id=user_id,
            action="customer_updated",
            description=f"Updated: {change_str}",
        )
        return updated

    def delete_customer(self, customer_id: uuid.UUID):
        customer = self.get_customer(customer_id)
        self.customer_repo.delete(customer)

    def get_customer_with_counts(self, customer_id: uuid.UUID):
        customer = self.get_customer(customer_id)
        notes_count = len(self.note_repo.get_by_customer_id(customer_id))
        return customer, notes_count

    def export_csv(self):
        customers = self.customer_repo.get_all_unpaginated()
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["id", "name", "email", "phone", "company", "status", "created_at"])
        for c in customers:
            writer.writerow([c.id, c.name, c.email, c.phone, c.company, c.status, c.created_at.isoformat()])
        return output.getvalue()

    def import_csv(self, content: str):
        reader = csv.DictReader(io.StringIO(content))
        imported = []
        errors = []
        for i, row in enumerate(reader):
            try:
                data = {
                    "name": row.get("name", "").strip(),
                    "email": row.get("email", "").strip(),
                    "phone": row.get("phone", "").strip() or None,
                    "company": row.get("company", "").strip() or None,
                    "status": row.get("status", "active").strip(),
                }
                if not data["name"] or not data["email"]:
                    errors.append(f"Row {i + 1}: name and email are required")
                    continue
                imported.append(data)
            except Exception as e:
                errors.append(f"Row {i + 1}: {str(e)}")
        customers = self.customer_repo.bulk_create(imported)
        for c in customers:
            self.activity_log_repo.create(
                customer_id=c.id,
                action="customer_created",
                description=f"Customer {c.name} was imported",
            )
        return {"imported": len(customers), "errors": errors}
