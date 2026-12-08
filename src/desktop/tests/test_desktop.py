"""Tests for the Desktop application configuration."""

import json
from pathlib import Path


def test_package_json_exists() -> None:
    """Test that package.json exists in the desktop directory."""
    package_path = Path(__file__).parent.parent / "package.json"
    assert package_path.exists(), "package.json not found in desktop directory"


def test_package_json_has_required_fields() -> None:
    """Test that package.json has required fields."""
    package_path = Path(__file__).parent.parent / "package.json"
    with open(package_path) as f:
        data = json.load(f)

    assert "name" in data, "package.json missing 'name' field"
    assert "version" in data, "package.json missing 'version' field"
    assert "description" in data, "package.json missing 'description' field"
    assert data["name"] == "@jupiter/desktop"


def test_config_project_exists() -> None:
    """Test that Config.project exists."""
    config_path = Path(__file__).parent.parent / "Config.project"
    assert config_path.exists(), "Config.project not found"


def test_main_js_exists() -> None:
    """Test that main.js entry point exists."""
    main_path = Path(__file__).parent.parent / "main.js"
    assert main_path.exists(), "main.js not found"
