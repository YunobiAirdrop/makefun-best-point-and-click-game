// Dialogue: every line Eben, Pip and the room say. Eben remembers the stage, so the
// same hotspot answers differently after each thing the player does — that is the
// whole of the NPC's memory, and it lives here, nowhere else.
import { STAGE_START, STAGE_SPECTACLES, STAGE_KEY, STAGE_CAT, STAGE_WOUND } from './state.js';

export const SPEAKER_EBEN = 'Eben Alder, 73, clockmaker';
export const SPEAKER_PIP = 'Pip, courier';
export const SPEAKER_ROOM = 'Tick & Tock';

/** Eben's greeting, which changes with the stage — he never repeats himself. */
export function ebenGreeting(stage) {
  switch (stage) {
    case STAGE_START:
      return [
        { speaker: SPEAKER_EBEN, text: 'You\'re the courier? Good. The Harbor Clock stopped at 11:47 — thirteen minutes to midnight, and forty-seven boats waiting on it.' },
        { speaker: SPEAKER_EBEN, text: 'My hands shake too much to wind it, and I can\'t even read the plaque without my spectacles. They\'re somewhere on the workbench. Find them, Pip.' },
      ];
    case STAGE_SPECTACLES:
      return [
        { speaker: SPEAKER_EBEN, text: 'Ah — there they are. "Built 1889, by E. Alder, for the fishermen of Lantern Lane." The brass drawer\'s code is the year on the plaque: 1889. The winding key sleeps inside.' },
      ];
    case STAGE_KEY:
      return [
        { speaker: SPEAKER_EBEN, text: 'That key winds every clock I ever built — all 312 of them. But the pendulum won\'t swing while Marmalade naps on it. She only moves for sardines.' },
      ];
    case STAGE_CAT:
      return [
        { speaker: SPEAKER_EBEN, text: 'Marmalade\'s off the pendulum — first time in nine days. The key is yours, the clock is yours. Wind her, Pip, before the ferry bell.' },
      ];
    case STAGE_WOUND:
      return [
        { speaker: SPEAKER_EBEN, text: 'Twelve o\'clock. Forty-seven boats sail at dawn. You did that, Pip — a courier who winds clocks.' },
      ];
    default:
      return [{ speaker: SPEAKER_EBEN, text: 'Tick... tock. Listen to her. She\'s alive again.' }];
  }
}

/** What Eben says when the player tries a hotspot out of order. */
export function ebenHint(stage) {
  switch (stage) {
    case STAGE_START:
      return { speaker: SPEAKER_EBEN, text: 'Spectacles first, Pip — the workbench, under the brass gears. I can\'t read a thing without them.' };
    case STAGE_SPECTACLES:
      return { speaker: SPEAKER_EBEN, text: 'The brass drawer, Pip. Code 1889. The key\'s inside, and only the key winds her.' };
    case STAGE_KEY:
      return { speaker: SPEAKER_EBEN, text: 'Marmalade, Pip. Sardines in the pantry. A cat on a pendulum is a clock that won\'t tick.' };
    default:
      return { speaker: SPEAKER_EBEN, text: 'Wind the clock, Pip. The key, the clock, before midnight.' };
  }
}

export function workbenchLines(state) {
  if (state.spectaclesTaken) {
    return [{ speaker: SPEAKER_ROOM, text: 'The workbench: 214 gears, 3 half-built clocks, and one empty spectacles case. Eben\'s whole life, laid out in brass.' }];
  }
  return [
    { speaker: SPEAKER_PIP, text: 'There — under the gear pile. Eben\'s spectacles, one lens cracked since 1998. He never did fix them.' },
    { speaker: SPEAKER_ROOM, text: 'Spectacles taken. Eben can read again — and a clockmaker who can read remembers everything.' },
  ];
}

export function pantryLines(state) {
  if (state.sardineTaken) {
    return [{ speaker: SPEAKER_ROOM, text: 'The pantry: jam, tea, and 11 tins of sardines — Marmalade\'s salary, paid in fish.' }];
  }
  return [
    { speaker: SPEAKER_PIP, text: 'A tin of sardines, stamped "For Marmalade — DO NOT EAT (Pip)". Too late for the warning.' },
    { speaker: SPEAKER_ROOM, text: 'Sardine tin taken. Somewhere across the shop, a cat\'s ear just twitched.' },
  ];
}

export function catLines(state) {
  if (state.catMoved) {
    return [{ speaker: SPEAKER_ROOM, text: 'Marmalade eats on the rug, purring at 27 purrs a minute. The pendulum swings free behind her.' }];
  }
  if (state.inventory.includes('sardine')) {
    return [
      { speaker: SPEAKER_PIP, text: 'Here, Marmalade. One sardine, no tricks.' },
      { speaker: SPEAKER_ROOM, text: 'Marmalade uncurls from the pendulum, stretches to twice her length, and trots to the rug. The clock can breathe again.' },
    ];
  }
  return [{ speaker: SPEAKER_ROOM, text: 'Marmalade sleeps on the pendulum, all 9 pounds of her. She does not move for compliments. She moves for sardines.' }];
}

export function clockLines(state) {
  if (state.clockWound) {
    return [{ speaker: SPEAKER_ROOM, text: 'The Harbor Clock ticks at 60 beats a minute, steady as a heartbeat. 11:59 became 12:00 while you watched.' }];
  }
  if (state.stage < STAGE_CAT) {
    return [{ speaker: SPEAKER_ROOM, text: 'The Harbor Clock, built 1889, 137 years old. Stopped at 11:47. The pendulum hangs still — a cat is asleep on it.' }];
  }
  return [{ speaker: SPEAKER_ROOM, text: 'The pendulum swings free now. The keyhole glints: one brass key, one turn, and 137 years of ticking wake up.' }];
}

export function drawerLines(state) {
  if (state.drawerOpen) {
    return [{ speaker: SPEAKER_ROOM, text: 'The brass drawer stands open, empty now. Inside the lid, scratched in Eben\'s hand: "1889 — the year the sea gave us back the clock."' }];
  }
  return [{ speaker: SPEAKER_ROOM, text: 'A brass drawer with a 4-digit dial. Eben built it in 1889, the year the Harbor Clock was born. The code is a year.' }];
}

export function windowLines() {
  return [{ speaker: SPEAKER_ROOM, text: 'Lantern Lane at night: 47 fishing boats bob in the harbour, their lanterns lit, waiting for a clock that stopped at 11:47.' }];
}

export function doorLines() {
  return [{ speaker: SPEAKER_ROOM, text: 'The door to Lantern Lane. The ferry bell rings at midnight — thirteen minutes from now, and the clock still stopped.' }];
}

export const WIN_LINES = [
  { speaker: SPEAKER_ROOM, text: 'The key turns. The Harbor Clock shudders, ticks once — twice — and strikes twelve. Dawn breaks over the harbour in gold.' },
  { speaker: SPEAKER_EBEN, text: 'Twelve o\'clock. Forty-seven boats sail at dawn. You did that, Pip.' },
];
