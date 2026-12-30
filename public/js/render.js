import {
    CALENDAR_START_MINUTES,
    CALENDAR_END_MINUTES,
    CALENDAR_INTERVAL_MINUTES,
    SLOT_STEP_MINUTES,
    formatMinutesToTime,
    getCurrentWeekRange,
    getRotatedWeekDays,
    isSlotInPast,
} from './time.js';
import { getDateKey } from './utils.js';

// Shared calendar container
export const weekCalendar = document.getElementById("week-calendar"); 

/**
 * Generates the calendar grid DOM for the 7-day window starting on referenceDate
 * @param {Date} referenceDate
 * @param {string[]} weekDays
 * @author Alex
 */
export function generateCalendar(referenceDate = new Date(), weekDays = getRotatedWeekDays(referenceDate)) {
    const { start: weekStart } = getCurrentWeekRange(referenceDate);

    // Top-left "Time" header
    const timeHeader = document.createElement('div');
    timeHeader.classList.add('calendar-header');
    timeHeader.textContent = 'Time';
    weekCalendar.appendChild(timeHeader);

    // Weekday headers
    for (const day of weekDays) {
        const dayHeader = document.createElement('div');
        dayHeader.classList.add('calendar-header');
        dayHeader.textContent = day;
        weekCalendar.appendChild(dayHeader);
    }

    // Body rows: time label + 7 day cells (each split into two 30m half-slots)
    for (
        let minutes = CALENDAR_START_MINUTES;
        minutes <= CALENDAR_END_MINUTES;
        minutes += CALENDAR_INTERVAL_MINUTES
    ) {
        const formattedTime = formatMinutesToTime(minutes);

        const timeSlot = document.createElement('div');
        timeSlot.classList.add('time-slot');
        if (minutes > 0) {
            const timeLabel = document.createElement('time');
            timeLabel.textContent = formattedTime;
            timeLabel.dateTime = formattedTime;
            timeSlot.appendChild(timeLabel);
        }
        weekCalendar.appendChild(timeSlot);

        /*
         * For each time slot we generate, we generate 7 calendar cells, one for each day of the week.
         * Each cell is divided into 2 half slots, which will be the interactable object
         */
        for (let dayIndex = 0; dayIndex < weekDays.length; dayIndex++) {
            const day = weekDays[dayIndex];
            const dayDate = new Date(weekStart);
            dayDate.setDate(weekStart.getDate() + dayIndex);

            const dateKey = getDateKey(dayDate, 1);

            const cell = document.createElement("div");
            cell.classList.add('calendar-cell');
            cell.id = "calendar-cell";
            cell.dataset.day = day.toLowerCase();

            for (const offset of [0, SLOT_STEP_MINUTES]) {
                const halfCell = document.createElement("button");
                halfCell.type = "button";
                halfCell.classList.add('half-slot');
                halfCell.dataset.offsetMinutes = String(offset);
                halfCell.dataset.date = dateKey;
                halfCell.dataset.minutes = String(minutes + offset);
                cell.appendChild(halfCell);
            }

            weekCalendar.appendChild(cell);
        }
    }
}

/**
 * Updates each weekday header and half-slot date key to match the week of referenceDate,
 * marking today's column and disabling any slots in the past.
 * @param {Date} referenceDate
 * @param {string[]} weekDays
 * @author Alex
 */
export function updateCalendarDates(referenceDate = new Date(), weekDays = getRotatedWeekDays(referenceDate)) {
    const { start: weekStart } = getCurrentWeekRange(referenceDate);
    const now = new Date();
    const todayKey = getDateKey(now, 1);

    const dateByDay = {}; // An object that will save the date that corresponds to each day
    for (let dayIndex = 0; dayIndex < weekDays.length; dayIndex++) {
        const dayDate = new Date(weekStart);
        dayDate.setDate(weekStart.getDate() + dayIndex);

        dateByDay[weekDays[dayIndex].toLowerCase()] = getDateKey(dayDate, 1);
    }

    // Highlight today's weekday header in the calendar
    const dayHeaders = weekCalendar.querySelectorAll('.calendar-header');
    for (let i = 0; i < weekDays.length; i++) {
        const header = dayHeaders[i + 1]; // index 0 is the "Time" header
        if (!header) continue;
        const dayKey = dateByDay[weekDays[i].toLowerCase()];
        header.classList.toggle('today', dayKey === todayKey);
    }

    // Assign updated date keys and disable past half-slots
    const cells = weekCalendar.querySelectorAll('.calendar-cell');
    for (const cell of cells) {
        const dateKey = dateByDay[cell.dataset.day]; // Saves the full date of the cell's week day
        if (!dateKey) continue; // If it doesnt exist, skip to next iteration

        // We assign that full date to each of the half slots and disable past slots
        for (const halfCell of cell.querySelectorAll('.half-slot')) {
            halfCell.dataset.date = dateKey;
            const inPast = isSlotInPast(dateKey, Number(halfCell.dataset.minutes), now);
            halfCell.disabled = inPast;
            halfCell.classList.toggle('past-slot', inPast);
        }
    }
}