import uuid

import pytest
from fastapi.testclient import TestClient


class TestNoteCreate:
    def test_success(self, client, created_customer):
        resp = client.post(
            f"/notes/{created_customer['id']}",
            json={"content": "Discussed requirements", "type": "meeting"},
        )
        assert resp.status_code == 201
        data = resp.json()
        assert data["content"] == "Discussed requirements"
        assert data["type"] == "meeting"
        assert data["customer_id"] == created_customer["id"]

    def test_default_type(self, client, created_customer):
        resp = client.post(f"/notes/{created_customer['id']}", json={"content": "Quick note"})
        assert resp.status_code == 201
        assert resp.json()["type"] == "general"

    def test_customer_not_found(self, client):
        resp = client.post(f"/notes/{uuid.uuid4()}", json={"content": "Test"})
        assert resp.status_code == 404

    def test_empty_content(self, client, created_customer):
        resp = client.post(f"/notes/{created_customer['id']}", json={"content": ""})
        assert resp.status_code == 422

    def test_with_user_id(self, client, created_customer):
        resp = client.post(
            f"/notes/{created_customer['id']}",
            json={"content": "Note by user", "user_id": str(uuid.uuid4())},
        )
        assert resp.status_code == 201


class TestNoteList:
    def test_empty(self, client, created_customer):
        resp = client.get(f"/notes/{created_customer['id']}")
        assert resp.status_code == 200
        assert resp.json() == []

    def test_multiple_notes(self, client, created_customer):
        client.post(f"/notes/{created_customer['id']}", json={"content": "First", "type": "call"})
        client.post(f"/notes/{created_customer['id']}", json={"content": "Second", "type": "email"})
        resp = client.get(f"/notes/{created_customer['id']}")
        assert resp.status_code == 200
        assert len(resp.json()) == 2

    def test_customer_not_found(self, client):
        resp = client.get(f"/notes/{uuid.uuid4()}")
        assert resp.status_code == 404


class TestNoteDelete:
    def test_success(self, client, created_customer):
        note = client.post(f"/notes/{created_customer['id']}", json={"content": "To delete"}).json()
        resp = client.delete(f"/notes/{note['id']}")
        assert resp.status_code == 204

    def test_not_found(self, client):
        resp = client.delete(f"/notes/{uuid.uuid4()}")
        assert resp.status_code == 404
