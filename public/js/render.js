const weekCalendar = document.getElementById("week-calendar"); // Calendar container

// An array containing the days of the week, starting on Monday. (Default)
const weekDays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
];

/*
 * An array containing the days of the week, starting on Sunday.
 * This'll be used for a future toggle for the sake of accesibility.
 * Currently unused.
 */ 
const weekDaysAlt = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
]

/*
 * Defining the time cofiguration of the calendar
 */
const calendarStartTime = 0; // Starts at 00:00
const calendarEndingTime = 23 * 60; // Ends at 23:00
const interval = 60; // Goes in 60m intervals

/**
 * Generates the calendar of the week, from Monday to Sunday, and from 00:00 to 24:00
 * @author Alex
 */
export function generateCalendar() {
    
    // Create the header on the top-left corner of the calendar with the word "Time"
    const timeHeader = document.createElement('div'); 
    timeHeader.classList.add('calendar-header');
    timeHeader.textContent = 'Time';

    // Inserting it into the calendar
    weekCalendar.appendChild(timeHeader);

    /*
     * For every element inside the "weekDays" array, we create a <div> element, insert the
     * value of the current day (we're reading that off of the array in each cycle of the loop, storing it on "day")
     * and insert it inside the week calendar calendar
     */
    for (const day of weekDays) {
        const dayHeader = document.createElement('div');
        dayHeader.classList.add('calendar-header');
        dayHeader.textContent = day;

        weekCalendar.appendChild(dayHeader);
    }

    /*
     * Here we're gonna be creating the complete body of the calendar, starting with the time slots.
     * 1. Within the "for" loop, we initialize the counter at "calendarStartTime"
     * 2. If the amount of minutes currently counted is less that "calendarEndingTime", the loop continues
     * 3. For each cycle, add the amount specified in "interval" to "minutes"
     */
    for (let minutes = calendarStartTime;
        minutes <= calendarEndingTime;
        minutes += interval
    ) {
        const hours = Math.floor(minutes / 60); // Calculate the hour time and round it down to eliminate decimals
        const remainingMinutes = minutes % 60; // Get the minutes within that hour. This is useful if the interval changes to smth like 30m
        const formattedTime =
        `${String(hours).padStart(2, '0')}:${String(remainingMinutes).padStart(2, '0')}`; // Format it as, for example: "12:00"

        /*
         * Create the HTML element that'll host the actual time slots within the calendar,
         * insert the correspondent time, and insert it into the calendar
         */
        const timeLabel = document.createElement('time');
        timeLabel.classList.add('time-slot');
        timeLabel.textContent = formattedTime;
        timeLabel.dateTime = formattedTime;

        weekCalendar.appendChild(timeLabel);

        /*
         * For each time slot we generate, we generate 7 calendar cells, one for each day of the week.
         */
        for (const day of weekDays) {
            const cell = document.createElement("div");
            cell.classList.add('calendar-cell');
            cell.dataset.day = day.toLowerCase();

            for (const offset of [0, 30]) {
                const slotMinutes = offset;
                const halfCell = document.createElement("button");
                halfCell.type="button";
                halfCell.classList.add('half-slot');
                halfCell.dataset.day = day.toLowerCase();
                halfCell.dataset.minutes = String(slotMinutes);
                cell.appendChild(halfCell);

            }

            weekCalendar.appendChild(cell);
        }
    }
}