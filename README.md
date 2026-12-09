# Kanban Board

A team Kanban board — Angular frontend, Spring Boot REST API, PostgreSQL, JWT auth, Docker. See `kanban-board-PRD.md` for scope and requirements.

## Stack

- **Frontend:** Angular 18 (standalone components) + Angular CDK drag-drop
- **Backend:** Java 17, Spring Boot 3, Spring Security, Spring Data JPA
- **Database:** PostgreSQL
- **Auth:** JWT (stateless)
- **Containers:** Docker, multi-stage builds for both services

## Project structure

```
kanban-board/
├── backend/          Spring Boot API (Java 17, Maven)
├── frontend/          Angular app
└── docker-compose.yml Local dev: Postgres + backend + frontend
```

## Run it locally

Requires Docker and Docker Compose.

```bash
git clone <your-repo-url>
cd kanban-board
docker compose up --build
```

- Frontend: http://localhost:4200
- Backend API: http://localhost:8080/api
- Postgres: localhost:5432 (user/pass: `kanban` / `kanban`)

First run seeds nothing — register a user from the login screen, then create your first board.

### Running without Docker (faster iteration)

**Backend:**
```bash
cd backend
# needs a local Postgres running on 5432 with db/user/pass = kanban/kanban/kanban
mvn spring-boot:run
```

**Frontend:**
```bash
cd frontend
npm install
npm start
```
Angular dev server proxies to `http://localhost:8080/api` by default (see `src/environments/environment.ts`).

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in, get JWT |
| GET | `/api/boards` | List boards you own or belong to |
| POST | `/api/boards` | Create a board (seeds To Do/In Progress/Done) |
| GET | `/api/boards/{id}` | Full board with lists, cards, members |
| POST | `/api/boards/{id}/members` | Invite a teammate by email |
| POST | `/api/boards/{id}/lists` | Add a column |
| POST | `/api/lists/{id}/cards` | Add a card |
| PUT | `/api/lists/{id}/cards/{cardId}` | Edit / assign a card |
| POST | `/api/lists/{id}/cards/{cardId}/move` | Move a card (drag-and-drop target) |

All endpoints except `/api/auth/**` require `Authorization: Bearer <token>`.

## Deploying to Render (free tier)

1. **Push to GitHub.** Render deploys from a Git repo.
2. **Database:** In Render, create a new **PostgreSQL** instance (free tier). Note the internal connection details it gives you (host, port, db name, user, password).
3. **Backend:** New **Web Service** → connect your repo → Root Directory: `backend` → Environment: **Docker** (it will use `backend/Dockerfile`). Set environment variables:
   - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` — from the Postgres instance Render created
   - `JWT_SECRET` — a long random string
   - `JWT_EXPIRATION_MS` — e.g. `86400000`
4. **Frontend:** Before deploying, edit `frontend/src/environments/environment.prod.ts` and set `apiUrl` to your backend's Render URL (e.g. `https://kanban-backend.onrender.com/api`), then commit. New **Static Site** or **Web Service** → connect repo → Root Directory: `frontend` → Environment: **Docker** (uses `frontend/Dockerfile` + nginx).
5. **Redeploy** the frontend after setting the API URL so the build picks it up.

Note: Render's free web service tier spins down after ~15 minutes of inactivity, so the first request after idle can take 20–30 seconds (cold start) — mention this as a known tradeoff if demoing live, or ping the backend URL a minute before a demo to warm it up.

## Known limitations (v1, by design — see PRD)

- No real-time sync between users (reload to see teammates' changes)
- Invites only work for users who already have an account
- No password reset flow
- No file attachments, due dates, or activity log

## Next steps if extending

- WebSocket-based live board updates
- Card labels / due dates / checklists
- Role-based permissions (owner vs. editor vs. viewer)
