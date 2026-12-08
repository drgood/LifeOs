# Contributing to LifeOS

Thank you for your interest in contributing to LifeOS! This guide will help you get set up and productive.

## Prerequisites

- [mise](https://mise.jdx.dev/) — tool/version manager (installs all required runtimes)
- Git

That's it. Mise will install the correct versions of Python, Node, pnpm, and uv automatically.

## Setup

1. Clone the repo:
   ```bash
   git clone https://github.com/drgood/LifeOs.git
   cd LifeOs
   ```

2. Activate mise in your shell:
   ```bash
   eval "$(~/.local/bin/mise activate bash)"
   ```

3. Install all dependencies:
   ```bash
   mise run install
   mise run prepare
   ```

4. Create the secrets file (required to run services, can be empty for local dev):
   ```bash
   mkdir -p secrets && touch secrets/Config.secrets
   ```

## Running Services

Start all backend services (WebAPI, API, MCP):
```bash
mise run run:srv --instance dev
```

Start frontend services (WebUI, Published):
```bash
mise run run:web --instance dev
```

Check service status:
```bash
npx pm2 status
```

View logs:
```bash
tail .build-cache/run/dev/<service>.log
```

## Development Workflow

1. Create a feature branch from `develop`:
   ```bash
   git checkout develop
   git pull
   git checkout -b feature/your-feature
   ```

2. Make changes, then run checks:
   ```bash
   mise run check
   ```

3. Auto-fix lint issues:
   ```bash
   mise run lint:fix
   ```

4. After changing core domain models, regenerate client code:
   ```bash
   mise run generate-client-code
   ```

5. Add a database migration:
   ```bash
   mise run add-migration "Description of your schema change"
   ```

## Testing

- **Unit tests:** `mise run test`
- **Full check (lint + typecheck + tests):** `mise run check`
- **Integration tests:** see [itests/README.md](itests/README.md)

## Code Conventions

### Backend (Python/FastAPI)

Each domain module in `src/core/jupiter/core/` follows this structure:
```
domain/
├── api.py          # FastAPI route definitions
├── model.py        # Domain models (Pydantic)
├── use_case.py     # Business logic
├── repository.py   # Data access
└── ...
```

### Frontend (TypeScript/Remix)

- Routes use Remix file-based routing in `src/webui/app/routes/`
- Server-side logic uses `.server.ts` suffix
- API clients are configured in `api-clients.server.ts`

### General Rules

- Read relevant [ADRs](docs/adrs/) before making architectural changes
- Never edit generated code in `gen/` — use `mise run generate-client-code`
- Never commit `secrets/Config.secrets` — it's gitignored
- Follow existing patterns in the codebase

## Architecture Decision Records (ADRs)

Before making significant changes, check `docs/adrs/` for existing decisions. Key ADRs:

| ADR | Topic |
|-----|-------|
| 0002 | Dev environment and mise tasks |
| 0004 | API and MCP architecture |
| 0008 | Backend blend via Config.global |
| 0012 | Windows dev environment |

If your change contradicts an existing ADR, either update the ADR or create a new one that supersedes it.

## Pull Requests

1. Push your branch and create a PR against `develop`
2. Ensure `mise run check` passes
3. Wait for CI status checks (GitHub Actions)
4. Request review from maintainers

## Release Process

See [docs/do-a-release.md](docs/do-a-release.md) for the release workflow.

## Getting Help

- Check existing documentation in `docs/`
- Review ADRs in `docs/adrs/`
- Look at service-specific READMEs in `src/*/README.md`
