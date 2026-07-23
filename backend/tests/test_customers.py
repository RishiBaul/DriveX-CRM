import uuid
from datetime import datetime

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app

TEST_DB_URL = "sqlite:///./test.db"
engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def sample_customer():
    return {
        "name": "Alice Johnson",
        "email": f"alice{uuid.uuid4().hex[:6]}@example.com",
        "phone": "+1-555-0100",
        "company": "Acme Corp",
        "status": "lead",
    }


@pytest.fixture
def created_customer(client, sample_customer):
    resp = client.post("/customers/", json=sample_customer)
    assert resp.status_code == 201
    return resp.json()


class TestCustomerCreate:
    def test_success(self, client, sample_customer):
        resp = client.post("/customers/", json=sample_customer)
        assert resp.status_code == 201
        data = resp.json()
        assert data["name"] == sample_customer["name"]
        assert data["email"] == sample_customer["email"]
        assert data["status"] == sample_customer["status"]
        assert "id" in data
        assert "created_at" in data
        assert data["notes_count"] == 0

    def test_duplicate_email(self, client, sample_customer):
        client.post("/customers/", json=sample_customer)
        resp = client.post("/customers/", json=sample_customer)
        assert resp.status_code == 409

    def test_invalid_email(self, client, sample_customer):
        sample_customer["email"] = "not-an-email"
        resp = client.post("/customers/", json=sample_customer)
        assert resp.status_code == 422

    def test_empty_name(self, client, sample_customer):
        sample_customer["name"] = ""
        resp = client.post("/customers/", json=sample_customer)
        assert resp.status_code == 422

    def test_extra_fields_stored(self, client, sample_customer):
        sample_customer["fields"] = {"interested_model": "Hero Splendor", "quoted_price": 75000}
        resp = client.post("/customers/", json=sample_customer)
        assert resp.status_code == 201
        assert resp.json()["fields"]["interested_model"] == "Hero Splendor"

    def test_assigned_to(self, client, sample_customer):
        sample_customer["assigned_to"] = str(uuid.uuid4())
        resp = client.post("/customers/", json=sample_customer)
        assert resp.status_code == 201


class TestCustomerList:
    def test_empty(self, client):
        resp = client.get("/customers/")
        assert resp.status_code == 200
        assert resp.json()["total"] == 0
        assert resp.json()["items"] == []

    def test_pagination(self, client):
        for i in range(5):
            client.post("/customers/", json={"name": f"User {i}", "email": f"user{i}@example.com"})
        resp = client.get("/customers/?page=1&page_size=2")
        assert resp.status_code == 200
        assert len(resp.json()["items"]) == 2
        assert resp.json()["total"] == 5

    def test_search_by_name(self, client, created_customer):
        name = created_customer["name"].split()[0]
        resp = client.get(f"/customers/?search={name}")
        assert resp.status_code == 200
        assert resp.json()["total"] >= 1

    def test_search_no_match(self, client):
        resp = client.get("/customers/?search=zzzznonexistent")
        assert resp.status_code == 200
        assert resp.json()["items"] == []

    def test_filter_by_status(self, client, created_customer):
        resp = client.get("/customers/?status=lead")
        assert resp.status_code == 200
        assert any(c["id"] == created_customer["id"] for c in resp.json()["items"])

    def test_filter_by_status_no_match(self, client, created_customer):
        resp = client.get("/customers/?status=churned")
        assert resp.status_code == 200
        assert resp.json()["total"] == 0


class TestCustomerGet:
    def test_success(self, client, created_customer):
        resp = client.get(f"/customers/{created_customer['id']}")
        assert resp.status_code == 200
        assert resp.json()["id"] == created_customer["id"]

    def test_not_found(self, client):
        resp = client.get(f"/customers/{uuid.uuid4()}")
        assert resp.status_code == 404

    def test_invalid_uuid(self, client):
        resp = client.get("/customers/invalid")
        assert resp.status_code == 422


class TestCustomerUpdate:
    def test_success(self, client, created_customer):
        resp = client.put(f"/customers/{created_customer['id']}", json={"name": "Updated Name"})
        assert resp.status_code == 200
        assert resp.json()["name"] == "Updated Name"

    def test_partial_update(self, client, created_customer):
        resp = client.put(f"/customers/{created_customer['id']}", json={"phone": "+1-555-9999"})
        assert resp.status_code == 200
        assert resp.json()["phone"] == "+1-555-9999"

    def test_update_fields(self, client, created_customer):
        resp = client.put(f"/customers/{created_customer['id']}", json={"fields": {"address": "123 Main St"}})
        assert resp.status_code == 200
        assert resp.json()["fields"]["address"] == "123 Main St"

    def test_not_found(self, client):
        resp = client.put(f"/customers/{uuid.uuid4()}", json={"name": "Ghost"})
        assert resp.status_code == 404

    def test_duplicate_email(self, client, sample_customer):
        c1 = client.post("/customers/", json=sample_customer).json()
        other = {"name": "Bob", "email": f"bob{uuid.uuid4().hex[:6]}@example.com"}
        c2 = client.post("/customers/", json=other).json()
        resp = client.put(f"/customers/{c2['id']}", json={"email": c1["email"]})
        assert resp.status_code == 409


class TestCustomerDelete:
    def test_soft_delete(self, client, created_customer):
        resp = client.delete(f"/customers/{created_customer['id']}")
        assert resp.status_code == 204
        get_resp = client.get(f"/customers/{created_customer['id']}")
        assert get_resp.status_code == 404

    def test_deleted_not_in_list(self, client, created_customer):
        client.delete(f"/customers/{created_customer['id']}")
        resp = client.get("/customers/")
        assert all(c["id"] != created_customer["id"] for c in resp.json()["items"])

    def test_delete_not_found(self, client):
        resp = client.delete(f"/customers/{uuid.uuid4()}")
        assert resp.status_code == 404

    def test_notes_cascade_on_soft_delete(self, client, created_customer):
        note = client.post(f"/notes/{created_customer['id']}", json={"content": "Test note"}).json()
        client.delete(f"/customers/{created_customer['id']}")
        # Soft-deleted customer is filtered from queries, so notes list returns 404
        notes_resp = client.get(f"/notes/{created_customer['id']}")
        assert notes_resp.status_code == 404
        # But the note itself still exists in DB (soft delete doesn't cascade)
        note_resp = client.delete(f"/notes/{note['id']}")
        assert note_resp.status_code == 204


class TestCustomerCSV:
    def test_export_csv(self, client, created_customer):
        resp = client.get("/customers/export/csv")
        assert resp.status_code == 200
        assert resp.headers["content-type"] == "text/plain; charset=utf-8"
        assert created_customer["email"] in resp.text

    def test_import_csv(self, client):
        csv_content = "name,email,phone,company,status\nTest User,test@example.com,+1-555-0000,Test Inc,lead\n"
        resp = client.post("/customers/import/csv", files={"file": ("test.csv", csv_content, "text/csv")})
        assert resp.status_code == 200
        assert resp.json()["imported"] == 1

    def test_import_csv_invalid_rows(self, client):
        csv_content = "name,email\n,missing@email.com\n"
        resp = client.post("/customers/import/csv", files={"file": ("test.csv", csv_content, "text/csv")})
        assert resp.status_code == 200
        assert len(resp.json()["errors"]) >= 1
