# LifeOS Web UI

Remix-based frontend for LifeOS. This is the main web application that users interact with.

## Architecture

```
app/
├── routes/                  # File-based routing (Remix conventions)
│   ├── app/
│   │   ├── workspace/       # Main app features (46 routes)
│   │   │   ├── todos.tsx    # Todo tasks
│   │   │   ├── habits.tsx   # Habit tracking
│   │   │   ├── calendar.tsx # Calendar view
│   │   │   ├── metrics.tsx  # Metrics tracking
│   │   │   ├── journals.tsx # Journal entries
│   │   │   ├── prm/         # Personal relationship manager
│   │   │   ├── big-plans.tsx
│   │   │   ├── chores.tsx
│   │   │   ├── life-plan.tsx
│   │   │   ├── smart-lists.tsx
│   │   │   ├── time-plans.tsx
│   │   │   ├── vacations.tsx
│   │   │   ├── working-mem.tsx
│   │   │   └── ...
│   │   ├── lifecycle/       # Auth flows (login, signup, etc.)
│   │   └── pick-server/     # Server selection
│   ├── frontdoor.tsx        # Landing page
│   ├── healthz.tsx          # Health check endpoint
│   └── release-manifest.tsx # Release info
├── logic/                   # Business logic utilities
│   ├── config.server.ts     # Server-side config
│   ├── config.ts            # Shared config
│   ├── intent.ts            # Intent handling
│   └── navigation.ts        # Navigation helpers
├── rendering/               # UI rendering helpers
├── styles/                  # CSS/styling
├── api-clients.server.ts    # Server-side API client setup
├── sessions.ts              # Session management (cookie-based)
├── root.tsx                 # Root layout
├── entry.client.tsx         # Client entry point
└── entry.server.tsx         # Server entry point
```

## Development

Start the dev server with hot reload:

```bash
mise run run:web --instance dev
```

The dev server runs on `http://localhost:3000` by default.

## Key Patterns

### Routes

Follow Remix file-based routing. Nested routes in `app/workspace/` map to feature pages.

### API Calls

Server-side API calls use the client configured in `api-clients.server.ts`. Client-side data fetching uses Remix loaders and actions.

### Authentication

Session-based auth managed in `sessions.ts`:
- Cookie-based sessions (30-day expiry)
- Auth token stored in session cookie
- Redirects to login if session expires

### State Management

- Remix loaders fetch data before rendering
- Remix actions handle form submissions
- React hooks for local component state

## Testing

### Unit Tests

```bash
cd src/webui
npx vitest
```

### Type Checking

```bash
cd src/webui
npx tsc
```

Note: There is a known TypeScript error in `src/core/jupiter/core/infra/component/use-big-screen.ts` — the Remix dev server still works fine despite this.

### Integration Tests

See [itests/README.md](../../itests/README.md) for end-to-end testing with Playwright.

## Building

```bash
cd src/webui
npx remix build
```

Output goes to `build/` directory.

## Configuration

- `Config.project` — Service-specific configuration
- `remix.config.js` — Remix build configuration
- `tsconfig.json` — TypeScript configuration
