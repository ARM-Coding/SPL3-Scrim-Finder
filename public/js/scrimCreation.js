import { thisOrNextWeek, doIntervalsOverlap } from "./utils.js";
import { getDayOfTheWeek } from "./app.js";

// We get the buttons needed for managing Scrims on the calendar
const newScrimBtn = document.getElementById("new-scrim-btn");
const confirmScrimBtn = document.getElementById("confirm-scrim-btn");
const cancelScrimBtn = document.getElementById("cancel-scrim-btn");

// Save the calendar itself as well
const weekCalendar = document.getElementById("week-calendar");

// Save the dialog element for the set up process of the Scrims
const configureScrims = document.getElementById("scrim-slot-config-dialog");

// This boolean will control whether the user is currently posting new Scrims or not
let isScrimPostingMode = false;

/*
 * This Set will save the current Scrim Posts the user is creating. 
 * We use a Set instead of an Array bc in JS, a Set inherently ignores duplicates, while Arrays do not.
 * These will be moved later on to a global Array to store them after the user is done
 */ 
const selectedSlots = new Set();

/*
 * This Array holds the Scrim Posts the user created and confirmed.
 */
const savedScrimPosts = [];

/*
 * This object holds the data of the current selection the user is making.
 * - active: Whether an active selection is taking place
 * - date: What date does the current selection belong to
 * - anchorMinutes: The minutes from midnight where the user first clicked to start the selection
 * - currentMinutes: The minutes from midnight the user is currently hovering over with their mouse while
 * pressing down the click button
 */
const dragSelection = {
    active: false,
    date: null,
    anchorMinutes: null,
    currentMinutes: null
}

// EventListener for the "New Scrim" button. Activates the Scrim Posting mode
newScrimBtn.addEventListener('click', () => {
    isScrimPostingMode = true;
    updateScrimSelectionInterface();
});

// EventListener for the scrims "Cancel" button. Clears all the selections from the Set and deactivates Scrim Posting mode
cancelScrimBtn.addEventListener('click', () => {
    isScrimPostingMode = false;
    selectedSlots.clear();
    syncHighlights();
    updateScrimSelectionInterface();
    confirmScrimBtn.setAttribute("disabled", "true");
});

// EventListener for the scrims "Confirm!" button
confirmScrimBtn.addEventListener('click', () => {
    isScrimPostingMode = false;
    updateScrimSelectionInterface();
    if (selectedSlots.size > 0) {
        normalizeScrimPosts();
    } else {
        console.log("There are no selections to save!")
    }
    selectedSlots.clear();
    syncHighlights();
});

/**
 * Hide and show the three buttons for managing Scrim Posts ("New Scrim", "Cancel" and "Confirm!"). 
 * "New Scrim" is clicked -> Show "Cancel" and "Confirm!" and hide "New Scrim". 
 * "Cancel" is clicked -> Show "New Scrim" and hide "Cancel" and "Confirm!". 
 * @author Alex
 */
export function updateScrimSelectionInterface() {
    newScrimBtn.hidden = isScrimPostingMode;
    cancelScrimBtn.hidden = !isScrimPostingMode;
    confirmScrimBtn.hidden = !isScrimPostingMode;
}

// EventListener for when the user starts making a selection for a Post with their mouse
weekCalendar.addEventListener('pointerdown', (event) => {

    /*
     * We get and save the cell closest to the mouse pointer that triggered the event
     * (each cell is divided into 2 half-slots, representing 30m each)
     */ 
    let selectedCell = event.target.closest('.half-slot');

    // If nothing is found, exit
    if (!selectedCell) return;

    // If Scrim Posting mode is not active, exit
    if (!isScrimPostingMode) return;

    // Prevent selecting past/unavailable slots
    if (selectedCell.disabled || selectedCell.classList.contains('past-slot')) return;

    // Initialize dragSelection
    dragSelection.active = true;
    dragSelection.date = selectedCell.dataset.date; // Date saved in the cell under the mouse
    dragSelection.anchorMinutes = Number(selectedCell.dataset.minutes);
    dragSelection.currentMinutes = Number(selectedCell.dataset.minutes);
    syncHighlights();

    confirmScrimBtn.removeAttribute("disabled");

});

// EventListener for when the user starts dragging the mouse up and down a day to select more cells
weekCalendar.addEventListener('pointermove', (event) => {

    // If the user wasnt pressing down the mouse click, exit (we detect that with "dragSelection.active")
    if (!dragSelection.active) return;

    // Find the exact calendar cell (half-slot) under the pointer
    const elementUnderPointer = document.elementFromPoint(event.clientX, event.clientY);
    const selectedCell = elementUnderPointer ? elementUnderPointer.closest('.half-slot') : null;
    if (!selectedCell) return;

    // If the user dragged its mouse into a different day's column or a past slot, cancel the selection
    if (dragSelection.date !== selectedCell.dataset.date ||
        selectedCell.disabled ||
        selectedCell.classList.contains('past-slot')) {
        finishDrag(false);
        return;
    }

    // Update dragSelection.currentMinutes
    dragSelection.currentMinutes = Number(selectedCell.dataset.minutes);
    console.log(dragSelection); // <--- Previously used for testing and debugging

    // Normalize the Start and End timings of the selection for easier manipulation of the data
    const currentStart = Math.min(dragSelection.anchorMinutes, dragSelection.currentMinutes);
    const currentEnd = Math.max(dragSelection.anchorMinutes, dragSelection.currentMinutes);

    /*
     * Every time the user moves the mouse up or down the calendar, 
     * we go through list of already saved (but still pending for confirmation) Scrim Posts.
     * If the date of the selection currently being made matches the date from a saved selection,
     * check if their timings overlap, if they do, finish the whole process and cancel the current selection,
     * otherwise continue as normal
     */
    for (const postPending of selectedSlots) {
        const [savedDate, savedStart, savedEnd] = postPending.split(":");
        if (savedDate === dragSelection.date) {
            if (doIntervalsOverlap(Number(currentStart), Number(currentEnd), Number(savedStart), Number(savedEnd))) {
                finishDrag(false); // End the dragging process signaling it wasnt successful
                return;
            }
        }
    }

    // Update the visual preview so it exactly matches saved selections + current drag range
    syncHighlights();

});

// EventListener for when the user releases the mouse button
weekCalendar.addEventListener('pointerup', (event) => {
    finishDrag(true); // End the dragging process signaling it was successful
})

// EventListener for when the user drags the mouse outside the calendar
weekCalendar.addEventListener('pointerleave', (event) => {
    if (dragSelection.active) {
        finishDrag(false);
    }
});

/**
 * Syncs the .highlighted-temp class across the calendar so it strictly reflects
 * saved selections in selectedSlots plus the active dragSelection (if any).
 * Any cell that is no longer part of a saved or active selection has its highlight removed.
 * @author Alex (with AI refactorization)
 */
export function syncHighlights() {
    // First clear .highlighted-temp from any currently highlighted slot
    const currentlyHighlighted = weekCalendar.querySelectorAll('.half-slot.highlighted-temp');
    for (const slot of currentlyHighlighted) {
        slot.classList.remove('highlighted-temp');
    }

    // Re-apply .highlighted-temp to all saved (pending confirmation) selections
    for (const postPending of selectedSlots) {
        const [savedDate, savedStartTime, savedEndTime] = postPending.split(":");
        highlightRange(savedDate, Number(savedStartTime), Number(savedEndTime));
    }

    // Apply .highlighted-temp to the active drag selection, if any
    if (dragSelection.active) {
        const currentStart = Math.min(dragSelection.anchorMinutes, dragSelection.currentMinutes);
        const currentEnd = Math.max(dragSelection.anchorMinutes, dragSelection.currentMinutes);
        highlightRange(dragSelection.date, currentStart, currentEnd);
    }
}

/**
 * Adds the .highlighted-temp class to every half-slot on the given date within [start, end]
 * @author Alex (with AI refactorization)
 */
function highlightRange(date, start, end) {
    const slots = weekCalendar.querySelectorAll(`.half-slot[data-date="${date}"]`);
    for (const slot of slots) {
        const slotMinutes = Number(slot.dataset.minutes);
        if (slotMinutes >= start && slotMinutes <= end) {
            slot.classList.add('highlighted-temp');
        }
    }
}

/**
 * Resets the "dragSelection" object to default and saves the selections to the "selectedSlots" Set if succesful
 * @param {*} succesful -> Indicates whether or not the dragging process was valid and therefore successful
 * @returns 
 * @author Alex
 */
function finishDrag(succesful) {

    // If a selection isnt currently happening, we immediately exit the function
    if (!dragSelection.active) return;

    console.log("Drag ended!") // <--- Previously used for testing and debugging

    /*
     * If the dragging process was finished successfully, 
     * we normalize the Starting and Ending times of the selection,
     * and save it as a String to the "selectedSlots" Set, alongside its date
     */ 
    if (succesful) {
        const normalizedStartTime = Math.min(dragSelection.anchorMinutes, dragSelection.currentMinutes);
        const normalizedEndingTime = Math.max(dragSelection.anchorMinutes, dragSelection.currentMinutes);
        selectedSlots.add(dragSelection.date + ":" + normalizedStartTime + ":" + normalizedEndingTime);
        console.log(selectedSlots); //<--- Previously used for testing and debugging
    }

    // Resetting "dragSelection"
    dragSelection.active = false;
    dragSelection.date = null;
    dragSelection.anchorMinutes = null;
    dragSelection.currentMinutes = null;

    // Disabling the button if the no selections have yet been made
    if (selectedSlots.size == 0) {
        confirmScrimBtn.setAttribute("disabled", "true");
    }

    syncHighlights();

}
/**
 * Normalizes the Scrim selections made by the user. It merges all selections that start/end 
 * consecutively, even across different days.
 * @returns 
 * @author Alex
 */
function normalizeScrimPosts() {
    
    // Get all the currently made scrim slots (prev stored in a Set) saved to an Array
    // They still have the format from the Set (String separated with ":")
    const slotsInSets = [...selectedSlots];

    // Save each scrim slot as an actual object inside an array
    const intervals = slotsInSets.map((slot) => {
        const [date, start, end] = slot.split(":");

        // Following this structure!
        return {
            dateStart: new Date(date),
            dateEnd: new Date(date),
            startTime: Number(start),
            endTime: Number(end)
        };
    
    });

    // Sort them by starting time first (from earliest to latest), then by date
    intervals.sort((a, b) => a.startTime - b.startTime);
    intervals.sort((a, b) => a.dateStart - b.dateStart);

    // Array that will hold the normalized/merged Scrim Slots
    const mergedSlots = [];

    // If the intervals are empty (which they shouldnt be), then immediately abort the process
    if (intervals.length === 0) return [];

    // Initialize the accumulator. 
    // This will be used for merging slots right next to each other and across days if there were cases like those
    let currentMergedSlot = { ...intervals[0] };

    // We initialize a "for" loop (skipping index 0 since its already in the accumulator)
    for (let i = 1; i < intervals.length; i++) {
        const nextSlot = intervals[i];  // This is the interval we're gonna be processing

            // Merge intervals within the same day
            if (nextSlot.startTime - currentMergedSlot.endTime === 30 &&
                nextSlot.dateStart.getTime() === currentMergedSlot.dateEnd.getTime()
            ) {
                
                currentMergedSlot.endTime = nextSlot.endTime;

            // Merge intervals from consecutive days and times
            } else if (nextSlot.startTime - currentMergedSlot.endTime === -1410 &&
                nextSlot.dateStart.getTime() - currentMergedSlot.dateEnd.getTime() === 86400000
            ) {

                currentMergedSlot.dateEnd = nextSlot.dateEnd;
                currentMergedSlot.endTime = nextSlot.endTime;
            
            // If the current interval cant be merged in any way, save the accumulator to "mergedSlots" 
            // and start building a new accumulator
            } else {
                mergedSlots.push(currentMergedSlot);
                currentMergedSlot = { ...nextSlot };
            }

    }

    // The final interval wont be processed by the "for" loop, so we manually push it to "mergedSlots"
    mergedSlots.push(currentMergedSlot);

    // We clear the set where we temporarily saved the Scrim selections
    selectedSlots.clear();

    setUpScrimPosts(mergedSlots);

}

/**
 * 
 * @param {Array} mergedSlots 
 * @author Alex
 */
function setUpScrimPosts(mergedSlots) {
    
    configureScrims.showModal();
    updateWeekLabelOnScrimCreation(mergedSlots[0]);
    updateRangeLabelOnScrimCreation(mergedSlots[0])

    const numberOfScrimPosts = mergedSlots.length;

}

// EventListener for the closing button of the dialog for setting up the Scrims
const closeScrimsConfig = document.getElementById("close-scrim-config-btn");
closeScrimsConfig.addEventListener('click', () => {
    configureScrims.close();
});

/**
 * Changes the week label of the dialog box to show 
 * "This Week", "Next Week", or "Starts This Week, Ends Next Week" accordingly.
 * @param {Object} object
 * @author Alex
 */
function updateWeekLabelOnScrimCreation({
    dateStart,
    dateEnd
}) {

    // Save the neccessary DOM element
    const weekSelected = document.getElementById("week-of-scrim");

    // Figure out in what weeks its starting and ending date fall on.
    const startWeek = thisOrNextWeek(dateStart);
    const endWeek = thisOrNextWeek(dateEnd);

    // If both start and end date are this week, show "This Week"
    if (startWeek === "thisWeek" &&
        endWeek === "thisWeek") {
        weekSelected.innerText = "This Week";
    // If both start and end date are next week, show "Next Week"
    } else if (startWeek === "nextWeek" &&
                endWeek === "nextWeek") {
        weekSelected.innerText = "Next Week";
    // If the start date is this week, and the end date is next week, show "Starts This Week, Ends Next Week"
    } else if (startWeek === "thisWeek" &&
                endWeek === "nextWeek") {
        weekSelected.innerText = "Starts This Week, Ends Next Week";
    // Failsafe
    } else if (startWeek === "error" &&
                endWeek === "error") {
        weekSelected.innerText = "Unknown Week";
    // Failsafe
    } else {
        weekSelected.innerText = "Unknown Week";
    }

}

/**
 * Changes the text of the selected Scrim Post being configured to show its starting date and time, 
 * as well as its ending date and time
 * @param {Object} object 
 * @author Alex
 */
function updateRangeLabelOnScrimCreation({
    dateStart,
    dateEnd,
    startTime,
    endTime
}) {

    // Save the neccessary DOM element
    const scrimPostRange = document.getElementById("scrim-post-range");

    // Figure the name of the week day it starts and ends on
    const scrimWeekDayStart = getDayOfTheWeek(dateStart, 1);
    const scrimWeekDayEnd = getDayOfTheWeek(dateEnd, 1);
    // console.log(scrimWeekDayEnd, scrimWeekDayStart); <--- Testing stuff

    // Retrieve the hour of the day it starts on from the minutes since midnight stored on "startTime"
    const scrimHourStart = String(Math.floor(startTime / 60)).padStart(2, "0");

    //Retrieve minutes of that hour
    const scrimMinuteStart = String(startTime % 60).padStart(2, "0");

    // Format the starting time
    const scrimTimeStart = scrimHourStart + ":" + scrimMinuteStart;

    // Retrieve the minutes of hour it ends on. 
    // We add 30 extra minutes bc we assume the last cell selected is also included in the Post.
    // Calculating the minutes before the hour is needed here.
    const scrimMinuteEnd = String((endTime + 30) % 60).padStart(2, "0");
    let scrimHourEnd = -1; // Placeholder initialization

    // We calculate the hour it ends on and account for any possible rollover that we might have cause 
    // when calculating the minutes ending time
    scrimMinuteEnd == 0 ? 
    scrimHourEnd = String(Math.floor(endTime / 60) + 1).padStart(2, "0") : 
    scrimHourEnd = String(Math.floor(endTime / 60)).padStart(2, "0");

    // Correct 24:00 as 00:00
    if (scrimHourEnd === "24") {
        scrimHourEnd = "00";
    }

    // Format the ending time
    const scrimTimeEnd = scrimHourEnd + ":" + scrimMinuteEnd;

    // Build the final label
    const finalString = scrimWeekDayStart + " " + scrimTimeStart + " - " + scrimWeekDayEnd + " " + scrimTimeEnd;
    
    // Apply it!
    scrimPostRange.innerText = finalString;

}

