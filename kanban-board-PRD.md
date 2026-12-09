# Product Requirements Document: Team Kanban Board

**Author:** [Your name]
**Date:** July 29, 2026
**Status:** Draft — v1 (portfolio MVP)

## 1. Summary

A lightweight Kanban board web app that lets a small team create boards, organize work into columns, and collaborate by assigning cards to teammates. Built to demonstrate full-stack ability: Angular frontend, Spring Boot REST API, PostgreSQL persistence, JWT auth, and Docker-based deployment.

## 2. Problem & Goal

Small teams need a simple, visual way to track tasks without the overhead of a heavyweight PM tool. This project's goal is twofold:
- **Product goal:** ship a usable, real-time-feeling Kanban board for a small team.
- **Portfolio goal:** demonstrate a complete, deployed full-stack application (auth, relational data modeling, REST API design, drag-and-drop UI, containerization, cloud deployment) buildable in a single day.

## 3. Target User

Small teams (2–8 people) — the primary persona for this portfolio project is "a developer showing this to a recruiter or hiring manager," so the UI should look credible and the README should make the engineering decisions legible.

## 4. Scope — v1 (MVP)

### In scope
| Feature | Description |
|---|---|
| Auth | Register/login with email + password, JWT-based sessions |
| Boards | Create a board, view list of your boards (owned or member of) |
| Columns (Lists) | Default columns seeded on creation (To Do / In Progress / Done); add custom columns |
| Cards | Create, edit, delete cards with title + description |
| Drag & drop | Move cards between columns and reorder within a column |
| Team members | Invite a teammate to a board by email; assign cards to members |
| Persistence | PostgreSQL via Spring Data JPA |
| Deployment | Dockerized backend + frontend, deployed to a free-tier host |

### Out of scope (v1)
- Real-time multi-user sync (WebSockets/live cursors)
- Notifications (email/push)
- File attachments on cards
- Activity log / audit trail
- Due dates, labels, checklists, comments
- Role-based permissions (all board members currently have equal edit rights)
- Password reset flow

These are natural v2 candidates and are called out explicitly so scope doesn't creep during the single-day build.

## 5. User Stories

1. As a new user, I can register an account and log in.
2. As a user, I can create a board and see all boards I own or belong to.
3. As a board owner, I can invite a teammate by email so they can see and edit the board.
4. As a team member, I can create cards, edit their details, and delete them.
5. As a team member, I can drag a card between columns to reflect its status.
6. As a team member, I can assign a card to a specific teammate so ownership is clear.

## 6. Functional Requirements

- Passwords stored as bcrypt hashes, never plaintext.
- JWT required on all endpoints except `/api/auth/**`.
- Card position is persisted so column order survives a page reload.
- Inviting a member requires that the invitee already has an account (no email-invite-to-signup flow in v1).

## 7. Non-Functional Requirements

- Single-day build/deploy budget — favors a simple architecture over premature scalability.
- Runs within free-tier hosting memory limits (~512MB–1GB), so backend JVM is memory-tuned (`-Xmx350m`).
- Responsive down to a single-column mobile layout for the board view.

## 8. Tech Stack

| Layer | Choice |
|---|---|
| Frontend | Angular (standalone components), Angular CDK drag-drop |
| Backend | Java 17, Spring Boot 3, Spring Security, Spring Data JPA |
| Auth | JWT (jjwt library) |
| Database | PostgreSQL |
| Containerization | Docker, multi-stage builds |
| Hosting | Free-tier platform (e.g. Render) for backend + DB, static hosting for frontend |

## 9. Success Metrics (portfolio context)

- App is live at a public URL and functions end-to-end (register → create board → invite teammate → drag cards) without manual intervention.
- Source is on GitHub with a README that explains architecture and setup in under 5 minutes of reading.
- No critical bugs in the core create/drag/assign flow during a live demo.

## 10. Risks

| Risk | Mitigation |
|---|---|
| Free-tier backend cold starts (30+ sec) hurt demo experience | Warm the instance before a live demo; mention this tradeoff in the README as an intentional cost/performance decision |
| PostgreSQL not offered free on most modern PaaS platforms | Use Aiven/Railway free PostgreSQL, or swap to Postgres if flexible |
| Scope creep beyond one day | This document's "out of scope" list is the guardrail — treat any addition as a v2 item |

## 11. Open Questions

- Do we need email invites for non-registered users, or is "invite existing accounts only" acceptable for v1? *(Currently: acceptable, documented as a known limitation.)*
- Is a single global board list sufficient, or should boards be groupable into workspaces? *(Currently: out of scope for v1.)*
