/**
 * Returns the dates of the start and end of the current week
 * @param {*} referenceDate 
 * @returns
 * @author Alex
 */
export function getCurrentWeekRange(referenceDate = new Date()) {
    /*
     * 1. We make an unlinked copy of today's date (JS being JS)
     * 2. Count how many days ago last Monday was
     * 3. Calculate the day the current week started
     * 4. Normalize the obtained time
     */
    const start = new Date(referenceDate); // 
    const daysSinceMonday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - daysSinceMonday);
    start.setHours(0, 0, 0, 0); 

    /*
     * 1. We create a new variable (end) that initially stores the start of the week we just obtained
     * 2. Add 6 days to get to Sunday (Monday is 0, Sunday is 6)
     * 3. Normalize the obtained time
     */
    const end = new Date(start); 
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return { start, end }; // Return the correct dates of both the start and end of the week
}

/**
 * Formats the days to the "Month XX" format (e.g. Dec 21)
 * @param {*} date 
 * @returns 
 * @author Alex
 */
export function formatMonthDay(date) {
    return date.toLocaleDateString('en-US', {
        month: 'short', // Abbreviated month name (Jan, Feb...)
        day: 'numeric', // Day of the month with no zeros
    });
}

/**
 * Returns a String with the format "Month XX - Month xx" (e.g. Dec 21 - Dec 27)
 * @param {*} referenceDate 
 * @returns
 * @author Alex 
 */
export function getFormattedWeekRange(referenceDate = new Date()) {
    const { start, end } = getCurrentWeekRange(referenceDate);
    return `${formatMonthDay(start)} - ${formatMonthDay(end)}`;
    /*
     * The expression ` ` allows you to execute a JS function directly in the return.
     * 
     * The expression ${} lets you use that result.
     */
}

/**
 * Returns a date shifted by the given number of weeks from today
 * @param {number} weekOffset is 0 for current week, and 1 for next week.
 * @returns {Date}
 * @author Alex
 */
export function getWeekReferenceDate(weekOffset = 0) {
    const date = new Date();
    date.setDate(date.getDate() + weekOffset * 7);
    return date;
}