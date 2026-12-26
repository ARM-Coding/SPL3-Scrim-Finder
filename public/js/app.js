import { getFormattedWeekRange, getWeekReferenceDate } from './time.js';
import { generateCalendar } from './render.js';

generateCalendar(); // We generate the calendar DOM with JS

const weekHeading = document.getElementById('week-on-grid');
const prevWeekBtn = document.getElementById('prev-week-btn');
const nextWeekBtn = document.getElementById('next-week-btn');

let currentWeekOffset = 0; // 0 = current week, 1 = next week

/**
 * Set the correct week "start - end" timing
 * Also check if the buttons exist, and adjust the week offset to match the current state
 * of what the calendar is showing
 * @author Alex
 */
function updateWeekView() {
    if (weekHeading) {
        weekHeading.textContent = getFormattedWeekRange(getWeekReferenceDate(currentWeekOffset));
    }

    if (prevWeekBtn) {
        prevWeekBtn.hidden = currentWeekOffset === 0;
    }

    if (nextWeekBtn) {
        nextWeekBtn.hidden = currentWeekOffset === 1;
    }
}

if (prevWeekBtn) {
    prevWeekBtn.addEventListener('click', () => {
        if (currentWeekOffset > 0) {
            currentWeekOffset -= 1;
            updateWeekView();
        }
    });
}

if (nextWeekBtn) {
    nextWeekBtn.addEventListener('click', () => {
        if (currentWeekOffset < 1) {
            currentWeekOffset += 1;
            updateWeekView();
        }
    });
}

updateWeekView();
