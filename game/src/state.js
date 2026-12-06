// Game state: the flags Eben remembers, the inventory, and the puzzle progress.
// One source of truth — every module reads it, only puzzles.js writes the flags.
export const ITEM_SPECTACLES = 'spectacles';
export const ITEM_KEY = 'brass-key';
export const ITEM_SARDINE = 'sardine';

export const STAGE_START = 0;      // Eben has not got his spectacles back
export const STAGE_SPECTACLES = 1; // Eben read the plaque, drawer code known
export const STAGE_KEY = 2;        // brass winding key in hand
export const STAGE_CAT = 3;        // Marmalade lured off the pendulum
export const STAGE_WOUND = 4;      // the Harbor Clock struck twelve

export function freshState() {
  return {
    stage: STAGE_START,
    inventory: [],            // item ids, in the order taken
    selectedItem: null,       // item id the player picked to use, or null
    dialogue: null,           // { speaker, text } shown in the dialogue box
    dialogueQueue: [],        // lines waiting after the current one
    drawerOpen: false,        // brass drawer unlocked with 1889
    codePanelOpen: false,     // the 4-digit code dial is on screen
    codeDigits: [0, 0, 0, 0], // dial positions; the answer is 1889
    catMoved: false,
    spectaclesTaken: false,
    sardineTaken: false,
    keyTaken: false,
    clockWound: false,
    won: false,
    hintFlash: 0,             // frames left to pulse the next objective hotspot
    log: [],                  // plain-language record of what the player did
  };
}

/** True when the player carries the item. */
export function hasItem(state, item) {
  return state.inventory.includes(item);
}

/** Add an item once, keeping inventory order stable for the strip. */
export function giveItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
  return state.inventory;
}

/** Remove an item (it was used up). */
export function takeItem(state, item) {
  const at = state.inventory.indexOf(item);
  if (at >= 0) state.inventory.splice(at, 1);
}

/** Eben's memory: the stage number is the whole of what he remembers. */
export function ebenRemembers(state) {
  return state.stage;
}
