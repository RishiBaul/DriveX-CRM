from typing import Optional

from sqlalchemy.orm import Session

from app.models.bike import Bike


class BikeRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, brand: Optional[str] = None):
        query = self.db.query(Bike)
        if brand:
            query = query.filter(Bike.brand == brand)
        return query.order_by(Bike.brand, Bike.model).all()

    def get_by_id(self, bike_id: str) -> Optional[Bike]:
        return self.db.query(Bike).filter(Bike.id == bike_id).first()

    def get_brands(self):
        return [r[0] for r in self.db.query(Bike.brand).distinct().order_by(Bike.brand).all()]

    def seed_if_empty(self):
        if self.db.query(Bike).count() == 0:
            from app.models.bike import INDIAN_BIKES
            self.db.add_all([Bike(**b) for b in INDIAN_BIKES])
            self.db.commit()
