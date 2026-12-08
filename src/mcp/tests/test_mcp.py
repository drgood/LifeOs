"""Tests for the MCP server."""

from unittest.mock import MagicMock

import pytest
from jupiter.core.app import AppDistribution, AppPlatform, AppShell
from jupiter.core.config import JupiterGlobalProperties
from jupiter.mcp.headers import (
    ENV_HEADER,
    FRONTDOOR_HEADER,
    HOSTING_HEADER,
    INSTANCE_HEADER,
    TRACE_ID_HEADER,
    UNIVERSE_HEADER,
    VERSION_HEADER,
    build_frontdoor_header,
    build_response_headers,
)


@pytest.fixture()
def mock_global_properties() -> JupiterGlobalProperties:
    """Create mock global properties for testing."""
    props = MagicMock(spec=JupiterGlobalProperties)
    props.universe = MagicMock()
    props.universe.hosting = MagicMock()
    props.universe.hosting.value = "local"
    props.env = MagicMock()
    props.env.value = "dev"
    props.instance = "test-instance"
    props.version = "1.2.3"
    return props


class TestBuildResponseHeaders:
    """Tests for build_response_headers function."""

    def test_builds_all_required_headers(
        self, mock_global_properties: JupiterGlobalProperties
    ) -> None:
        """Test that all standard headers are included."""
        headers = build_response_headers(mock_global_properties)

        assert UNIVERSE_HEADER in headers
        assert ENV_HEADER in headers
        assert INSTANCE_HEADER in headers
        assert HOSTING_HEADER in headers
        assert VERSION_HEADER in headers

    def test_header_values_match_properties(
        self, mock_global_properties: JupiterGlobalProperties
    ) -> None:
        """Test that header values match the global properties."""
        headers = build_response_headers(mock_global_properties)

        assert headers[ENV_HEADER] == "dev"
        assert headers[INSTANCE_HEADER] == "test-instance"
        assert headers[VERSION_HEADER] == "1.2.3"

    def test_returns_dict(self, mock_global_properties: JupiterGlobalProperties) -> None:
        """Test that the function returns a dictionary."""
        headers = build_response_headers(mock_global_properties)
        assert isinstance(headers, dict)


class TestBuildFrontdoorHeader:
    """Tests for build_frontdoor_header function."""

    def test_builds_frontdoor_header_value(
        self, mock_global_properties: JupiterGlobalProperties
    ) -> None:
        """Test that the frontdoor header value is correctly formatted."""
        header_value = build_frontdoor_header(mock_global_properties)

        # Should contain version
        assert "1.2.3" in header_value
        # Should contain MCP shell
        assert AppShell.MCP.value in header_value
        # Should contain MCP platform
        assert AppPlatform.MCP.value in header_value
        # Should contain MCP distribution
        assert AppDistribution.MCP.value in header_value

    def test_frontdoor_header_format(
        self, mock_global_properties: JupiterGlobalProperties
    ) -> None:
        """Test that the frontdoor header follows the expected format."""
        header_value = build_frontdoor_header(mock_global_properties)

        # Format should be version:shell:platform:distribution
        parts = header_value.split(":")
        assert len(parts) == 4
        assert parts[0] == "1.2.3"


class TestHeaderConstants:
    """Tests for header constants."""

    def test_header_names_are_strings(self) -> None:
        """Test that all header constants are strings."""
        assert isinstance(UNIVERSE_HEADER, str)
        assert isinstance(ENV_HEADER, str)
        assert isinstance(INSTANCE_HEADER, str)
        assert isinstance(HOSTING_HEADER, str)
        assert isinstance(VERSION_HEADER, str)
        assert isinstance(FRONTDOOR_HEADER, str)
        assert isinstance(TRACE_ID_HEADER, str)

    def test_header_names_start_with_x_jupiter(self) -> None:
        """Test that all header names follow the X-Jupiter convention."""
        assert UNIVERSE_HEADER.startswith("X-Jupiter-")
        assert ENV_HEADER.startswith("X-Jupiter-")
        assert INSTANCE_HEADER.startswith("X-Jupiter-")
        assert HOSTING_HEADER.startswith("X-Jupiter-")
        assert VERSION_HEADER.startswith("X-Jupiter-")
        assert FRONTDOOR_HEADER.startswith("X-Jupiter-")
        assert TRACE_ID_HEADER.startswith("X-Jupiter-")
