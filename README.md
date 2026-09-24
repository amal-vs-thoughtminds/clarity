# Clarity AI — Use Case Studio

React (Vite) frontend + NestJS backend (Sequelize / PostgreSQL). Multi-tenant orgs, OpenAI `gpt-4o-mini`, live web research.

> **Note:** the AI token-usage / credit accounting feature is currently disabled. Its code is commented out in place (search for `AI TOKEN USAGE (disabled)`) rather than deleted, so it can be restored.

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
<!-- AI TOKEN USAGE (disabled)
5. Credits are per user.
-->

## Deployment (binarybit.in)

`.github/workflows/deploy.yml` deploys on every push to `main`: it rsyncs the repo (excluding `.env` files and build artifacts) to the server and runs `docker compose up -d --build` there. It does **not** touch the server's `.env` — that holds real production secrets and is created once, manually, in the one-time setup below.

### One-time server setup (run once on binarybit.in as root)

```bash
mkdir -p /opt/clarity
```

Create `/opt/clarity/.env` with real production values (never commit this file):

```bash
APP_PORT=3002
API_PORT=8091
DB_PORT=5544

FRONTEND_URL=https://clarity.binarybit.in
VITE_API_URL=https://clarity-api.binarybit.in

DB_USERNAME=postgres
DB_PASSWORD=<a strong password>
DB_NAME=usecase_studio

JWT_SECRET=<a long random secret, e.g. `openssl rand -hex 32`>
JWT_EXPIRES_IN=7d

OPENAI_API_KEY=<real key>
LLM_MODEL=gpt-4o-mini

RESEARCH_PROVIDER=tavily
TAVILY_API_KEY=
SERPER_API_KEY=

DEFAULT_CURRENCY=USD
DEFAULT_HOURLY_RATE=75
# AI TOKEN USAGE (disabled)
# INITIAL_USER_CREDIT=1.00
```

`API_PORT=8091` and `DB_PORT=5544` are chosen to avoid this server's existing services on 3001/5433 — adjust if those also collide. All container ports are bound to `127.0.0.1` only (see `docker-compose.yml`); Caddy is the only thing exposed publicly.

Add to the server's Caddyfile (Caddy running at system level) and reload:

```
clarity.binarybit.in {
    reverse_proxy 127.0.0.1:3002
}

clarity-api.binarybit.in {
    reverse_proxy 127.0.0.1:8091
}
```

```bash
systemctl reload caddy
```

Make sure Docker + the Compose plugin are installed on the server (`docker --version`, `docker compose version`).

### GitHub repo secrets (Settings → Secrets and variables → Actions)

| Secret | Value |
|---|---|
| `DEPLOY_HOST` | `binarybit.in` |
| `DEPLOY_PORT` | `2222` |
| `DEPLOY_USER` | `root` |
| `DEPLOY_PATH` | `/opt/clarity` |
| `DEPLOY_SSH_KEY` | private key for a keypair whose public half is in `root@binarybit.in`'s `~/.ssh/authorized_keys` |

Once the secrets are set and `/opt/clarity/.env` exists on the server, push to `main` to trigger the first deploy.
