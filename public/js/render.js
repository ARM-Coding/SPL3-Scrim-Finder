import { getCurrentWeekRange, isSlotInPast } from './time.js';
import { getDateKey } from './utils.js';

const weekCalendar = document.getElementById("week-calendar"); // Calendar container

/*
 * Defining the time cofiguration of the calendar
 */
const calendarStartTime = 0; // Starts at 00:00
const calendarEndingTime = 23 * 60; // Ends at 23:00
const interval = 60; // Goes in 60m intervals

/**
 * Generates the calendar of the week, from Monday to Sunday, and from 00:00 to 24:00
 * @author Alex
 */
export function generateCalendar(referenceDate = new Date(), weekDays) {
    const { start: weekStart } = getCurrentWeekRange(referenceDate);
    
    // Create the header on the top-left corner of the calendar with the word "Time"
    const timeHeader = document.createElement('div'); 
    timeHeader.classList.add('calendar-header');
    timeHeader.textContent = 'Time';

    // Inserting it into the calendar
    weekCalendar.appendChild(timeHeader);

    /*
     * For every element inside the "weekDays" array, we create a <div> element, insert the
     * value of the current day (we're reading that off of the array in each cycle of the loop, storing it on "day")
     * and insert it inside the week calendar calendar
     */
    for (const day of weekDays) {
        const dayHeader = document.createElement('div');
        dayHeader.classList.add('calendar-header');
        dayHeader.textContent = day;

        weekCalendar.appendChild(dayHeader);
    }

    /*
     * Here we're gonna be creating the complete body of the calendar, starting with the time slots.
     * 1. Within the "for" loop, we initialize the counter at "calendarStartTime"
     * 2. If the amount of minutes currently counted is less that "calendarEndingTime", the loop continues
     * 3. For each cycle, add the amount specified in "interval" to "minutes"
     */
    for (let minutes = calendarStartTime;
        minutes <= calendarEndingTime;
        minutes += interval
    ) {
        const hours = Math.floor(minutes / 60); // Calculate the hour time and round it down to eliminate decimals
        const remainingMinutes = minutes % 60; // Get the minutes within that hour. This is useful if the interval changes to smth like 30m
        const formattedTime =
        `${String(hours).padStart(2, '0')}:${String(remainingMinutes).padStart(2, '0')}`; // Format it as, for example: "12:00"

        /*
         * Create the HTML element that'll host the actual time slots within the calendar,
         * insert the correspondent time, and insert it into the calendar
         */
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
         * Each cell is divided into 2 half cells, which will be the interactable object
         */
        for (let dayIndex = 0; dayIndex < weekDays.length; dayIndex++) {
            const day = weekDays[dayIndex];
            const dayDate = new Date(weekStart);
            dayDate.setDate(weekStart.getDate() + dayIndex);

            // Here we build the string that'll go in the dataset of each halfCell, which is the complete date
            const dateKey = [
                dayDate.getFullYear(),
                String(dayDate.getMonth() + 1).padStart(2, '0'),
                String(dayDate.getDate()).padStart(2, '0')
            ].join('-');

            // The cell itself
            const cell = document.createElement("div");
            cell.classList.add('calendar-cell');
            cell.id = "calendar-cell";
            cell.dataset.day = day.toLowerCase();

            // In each cell, we create two half cells, and we save their offsets in a dataset inside them
            for (const offset of [0, 30]) {
                const slotMinutes = offset;
                const halfCell = document.createElement("button");
                halfCell.type="button";
                halfCell.classList.add('half-slot');
                halfCell.dataset.offsetMinutes = String(slotMinutes); // This is the offset, which is either 0 or 30
                halfCell.dataset.date = dateKey;
                if (offset === 0) {
                    halfCell.dataset.minutes = minutes; // This is the amount of minutes since midnight
                } else if (offset === 30) {
                    halfCell.dataset.minutes = minutes + offset; // Amount of minutes since midnight + its offset
                }
                cell.appendChild(halfCell);

            }

            weekCalendar.appendChild(cell);
        }
    }
}

/**
 * Updates the dataset.date of every half-slot to match the week of referenceDate
 * @param {Date} referenceDate -> The date used as reference to update the calendar data
 */
export function updateCalendarDates(referenceDate = new Date(), weekDays) {
    const { start: weekStart } = getCurrentWeekRange(referenceDate);
    const now = new Date();
    const todayKey = getDateKey(now, 1);

    const dateByDay = {}; // An object that will save the date that corresponds to each day of the week (Mon, Tue...)
    for (let dayIndex = 0; dayIndex < weekDays.length; dayIndex++) {
        const dayDate = new Date(weekStart);
        dayDate.setDate(weekStart.getDate() + dayIndex);

        /*
         * This'll result in something like:
         * {
                monday: "2026-12-28",
                tuesday: "2026-12-29",
                wednesday: "2026-12-30",
                thursday: "2026-12-31",
                friday: "2027-1-1",
                saturday: "2027-1-2",
                sunday: "2027-1-3"
            }
         */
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

    const cells = weekCalendar.querySelectorAll('.calendar-cell'); // Gets all the cells of the calendar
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