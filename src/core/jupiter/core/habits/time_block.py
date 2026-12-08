"""The default time block for a habit, used to auto-schedule it on the calendar."""

from typing import Final

from jupiter.core.common.sub.time_events.sub.in_day_block.root import (
    MIN_DURATION_MINS,
)
from jupiter.core.common.time_in_day import TimeInDay
from jupiter.framework.base.adate import ADate
from jupiter.framework.errors import InputValidationError
from jupiter.framework.value import CompositeValue, value

MAX_HABIT_TIME_BLOCK_DURATION_MINS: Final[int] = 12 * 60

# How many days ahead (including today) calendar blocks get generated.
HABIT_TIME_BLOCK_HORIZON_DAYS: Final[int] = 14


@value
class HabitTimeBlock(CompositeValue):
    """When a habit should appear on the calendar each day it applies.

    ``days_of_week`` uses ISO numbering (1 = Monday ... 7 = Sunday). ``None``
    means every day.
    """

    start_time_in_day: TimeInDay
    duration_mins: int
    days_of_week: list[int] | None

    def _validate(self) -> None:
        if self.duration_mins < MIN_DURATION_MINS:
            raise InputValidationError(
                f"Duration must be at least {MIN_DURATION_MINS} minutes."
            )
        if self.duration_mins > MAX_HABIT_TIME_BLOCK_DURATION_MINS:
            raise InputValidationError(
                f"Duration must be at most {MAX_HABIT_TIME_BLOCK_DURATION_MINS // 60} hours."
            )
        if self.days_of_week is not None:
            if len(self.days_of_week) == 0:
                raise InputValidationError(
                    "Pick at least one day of the week, or leave days unset for every day."
                )
            for day in self.days_of_week:
                if day < 1 or day > 7:
                    raise InputValidationError(
                        f"Invalid day of week {day}; use 1 (Monday) to 7 (Sunday)."
                    )
            if len(set(self.days_of_week)) != len(self.days_of_week):
                raise InputValidationError("Days of week must not repeat.")

    def applies_on(self, date: ADate) -> bool:
        """Whether a block should be placed on this date."""
        if self.days_of_week is None:
            return True
        return date.the_date.isoweekday() in self.days_of_week

    def dates_in_horizon(self, today: ADate) -> list[ADate]:
        """The dates from today within the generation horizon that get a block."""
        return [
            d
            for d in (today.add_days(i) for i in range(HABIT_TIME_BLOCK_HORIZON_DAYS))
            if self.applies_on(d)
        ]

    def same_slot_as(self, start_time_in_day: TimeInDay, duration_mins: int) -> bool:
        """Whether an existing block is still at this default slot (i.e. untouched)."""
        return (
            self.start_time_in_day == start_time_in_day
            and self.duration_mins == duration_mins
        )
