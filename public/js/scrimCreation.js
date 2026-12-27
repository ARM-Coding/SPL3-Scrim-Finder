// We get the buttons needed for managing Scrims on the calendar
const newScrimBtn = document.getElementById("new-scrim-btn");
const confirmScrimBtn = document.getElementById("confirm-scrim-btn");
const cancelScrimBtn = document.getElementById("cancel-scrim-btn");

// Get the calendar itself as well
const weekCalendar = document.getElementById("week-calendar");

// This boolean will control whether the user is currently posting new Scrims or not
let isScrimPostingMode = false;

/*
 * This Set will save the current Scrim Posts the user is creating. 
 * We use a Set instead of an Array bc in JS, a Set inherently ignores duplicates, while Arrays do not.
 * These will be moved later on to a global Array to store them after the user is done
 */ 
const selectedSlots = new Set();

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
    updateSelectionInterface();
});

// EventListener for the scrims "Cancel" button. Clears all the selections from the Set and deactivates Scrim Posting mode
cancelScrimBtn.addEventListener('click', () => {
    isScrimPostingMode = false;
    selectedSlots.clear();
    syncHighlights();
    updateSelectionInterface();
});

/**
 * Hide and show the three buttons for managing Scrim Posts ("New Scrim", "Cancel" and "Confirm!")
 * "New Scrim" is clicked -> Show "Cancel" and "Confirm!" and hide "New Scrim"
 * "Cancel" is clicked -> Show "New Scrim" and hide "Cancel" and "Confirm!"
 * @author Alex
 */
export function updateSelectionInterface() {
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

    // Initialize dragSelection
    dragSelection.active = true;
    dragSelection.date = selectedCell.dataset.date; // Date saved in the cell under the mouse
    dragSelection.anchorMinutes = Number(selectedCell.dataset.minutes);
    dragSelection.currentMinutes = Number(selectedCell.dataset.minutes);
    syncHighlights();

});

// EventListener for when the user starts dragging the mouse up and down a day to select more cells
weekCalendar.addEventListener('pointermove', (event) => {

    // If the user wasnt pressing down the mouse click, exit (we detect that with "dragSelection.active")
    if (!dragSelection.active) return;

    // Find the exact calendar cell (half-slot) under the pointer
    const elementUnderPointer = document.elementFromPoint(event.clientX, event.clientY);
    const selectedCell = elementUnderPointer ? elementUnderPointer.closest('.half-slot') : null;
    if (!selectedCell) return;

    // If the user dragged its mouse into a different day's column, cancel the selection
    if (dragSelection.date !== selectedCell.dataset.date) {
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
            if (doIntervalsOverlap(currentStart, currentEnd, Number(savedStart), Number(savedEnd))) {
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

/**
 * Syncs the .highlighted class across the calendar so it strictly reflects
 * saved selections in selectedSlots plus the active dragSelection (if any).
 * Any cell that is no longer part of a saved or active selection has its highlight removed.
 * @author Alex (with AI refactorization)
 */
export function syncHighlights() {
    // First clear .highlighted from any currently highlighted slot
    const currentlyHighlighted = weekCalendar.querySelectorAll('.half-slot.highlighted');
    for (const slot of currentlyHighlighted) {
        slot.classList.remove('highlighted');
    }

    // Re-apply .highlighted to all saved (pending confirmation) selections
    for (const postPending of selectedSlots) {
        const [savedDate, savedStartTime, savedEndTime] = postPending.split(":");
        highlightRange(savedDate, Number(savedStartTime), Number(savedEndTime));
    }

    // Apply .highlighted to the active drag selection, if any
    if (dragSelection.active) {
        const currentStart = Math.min(dragSelection.anchorMinutes, dragSelection.currentMinutes);
        const currentEnd = Math.max(dragSelection.anchorMinutes, dragSelection.currentMinutes);
        highlightRange(dragSelection.date, currentStart, currentEnd);
    }
}

/**
 * Adds the .highlighted class to every half-slot on the given date within [start, end]
 * @author Alex (with AI refactorization)
 */
function highlightRange(date, start, end) {
    const slots = weekCalendar.querySelectorAll(`.half-slot[data-date="${date}"]`);
    for (const slot of slots) {
        const slotMinutes = Number(slot.dataset.minutes);
        if (slotMinutes >= start && slotMinutes <= end) {
            slot.classList.add('highlighted');
        }
    }
}

/**
 * Check if a given interval overlaps with another one
 * @param {*} currentStart -> Start of the current interval
 * @param {*} currentEnd -> End of the current interval
 * @param {*} savedStart -> Start of the saved interval
 * @param {*} savedEnd -> End of the saved interval
 * @returns 
 * @author Alex
 */
function doIntervalsOverlap(currentStart, currentEnd, savedStart, savedEnd) {
    return currentStart <= savedEnd && currentEnd >= savedStart;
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

    syncHighlights();

}
