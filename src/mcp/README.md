# MCP Server

An MCP (Model Context Protocol) server for LifeOS. Provides AI assistants with structured access to LifeOS data and operations.

## What is MCP?

Model Context Protocol is a standard for AI assistants to interact with external tools and data sources. This server exposes LifeOS functionality as MCP tools, allowing AI models to query and manipulate life planning data.

## Running Locally

The MCP server depends on the WebAPI backend. Start WebAPI first:

```bash
# From project root
mise run run:srv --instance dev   # Start WebAPI
mise run run:web --instance dev   # Start MCP server
```

Or run the MCP server directly:

```bash
cd src/mcp
python -m jupiter.mcp.main
```

## Architecture

```
jupiter/mcp/
├── __init__.py         # Package init
├── config.py           # MCP server configuration
├── headers.py          # Request header handling
├── jupiter.py          # MCP protocol implementation
└── webapi_client.py    # WebAPI client integration
```

The MCP server acts as a bridge between AI assistants and the WebAPI backend. It translates MCP protocol requests into WebAPI calls.

## Configuration

Configuration is in `Config.project`. Key settings:

- **WebAPI connection:** How the MCP server connects to the WebAPI backend
- **Authentication:** How user credentials are passed through
- **Feature flags:** Which MCP tools are enabled

## Testing

### Unit Tests

```bash
cd src/mcp
pytest
```

### Integration Tests

Integration tests require all services running. See [itests/README.md](../../itests/README.md) for setup instructions.

```bash
# From project root, with services running
cd itests
pytest api/  # Runs API tests that exercise MCP indirectly
```

## Development

When adding new MCP tools:

1. Add the tool definition in `jupiter/mcp/jupiter.py`
2. Add corresponding WebAPI client calls in `jupiter/mcp/webapi_client.py`
3. Update `Config.project` if new configuration is needed
4. Add unit tests in `tests/`
5. Run `mise run check` to verify
