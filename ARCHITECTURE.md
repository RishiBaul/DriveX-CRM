# Architecture Documentation

## Overview

DriveX CRM is a full-stack web application built with a decoupled architecture. The backend is a RESTful API powered by FastAPI, the frontend is a single-page application built with React, and PostgreSQL serves as the primary data store.

```
┌─────────────┐     HTTP/JSON      ┌──────────────┐     SQL      ┌────────────┐
│  Frontend   │ ──────────────────► │   Backend    │ ────────────► │  Database  │
│  (React)    │ ◄────────────────── │  (FastAPI)   │ ◄──────────── │ (Postgres) │
│  :80        │                    │  :8000       │              │  :5432     │
└─────────────┘                    └──────────────┘              └────────────┘
       │                                  │
       │                                  │
       ▼                                  ▼
  Nginx reverse                    AI Provider
  proxy (static                    (OpenAI /
   files + /api/*)                  Ollama / Mock)
```

## Backend Architecture

### Layer Diagram

```
┌─────────────────────────────────────────────┐
│                 Routers                      │  ← HTTP concerns (request/response)
├─────────────────────────────────────────────┤
│                 Services                     │  ← Business logic
├─────────────────────────────────────────────┤
│               Repositories                   │  ← Data access abstraction
├─────────────────────────────────────────────┤
│              SQLAlchemy Models               │  ← ORM / schema
├─────────────────────────────────────────────┤
│                 PostgreSQL                   │  ← Data store
└─────────────────────────────────────────────┘
```

### SOLID Principles Applied

**Single Responsibility**
- `CustomerService` only handles customer business logic
- `NoteService` only handles note business logic
- `AIService` only handles LLM interactions
- Each repository maps to exactly one model

**Open/Closed**
- New LLM providers implement `LLMProvider` ABC without modifying existing providers
- New endpoints can be added as new router modules without touching existing ones

**Liskov Substitution**
- `OpenAIProvider`, `OllamaProvider`, `MockProvider` all satisfy `LLMProvider` interface
- Any provider can be swapped at runtime via config

**Interface Segregation**
- Repository interfaces are model-specific (`CustomerRepository`, `NoteRepository`)
- Services depend only on the repositories they actually use

**Dependency Inversion**
- Services depend on repository abstractions, not directly on SQLAlchemy sessions
- Dependencies injected via FastAPI's `Depends` system

### Directory Structure

```
backend/
├── app/
│   ├── main.py                  # FastAPI application factory
│   ├── config.py                # Environment-based configuration
│   ├── database.py              # SQLAlchemy engine and session
│   ├── models/                  # ORM models
│   │   ├── customer.py          # Customer entity
│   │   ├── note.py              # Note entity
│   │   └── activity_log.py      # Activity log entity
│   ├── schemas/                 # Pydantic request/response models
│   │   ├── customer.py
│   │   ├── note.py
│   │   ├── activity.py
│   │   └── ai.py
│   ├── repositories/            # Data access layer
│   │   ├── customer_repository.py
│   │   ├── note_repository.py
│   │   └── activity_log_repository.py
│   ├── services/                # Business logic layer
│   │   ├── customer_service.py
│   │   ├── note_service.py
│   │   ├── activity_service.py
│   │   └── ai_service.py
│   └── routers/                 # API endpoint definitions
│       ├── customers.py
│       ├── notes.py
│       ├── activity.py
│       └── ai.py
└── tests/                       # Pytest test suite
    ├── conftest.py              # Fixtures and test configuration
    ├── test_customers.py
    ├── test_notes.py
    └── test_ai.py
```

### Data Flow

```
HTTP Request
    │
    ▼
Router (validates path/query params)
    │
    ▼
Schema (validates request body via Pydantic)
    │
    ▼
Service (business logic, validation, orchestration)
    │
    ▼
Repository (data access, SQL via SQLAlchemy)
    │
    ▼
Model (ORM mapping to database table)
    │
    ▼
Database (PostgreSQL)
```

## Frontend Architecture

### Component Tree

```
App
├── Login
└── Layout (ProtectedRoute)
    ├── Customers (list + search)
    ├── CustomerDetail
    │   ├── NoteList
    │   ├── Timeline
    │   └── AIPanel
    └── CustomerEdit
        └── CustomerForm
```

### State Management

- **AuthContext** — Stores logged-in user, provides `login`/`logout`
- **Local state** — Each page manages its own data fetching and UI state via `useState`/`useEffect`
- **API client** — Axios instance with base URL `/api` (proxied to backend)

### Design Decisions

| Decision | Rationale |
|----------|-----------|
| Tailwind CSS | Utility-first, no separate CSS files, fast iteration |
| Vite | Fast HMR, modern tooling |
| Nginx + build | Production-like serving, proxy `/api` to backend |
| Context API | Simple auth state, no need for Redux for this scope |

## Database Schema

```sql
-- Customers table
CREATE TABLE customers (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    company VARCHAR(255),
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Notes table
CREATE TABLE notes (
    id UUID PRIMARY KEY,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'general',
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Activity logs table
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

Indexes exist on `customers.email`, `notes.customer_id`, and `activity_logs.customer_id` for query performance.

## AI Integration

### Provider Selection Flow

```
AIService.__init__()
    │
    ├── OPENAI_API_KEY set?  ──► OpenAIProvider
    ├── OLLAMA_BASE_URL set? ──► OllamaProvider
    └── Neither?             ──► MockProvider
```

### Provider Interface

```python
class LLMProvider(ABC):
    @abstractmethod
    async def generate(self, prompt: str, system_prompt: str | None = None) -> str:
        ...
```

## Testing Strategy

- **Unit tests** for all CRUD operations and edge cases
- **SQLite in-memory** for test database (fast, isolated, no Postgres dependency)
- **FastAPI TestClient** for HTTP-level testing
- **Mock AI provider** returns responses without external API calls
- Tests cover: successful operations, not-found, duplicate email, validation errors, pagination, cascading deletes
