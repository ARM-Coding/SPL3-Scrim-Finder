import { getFormattedWeekRange } from './time.js';

const weekHeading = document.getElementById('week-on-grid');

if (weekHeading) {
    weekHeading.textContent = getFormattedWeekRange(); // With no paramenter being passed, it'll use today's date
}
