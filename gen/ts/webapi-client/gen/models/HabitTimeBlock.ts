/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TimeInDay } from './TimeInDay';
/**
 * When a habit should appear on the calendar each day it applies.
 *
 * ``days_of_week`` uses ISO numbering (1 = Monday ... 7 = Sunday). ``None``
 * means every day.
 *
 */
export type HabitTimeBlock = {
    start_time_in_day: TimeInDay;
    duration_mins: number;
    days_of_week?: (Array<number> | null);
};

