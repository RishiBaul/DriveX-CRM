# DriveX CRM

AI-powered CRM for sales executives. Manage customers, track interactions, manage bike inventory, log calls and messages, and leverage AI for sales productivity.

## Quick Start

```bash
cp .env.example .env
docker compose up
```

Open http://localhost in your browser. Login: `admin` / `admin123` ( this should be in the .env for dummy as asked.!)

## Features

- **Customer Management** — Full CRUD with search, filters, pagination, CSV export/import
- **Notes** — Categorised notes (general, meeting, call, email) with user attribution per customer
- **Timeline** — Chronological activity log with field-level change tracking ("name: old → new")
- **AI Assistant** — Generate follow-up emails, summarise notes, suggest next actions, create meeting summaries
- **Deals Pipeline** — Kanban-style deal tracking across stages (lead → won/lost)
- **Tasks** — Task management with priority, due dates, status tracking
- **Call Logs** — Telephony integration with factory pattern (Mock / Exotel / Twilio)
- **Messages & Templates** — SMS with factory providers, configurable message templates
- **Stock Yard** — Bike inventory with condition, ownership history, price ranges, VIN tracking
- **Teams & Users** — Team management with role-based member assignment
- **Dashboard** — Today-focused: tasks due, leads needing attention, recent activity
- **Analytics** — Deals pipeline charts, customer distribution, activity overview
- **Dynamic Fields** — Custom fields per customer (address, interested bike, quoted/asking prices)
- **Bike Matching** — Auto-matches customer interest with stock yard inventory
- **Authentication** — JWT with bcrypt password hashing, or dummy auth via env vars

## Architecture

```
┌─────────────┐     HTTP/JSON      ┌──────────────┐     SQL      ┌────────────┐
│  Frontend   │ ──────────────────► │   Backend    │ ────────────► │  Database  │
│  (React +   │ ◄────────────────── │  (FastAPI +  │ ◄──────────── │ (Postgres) │
│   TypeScript)│   axios types      │   SQLAlchemy)│              │  :5432     │
│  :80         │                    │  :8000       │              └────────────┘
└─────────────┘                    └──────────────┘
       │                                  │
       ▼                                  ▼
  Nginx reverse                    AI / Telephony / SMS
  proxy                            providers (factory)
```

### Backend Layer Diagram

```
Routers (HTTP concerns)
    │
    ▼
Services (business logic)
    │
    ▼
Repositories (data access, soft-delete filtering)
    │
    ▼
SQLAlchemy Models (ORM)
    │
    ▼
PostgreSQL (data store)
```

### Factory Providers

| Pattern | Interface | Implementations |
|---------|-----------|----------------|
| AI/LLM | `LLMProvider` | `OpenAIProvider`, `OllamaProvider`, `MockProvider` |
| Telephony | `TelephonyProvider` | `MockTelephonyProvider`, `ExotelTelephonyProvider`, `TwilioTelephonyProvider` |
| SMS | `SMSProvider` | `MockSMSProvider`, `ExotelSMSProvider`, `TwilioSMSProvider` |

Switch providers via environment variables (`TELEPHONY_PROVIDER=exotel`, `SMS_PROVIDER=twilio`, `LLM_PROVIDER=openai`).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript 5, Vite, Tailwind CSS, React Router 6, Axios |
| Backend | Python 3.12, FastAPI, SQLAlchemy 2.0, Pydantic 2, Alembic |
| Database | PostgreSQL 16 |
| Auth | JWT (PyJWT) + bcrypt, or dummy auth via env vars |
| AI | OpenAI, Ollama, or mock provider |
| Telephony | Exotel, Twilio, or mock provider |
| SMS | Exotel, Twilio, or mock provider |
| Infrastructure | Docker, Docker Compose, Nginx |

## AI Integration

The AI service supports three providers, configured via environment variables:

| Provider | Env Variable | Model |
|----------|-------------|-------|
| OpenAI | `OPENAI_API_KEY` | gpt-3.5-turbo (configurable) |
| Ollama | `OLLAMA_BASE_URL` | llama2 (configurable) |
| Mock | (none) | Returns placeholder responses |

### Prompts Used

**Follow-up Email** — Generates a professional email with subject line and body based on customer name, company, and context.

**Summarise Notes** — Structures raw notes into key topics, decisions, action items, and overall sentiment.

**Next Best Action** — Recommends a specific action with reasoning and timing based on customer status and recent notes.

**Meeting Summary** — Transforms raw meeting notes into an executive summary with discussion points, decisions, action items, and next steps.

## API Endpoints

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/customers/` | List customers (supports `?search=&status=&stage=&interested_model=&stock_search=&page=&page_size=`) |
| POST | `/customers/` | Create customer |
| GET | `/customers/{id}` | Get customer details |
| PUT | `/customers/{id}` | Update customer |
| DELETE | `/customers/{id}` | Soft-delete customer |
| GET | `/customers/{id}/timeline` | Get customer activity timeline |
| GET | `/customers/export/csv` | Export all customers as CSV |
| POST | `/customers/import/csv` | Import customers from CSV |

### Notes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/notes/{customer_id}` | List notes for customer |
| POST | `/notes/{customer_id}` | Add note to customer |
| DELETE | `/notes/{id}` | Delete note |

### Deals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/deals/` | List deals (supports `?stage=`) |
| POST | `/deals/` | Create deal |
| PUT | `/deals/{id}` | Update deal |
| DELETE | `/deals/{id}` | Delete deal |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tasks/` | List tasks |
| POST | `/tasks/` | Create task |
| PUT | `/tasks/{id}` | Update task |
| DELETE | `/tasks/{id}` | Delete task |

### Communications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/calls/` | List call logs |
| POST | `/calls/` | Log a call |
| GET | `/messages/` | List messages |
| POST | `/messages/` | Send message |
| GET/POST/PUT/DELETE | `/messages/templates` | CRUD message templates |

### Bikes & Stock
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/bikes/` | List bike catalog |
| GET | `/bikes/brands` | List bike brands |
| GET | `/bikes/stock` | List stock yard items |
| POST | `/bikes/stock` | Add bike to stock |
| GET | `/bikes/stock/match?model=` | Find stock matching customer interest |
| GET | `/bikes/stock/search?q=` | Search stock by VIN/registration |

### Teams & Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST/PUT/DELETE | `/teams/` | CRUD teams |
| GET/POST/DELETE | `/teams/{id}/members` | Manage team members |
| GET/POST/PUT/DELETE | `/users/` | CRUD users |

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login (returns JWT) |
| GET | `/auth/me` | Get current user from token |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/ai/followup-email` | Generate follow-up email |
| POST | `/ai/summarize-notes` | Summarise customer notes |
| POST | `/ai/next-best-action` | Suggest next action |
| POST | `/ai/meeting-summary` | Generate meeting summary |

### Dashboard & Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/stats` | Dashboard statistics |
| GET | `/health` | Health check (includes DB status + uptime) |

## Running Tests

```bash
cd backend
pip install -r requirements.txt
pytest -v
```

42 tests covering: customer CRUD, pagination, search, filters, soft deletes, CSV import/export duplicate email handling, note CRUD, UUID validation.

## Running Locally (without Docker)

**Backend:**
```bash
cd backend
pip install -r requirements.txt
DATABASE_URL=sqlite:///./crm.db uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql+psycopg2://postgres:postgres@db:5432/crm` | PostgreSQL connection string |
| `DUMMY_AUTH_USERNAME` | `admin` | Dummy auth username (set to empty to disable) |
| `DUMMY_AUTH_PASSWORD` | `admin123` | Dummy auth password |
| `LLM_PROVIDER` | `mock` | AI provider: `mock`, `openai`, `ollama` |
| `OPENAI_API_KEY` | — | OpenAI API key |
| `TELEPHONY_PROVIDER` | `mock` | Telephony provider: `mock`, `exotel`, `twilio` |
| `SMS_PROVIDER` | `mock` | SMS provider: `mock`, `exotel`, `twilio` |
| `RATE_LIMIT_PER_MINUTE` | `60` | API rate limit per IP |
| `LOG_LEVEL` | `INFO` | Log level |
| `ENVIRONMENT` | `development` | `development` or `production` |

## Tradeoffs

| Decision | Rationale | Tradeoff |
|----------|-----------|----------|
| Sync SQLAlchemy | Simpler code, fewer deps, faster development | **Highest production risk.** Each request blocks a worker thread. Uvicorn with sync routes handles ~50-100 concurrent connections. At 200+ concurrent users, request queuing causes visible latency. Async SQLAlchemy + `selectinload` is needed for scale. |
| In-process background tasks | No infrastructure dependencies (no Redis needed) | **Jobs are not durable.** If the container restarts mid-call or mid-SMS, the operation is lost. No retry logic, no monitoring, no worker scaling. Celery + Redis is required for production reliability. |
| No caching layer | Simpler architecture, easier to reason about | **Dashboard, bike catalog, and customer list hit the DB on every page load.** With 500+ sales reps refreshing every 30 seconds, PostgreSQL becomes the bottleneck before compute. Redis caching for dashboard stats and bike catalog is a day-one production addition. |
| No CI/CD pipeline | No infrastructure to maintain | **Tests will rot.** Without automated CI (GitHub Actions), the 42 test suite has no enforcement. In a team of 5+, tests break within 2 weeks without a green checkmark gate. |
| Mock AI/telephony/SMS providers | Zero-config out-of-box | Placeholder responses until real API keys are configured |
| Dummy auth via env vars | Simple for testers, no DB needed for auth | Not suitable for production — no MFA, no password rotation, no audit |
| Soft deletes (deleted_at) | Prevents accidental data loss, enables undo | Extra WHERE clause on every query, increased table size |
| Offset pagination | Simple to implement | Breaks down under deep paging (page 10,000). Cursor-based pagination required for large datasets |
| No database migrations (create_all) | Fast startup, no migration files to manage | Schema changes are implicit and may cause data loss. Alembic is configured but not active |
| Activity log on every operation | Full audit trail | Extra write on every create/update/delete. At scale, activity logs need TTL-based pruning |
| JSON fields for customer extras | Flexible schema without migrations | No type validation — a typo in `quoted_prie` is silently lost. Pydantic validation on read helps but doesn't prevent bad writes |

## Known Limitations

### Performance
- **Sync SQLAlchemy** limits concurrent request handling. Migrate to async SQLAlchemy for production.
- **N+1 queries in customer list** — partially addressed with `joinedload` but not consistently applied across all endpoints.
- **No Redis caching** — dashboard, bike catalog, and customer list are recomputed on every request.
- **Offset pagination** — use cursor-based pagination for datasets exceeding 10,000 records.

### Operations
- **No CI/CD** — tests exist but aren't enforced by automated pipelines.
- **No structured logging in production** — JSON logger is configured but not battle-tested.
- **Docker healthcheck** — added but not integrated with orchestration (Kubernetes liveness probes).
- **Resource limits** — set in docker-compose but not tuned for production workloads.

### Security
- **Dummy auth bypasses bcrypt** — when `DUMMY_AUTH_USERNAME` is set, no password verification occurs.
- **No refresh tokens** — JWT tokens expire after 24 hours with no refresh mechanism.
- **No role-based access control** — all users have the same permissions.
- **No API key authentication** — external integrations (telephony, SMS) use provider API keys stored in env vars.
- **No request validation on JSON fields** — custom customer fields are freeform JSON with no schema enforcement.

### Features not yet implemented
- **File uploads** — no S3/MinIO integration for call recordings or documents.
- **Email integration** — no inbound email parsing, no email templates beyond AI-generated.
- **Recurring tasks** — no support for scheduled/repeating tasks.
- **Multi-language** — UI is English-only.
- **Mobile app** — no React Native or native mobile client.
- **Offline support** — no service worker or local storage cache.
- **WebSocket notifications** — no real-time updates for new leads or calls.

### Data
- **Seed data is demo-only** — not suitable for production. Run `docker compose down -v` to reset.
- **No data retention policy** — activity logs and call records grow indefinitely.
- **Soft deletes are not reversible via UI** — deleted customers are hidden but still in the database.
