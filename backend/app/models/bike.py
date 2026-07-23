import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, Float, Integer, String
from sqlalchemy.dialects.postgresql import UUID

from app.database import Base


class Bike(Base):
    __tablename__ = "bikes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    brand = Column(String(100), nullable=False, index=True)
    model = Column(String(255), nullable=False)
    year = Column(Integer)
    price = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


INDIAN_BIKES = [
    {"brand": "Hero", "model": "Splendor Plus", "year": 2024, "price": 75000},
    {"brand": "Hero", "model": "HF Deluxe", "year": 2024, "price": 60000},
    {"brand": "Hero", "model": "Xpulse 200", "year": 2024, "price": 140000},
    {"brand": "Hero", "model": "Passion Pro", "year": 2024, "price": 70000},
    {"brand": "Bajaj", "model": "Pulsar NS200", "year": 2024, "price": 150000},
    {"brand": "Bajaj", "model": "Pulsar 150", "year": 2024, "price": 110000},
    {"brand": "Bajaj", "model": "Dominar 400", "year": 2024, "price": 220000},
    {"brand": "Bajaj", "model": "Platina 110", "year": 2024, "price": 65000},
    {"brand": "TVS", "model": "Apache RTR 160", "year": 2024, "price": 120000},
    {"brand": "TVS", "model": "Apache RR 310", "year": 2024, "price": 260000},
    {"brand": "TVS", "model": "Raider 125", "year": 2024, "price": 90000},
    {"brand": "TVS", "model": "Jupiter 125", "year": 2024, "price": 75000},
    {"brand": "Honda", "model": "CB Shine", "year": 2024, "price": 80000},
    {"brand": "Honda", "model": "Activa 125", "year": 2024, "price": 85000},
    {"brand": "Honda", "model": "CB Hornet 160R", "year": 2024, "price": 130000},
    {"brand": "Honda", "model": "Livo", "year": 2024, "price": 70000},
    {"brand": "Royal Enfield", "model": "Classic 350", "year": 2024, "price": 190000},
    {"brand": "Royal Enfield", "model": "Meteor 350", "year": 2024, "price": 210000},
    {"brand": "Royal Enfield", "model": "Hunter 350", "year": 2024, "price": 170000},
    {"brand": "Royal Enfield", "model": "Bullet 350", "year": 2024, "price": 180000},
    {"brand": "Yamaha", "model": "MT-15", "year": 2024, "price": 160000},
    {"brand": "Yamaha", "model": "R15 V4", "year": 2024, "price": 180000},
    {"brand": "Yamaha", "model": "FZ-S V3", "year": 2024, "price": 120000},
    {"brand": "Suzuki", "model": "Gixxer 150", "year": 2024, "price": 110000},
    {"brand": "Suzuki", "model": "Access 125", "year": 2024, "price": 80000},
    {"brand": "Suzuki", "model": "Intruder 150", "year": 2024, "price": 125000},
    {"brand": "KTM", "model": "Duke 200", "year": 2024, "price": 190000},
    {"brand": "KTM", "model": "Duke 390", "year": 2024, "price": 310000},
    {"brand": "KTM", "model": "RC 200", "year": 2024, "price": 210000},
]
