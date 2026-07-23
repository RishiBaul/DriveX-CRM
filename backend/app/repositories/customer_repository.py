import csv
import io
import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.customer import Customer


class CustomerRepository:
    def __init__(self, db: Session):
        self.db = db

    def _base_query(self):
        return self.db.query(Customer).filter(Customer.deleted_at.is_(None))

    def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        search: Optional[str] = None,
        status: Optional[str] = None,
        company: Optional[str] = None,
    ):
        query = self._base_query()
        if search:
            pattern = f"%{search}%"
            query = query.filter(
                or_(
                    Customer.name.ilike(pattern),
                    Customer.email.ilike(pattern),
                    Customer.company.ilike(pattern),
                )
            )
        if status:
            query = query.filter(Customer.status == status)
        if company:
            query = query.filter(Customer.company.ilike(f"%{company}%"))
        total = query.count()
        customers = query.order_by(Customer.created_at.desc()).offset(skip).limit(limit).all()
        return customers, total

    def get_by_id(self, customer_id: uuid.UUID) -> Optional[Customer]:
        return self._base_query().filter(Customer.id == customer_id).first()

    def get_by_email(self, email: str) -> Optional[Customer]:
        return self._base_query().filter(Customer.email == email).first()

    def count(self) -> int:
        return self._base_query().count()

    def get_all_unpaginated(self):
        return self._base_query().order_by(Customer.created_at.desc()).all()

    def create(self, data: dict) -> Customer:
        customer = Customer(**data)
        self.db.add(customer)
        self.db.commit()
        self.db.refresh(customer)
        return customer

    def bulk_create(self, data_list: list[dict]) -> list[Customer]:
        customers = [Customer(**data) for data in data_list]
        self.db.add_all(customers)
        self.db.commit()
        for c in customers:
            self.db.refresh(c)
        return customers

    def update(self, customer: Customer, data: dict) -> Customer:
        for key, value in data.items():
            setattr(customer, key, value)
        self.db.commit()
        self.db.refresh(customer)
        return customer

    def delete(self, customer: Customer) -> None:
        customer.deleted_at = datetime.utcnow()
        self.db.commit()
