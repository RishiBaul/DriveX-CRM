from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.repositories.bike_repository import BikeRepository
from app.repositories.stock_repository import StockRepository
from app.schemas.bike import BikeResponse, StockCreate, StockResponse

router = APIRouter(prefix="/bikes", tags=["bikes"])


@router.get("/")
def list_bikes(brand: str = None, db: Session = Depends(get_db)):
    repo = BikeRepository(db)
    repo.seed_if_empty()
    bikes = repo.get_all(brand)
    return [BikeResponse(id=str(b.id), brand=b.brand, model=b.model, year=b.year, price=b.price) for b in bikes]


@router.get("/brands")
def list_brands(db: Session = Depends(get_db)):
    repo = BikeRepository(db)
    repo.seed_if_empty()
    return repo.get_brands()


@router.get("/stock")
def list_stock(
    skip: int = Query(0, ge=0), limit: int = Query(100, ge=1),
    status: str = None, db: Session = Depends(get_db),
):
    repo = StockRepository(db)
    bike_repo = BikeRepository(db)
    items, total = repo.get_all(skip, limit, status)
    result = []
    for s in items:
        bike = bike_repo.get_by_id(s.bike_id)
        result.append(StockResponse(
            id=str(s.id), bike_id=str(s.bike_id), vin=s.vin, registration=s.registration,
            price=s.price, min_price=s.min_price, max_price=s.max_price, status=s.status, condition=s.condition, km_driven=s.km_driven, owner_number=s.owner_number,
            color=s.color, notes=s.notes, created_at=s.created_at.isoformat(),
            bike_brand=bike.brand if bike else "",
            bike_model=bike.model if bike else "",
        ))
    return {"items": result, "total": total}


@router.get("/stock/search")
def search_stock(q: str = "", db: Session = Depends(get_db)):
    repo = StockRepository(db)
    bike_repo = BikeRepository(db)
    items = repo.search(q) if q else []
    results = []
    for s in items:
        bike = bike_repo.get_by_id(s.bike_id)
        results.append(StockResponse(
            id=str(s.id), bike_id=str(s.bike_id), vin=s.vin, registration=s.registration,
            price=s.price, min_price=s.min_price, max_price=s.max_price, status=s.status,
            condition=s.condition, km_driven=s.km_driven, owner_number=s.owner_number,
            color=s.color, notes=s.notes, created_at=s.created_at.isoformat(),
            bike_brand=bike.brand if bike else "", bike_model=bike.model if bike else "",
        ))
    return results


@router.get("/stock/match")
def match_stock(model: str = "", db: Session = Depends(get_db)):
    repo = StockRepository(db)
    bike_repo = BikeRepository(db)
    items, _ = repo.get_all(limit=200)
    results = []
    for s in items:
        bike = bike_repo.get_by_id(s.bike_id)
        if bike and (model.lower() in f"{bike.brand} {bike.model}".lower() or model.lower() in bike.model.lower()):
            results.append(StockResponse(
                id=str(s.id), bike_id=str(s.bike_id), vin=s.vin, registration=s.registration,
                price=s.price, min_price=s.min_price, max_price=s.max_price, status=s.status,
                condition=s.condition, km_driven=s.km_driven, owner_number=s.owner_number,
                color=s.color, notes=s.notes, created_at=s.created_at.isoformat(),
                bike_brand=bike.brand if bike else "", bike_model=bike.model if bike else "",
            ))
    return results


@router.post("/stock", status_code=201)
def add_stock(data: StockCreate, db: Session = Depends(get_db)):
    repo = StockRepository(db)
    item = repo.create(data.model_dump())
    bike_repo = BikeRepository(db)
    bike = bike_repo.get_by_id(data.bike_id)
    return StockResponse(
        id=str(item.id), bike_id=str(item.bike_id), vin=item.vin, registration=item.registration,
        price=item.price, min_price=item.min_price, max_price=item.max_price, status=item.status, condition=item.condition, km_driven=item.km_driven, owner_number=item.owner_number,
        color=item.color, notes=item.notes, created_at=item.created_at.isoformat(),
        bike_brand=bike.brand if bike else "",
        bike_model=bike.model if bike else "",
    )
