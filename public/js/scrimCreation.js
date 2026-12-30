import { weekCalendar } from './render.js';
import {
    MINUTES_PER_DAY,
    SLOT_STEP_MINUTES,
    formatMinutesToTime,
    getDayOfTheWeek,
    isNextCalendarDay,
    parseDateKey,
} from './time.js';
import { doIntervalsOverlap, getOrdinalDay } from './utils.js';

// Action buttons for managing Scrims on the calendar
const newScrimBtn = document.getElementById("new-scrim-btn");
const confirmScrimBtn = document.getElementById("confirm-scrim-btn");
const cancelScrimBtn = document.getElementById("cancel-scrim-btn");

// Dialog elements for setting up Scrim posts
const configureScrims = document.getElementById("scrim-slot-config-dialog");
const applyConfigForAllScrimsCheck = document.getElementById("apply-config-for-all-scrims");
const postScrimsBtn = document.getElementById("post-scrims-btn");
const nextScrimBtn = document.getElementById("next-scrim-post-btn");
const prevScrimBtn = document.getElementById("prev-scrim-post-btn");
const closeScrimsConfig = document.getElementById("close-scrim-config-btn");
const scrimPostRange = document.getElementById("scrim-post-range");
const dialogHeader = document.getElementById("dialog-info-title");

// Process state
let isScrimPostingMode = false;
let currentMergedSlotsCount = 0;

const selectedSlots = new Set(); // Pending selections encoded as "YYYY-M-D:startMin:endMin"
const savedScrimPosts = []; // Confirmed Scrim posts (reserved for future persistence)

const dragSelection = {
    active: false,
    date: null,
    anchorMinutes: null,
    currentMinutes: null,
};

/**
 * Attaches all event listeners for scrim selection and the configuration dialog.
 * @author Alex
 */
export function initScrimCreation() {
    newScrimBtn.addEventListener('click', () => {
        isScrimPostingMode = true;
        confirmScrimBtn.disabled = selectedSlots.size === 0;
        updateScrimSelectionInterface();
        applyConfigForAllScrimsCheck.checked = true;
        applyConfigForAllScrimsCheck.removeAttribute("hidden");
    });

    cancelScrimBtn.addEventListener('click', () => {
        isScrimPostingMode = false;
        selectedSlots.clear();
        syncHighlights();
        updateScrimSelectionInterface();
        confirmScrimBtn.disabled = true;
    });

    confirmScrimBtn.addEventListener('click', () => {
        isScrimPostingMode = false;
        updateScrimSelectionInterface();
        if (selectedSlots.size > 0) {
            normalizeScrimPosts();
        } else {
            console.log("There are no selections to save!");
        }
        selectedSlots.clear();
        confirmScrimBtn.disabled = true;
        syncHighlights();
    });

    weekCalendar.addEventListener('pointerdown', handlePointerDown);
    weekCalendar.addEventListener('pointermove', handlePointerMove);
    weekCalendar.addEventListener('pointerup', () => finishDrag(true));
    weekCalendar.addEventListener('pointerleave', () => {
        if (dragSelection.active) finishDrag(false);
    });

    applyConfigForAllScrimsCheck.addEventListener('change', updateDialogInfoAndBtns);
    closeScrimsConfig.addEventListener('click', () => configureScrims.close());
}

/**
 * Shows/hides the scrim posting buttons ("+ New Scrim", "Cancel", "Confirm!").
 * @author Alex
 */
export function updateScrimSelectionInterface() {
    newScrimBtn.hidden = isScrimPostingMode;
    cancelScrimBtn.hidden = !isScrimPostingMode;
    confirmScrimBtn.hidden = !isScrimPostingMode;
}

/**
 * Syncs .highlighted-temp strictly to saved pending selections plus any active drag range.
 * @author Alex (with AI refactorization)
 */
export function syncHighlights() {
    const currentlyHighlighted = weekCalendar.querySelectorAll('.half-slot.highlighted-temp');
    for (const slot of currentlyHighlighted) {
        slot.classList.remove('highlighted-temp');
    }

    for (const postPending of selectedSlots) {
        const [savedDate, savedStartTime, savedEndTime] = postPending.split(":");
        highlightRange(savedDate, Number(savedStartTime), Number(savedEndTime));
    }

    if (dragSelection.active) {
        const { start, end } = getNormalizedDragRange();
        highlightRange(dragSelection.date, start, end);
    }
}
/**
 * Handles what happens when the user press down the click button
 * @param {event} event 
 * @returns 
 * @author Alex (AI refactorization)
 */
function handlePointerDown(event) {
    const selectedCell = event.target.closest('.half-slot');
    if (!selectedCell || !isScrimPostingMode) return;
    if (selectedCell.disabled || selectedCell.classList.contains('past-slot')) return;

    dragSelection.active = true;
    dragSelection.date = selectedCell.dataset.date;
    dragSelection.anchorMinutes = Number(selectedCell.dataset.minutes);
    dragSelection.currentMinutes = Number(selectedCell.dataset.minutes);
    syncHighlights();
}

/**
 * Handles what happens when the user moves their mouse around. Meant to be used alongside "handlePointerDown"
 * @param {event} event 
 * @returns 
 * @author Alex (AI refactorization)
 */
function handlePointerMove(event) {
    if (!dragSelection.active) return;

    const elementUnderPointer = document.elementFromPoint(event.clientX, event.clientY);
    const selectedCell = elementUnderPointer ? elementUnderPointer.closest('.half-slot') : null;
    if (!selectedCell) return;

    // Cancel if dragging into a different day column or a past slot
    if (
        dragSelection.date !== selectedCell.dataset.date ||
        selectedCell.disabled ||
        selectedCell.classList.contains('past-slot')
    ) {
        finishDrag(false);
        return;
    }

    dragSelection.currentMinutes = Number(selectedCell.dataset.minutes);
    const { start: currentStart, end: currentEnd } = getNormalizedDragRange();

    // Cancel if the active drag overlaps any already-selected slot on the same date
    for (const postPending of selectedSlots) {
        const [savedDate, savedStart, savedEnd] = postPending.split(":");
        if (
            savedDate === dragSelection.date &&
            doIntervalsOverlap(currentStart, currentEnd, Number(savedStart), Number(savedEnd))
        ) {
            finishDrag(false);
            return;
        }
    }

    syncHighlights();
}

/**
 * Normalizes the start and ending values of "dragSelection" to be correctly represented in order
 * @returns 
 * @author Alex
 */
function getNormalizedDragRange() {
    return {
        start: Math.min(dragSelection.anchorMinutes, dragSelection.currentMinutes),
        end: Math.max(dragSelection.anchorMinutes, dragSelection.currentMinutes),
    };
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
 * Saves the user's selection in "selectedSlots" and updates the UI
 * @param {boolean} successful 
 * @returns 
 * @author Alex
 */
function finishDrag(successful) {
    if (!dragSelection.active) return;

    if (successful) {
        const { start, end } = getNormalizedDragRange();
        selectedSlots.add(`${dragSelection.date}:${start}:${end}`);
    }

    dragSelection.active = false;
    dragSelection.date = null;
    dragSelection.anchorMinutes = null;
    dragSelection.currentMinutes = null;

    confirmScrimBtn.disabled = selectedSlots.size === 0;
    syncHighlights();
}

/**
 * Merges consecutive scrim selections (including across midnight) and opens the config dialog.
 * @author Alex
 * @returns 
 */
function normalizeScrimPosts() {
    if (selectedSlots.size === 0) return [];

    const intervals = [...selectedSlots].map((slot) => {
        const [date, start, end] = slot.split(":");
        return {
            dateStart: parseDateKey(date),
            dateEnd: parseDateKey(date),
            startTime: Number(start),
            endTime: Number(end),
        };
    });

    intervals.sort((a, b) => a.dateStart - b.dateStart || a.startTime - b.startTime);

    // Array that will hold the normalized/merged Scrim Slots
    const mergedSlots = [];
    let currentMergedSlot = { ...intervals[0] };
    const midnightGap = -(MINUTES_PER_DAY - SLOT_STEP_MINUTES); // -1410

    // We initialize a "for" loop (skipping index 0 since its already in the accumulator)
    for (let i = 1; i < intervals.length; i++) {
        const nextSlot = intervals[i];
        const isSameDayAdjacent =
            nextSlot.startTime - currentMergedSlot.endTime === SLOT_STEP_MINUTES &&
            nextSlot.dateStart.getTime() === currentMergedSlot.dateEnd.getTime();
        const isNextDayAdjacent =
            nextSlot.startTime - currentMergedSlot.endTime === midnightGap &&
            isNextCalendarDay(currentMergedSlot.dateEnd, nextSlot.dateStart);

        if (isSameDayAdjacent) {
            currentMergedSlot.endTime = nextSlot.endTime;
        } else if (isNextDayAdjacent) {
            currentMergedSlot.dateEnd = nextSlot.dateEnd;
            currentMergedSlot.endTime = nextSlot.endTime;
        } else {
            mergedSlots.push(currentMergedSlot);
            currentMergedSlot = { ...nextSlot };
        }
    }

    // The final interval wont be processed by the "for" loop, so we manually push it to "mergedSlots"
    mergedSlots.push(currentMergedSlot);

    // We clear the set where we temporarily saved the Scrim selections
    selectedSlots.clear();

    setUpScrimPosts(mergedSlots, mergedSlots.length);
    return mergedSlots;
}

/**
 * Shows "Post!" and hides navigation when "Apply for all" is checked or there is only 1 post.
 * Otherwise hides "Post!" and shows per-post navigation controls.
 * @author Alex
 */
function updateDialogInfoAndBtns() {
    const hideExtendedInfo = applyConfigForAllScrimsCheck.checked || currentMergedSlotsCount <= 1;
    postScrimsBtn.hidden = !hideExtendedInfo;
    nextScrimBtn.hidden = hideExtendedInfo;
    prevScrimBtn.hidden = hideExtendedInfo;
    //scrimPostRange.hidden = hideExtendedInfo;

    const applyAllLabel = applyConfigForAllScrimsCheck.closest('label');
    if (applyAllLabel) {
        applyAllLabel.hidden = currentMergedSlotsCount <= 1;
    }
    applyConfigForAllScrimsCheck.hidden = currentMergedSlotsCount <= 1;
}

// WIP
function setUpScrimPosts(mergedSlots, numberOfScrimPosts) {
    if (numberOfScrimPosts === 0) return;

    const currentlyViewedScrimPost = 0;
    currentMergedSlotsCount = numberOfScrimPosts;
    updateDialogInfoAndBtns();

    configureScrims.showModal();
    updateRangeLabelOnScrimCreation(mergedSlots[currentlyViewedScrimPost]);
}

/**
 * Updates #scrim-post-range with the selected slot's formatted start and end date/time
 * (e.g. "Monday, Jan 1st, 12:00 - Tuesday, Jan 2nd, 12:00").
 * @param {{ dateStart: Date, dateEnd: Date, startTime: number, endTime: number }} slot
 * @author Alex
 */
function updateRangeLabelOnScrimCreation({ dateStart, dateEnd, startTime, endTime }) {
    const totalEndMinutes = endTime + SLOT_STEP_MINUTES;
    const endDayOffset = Math.floor(totalEndMinutes / MINUTES_PER_DAY);
    const wrappedEndMinutes = totalEndMinutes % MINUTES_PER_DAY;

    const effectiveDateEnd = new Date(dateEnd);
    effectiveDateEnd.setDate(effectiveDateEnd.getDate() + endDayOffset);

    const startLabel = formatScrimTimestamp(dateStart, startTime);
    const endLabel = formatScrimTimestamp(effectiveDateEnd, wrappedEndMinutes);
    scrimPostRange.innerText = `${startLabel} - ${endLabel}`;
}

/**
 * Builds a String key to be used as a timestamp. Includes the date and time of the day
 * @param {date} date 
 * @param {number} minutes 
 * @returns 
 */
function formatScrimTimestamp(date, minutes) {
    const weekDay = getDayOfTheWeek(date, 0);
    const shortMonth = date.toLocaleDateString('en-US', { month: 'long' }).slice(0, 3);
    const ordinalDay = getOrdinalDay(date.getDate());
    return `${weekDay}, ${shortMonth} ${ordinalDay}, ${formatMinutesToTime(minutes)}`;
}
