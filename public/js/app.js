import { getFormattedWeekRange } from './time.js';

const weekHeading = document.getElementById('week-on-grid');

if (weekHeading) {
    weekHeading.textContent = getFormattedWeekRange(); // With no paramenter being passed, this'll use today's date
}
