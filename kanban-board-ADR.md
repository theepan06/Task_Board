# Architecture Decision Records: Team Kanban Board

Each entry: the decision, the date, the alternatives considered, and the honest tradeoff — not just the upside.

---

## ADR-001: PostgreSQL over MySQL

**Date:** Aug 1, 2026
**Decision:** Use PostgreSQL as the database, not MySQL.

**Context:** Original scope specified MySQL. Render (the chosen free host) offers a native managed Postgres instance on its free tier but not a managed MySQL instance.

**Alternatives considered:**
- Keep MySQL, use a third-party free tier (Aiven, Railway) alongside Render for the app. Rejected — adds a second vendor, a second set of credentials, and a second point of failure for a one-day build with no corresponding benefit.
- Switch to Postgres. Chosen.

**Tradeoff, stated honestly:** if MySQL specifically was a requirement (e.g. a job posting names it explicitly), this decision works against that goal. This is a case of the hosting constraint driving the tech choice, not the other way around. That's a reasonable call for a portfolio piece optimized for "ship it in a day," but it's worth knowing that's the reason, not "Postgres is objectively better here" — for this project's actual needs, either database would have worked fine technically.

---

## ADR-002: JWT (stateless) over server-side sessions

**Date:** Aug 1, 2026
**Decision:** Stateless JWT auth, no session store.

**Alternatives considered:**
- Server-side sessions (Spring Session + a store). Rejected for added infra (needs Redis or a sessions table) with no real benefit at this scale.

**Tradeoff, stated honestly:** JWTs can't be revoked before expiry without extra infrastructure (a blocklist). If a token leaks, it's valid until it naturally expires (24h). For a portfolio demo this is a non-issue; for a real product handling real user data, this is a genuine limitation, not a nitpick.

---

## ADR-003: Flat boards, no Workspace grouping layer

**Date:** Aug 1, 2026
**Decision:** Boards belong directly to users/members; no Workspace entity groups multiple boards.

**Context:** Raised explicitly as an open question during scoping.

**Tradeoff, stated honestly:** this is a scope cut for time, not a claim that flat boards are the better long-term model. Real products (Trello, Jira) add this grouping layer because users with more than ~5-10 boards want it. If this project's board count ever grows past a handful, the flat list will start to feel unorganized. Documented here so it's a known, chosen limitation rather than something discovered by surprise later.

---

## ADR-004: No role-based permissions on board membership

**Date:** Aug 1, 2026
**Decision:** All board members have equal edit rights; no owner/editor/viewer distinction beyond who owns the board record.

**Tradeoff, stated honestly:** every board member (including invitees) has equal edit rights — no owner/editor/viewer distinction. What *is* now enforced: only members of a board can view or act on it at all (see TDD §4 — `BoardAccessGuard` checks membership on every board-scoped endpoint, board deletion is owner-only). So the honest resume claim is "supports shared board membership with access control," not "supports granular role-based permissions" — the latter still doesn't exist.

---

## ADR-005: No WebSockets — poll-on-action instead of real-time sync

**Date:** Aug 1, 2026
**Decision:** After any mutation (create/move/delete), the frontend refetches the whole board via REST rather than maintaining a live socket connection.

**Alternatives considered:**
- STOMP over WebSocket with Spring's messaging support. Rejected for time — meaningfully more backend and frontend code for a feature that isn't in the PRD's v1 scope.

**Tradeoff, stated honestly:** this is the single biggest gap between this project and what "real-time collaboration" implies in the project's own pitch. If you demo this with two browser windows side by side and expect to see live updates, you won't — you'll need to refresh. Worth deciding in advance whether to demo single-user (where this gap is invisible) or be upfront about it if demoing multi-user.
