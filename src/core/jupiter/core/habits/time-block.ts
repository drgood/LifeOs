import type { HabitTimeBlock } from "@jupiter/webapi-client";

/** ISO day-of-week numbers (1 = Monday ... 7 = Sunday) with short labels. */
export const WEEKDAYS: ReadonlyArray<{ iso: number; label: string }> = [
  { iso: 1, label: "Mon" },
  { iso: 2, label: "Tue" },
  { iso: 3, label: "Wed" },
  { iso: 4, label: "Thu" },
  { iso: 5, label: "Fri" },
  { iso: 6, label: "Sat" },
  { iso: 7, label: "Sun" },
];

export const DEFAULT_TIME_BLOCK_START = "09:00";
export const DEFAULT_TIME_BLOCK_DURATION_MINS = 60;

/** The raw form fields the time block editor submits. */
export interface TimeBlockFormFields {
  timeBlockEnabled?: string;
  timeBlockStart?: string;
  timeBlockDuration?: string;
  timeBlockDays?: string;
}

/**
 * Turn the editor's form fields into an API value. Returns null when the
 * habit should not be scheduled on the calendar.
 */
export function timeBlockFromForm(
  form: TimeBlockFormFields,
): HabitTimeBlock | null {
  if (form.timeBlockEnabled !== "on") {
    return null;
  }
  const days = (form.timeBlockDays ?? "")
    .split(",")
    .map((d) => d.trim())
    .filter((d) => d !== "")
    .map((d) => parseInt(d, 10));
  return {
    start_time_in_day: form.timeBlockStart || DEFAULT_TIME_BLOCK_START,
    duration_mins: form.timeBlockDuration
      ? parseInt(form.timeBlockDuration, 10)
      : DEFAULT_TIME_BLOCK_DURATION_MINS,
    // No days selected (or all seven) means every day.
    days_of_week: days.length === 0 || days.length === 7 ? null : days,
  };
}

/** A short human description, e.g. "15:15 · 60 min · Mon–Thu". */
export function describeTimeBlock(timeBlock: HabitTimeBlock): string {
  const days = timeBlock.days_of_week;
  let daysText = "every day";
  if (days && days.length > 0) {
    const sorted = [...days].sort((a, b) => a - b);
    const isRun = sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1);
    const label = (iso: number) =>
      WEEKDAYS.find((w) => w.iso === iso)?.label ?? `${iso}`;
    daysText =
      isRun && sorted.length > 2
        ? `${label(sorted[0])}–${label(sorted[sorted.length - 1])}`
        : sorted.map(label).join(", ");
  }
  return `${timeBlock.start_time_in_day} · ${timeBlock.duration_mins} min · ${daysText}`;
}
