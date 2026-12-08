"""Test configuration for MCP tests."""

import sys
from pathlib import Path

# Add src/mcp to Python path so jupiter.mcp is importable
_mcp_src = str(Path(__file__).parent.parent)
if _mcp_src not in sys.path:
    sys.path.insert(0, _mcp_src)
