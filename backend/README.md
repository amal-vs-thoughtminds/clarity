# Clarity AI — Use Case Studio (NestJS Backend)

Sequelize + PostgreSQL multi-tenant API. OpenAI `gpt-4o-mini` (no mock LLM). Web research via Tavily/Serper or DuckDuckGo scrape fallback.

## Docker

```bash
cp .env.docker.example .env
# set OPENAI_API_KEY

docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:3001/api |
| Postgres | localhost:5432 |

Files: root `Dockerfile` (frontend), `backend/Dockerfile`, `docker-compose.yml`.

## Setup

1. Create Postgres database `usecase_studio`.
2. Copy env and set secrets:

```bash
cp .env.example .env
# set OPENAI_API_KEY, DB_*, JWT_SECRET, optional TAVILY_API_KEY
```

3. Install, migrate, and run:

```bash
npm install
npm run migration:run
npm run start:dev
```

API listens on `http://localhost:3001/api`.

## Database migrations

Migrations live in `database/migrations/`. Auto-sync is **off** by default (`DB_SYNC=false`).

```bash
# apply pending migrations
npm run migration:run

# check status
npm run migration:status

# rollback last migration
npm run migration:undo

# scaffold a new empty migration
npm run migration:generate -- add-something
```

Initial schema migrations (one file per table):

- `20260818120100-create-users.js`
- `20260818120200-create-organizations.js`
- `20260818120300-create-memberships.js`
- `20260818120400-create-projects.js`
- `20260818120500-create-credit-accounts.js`
- `20260818120600-create-credit-transactions.js`

## Key flows

- **Auth**: `POST /api/auth/signup|signin`, `GET /api/auth/me`
- **Org**: on join, if user has no membership → create org
  - `POST /api/organizations/enrich` (website scrape + search + LLM extract)
  - `POST /api/organizations` (create; OWNER = creator)
  - `POST /api/organizations/:id/members` (add existing user **by email**; OWNER/ADMIN)
- **Credits**: per-user wallet `GET/POST /api/credits`
- **Projects**: tenant-scoped discovery & generation (requires org in JWT)

## Frontend

Vite app calls this API via `VITE_API_URL` (default `http://localhost:3001`).

From repo root: `npm run dev:api` then `npm run dev`.
