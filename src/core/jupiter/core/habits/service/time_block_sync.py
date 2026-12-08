"""Keep a habit's calendar blocks in line with its default time block."""

from jupiter.core.archival_reason import JupiterArchivalReason
from jupiter.core.common.sub.time_events.domain import TimeEventDomain
from jupiter.core.common.sub.time_events.sub.in_day_block.root import (
    TimeEventInDayBlock,
)
from jupiter.core.habits.collection import HabitCollection
from jupiter.core.habits.root import Habit
from jupiter.core.habits.time_block import HabitTimeBlock
from jupiter.core.named_entity_tag import NamedEntityTag
from jupiter.framework.base.adate import ADate
from jupiter.framework.base.entity_link import EntityLink
from jupiter.framework.context import DomainContext
from jupiter.framework.storage.repository import DomainUnitOfWork
from jupiter.framework.update_action import UpdateAction


class HabitTimeBlockSyncService:
    """Generates, moves and retires a habit's future calendar blocks.

    Rules:
    - Only blocks dated today or later are touched; the past is a record.
    - A block is "untouched" if it still sits at the previous default slot
      (same start time and duration). Blocks the user moved are left alone.
    - Missing dates in the horizon get a fresh block at the default slot.
    """

    async def sync(
        self,
        ctx: DomainContext,
        uow: DomainUnitOfWork,
        habit: Habit,
        today: ADate,
        previous_time_block: HabitTimeBlock | None,
    ) -> None:
        """Sync the habit's future blocks.

        ``previous_time_block`` is the default slot before this change (pass the
        current one when only filling gaps, e.g. from the hourly generator).
        """
        # Use the habit's own workspace: with sharing, it may not be the caller's.
        habit_collection = await uow.get_for(HabitCollection).load_by_id(
            habit.habit_collection.ref_id
        )
        time_event_domain = await uow.get_for(TimeEventDomain).load_by_parent(
            habit_collection.workspace.ref_id
        )
        all_blocks = await uow.get_for(TimeEventInDayBlock).find_all_generic(
            parent_ref_id=time_event_domain.ref_id,
            allow_archived=False,
            owner=EntityLink.std(NamedEntityTag.HABIT.value, habit.ref_id),
        )
        future_blocks = [b for b in all_blocks if not b.start_date < today]

        def is_untouched(block: TimeEventInDayBlock) -> bool:
            return previous_time_block is not None and previous_time_block.same_slot_as(
                block.start_time_in_day, block.duration_mins
            )

        target = habit.time_block
        if target is None or habit.suspended or habit.archived:
            for block in future_blocks:
                if is_untouched(block):
                    await self._archive(ctx, uow, block)
            return

        covered_dates: set[ADate] = set()
        for block in future_blocks:
            if not is_untouched(block):
                covered_dates.add(block.start_date)
                continue
            if not target.applies_on(block.start_date):
                await self._archive(ctx, uow, block)
                continue
            if not target.same_slot_as(block.start_time_in_day, block.duration_mins):
                block = block.update(
                    ctx,
                    start_date=UpdateAction.do_nothing(),
                    start_time_in_day=UpdateAction.change_to(target.start_time_in_day),
                    duration_mins=UpdateAction.change_to(target.duration_mins),
                )
                await uow.get_for(TimeEventInDayBlock).save(block)
            covered_dates.add(block.start_date)

        for date in target.dates_in_horizon(today):
            if date in covered_dates:
                continue
            new_block = TimeEventInDayBlock.new_time_event_for_habit(
                ctx,
                time_event_domain_ref_id=time_event_domain.ref_id,
                habit_ref_id=habit.ref_id,
                start_date=date,
                start_time_in_day=target.start_time_in_day,
                duration_mins=target.duration_mins,
            )
            await uow.get_for(TimeEventInDayBlock).create(new_block)

    async def _archive(
        self, ctx: DomainContext, uow: DomainUnitOfWork, block: TimeEventInDayBlock
    ) -> None:
        block = block.mark_archived(ctx, JupiterArchivalReason.SYNC)
        await uow.get_for(TimeEventInDayBlock).save(block)
