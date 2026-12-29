import { getCurrentWeekRange } from "./time.js";

/**
 * Formats the date to the "Month XX" format (e.g. Dec 21)
 * @param {Date} date 
 * @returns 
 * @author Alex
 */
export function formatMonthDay(referenceDate = new Date()) {
    return referenceDate.toLocaleDateString('en-US', {
        month: 'short', // Abbreviated month name (Jan, Feb...)
        day: 'numeric', // Day of the month with no zeros
    });
}

/**
 * Returns a String with the format "Month XX - Month xx" based on a Date value (e.g. Dec 21 - Dec 27)
 * @param {Date} referenceDate 
 * @returns
 * @author Alex 
 */
export function getFormattedWeekRange(referenceDate = new Date()) {
    const { start, end } = getCurrentWeekRange(referenceDate);
    return `${formatMonthDay(start)} - ${formatMonthDay(end)}`;
}

/**
 * Returns "thisWeek" if the date passed onto the method is from this week.
 * Returns "nextWeek" if the date passed onto the method is from next week.
 * Returns "error" for anything else.
 * @param {Date} referenceDate 
 * @returns
 * @author Alex 
 */
export function thisOrNextWeek(referenceDate = new Date()) {

    const weekRangeOfArgument = getCurrentWeekRange(referenceDate);
    const weekRangeOfToday = getCurrentWeekRange();
    const nextWeekDate = new Date();
    nextWeekDate.setDate(nextWeekDate.getDate() + 7);
    const weekRangeOfNextWeek = getCurrentWeekRange(nextWeekDate);

    if (weekRangeOfArgument.start.getTime() === weekRangeOfToday.start.getTime() &&
        weekRangeOfArgument.end.getTime() === weekRangeOfToday.end.getTime()) {
        return "thisWeek";
    } else if (weekRangeOfArgument.start.getTime() === weekRangeOfNextWeek.start.getTime() &&
                weekRangeOfArgument.end.getTime() === weekRangeOfNextWeek.end.getTime()) {
        return "nextWeek";
    } else {
        return "error";
    }

}

/**
 * Formats a Date into a specific String key
 * 1 -> "fullYear-monthIndex-dayOfTheMonth"
 * 2 -> "monthindex-dayOfTheMonth"
 * 3 -> "fullYear"
 * 4 -> "monthIndex"
 * 5 -> "dayOfTheMonth"
 * 6 -> "dayOfTheWeek" ([0-6] | 0 = Sunday, 6 = Saturday)
 * @param {Date} date
 * @param {Number} option 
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
 * If given an option of value 0, returns the name of the week day in full (e.g. Monday), 
 * with an option of value 1 it returns the 3 first chars of the week day (e.g. Mon).
 * @param {Date} referenceDate 
 * @param {Array} weekDays 
 * @param {Number} option 
 * @returns 
 */
export function getDayOfTheWeekUTILS(referenceDate = new Date(), weekDays, option) {

    let dayOfTheWeek = -1;
    Number(referenceDate.getDay() - 1) === -1 ? dayOfTheWeek = 6 : dayOfTheWeek = Number(referenceDate.getDay() - 1);
    const nameOfTheDate = weekDays[dayOfTheWeek];
    if (!option) {
        return nameOfTheDate;
    } else {
        return nameOfTheDate.slice(0, 3);
        
    }
}

/**
 * Check if a given interval overlaps with another one. 
 * All 4 paramenters are minutes counted from midnight to midnight.
 * @param {Number} currentStart -> Start of the current interval
 * @param {Number} currentEnd -> End of the current interval
 * @param {Number} savedStart -> Start of the saved interval
 * @param {Number} savedEnd -> End of the saved interval
 * @returns 
 * @author Alex
 */
export function doIntervalsOverlap(currentStart, currentEnd, savedStart, savedEnd) {
    return currentStart <= savedEnd && currentEnd >= savedStart;
}