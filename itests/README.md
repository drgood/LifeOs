# Integration Tests

End-to-end integration tests for LifeOS services using Playwright and pytest.

## Prerequisites

All services must be running locally before executing integration tests:

```bash
mise run run:srv --instance dev
mise run run:web --instance dev
```

Wait for services to start, then verify with `npx pm2 status`.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `WEBUI_URL` | WebUI server URL | `http://localhost:3000` |
| `WEBAPI_URL` | WebAPI server URL | `http://localhost:8000` |
| `API_URL` | REST API server URL | `http://localhost:8001` |
| `MCP_URL` | MCP server URL | `http://localhost:8002` |
| `DOCS_URL` | Docs server URL | `http://localhost:8003` |

All variables are required. Tests will fail if any are missing.

## Running Tests

```bash
# Set environment variables
export WEBUI_URL=http://localhost:3000
export WEBAPI_URL=http://localhost:8000
export API_URL=http://localhost:8001
export MCP_URL=http://localhost:8002
export DOCS_URL=http://localhost:8003

# Run all integration tests
cd itests
pytest

# Run specific test file
pytest api/todos.test.py

# Run with verbose output
pytest -v

# Run with HTML report
pytest --html=pytest_html_report.html
```

## Test Structure

```
itests/
├── api/                    # API integration tests
│   ├── conftest.py         # API-specific fixtures
│   ├── common/             # Shared test utilities
│   ├── big_plans.test.py   # Big plan feature tests
│   ├── chores.test.py      # Chore feature tests
│   ├── habits.test.py      # Habit feature tests
│   ├── journals.test.py    # Journal feature tests
│   ├── metrics.test.py     # Metrics feature tests
│   ├── prm.test.py         # Personal relationship manager tests
│   ├── schedule.test.py    # Schedule feature tests
│   ├── search.test.py      # Search feature tests
│   ├── smart_lists.test.py # Smart lists feature tests
│   ├── time_plans.test.py  # Time plan feature tests
│   ├── todos.test.py       # Todo feature tests
│   ├── vacations.test.py   # Vacation feature tests
│   └── working_mem.test.py # Working memory feature tests
├── webui/                  # WebUI integration tests
│   ├── entities/           # Entity-related UI tests
│   └── lifecycle/          # User lifecycle tests
├── conftest.py             # Global fixtures (URL config, test users)
├── helpers.py              # Shared helper functions
└── connections/            # Connection test utilities
```

## Adding New Tests

1. Create a new file in `itests/api/` or `itests/webui/` following the naming pattern `*.test.py`
2. Use the `logged_in_client` fixture for authenticated API requests
3. Use `new_random_user` fixture for test user creation
4. Import from `jupiter_webapi_client` for API client methods

Example:

```python
"""Tests for the API for my new feature."""

import pytest
from jupiter_webapi_client.client import AuthenticatedClient
from jupiter_webapi_client.api.my_feature.my_action import sync_detailed as my_action_sync
from jupiter_webapi_client.models.my_feature.my_args import MyArgs


@pytest.fixture(autouse=True, scope="module")
def _enable_my_feature(logged_in_client: AuthenticatedClient) -> Iterator[None]:
    # Enable the feature for this test module
    try:
        yield
    finally:
        pass


def test_my_feature_basic(
    logged_in_client: AuthenticatedClient,
    new_random_user: TestUser,
) -> None:
    """Test basic my feature functionality."""
    result = my_action_sync(
        client=logged_in_client,
        body=MyArgs(...),
    )
    assert result.status_code == 200
```

## Key Fixtures

| Fixture | Scope | Description |
|---------|-------|-------------|
| `webui_url` | session | WebUI URL from `WEBUI_URL` env var |
| `webapi_url` | session | WebAPI URL from `WEBAPI_URL` env var |
| `api_url` | session | API URL from `API_URL` env var |
| `mcp_url` | session | MCP URL from `MCP_URL` env var |
| `docs_url` | session | Docs URL from `DOCS_URL` env var |
| `new_random_user` | function | Creates a fresh test user with random email |
| `logged_in_client` | function | Pre-authenticated API client |

## Debugging Failed Tests

1. Check service logs: `tail .build-cache/run/dev/<service>.log`
2. Verify services are running: `npx pm2 status`
3. Run a single test with verbose output: `pytest -v api/todos.test.py::test_name`
4. Check the HTML report: `pytest --html=pytest_html_report.html`
