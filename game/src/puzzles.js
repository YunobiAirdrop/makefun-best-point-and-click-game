// Puzzles: the story-driven chain, in order. Nothing combines with anything —
// each step is gated by what Eben remembers and what the player has already done.
// Every action returns the dialogue lines it produced, so the caller just shows them.
import {
  ITEM_KEY, ITEM_SARDINE, ITEM_SPECTACLES,
  STAGE_CAT, STAGE_KEY, STAGE_SPECTACLES, STAGE_WOUND,
  giveItem, hasItem, takeItem,
} from './state.js';
import {
  WIN_LINES, catLines, clockLines, drawerLines, doorLines, ebenGreeting,
  ebenHint, pantryLines, windowLines, workbenchLines,
} from './dialogue.js';
import { playChime, playDenied, playMidnightBell, playPickup } from './audio.js';

export const DRAWER_CODE = [1, 8, 8, 9];

/** Say `lines` (first line now, the rest queued) and remember them in the log. */
function say(state, lines) {
  if (!lines || lines.length === 0) return;
  state.dialogue = lines[0];
  state.dialogueQueue = lines.slice(1);
  for (const line of lines) state.log.push(`${line.speaker}: ${line.text}`);
}

/** Advance to the next queued dialogue line; true while one was showing. */
export function advanceDialogue(state) {
  if (state.dialogueQueue.length > 0) {
    state.dialogue = state.dialogueQueue.shift();
    return true;
  }
  state.dialogue = null;
  return false;
}

/** Talk to Eben. Handing over the spectacles is step 1; after that he remembers. */
export function talkToEben(state) {
  if (hasItem(state, ITEM_SPECTACLES) && state.stage === 0) {
    takeItem(state, ITEM_SPECTACLES);
    state.stage = STAGE_SPECTACLES;
    playPickup();
    say(state, [
      { speaker: 'Pip, courier', text: 'Your spectacles, Eben. One lens cracked since 1998 — I found them under the gears.' },
      ...ebenGreeting(STAGE_SPECTACLES),
    ]);
    return;
  }
  playChime();
  say(state, ebenGreeting(state.stage));
}

/** Search the workbench: step 1's object, the spectacles. */
export function searchWorkbench(state) {
  if (!state.spectaclesTaken) {
    const lines = workbenchLines(state); // read before the flag flips: the discovery lines
    state.spectaclesTaken = true;
    giveItem(state, ITEM_SPECTACLES);
    playPickup();
    say(state, lines);
    return;
  }
  say(state, workbenchLines(state));
}

/** Open the pantry: the sardine tin, Marmalade's price. */
export function openPantry(state) {
  if (!state.sardineTaken) {
    const lines = pantryLines(state); // read before the flag flips: the discovery lines
    state.sardineTaken = true;
    giveItem(state, ITEM_SARDINE);
    playPickup();
    say(state, lines);
    return;
  }
  say(state, pantryLines(state));
}

/** Open the brass drawer: shows the code dial (step 2's gate). */
export function openDrawer(state) {
  if (state.drawerOpen) {
    say(state, drawerLines(state));
    return;
  }
  if (state.stage < STAGE_SPECTACLES) {
    playDenied();
    say(state, [ebenHint(state.stage)]);
    return;
  }
  state.codePanelOpen = true;
  say(state, drawerLines(state));
}

/** Try the dial's current 4 digits against 1889. */
export function tryDrawerCode(state) {
  const correct = state.codeDigits.every((digit, i) => digit === DRAWER_CODE[i]);
  if (!correct) {
    playDenied();
    say(state, [{ speaker: 'Tick & Tock', text: `The dial clicks ${state.codeDigits.join('')} — wrong. The code is a year: the year on the clock's plaque.` }]);
    return false;
  }
  state.drawerOpen = true;
  state.codePanelOpen = false;
  state.stage = STAGE_KEY;
  state.keyTaken = true;
  giveItem(state, ITEM_KEY);
  playChime();
  say(state, [
    { speaker: 'Tick & Tock', text: '1889 — the dial turns, the drawer sighs open. Inside, on green velvet: the brass winding key, polished by 137 years of hands.' },
    ...ebenGreeting(STAGE_KEY),
  ]);
  return true;
}

/** The cat: sardines move her, compliments do not. Step 3. */
export function coaxCat(state) {
  if (state.catMoved) {
    say(state, catLines(state));
    return;
  }
  if (!hasItem(state, ITEM_SARDINE)) {
    playDenied();
    say(state, catLines(state));
    return;
  }
  takeItem(state, ITEM_SARDINE);
  state.catMoved = true;
  state.stage = STAGE_CAT;
  playPickup();
  say(state, [
    ...catLines(state),
    ...ebenGreeting(STAGE_CAT),
  ]);
}

/** The Harbor Clock: the final step — one brass key, one turn, midnight. */
export function windClock(state) {
  if (state.clockWound) {
    say(state, clockLines(state));
    return;
  }
  if (state.stage < STAGE_CAT) {
    playDenied();
    say(state, [
      ...clockLines(state),
      ebenHint(state.stage),
    ]);
    return;
  }
  if (!hasItem(state, ITEM_KEY)) {
    playDenied();
    say(state, [ebenHint(STAGE_KEY)]);
    return;
  }
  state.clockWound = true;
  state.stage = STAGE_WOUND;
  state.won = true;
  playMidnightBell();
  say(state, WIN_LINES);
}

/** Flavour hotspots: they answer at once, and never block the chain. */
export function lookOutWindow(state) { say(state, windowLines()); }
export function tryDoor(state) { say(state, doorLines()); }
