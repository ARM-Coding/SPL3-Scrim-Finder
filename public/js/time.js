import { formatMonthDay } from "./utils.js";

// Shared weekday & calendar timing constants
export const BASE_WEEK_DAYS = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
];

export const MINUTES_PER_DAY = 24 * 60; // 1440
export const SLOT_STEP_MINUTES = 30;
export const CALENDAR_START_MINUTES = 0; // 00:00
export const CALENDAR_END_MINUTES = 23 * 60; // 23:00
export const CALENDAR_INTERVAL_MINUTES = 60; // 1h rows

/**
 * Returns BASE_WEEK_DAYS rotated so the first entry matches referenceDate's weekday
 * @param {Date} referenceDate
 * @returns {string[]}
 * @author Alex
 */
export function getRotatedWeekDays(referenceDate = new Date()) {
    const startMonIndex = (referenceDate.getDay() + 6) % 7; // 0 = Monday, ..., 6 = Sunday
    return [
        ...BASE_WEEK_DAYS.slice(startMonIndex),
        ...BASE_WEEK_DAYS.slice(0, startMonIndex),
    ];
}

/**
 * Returns the weekday name of referenceDate.
 * option = 0 (or falsy) -> full name (e.g. "Monday")
 * option = 1 (or truthy) -> 3-letter abbreviation (e.g. "Mon")
 * @param {Date} referenceDate
 * @param {number} option
 * @returns {string}
 * @author Alex
 */
export function getDayOfTheWeek(referenceDate = new Date(), option = 0) {
    const mondayBasedIndex = (referenceDate.getDay() + 6) % 7;
    const dayName = BASE_WEEK_DAYS[mondayBasedIndex];
    return option ? dayName.slice(0, 3) : dayName;
}

/**
 * Parses a "YYYY-M-D" (1-based month) date key into a local midnight Date
 * @param {string} dateKey
 * @returns {Date}
 * @author Alex
 */
export function parseDateKey(dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(year, month - 1, day);
}

/**
 * Formats minutes since midnight into "HH:MM" (e.g. 90 -> "01:30")
 * @param {number} minutes
 * @returns {string}
 * @author Alex
 */
export function formatMinutesToTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(remainingMinutes).padStart(2, '0')}`;
}

/**
 * Returns true if candidateDate is the calendar day immediately after currentDate (DST-safe)
 * @param {Date} currentDate
 * @param {Date} candidateDate
 * @returns {boolean}
 * @author Alex
 */
export function isNextCalendarDay(currentDate, candidateDate) {
    const nextDay = new Date(currentDate);
    nextDay.setDate(nextDay.getDate() + 1);
    return (
        candidateDate.getFullYear() === nextDay.getFullYear() &&
        candidateDate.getMonth() === nextDay.getMonth() &&
        candidateDate.getDate() === nextDay.getDate()
    );
}

/**
 * Returns the start and end Dates of the rolling 7-day window starting on referenceDate
 * @param {Date} referenceDate
 * @returns {{ start: Date, end: Date }}
 * @author Alex
 */
export function getCurrentWeekRange(referenceDate = new Date()) {

    const start = new Date(referenceDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return { start, end };
}

/**
 * Returns a String with the format "Month XX - Month XX" based on a Date value (e.g. Dec 29 - Jan 4)
 * @param {Date} referenceDate
 * @returns {string}
 * @author Alex
 */
export function getFormattedWeekRange(referenceDate = new Date()) {
    const { start, end } = getCurrentWeekRange(referenceDate);
    return `${formatMonthDay(start)} - ${formatMonthDay(end)}`;
}

/**
 * Returns a date shifted by the given number of weeks from today
 * @param {number} weekOffset 0 for current window, 1 for next window
 * @returns {Date}
 * @author Alex
 */
export function getWeekReferenceDate(weekOffset = 0) {
    const date = new Date();
    date.setDate(date.getDate() + weekOffset * 7);
    return date;
}

/**
 * Returns "thisWeek" if referenceDate falls in the current 7-day window,
 * "nextWeek" if it falls in the next 7-day window, or "error" otherwise.
 * @param {Date} referenceDate
 * @returns {string}
 * @author Alex
 */
export function thisOrNextWeek(referenceDate = new Date()) {
    const weekRangeOfToday = getCurrentWeekRange();
    const weekRangeOfNextWeek = getCurrentWeekRange(getWeekReferenceDate(1));

    const targetDate = new Date(referenceDate);
    targetDate.setHours(0, 0, 0, 0);
    const targetTime = targetDate.getTime();

    if (targetTime >= weekRangeOfToday.start.getTime() &&
        targetTime <= weekRangeOfToday.end.getTime()) {
        return "thisWeek";
    }
    if (targetTime >= weekRangeOfNextWeek.start.getTime() &&
        targetTime <= weekRangeOfNextWeek.end.getTime()) {
        return "nextWeek";
    }
    return "error";
}

/**
 * Returns true if the given half-slot (dateKey + minutes since midnight) is in the past
 * @param {string} dateKey
 * @param {number} minutes
 * @param {Date} now
 * @returns {boolean}
 * @author Alex
 */
export function isSlotInPast(dateKey, minutes, now = new Date()) {
    const slotTime = parseDateKey(dateKey);
    slotTime.setMinutes(minutes);
    return slotTime < now;
}