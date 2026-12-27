import { getFormattedWeekRange, getWeekReferenceDate } from './time.js';
import { generateCalendar, updateCalendarDates } from './render.js';
import { updateSelectionInterface, syncHighlights } from './scrimCreation.js';

generateCalendar(); // We generate the calendar DOM with JS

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
    updateCalendarDates(referenceDate);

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
