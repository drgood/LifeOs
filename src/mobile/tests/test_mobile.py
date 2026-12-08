"""Tests for the Mobile application configuration."""

import json
from pathlib import Path


def test_package_json_exists() -> None:
    """Test that package.json exists in the mobile directory."""
    package_path = Path(__file__).parent.parent / "package.json"
    assert package_path.exists(), "package.json not found in mobile directory"


def test_package_json_has_required_fields() -> None:
    """Test that package.json has required fields."""
    package_path = Path(__file__).parent.parent / "package.json"
    with open(package_path) as f:
        data = json.load(f)

    assert "name" in data, "package.json missing 'name' field"
    assert "version" in data, "package.json missing 'version' field"
    assert "description" in data, "package.json missing 'description' field"
    assert data["name"] == "@jupiter/mobile"


def test_config_project_exists() -> None:
    """Test that Config.project exists."""
    config_path = Path(__file__).parent.parent / "Config.project"
    assert config_path.exists(), "Config.project not found"


def test_capacitor_config_exists() -> None:
    """Test that capacitor.config.ts exists."""
    capacitor_path = Path(__file__).parent.parent / "capacitor.config.ts"
    assert capacitor_path.exists(), "capacitor.config.ts not found"
