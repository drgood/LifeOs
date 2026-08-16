# agent.md — LifeOS (Jupiter) Agent Instructions

Concise reference for AI agents working on this codebase. See `CLAUDE.md` for full details.

---

## Project Snapshot
- **Name:** jupiter (LifeOS)
- **Type:** Monorepo life planning app
- **Stack:** Python/FastAPI + TypeScript/Remix/React
- **Services:** WebAPI, WebUI, Published, API, MCP, Docs, CLI, Desktop, Mobile

---

## Critical Conventions

### 1. Backend Blend (ADR 0008)
All services read `src/Config.global` for deployment blend:
```python
AUTH_PROVIDER=local|local-google-apple
WEBAPI_STORAGE_ENGINE=sqlite|postgres|remote-postgres
WEBAPI_SEARCH=sql|algolia
TELEMETRY=local|sentry
CRM=noop|wix
EMAIL_VERIFICATION_STRATEGY=none|verify
WEBAPI_EMAIL_SENDER=noop|resend
```
**Never hardcode these choices** — branch on `JupiterGlobalProperties`.

### 2. Generated Code
- Clients in `gen/ts/webapi-client` and `gen/py/webapi-client`
- **Only regenerate via:** `mise run generate-client-code`
- Never edit generated files manually

### 3. ADR Compliance
Check `docs/adrs/` before changing:
- Config/blend → ADR 0008
- Auth/API keys → ADR 0004, 0011
- Search/indexing → ADR 0006, 0007, 0009
- Events → ADR 0005
- Public sharing → ADR 0010

### 4. Domain Module Pattern (`src/core/jupiter/core/<domain>/`)
```
model.py        # Pydantic models
use_case.py     # Business logic
repository.py   # Data access
api.py          # FastAPI routes (if exposed)
```

---

## Common Tasks

| Task | Command |
|------|---------|
| Install deps | `mise run install && mise run prepare` |
| Run services | `mise run run:srv --instance dev` |
| Run frontend | `mise run run:web --instance dev` |
| Fix lint | `mise run lint:fix` |
| Typecheck TS | `cd src/webui && npx tsc` |
| Add migration | `mise run add-migration "name"` |
| Regen client | `mise run generate-client-code` |
| Full check | `mise run check` |

---

## Key Paths
```
src/Config.global              # Backend blend config
src/core/jupiter/core/         # Domain logic
src/webapi/srv/                # WebAPI server entry
src/webui/app/                 # Remix app
src/api/jupiter/               # REST API
src/mcp/jupiter/               # MCP server
tasks/                         # mise task definitions
docs/adrs/                     # Architecture decisions
secrets/Config.secrets         # Required at runtime (gitignored)
```

---

## Gotchas
1. **secrets/Config.secrets must exist** before `mise run run:srv`
2. **Pre-existing TS error** in `use-big-screen.ts` — ignore, dev server works
3. **Generated client must compile** before WebUI builds (`mise run prepare`)
4. **Don't scatter blend logic** — use `Config.global` / `JupiterGlobalProperties`
5. **API keys are user-scoped** (ADR 0004) — not workspace-scoped

---

## Testing
- Python: `pytest` in service dirs
- TypeScript: `vitest` in `src/webui`
- Integration: `itests/`
- Run all: `mise run test`