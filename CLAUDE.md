# CLAUDE.md — LifeOS (Jupiter) Project Instructions

This file provides context for working with the LifeOS codebase. LifeOS is a life planning tool with goals management, task tracking, habit building, chores, lists, metrics, a personal relationship manager (PRM), and more.

## Project Overview

| Service | Technology | Description |
|---------|------------|-------------|
| **WebAPI** | Python/FastAPI, SQLite/PostgreSQL | Core backend domain logic |
| **WebUI** | TypeScript/Remix/React | Frontend web application |
| **Published** | TypeScript/Remix/React | Public sharing pages |
| **API** | Python/FastAPI | Programmatic REST API (auth via API keys) |
| **MCP** | Python/FastAPI | Model Context Protocol server |
| **Docs** | Python/MkDocs | Documentation site |
| **CLI** | Python | Command-line interface |
| **Desktop** | Electron | Desktop app wrapper |
| **Mobile** | Capacitor (iOS/Android) | Mobile app wrappers |

**Package name:** `jupiter` (codename)
**Repository:** https://github.com/drgood/LifeOs
**Production:** https://get-thriving.com
**Docs:** https://docs.get-thriving.com

---

## Architecture & Key Conventions

### Monorepo Structure
```
src/
├── core/                 # Core domain logic (shared)
│   └── jupiter/core/    # Domain modules: auth, tasks, habits, calendar, etc.
├── webapi/              # FastAPI backend (embeds core)
├── webui/               # Remix frontend
├── published/           # Public pages
├── api/                 # REST API service
├── mcp/                 # MCP server
├── docs/                # MkDocs documentation
├── cli/                 # CLI application
├── desktop/             # Electron app
��── mobile/              # Capacitor apps
```

### Architecture Decision Records (ADRs)
- **Location:** `docs/adrs/`
- **Read relevant ADRs before making changes** — especially for: configuration, deployment blends, search/CRM indexing, auth, client generation, cross-cutting conventions.
- Key ADRs:
  - `0002` — Dev environment & mise tasks
  - `0004` — API and MCP architecture
  - `0005` — Recording events
  - `0006` — Client-side instant search
  - `0007` — Search entity indexing & backfill
  - `0008` — Backend blend via `Config.global` (critical!)
  - `0009` — Search index method version
  - `0010` — Entity publish mechanism
  - `0011` — Access control & authenticated sharing

### Backend Blend (ADR 0008)
Configuration in `src/Config.global` controls the **backend blend** for all services:
| Variable | Values | Meaning |
|----------|--------|---------|
| `AUTH_PROVIDER` | `local`, `local-google-apple` | Auth backend |
| `EMAIL_VERIFICATION_STRATEGY` | `none`, `verify` | Email verification |
| `TELEMETRY` | `sentry`, `local` | Telemetry sink |
| `CRM` | `wix`, `noop` | CRM integration |
| `WEBAPI_STORAGE_ENGINE` | `sqlite`, `postgres`, `remote-postgres` | Primary DB |
| `WEBAPI_SEARCH` | `sql`, `algolia` | Search backend |
| `WEBAPI_EMAIL_SENDER` | `noop`, `resend` | Email sender |

**LifeOS production:** `local-google-apple`, `verify`, `sentry`, `wix`, `postgres`, `algolia`, `resend`  
**Dev default:** `local`, `none`, `local`, `noop`, `sqlite`, `sql`, `noop`

---

## Tooling & Workflow

### mise (Task Runner)
All tasks run via **mise**. Required tools: Python 3.13.0, Node 22.14.0, pnpm, uv.

```bash
# Activate mise in shell
eval "$(~/.local/bin/mise activate bash)"

# Install deps
mise run install
mise run prepare

# Run all services (WebAPI, API, MCP, WebUI, Published, Docs)
mise run run:srv --instance <instance-name>
mise run run:web --instance <instance-name>

# Check status
npx pm2 status
tail .build-cache/run/<instance>/<service>.log
```

### Key mise Tasks
| Task | Description |
|------|-------------|
| `mise run install` | Install all dependencies |
| `mise run prepare` | Build generated code, compile TS |
| `mise run generate-client-code` | Regenerate TS/Python clients from WebAPI OpenAPI spec |
| `mise run add-migration "name"` | Create DB migration scaffold (SQLite + Postgres) |
| `mise run lint:fix` | Auto-fix lint issues |
| `mise run lint:lint` | Lint check |
| `mise run check` | Full check (lint + typecheck + tests) |

### Generated Code
- **Client code:** `gen/ts/webapi-client` (TypeScript), `gen/py/webapi-client` (Python)
- **Only update via:** `mise run generate-client-code` — do not edit manually

### Secrets
- `secrets/` directory is gitignored
- Must contain `Config.secrets` (can be empty) before running services
- Sourced by `tasks/_common.sh`

---

## Development Commands

```bash
# Full development cycle
mise run install && mise run prepare
mise run run:srv --instance dev
mise run run:web --instance dev

# Lint & fix
mise run lint:fix
mise run lint:lint

# Typecheck (TypeScript)
cd src/webui && npx tsc

# Generate client after core model changes
mise run generate-client-code

# Add migration
mise run add-migration "Add user preferences table"

# Run tests
mise run test
```

---

## Important Files & Patterns

### Core Domain Modules (in `src/core/jupiter/core/`)
Each domain follows a consistent pattern:
```
domain/
├── __init__.py
├── api.py              # FastAPI route definitions
├── model.py            # Domain models (Pydantic)
├── use_case.py         # Business logic
├── repository.py       # Data access
��── ...
```

### Configuration
- **Global:** `src/Config.global` — backend blend (ADR 0008)
- **Per-service:** `src/<service>/Config.project`
- **Server runtime:** `src/<service>/srv/Config.project`

### Common Pitfalls
1. **Generated client must compile** — `mise run prepare` handles this
2. **TypeScript error** in `src/core/jupiter/core/infra/component/use-big-screen.ts` — fixed (returns on all code paths); `npx tsc` should be clean
3. **secrets/Config.secrets** must exist before running services
4. **ADR compliance** — don't contradict accepted ADRs without updating/superseding

---

## Testing
- Unit tests: `pytest` (Python), `vitest` (TypeScript)
- Integration tests: `itests/`
- Run: `mise run test`

---

## Deployment
- **Platform:** Render (LifeOS universe)
- **CI/CD:** GitHub Actions (`.github/workflows/`)
- **Release process:** `docs/do-a-release.md`

---

## Quick Reference

| Need to... | Do this |
|------------|---------|
| Start dev environment | `mise run run:srv --instance dev && mise run run:web --instance dev` |
| Change DB schema | `mise run add-migration "description"` then edit generated files |
| Update API client | `mise run generate-client-code` |
| Fix lint issues | `mise run lint:fix` |
| Check types | `cd src/webui && npx tsc` |
| Find ADR for topic | `ls docs/adrs/` then read relevant file |
| View service logs | `tail .build-cache/run/<instance>/<service>.log` |