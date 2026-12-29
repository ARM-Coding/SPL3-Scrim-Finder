/**
 * Returns the dates of the start and end of the current week
 * @param {*} referenceDate 
 * @returns
 * @author Alex
 */
export function getCurrentWeekRange(referenceDate = new Date()) {
    /*
     * Make an unlinked copy of the reference date and normalize it to local midnight. 
     * That date is the first day of the visible 7-day window
     */
    const start = new Date(referenceDate);
    start.setHours(0, 0, 0, 0);

    /*
     * 1. Copy the start date and add 6 days to cover 7 visible days total
     * 2. Normalize the end of day
     */
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return { start, end };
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

/**
 * Returns true if the given half-slot (dateKey + minutes since midnight) is in the past
 * @param {string} dateKey -> Date passed to compare
 * @param {number} minutes -> Minutes of the day we're comparing to today's time
 * @param {Date} now -> Today's date and time
 * @returns {boolean}
 * @author Alex (with AI refactorization)
 */
export function isSlotInPast(dateKey, minutes, now = new Date()) {
    const [year, month, day] = dateKey.split('-').map(Number);
    const slotTime = new Date(year, month - 1, day, 0, minutes, 0, 0);
    return slotTime < now;
}