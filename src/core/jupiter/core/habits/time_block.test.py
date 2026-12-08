"""Tests for the habit time block."""

import pytest
from jupiter.core.common.time_in_day import TimeInDay
from jupiter.core.habits.time_block import (
    HABIT_TIME_BLOCK_HORIZON_DAYS,
    HabitTimeBlock,
)
from jupiter.framework.base.adate import ADate
from jupiter.framework.errors import InputValidationError

# 2026-12-08 is a Tuesday.
TUESDAY = ADate.from_str("2026-12-08")
AT_1515 = TimeInDay.from_parts(15, 15)


def _block(days: list[int] | None = None, duration: int = 60) -> HabitTimeBlock:
    return HabitTimeBlock(
        start_time_in_day=AT_1515, duration_mins=duration, days_of_week=days
    )


def test_every_day_fills_whole_horizon() -> None:
    dates = _block().dates_in_horizon(TUESDAY)
    assert len(dates) == HABIT_TIME_BLOCK_HORIZON_DAYS
    assert dates[0] == TUESDAY
    assert dates[-1] == TUESDAY.add_days(HABIT_TIME_BLOCK_HORIZON_DAYS - 1)


def test_weekdays_filter_dates() -> None:
    dates = _block(days=[1, 2, 3, 4]).dates_in_horizon(TUESDAY)
    assert [str(d) for d in dates] == [
        "2026-12-08",
        "2026-12-09",
        "2026-12-10",
        "2026-12-14",
        "2026-12-15",
        "2026-12-16",
        "2026-12-17",
        "2026-12-21",
    ]


def test_applies_on_uses_iso_weekdays() -> None:
    sunday_only = _block(days=[7])
    assert sunday_only.applies_on(ADate.from_str("2026-12-13"))
    assert not sunday_only.applies_on(TUESDAY)


def test_same_slot_as() -> None:
    block = _block()
    assert block.same_slot_as(AT_1515, 60)
    assert not block.same_slot_as(AT_1515, 45)
    assert not block.same_slot_as(TimeInDay.from_parts(15, 30), 60)


@pytest.mark.parametrize(
    ("days", "duration"),
    [
        ([], 60),
        ([0], 60),
        ([8], 60),
        ([1, 1], 60),
        (None, 0),
        (None, 12 * 60 + 1),
    ],
)
def test_invalid_time_blocks_rejected(days: list[int] | None, duration: int) -> None:
    with pytest.raises(InputValidationError):
        _block(days=days, duration=duration)
