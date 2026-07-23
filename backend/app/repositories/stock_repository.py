from typing import Optional

from sqlalchemy.orm import Session

from app.models.stock import Stock


class StockRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 100, status: Optional[str] = None):
        query = self.db.query(Stock)
        if status:
            query = query.filter(Stock.status == status)
        total = query.count()
        items = query.order_by(Stock.created_at.desc()).offset(skip).limit(limit).all()
        return items, total

    def get_by_id(self, stock_id: str) -> Optional[Stock]:
        return self.db.query(Stock).filter(Stock.id == stock_id).first()

    def create(self, data: dict) -> Stock:
        item = Stock(**data)
        self.db.add(item)
        self.db.commit()
        self.db.refresh(item)
        return item

    def update(self, stock: Stock, data: dict) -> Stock:
        for key, value in data.items():
            setattr(stock, key, value)
        self.db.commit()
        self.db.refresh(stock)
        return stock

    def delete(self, stock: Stock) -> None:
        self.db.delete(stock)
        self.db.commit()

    def count_by_status(self, status: str) -> int:
        return self.db.query(Stock).filter(Stock.status == status).count()

    def search(self, query_str: str):
        q = f"%{query_str}%"
        return self.db.query(Stock).filter(
            Stock.vin.ilike(q) | Stock.registration.ilike(q) | Stock.color.ilike(q)
        ).order_by(Stock.created_at.desc()).all()
