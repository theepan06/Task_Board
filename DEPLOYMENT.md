# Cloud Deployment Guide — Kanban Board

This guide provides step-by-step instructions for deploying the Kanban Board application to cloud platforms (Render, Railway, AWS) or running production containers locally with Docker Compose.

---

## 🛠️ Prerequisites

Before deploying, ensure you have:
- A GitHub repository containing this codebase.
- Accounts on your chosen cloud platform (e.g., [Render](https://render.com), [Railway](https://railway.app), or AWS).

---

## 🚀 Option 1: One-Click Render Blueprint Deployment (Recommended)

Render natively supports Infrastructure as Code via `render.yaml`.

1. **Push your code to GitHub.**
2. Log into **Render** and click **New +** → **Blueprint**.
3. Connect your GitHub repository.
4. Render will auto-detect [`render.yaml`](file:///e:/Work/kanban-board/render.yaml) and create 3 resources:
   - **`kanban-db`**: Managed PostgreSQL database.
   - **`kanban-backend`**: Dockerized Spring Boot Web Service.
   - **`kanban-frontend`**: Dockerized Angular Nginx Web Service.
5. Click **Apply**. Render will automatically wire environment variables (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`) and deploy.

> **Note on Free Tier Cold Starts**: Render's free web services sleep after 15 minutes of inactivity. Initial startup after sleep takes 20–30 seconds.

---

## 🚂 Option 2: Railway Deployment

1. Create a new **Project** in Railway.
2. Add a **PostgreSQL** database service from Railway's marketplace.
3. Add a service for the **Backend**:
   - Connect your GitHub repo.
   - Set Root Directory: `/backend`.
   - Set Environment Variables:
     - `SPRING_PROFILES_ACTIVE`: `prod`
     - `DB_HOST`: `${{Postgres.PGHOST}}`
     - `DB_PORT`: `${{Postgres.PGPORT}}`
     - `DB_NAME`: `${{Postgres.PGDATABASE}}`
     - `DB_USER`: `${{Postgres.PGUSER}}`
     - `DB_PASSWORD`: `${{Postgres.PGPASSWORD}}`
     - `JWT_SECRET`: `<your-random-32-char-secret>`
4. Add a service for the **Frontend**:
   - Connect your GitHub repo.
   - Set Root Directory: `/frontend`.
   - Railway will build and serve via the included `Dockerfile`.

---

## 🐳 Option 3: Production Self-Hosting with Docker Compose

To run the production stack on a VPS or local server:

1. Create a `.env` file in the root directory:
   ```env
   DB_NAME=kanban
   DB_USER=kanban
   DB_PASSWORD=your_secure_db_password
   JWT_SECRET=your_long_random_jwt_secret_key_12345
   ```

2. Run Docker Compose:
   ```bash
   docker compose -f docker-compose.prod.yml up -d --build
   ```

3. Access services:
   - **Frontend**: `http://localhost`
   - **Backend API**: `http://localhost:8080/api`
   - **Postgres DB**: `localhost:5432`

---

## 🔒 Security Best Practices for Production

- **JWT Secret**: Always generate a strong random 256-bit key for `JWT_SECRET`.
- **Database Credentials**: Never check plaintext passwords into Git.
- **HTTPS & SSL**: Use a reverse proxy (e.g., Cloudflare, Nginx, Caddy) or Render's automatic SSL termination.
