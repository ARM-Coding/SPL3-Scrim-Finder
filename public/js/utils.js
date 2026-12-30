/**
 * Formats a Date to the "Month XX" format (e.g. Dec 21)
 * @param {Date} referenceDate
 * @returns {string}
 * @author Alex
 */
export function formatMonthDay(referenceDate = new Date()) {
    return referenceDate.toLocaleDateString('en-US', {
        month: 'short', // Abbreviated month name (Jan, Feb...)
        day: 'numeric', // Day of the month with no leading zeros
    });
}

/**
 * Formats a Date into a specific String key
 * 1 -> "fullYear-month-dayOfTheMonth" (1-based month)
 * 2 -> "month-dayOfTheMonth" (1-based month)
 * 3 -> "fullYear"
 * 4 -> "monthIndex" (0-based month)
 * 5 -> "dayOfTheMonth"
 * 6 -> "dayOfTheWeek" ([0-6] | 0 = Sunday, 6 = Saturday)
 * @param {Date} date
 * @param {number} option
 * @returns {string}
 * @author Alex
 */
export function getDateKey(date, option) {
    switch (option) {
        case 1:
            return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
        case 2:
            return `${date.getMonth() + 1}-${date.getDate()}`;
        case 3:
            return `${date.getFullYear()}`;
        case 4:
            return `${date.getMonth()}`;
        case 5:
            return `${date.getDate()}`;
        case 6:
            return `${date.getDay()}`;
        default:
            return "invalid/non-selected option";
    }
}

/**
 * Returns the day of the month with its English ordinal suffix (e.g. 1st, 2nd, 3rd, 4th, 11th, 21st)
 * @param {number} day
 * @returns {string}
 * @author Alex (AI automated)
 */
export function getOrdinalDay(day) {
    if (day >= 11 && day <= 13) return `${day}th`;
    switch (day % 10) {
        case 1: return `${day}st`;
        case 2: return `${day}nd`;
        case 3: return `${day}rd`;
        default: return `${day}th`;
    }
}

/**
 * Checks if a given interval overlaps with another one.
 * All 4 parameters are minutes counted from midnight to midnight.
 * @param {number} currentStart -> Start of the current interval
 * @param {number} currentEnd -> End of the current interval
 * @param {number} savedStart -> Start of the saved interval
 * @param {number} savedEnd -> End of the saved interval
 * @returns {boolean}
 * @author Alex
 */
export function doIntervalsOverlap(currentStart, currentEnd, savedStart, savedEnd) {
    return currentStart <= savedEnd && currentEnd >= savedStart;
}