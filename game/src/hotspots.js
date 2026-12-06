// Hotspots: every clickable thing in the shop, where it is, what the cursor says
// about it, and where Pip stands to use it. The cursor answers back — the label
// names the verb, so the player never guesses what a click will do.
import { hasItem } from './state.js';

// Canvas is 1280 x 720. Rectangles are [x, y, width, height]; stand points are
// where Pip stops (feet) before the action runs.
export const HOTSPOTS = [
  {
    id: 'harbor-clock', label: 'Wind the Harbor Clock', verb: 'Wind',
    rect: [905, 70, 255, 430], stand: [1010, 545],
    action: 'windClock',
  },
  {
    id: 'eben', label: 'Talk to Eben', verb: 'Talk',
    rect: [600, 300, 130, 260], stand: [640, 545],
    action: 'talkToEben',
  },
  {
    id: 'workbench', label: 'Search the workbench', verb: 'Search',
    rect: [215, 420, 320, 150], stand: [380, 545],
    action: 'searchWorkbench',
  },
  {
    id: 'drawer', label: 'Open the brass drawer', verb: 'Open',
    rect: [620, 210, 140, 130], stand: [690, 420],
    action: 'openDrawer',
  },
  {
    id: 'pantry', label: 'Open the pantry', verb: 'Open',
    rect: [95, 370, 120, 210], stand: [180, 545],
    action: 'openPantry',
  },
  {
    id: 'cat', label: 'Marmalade the cat', verb: 'Coax',
    rect: [960, 480, 120, 70], stand: [1000, 545],
    action: 'coaxCat',
  },
  {
    id: 'window', label: 'Look out the window', verb: 'Look',
    rect: [55, 55, 210, 230], stand: [170, 330],
    action: 'lookOutWindow',
  },
  {
    id: 'door', label: 'The door to Lantern Lane', verb: 'Look',
    rect: [0, 380, 70, 230], stand: [90, 545],
    action: 'tryDoor',
  },
];

/** The hotspot under canvas point (x, y), topmost last-defined first. */
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const spot = HOTSPOTS[i];
    const [rx, ry, rw, rh] = spot.rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return spot;
  }
  return null;
}

/** The label the cursor shows: verb + target, with the item in hand when relevant. */
export function cursorLabelFor(spot, state) {
  if (!spot) return null;
  if (spot.id === 'cat' && hasItem(state, 'sardine')) return 'Give sardine to Marmalade';
  if (spot.id === 'eben' && hasItem(state, 'spectacles')) return 'Give spectacles to Eben';
  if (spot.id === 'harbor-clock' && state.stage >= 3 && hasItem(state, 'brass-key')) return 'Wind the Harbor Clock — midnight!';
  return spot.label;
}

/** Hotspots that should shimmer until the player finds them (the next objective). */
export function nextObjectiveId(state) {
  if (!state.spectaclesTaken) return 'workbench';
  if (state.stage === 0) return 'eben';
  if (!state.drawerOpen) return 'drawer';
  if (!state.sardineTaken) return 'pantry';
  if (!state.catMoved) return 'cat';
  if (!state.clockWound) return 'harbor-clock';
  return null;
}
