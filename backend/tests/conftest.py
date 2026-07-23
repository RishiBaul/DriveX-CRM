import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app

TEST_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


from app.config import settings
settings.rate_limit_per_minute = 100000  # disable rate limiting in tests

app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def sample_customer_data():
    return {
        "name": "Alice Johnson",
        "email": f"alice{uuid.uuid4().hex[:6]}@example.com",
        "phone": "+1-555-0100",
        "company": "Acme Corp",
        "status": "active",
    }


@pytest.fixture
def created_customer(client, sample_customer_data):
    response = client.post("/customers/", json=sample_customer_data)
    assert response.status_code == 201
    return response.json()
