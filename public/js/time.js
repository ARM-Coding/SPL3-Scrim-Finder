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