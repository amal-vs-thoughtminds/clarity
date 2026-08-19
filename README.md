# UseCase Studio AI

React (Vite) frontend + NestJS backend (Sequelize / PostgreSQL). Multi-tenant orgs, per-user credits, OpenAI `gpt-4o-mini`, live web research.

The frontend talks **directly** to the Nest API (`VITE_API_URL`). There is no Express `server.ts` / `src/server` layer.

## Project structure

```
frontend/   React + Vite app (its own package.json, Dockerfile, nginx.conf)
backend/    NestJS API (its own package.json, Dockerfile, migrations)
```

The root `package.json` is just a thin orchestrator that delegates into each folder (`npm --prefix frontend ...` / `npm --prefix backend ...`) — it has no dependencies of its own. `docker-compose.yml` also stays at the root since it builds both services together.

## Prerequisites

- Node.js 20+
- PostgreSQL

## Docker

```bash
cp .env.docker.example .env
# set OPENAI_API_KEY

docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend (nginx) | http://localhost:3002 |
| Backend API | http://localhost:3001/api |
| Postgres | localhost:5433 |

```bash
docker compose down
docker compose down -v
docker compose logs -f backend
```

## Local development

1. Create DB `usecase_studio` and configure `backend/.env`.

2. API:

```bash
npm --prefix backend install
npm --prefix backend run migration:run
npm run dev:api
```

3. Frontend (separate terminal):

```bash
cp frontend/.env.example frontend/.env   # includes VITE_API_URL=http://localhost:3001
npm --prefix frontend install
npm run dev
```

App: http://localhost:3002 → API: http://localhost:3001/api

## Multi-tenant behavior

1. Sign up / sign in.
2. If no organization → create one (website enrich or manual details).
3. OWNER/ADMIN can add users by email: `POST /api/organizations/:id/members`.
4. Projects are scoped to the active organization.
5. Credits are per user.
