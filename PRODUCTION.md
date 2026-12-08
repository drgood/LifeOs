# Production Configuration Guide

## Overview

LifeOS uses a **backend blend** pattern (ADR 0008) where a single `Config.global` file controls which infrastructure implementations are used across all services.

## Config Files

| File | Location | Purpose |
|------|----------|---------|
| `Config.global` | `src/` | Backend blend flags (auth, storage, search, etc.) |
| `Config.project` | `src/<service>/` | Service-specific config (ports, URLs, etc.) |
| `Config.project.secret` | `src/<service>/` | Service secrets (API keys, DSNs) - gitignored |
| `Config.secrets` | `secrets/` | Shared secrets - gitignored |
| `Config.infra` | `infra/` | Infrastructure settings |

## Backend Blend Variables (ADR 0008)

Set these in `src/Config.global`:

| Variable | Values | Description |
|----------|--------|-------------|
| `AUTH_PROVIDER` | `local`, `local-google-apple` | Authentication backend |
| `EMAIL_VERIFICATION_STRATEGY` | `none`, `verify` | Whether users must verify email |
| `TELEMETRY` | `sentry`, `local` | Telemetry sink |
| `CRM` | `wix`, `noop` | CRM integration |
| `WEBAPI_STORAGE_ENGINE` | `sqlite`, `postgres`, `remote-postgres` | Database engine |
| `WEBAPI_SEARCH` | `sql`, `algolia` | Search backend |
| `WEBAPI_EMAIL_SENDER` | `noop`, `resend` | Email sender |

## Universe Configurations

### Local Development (`UNIVERSE=dev`)

```env
UNIVERSE=dev
ENV=local
AUTH_PROVIDER=local
EMAIL_VERIFICATION_STRATEGY=none
TELEMETRY=local
CRM=noop
WEBAPI_STORAGE_ENGINE=sqlite
WEBAPI_SEARCH=sql
WEBAPI_EMAIL_SENDER=noop
```

### Production LifeOS (`UNIVERSE=lifeos`)

```env
UNIVERSE=lifeos
ENV=production
AUTH_PROVIDER=local-google-apple
EMAIL_VERIFICATION_STRATEGY=verify
TELEMETRY=sentry
CRM=wix
WEBAPI_STORAGE_ENGINE=postgres
WEBAPI_SEARCH=algolia
WEBAPI_EMAIL_SENDER=resend
```

## Required Secrets

### `secrets/Config.secrets`

Empty for local dev. For production:

```env
# Google OAuth (if AUTH_PROVIDER=local-google-apple)
GOOGLE_OAUTH_CLIENT_ID=...
GOOGLE_OAUTH_CLIENT_SECRET=...

# Apple Sign In (if AUTH_PROVIDER=local-google-apple)
APPLE_TEAM_ID=...
APPLE_KEY_ID=...
APPLE_PRIVATE_KEY_PATH=...

# Sentry (if TELEMETRY=sentry)
SENTRY_DSN=...

# Resend (if WEBAPI_EMAIL_SENDER=resend)
RESEND_API_KEY=...

# Algolia (if WEBAPI_SEARCH=algolia)
ALGOLIA_APP_ID=...
ALGOLIA_API_KEY=...

# Wix CRM (if CRM=wix)
WIX_API_KEY=...
```

### `src/webapi/srv/Config.project.secret`

For WebAPI service-specific secrets:

```env
# Database (if WEBAPI_STORAGE_ENGINE=postgres or remote-postgres)
DATABASE_URL=postgresql://user:pass@host:port/dbname
```

## Environment Variables

### Required for All Services

| Variable | Description |
|----------|-------------|
| `PUBLIC_NAME` | Display name (default: LifeOS) |
| `DESCRIPTION` | App description |
| `UNIVERSE` | Universe (dev, lifeos, etc.) |
| `ENV` | Environment (local, production) |
| `INSTANCE` | Instance identifier |
| `VERSION` | App version |

### Service-Specific

Each service (`src/<service>/Config.project`) defines:
- `PORT` - HTTP port
- `HOST` - Bind address
- Service URLs for inter-service communication

## Deployment on Render

1. Set `UNIVERSE=lifeos` and `ENV=production`
2. Configure all blend variables for production use
3. Add secrets via Render's environment variable UI
4. Database: Use Render PostgreSQL or external `DATABASE_URL`
5. The `INSTANCE` variable is auto-generated from `RENDER_GIT_BRANCH`

## Local Development

1. Run `mise run install` - creates `secrets/Config.secrets` if missing
2. Default `Config.global` uses local-first settings (SQLite, no auth, etc.)
3. No external services required for basic development
4. Run `mise run run:srv --instance dev` to start all services
