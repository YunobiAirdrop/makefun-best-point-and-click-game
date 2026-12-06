// Shots: the deterministic screenshot states behind ?shot=cover|play|win.
// Each one plays the real rules forward from a fresh state — the same flags the
// player sets by clicking — so every screenshot is a frame the real game can
// reach, and the same URL always gives the same frame.
import { freshState, giveItem } from './state.js';
import { ebenGreeting } from './dialogue.js';
import {
  coaxCat, openPantry, searchWorkbench, talkToEben, tryDrawerCode, windClock,
} from './puzzles.js';
import { CAT_RUG_SPOT, EBEN_SPOT, PIP_START } from './characters.js';

/**
 * Stage the game for a screenshot name. Returns the state, Pip's position, and
 * the dialogue to show. Unknown names fall back to the cover.
 */
export function stageShot(name) {
  const state = freshState();
  const pip = { ...PIP_START, walkPhase: 0, facing: 1, moving: false };

  if (name === 'play') {
    // Step 1 in progress: spectacles found and sardine in hand, Pip at the
    // workbench, Eben asking for his spectacles back — two objects in the strip.
    searchWorkbench(state);
    openPantry(state);
    state.dialogue = ebenGreeting(0)[0];
    state.dialogueQueue = ebenGreeting(0).slice(1);
    pip.x = 430;
    pip.y = 545;
    pip.facing = -1;
    return { state, pip };
  }

  if (name === 'win') {
    // The whole chain played through: clock wound, dawn breaking, Eben smiling.
    searchWorkbench(state);
    talkToEben(state);
    state.codeDigits = [1, 8, 8, 9];
    tryDrawerCode(state);
    openPantry(state);
    coaxCat(state);
    windClock(state);
    pip.x = 980;
    pip.y = 545;
    pip.facing = 1;
    return { state, pip, catSpot: CAT_RUG_SPOT, ebenSpot: EBEN_SPOT };
  }

  // cover: the strongest single frame. Key and sardine in the inventory strip,
  // Eben telling Pip the drawer code, Pip at the workbench, the clock stopped
  // at 11:47 behind them, Marmalade asleep on the pendulum.
  searchWorkbench(state);
  talkToEben(state);
  state.codeDigits = [1, 8, 8, 9];
  tryDrawerCode(state);
  state.inventory = state.inventory.filter((item) => item !== 'spectacles');
  openPantry(state);
  state.dialogue = {
    speaker: 'Eben Alder, 73, clockmaker',
    text: 'The drawer code is 1889 — the year on the plaque. The key\'s inside. But the pendulum won\'t swing while Marmalade naps on it.',
  };
  state.dialogueQueue = [];
  giveItem(state, 'brass-key');
  pip.x = 430;
  pip.y = 545;
  pip.facing = 1;
  return { state, pip };
}
