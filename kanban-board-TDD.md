# Technical Design Document: Team Kanban Board

**Companion to:** `kanban-board-PRD.md`
**Date:** August 1, 2026
**Status:** v1

## 1. Purpose

The PRD covers *what* and *why*. This document covers *how*: system architecture, data model, API contract, auth mechanism, and deployment topology — plus the tradeoffs made to fit a one-day build.

## 2. Architecture Overview

```
┌─────────────┐      HTTPS/JSON      ┌──────────────────┐      JDBC      ┌────────────┐
│   Angular    │ ───────────────────▶ │   Spring Boot     │ ─────────────▶ │ PostgreSQL │
│  (nginx, SPA)│ ◀─────────────────── │   REST API        │ ◀───────────── │            │
└─────────────┘      JWT in header    └──────────────────┘                └────────────┘
```

- Frontend and backend are separately deployed containers, communicating only over HTTP(S). No server-side rendering, no shared session state — the API is fully stateless.
- No message queue, cache layer, or WebSocket server. This is a deliberate simplification (see §6) — not an oversight.

## 3. Data Model

```
User ──< BoardMember >── Board ──< BoardList ──< Card >── User (assignee, optional)
                            │
                        (owner_id FK)
```

| Table | Key columns | Notes |
|---|---|---|
| `users` | id, email (unique), display_name, password_hash | bcrypt hash, never plaintext |
| `boards` | id, name, owner_id → users | Owner is implicitly a member; not enforced by a DB constraint (see §7 risk) |
| `board_lists` | id, name, position, board_id → boards | `position` is an integer for manual ordering |
| `cards` | id, title, description, position, list_id → board_lists, assignee_id → users (nullable) | |
| `board_members` | id, board_id, user_id, unique(board_id, user_id) | Join table; presence = membership, no role column in v1 |

**Deliberate omission:** no `role` column on `board_members`. Every member (including invitees) has equal edit rights. This was a scope cut, not an accident — see PRD out-of-scope and ADR-004.

## 4. API Contract

Base path: `/api`. All endpoints except `/api/auth/**` require `Authorization: Bearer <jwt>`.

| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| POST | `/auth/register` | none | email, displayName, password | token + user |
| POST | `/auth/login` | none | email, password | token + user |
| GET | `/boards` | required | — | boards owned or member of |
| POST | `/boards` | required | name | new board (seeded with 3 lists) |
| GET | `/boards/{id}` | required | — | full board: lists, cards, members |
| DELETE | `/boards/{id}` | required | — | 204 |
| POST | `/boards/{id}/members` | required | email | added member |
| DELETE | `/boards/{id}/members/{userId}` | required | — | 204 |
| POST | `/boards/{id}/lists` | required | name | new list |
| DELETE | `/boards/{id}/lists/{listId}` | required | — | 204 |
| POST | `/lists/{id}/cards` | required | title, description | new card |
| PUT | `/lists/{id}/cards/{cardId}` | required | title?, description?, assigneeId? | updated card |
| POST | `/lists/{id}/cards/{cardId}/move` | required | targetListId, targetPosition | moved card |
| DELETE | `/lists/{id}/cards/{cardId}` | required | — | 204 |

**Resolved:** `GET /boards/{id}` and the list/card endpoints now verify board membership before returning or mutating anything. A `BoardAccessGuard` component checks `board_members` for the requesting user's ID; if they're not a member, the request gets a 403 via a `ForbiddenException` → `GlobalExceptionHandler` mapping. Board deletion is further restricted to the owner specifically, not just any member. Card endpoints resolve the board through the list (`list.getBoard().getId()`) since those routes are nested under `/lists/{listId}`, not `/boards/{boardId}`.

## 5. Auth Flow

1. Register/login returns a JWT (24h expiry by default) signed with HMAC, containing `sub=email`, `userId` claim.
2. Frontend stores the token in `localStorage` and attaches it via an HTTP interceptor on every request.
3. Backend's `JwtAuthFilter` validates the token on each request and loads the `User` into the Spring Security context.
4. No refresh token. When the JWT expires, the user is simply logged out and must log in again — acceptable for a portfolio demo, not acceptable for a product with real retention.

## 6. Deliberate Simplifications (and their cost)

Being honest about what was cut and what it costs, rather than presenting the MVP as if it has no gaps:

| Simplification | What it costs |
|---|---|
| No board-membership authorization check (§4) | Real security hole if this ever holds real user data |
| No WebSockets — client refetches after every action | Two people editing the same board won't see each other's changes without a manual reload; feels stale in a live demo with two browser windows open |
| No refresh tokens | Users get logged out mid-session after 24h with no warning |
| `ddl-auto: update` in Hibernate | Fine for a solo demo; would never be used against a production database — schema drift risk, no migration history |
| No pagination on `/boards` or card lists | Fine at demo scale (a handful of boards/cards); would degrade with hundreds of boards per user |
| No rate limiting on `/auth/login` | Vulnerable to brute-force in a real deployment |

None of these block the portfolio goal. They *would* block calling this production-ready, and the honest move is saying so rather than letting the polish of "it's deployed and works" imply otherwise.

## 7. Deployment Topology

- Backend: Docker container on Render, JVM capped at `-Xmx350m` to fit the free tier's ~512MB.
- Database: Render's managed Postgres (free tier).
- Frontend: Docker container (nginx serving the Angular build) on Render, or alternatively a static site host.
- Cold starts: free-tier Render services sleep after ~15 min idle; first request after sleep takes 20–30s. This is a known, accepted tradeoff for a free-tier demo (see PRD Risks).
