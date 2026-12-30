import { initLogin } from './login.js';
import { generateCalendar, updateCalendarDates } from './render.js';
import { initScrimCreation, syncHighlights } from './scrimCreation.js';
import {
    getFormattedWeekRange,
    getRotatedWeekDays,
    getWeekReferenceDate,
} from './time.js';

const weekDays = getRotatedWeekDays();
const weekHeading = document.getElementById('week-on-grid');
const prevWeekBtn = document.getElementById('prev-week-btn');
const nextWeekBtn = document.getElementById('next-week-btn');

let currentWeekOffset = 0; // 0 = current 7-day window, 1 = next 7-day window

/**
 * Updates the header date range, half-slot dates, past-slot states, and nav buttons.
 * @author Alex
 */
function updateWeekView() {
    const referenceDate = getWeekReferenceDate(currentWeekOffset);

    if (weekHeading) {
        weekHeading.textContent = getFormattedWeekRange(referenceDate);
    }

    updateCalendarDates(referenceDate, weekDays);

    if (prevWeekBtn) {
        prevWeekBtn.hidden = currentWeekOffset === 0;
    }

    if (nextWeekBtn) {
        nextWeekBtn.hidden = currentWeekOffset === 1;
    }
}

/**
 * Initialize week navigation controls
 * @author Alex
 */
function initWeekNavigation() {
    if (prevWeekBtn) {
        prevWeekBtn.addEventListener('click', () => {
            if (currentWeekOffset > 0) {
                currentWeekOffset -= 1;
                updateWeekView();
                syncHighlights(); // Update the highlights when moving in the calendar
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
}

// Application startup
generateCalendar(new Date(), weekDays);
initLogin();
initScrimCreation();
initWeekNavigation();
updateWeekView();
