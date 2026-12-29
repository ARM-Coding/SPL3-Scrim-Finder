import { getWeekReferenceDate } from './time.js';
import { generateCalendar, updateCalendarDates } from './render.js';
import { updateScrimSelectionInterface, syncHighlights } from './scrimCreation.js';
import { getFormattedWeekRange, getDayOfTheWeekUTILS } from './utils.js';

// An array containing the days of the week, starting on Monday. (Used for day-name lookups)
const baseWeekDays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
];

// Rotate weekDays so the calendar starts on today's day of the week and spans 7 days
const todayMonIndex = (new Date().getDay() + 6) % 7;
const weekDays = [
    ...baseWeekDays.slice(todayMonIndex),
    ...baseWeekDays.slice(0, todayMonIndex)
];

/*
 * An array containing the days of the week, starting on Sunday.
 * This'll be used for a future toggle for the sake of accesibility.
 * Currently unused.
 */ 
const weekDaysAlt = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
]

/**
 * Alias for the method "getDayOfTheWeekUTILS" that lives in utils.js.
 * If given an option of value 0, returns the name of the week day in full (e.g. Monday), 
 * with an option of value 1 it returns the 3 first chars of the week day (e.g. Mon).
 * @param {Date} referenceDate 
 * @param {Number} option 
 * @returns
 * @author Alex
 */
export function getDayOfTheWeek(referenceDate = new Date(), option) {
    return getDayOfTheWeekUTILS(referenceDate, baseWeekDays, option);
}

generateCalendar(new Date(), weekDays); // We generate the calendar DOM with JS

// We get necessary elements from the DOM
const weekHeading = document.getElementById('week-on-grid');
const prevWeekBtn = document.getElementById('prev-week-btn');
const nextWeekBtn = document.getElementById('next-week-btn');

let currentWeekOffset = 0; // 0 = current week, 1 = next week

/**
 * Set the correct week "start - end" timing.
 * Also check if the buttons to move between weeks exist, 
 * and adjust the week offset to match the current state of what the calendar is showing
 * @author Alex
 */
function updateWeekView() {
    const referenceDate = getWeekReferenceDate(currentWeekOffset);

    // Updates the date range of the week that sits on the header of the page
    if (weekHeading) {
        weekHeading.textContent = getFormattedWeekRange(referenceDate);
    }

    // Updates the dates assigned to each calendar cell so it matches as expected
    updateCalendarDates(referenceDate, weekDays);

    // Hide the prevWeekBtn if clicked according to the offset
    if (prevWeekBtn) {
        prevWeekBtn.hidden = currentWeekOffset === 0;
    }

    // Hide the nextWeekBtn if clicked according to the offset
    if (nextWeekBtn) {
        nextWeekBtn.hidden = currentWeekOffset === 1;
    }
}

// The EventListeners that update the calendar, the offset and sync the highlights
if (prevWeekBtn) {
    prevWeekBtn.addEventListener('click', () => {
        if (currentWeekOffset > 0) {
            currentWeekOffset -= 1;
            updateWeekView();
            syncHighlights();
        }
    });
}

if (nextWeekBtn) {
    nextWeekBtn.addEventListener('click', () => {
        if (currentWeekOffset < 1) {
            currentWeekOffset += 1;
            updateWeekView();
            syncHighlights();
        }
    });
}

updateWeekView();
