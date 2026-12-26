import { getFormattedWeekRange } from './time.js';
import { generateCalendar } from './render.js';

generateCalendar(); // We generate the calendar DOM with JS

const weekHeading = document.getElementById('week-on-grid');

if (weekHeading) {
    weekHeading.textContent = getFormattedWeekRange(); // With no paramenter being passed, this'll use today's date
}
