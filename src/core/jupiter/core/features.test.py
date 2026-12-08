"""Tests for feature flags."""

import pytest

from jupiter.core.features import FeatureControl, UserFeature, WorkspaceFeature
from jupiter.framework.errors import InputValidationError


def test_feature_control_standard_flag() -> None:
    assert FeatureControl.ALWAYS_ON.standard_flag is True
    assert FeatureControl.ALWAYS_OFF_TECH.standard_flag is False
    assert FeatureControl.ALWAYS_OFF_HOSTING.standard_flag is False
    assert FeatureControl.USER.standard_flag is False


def test_feature_control_check_always_on_cannot_disable() -> None:
    with pytest.raises(InputValidationError):
        FeatureControl.ALWAYS_ON.check("x", False)


def test_feature_control_check_always_on_allows_enable() -> None:
    assert FeatureControl.ALWAYS_ON.check("x", True) is True


def test_feature_control_check_always_off_cannot_enable() -> None:
    with pytest.raises(InputValidationError):
        FeatureControl.ALWAYS_OFF_TECH.check("x", True)
    with pytest.raises(InputValidationError):
        FeatureControl.ALWAYS_OFF_HOSTING.check("x", True)


def test_feature_control_check_user_allows_either() -> None:
    assert FeatureControl.USER.check("x", True) is True
    assert FeatureControl.USER.check("x", False) is False


def test_workspace_feature_values_are_stable() -> None:
    # Guard against accidental renames that would break stored data / clients.
    assert WorkspaceFeature.HABITS.value == "habits"
    assert WorkspaceFeature.BIG_PLANS.value == "big-plans"
    assert UserFeature.GAMIFICATION.value == "gamification"