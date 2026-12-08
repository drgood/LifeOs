import type { HabitTimeBlock } from "@jupiter/webapi-client";
import {
  FormControl,
  FormControlLabel,
  InputLabel,
  OutlinedInput,
  Stack,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";

import { FieldError } from "#/core/infra/component/errors";
import {
  DEFAULT_TIME_BLOCK_DURATION_MINS,
  DEFAULT_TIME_BLOCK_START,
  WEEKDAYS,
} from "#/core/habits/time-block";

interface HabitTimeBlockEditorProps {
  inputsEnabled: boolean;
  defaultValue: HabitTimeBlock | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  actionData?: any;
}

/**
 * Lets a daily habit claim a default slot on the calendar. Submits the fields
 * read by `timeBlockFromForm`.
 */
export function HabitTimeBlockEditor(props: HabitTimeBlockEditorProps) {
  const [enabled, setEnabled] = useState(props.defaultValue !== null);
  const [start, setStart] = useState(
    props.defaultValue?.start_time_in_day ?? DEFAULT_TIME_BLOCK_START,
  );
  const [duration, setDuration] = useState(
    `${props.defaultValue?.duration_mins ?? DEFAULT_TIME_BLOCK_DURATION_MINS}`,
  );
  const [days, setDays] = useState<number[]>(
    props.defaultValue?.days_of_week ?? WEEKDAYS.map((w) => w.iso),
  );

  useEffect(() => {
    setEnabled(props.defaultValue !== null);
    setStart(props.defaultValue?.start_time_in_day ?? DEFAULT_TIME_BLOCK_START);
    setDuration(
      `${props.defaultValue?.duration_mins ?? DEFAULT_TIME_BLOCK_DURATION_MINS}`,
    );
    setDays(props.defaultValue?.days_of_week ?? WEEKDAYS.map((w) => w.iso));
  }, [props.defaultValue]);

  return (
    <Stack spacing={1}>
      <FormControlLabel
        control={
          <Switch
            checked={enabled}
            disabled={!props.inputsEnabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
        }
        label="Schedule on calendar"
      />
      <input
        type="hidden"
        name="timeBlockEnabled"
        value={enabled ? "on" : "off"}
      />

      {enabled && (
        <>
          <Stack direction="row" spacing={1}>
            <FormControl sx={{ flexGrow: 1 }}>
              <InputLabel id="timeBlockStart" shrink margin="dense">
                Start Time
              </InputLabel>
              <OutlinedInput
                type="time"
                label="Start Time"
                name="timeBlockStart"
                readOnly={!props.inputsEnabled}
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </FormControl>
            <FormControl sx={{ flexGrow: 1 }}>
              <InputLabel id="timeBlockDuration" shrink margin="dense">
                Duration (min)
              </InputLabel>
              <OutlinedInput
                type="number"
                label="Duration (min)"
                name="timeBlockDuration"
                inputProps={{ min: 5, max: 720, step: 5 }}
                readOnly={!props.inputsEnabled}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </FormControl>
          </Stack>

          <ToggleButtonGroup
            value={days}
            fullWidth
            size="small"
            aria-label="Days of the week"
            onChange={(_, newDays: number[]) =>
              newDays.length > 0 && setDays(newDays)
            }
          >
            {WEEKDAYS.map((w) => (
              <ToggleButton
                key={w.iso}
                value={w.iso}
                disabled={!props.inputsEnabled}
                aria-label={w.label}
              >
                {w.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <input
            type="hidden"
            name="timeBlockDays"
            value={[...days].sort((a, b) => a - b).join(",")}
          />

          <Typography variant="caption" color="text.secondary">
            Blocks are added to your calendar two weeks ahead. Blocks you move
            by hand stay where you put them.
          </Typography>
          <FieldError actionResult={props.actionData} fieldName="/time_block" />
        </>
      )}
    </Stack>
  );
}
