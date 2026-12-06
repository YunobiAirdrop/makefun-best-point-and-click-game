// Main: the game loop, the walking, and the screen — HUD, dialogue box, inventory
// strip, the brass drawer's code dial, and the midnight win overlay. It wires the
// modules together and owns nothing else.
import { freshState, hasItem } from './state.js';
import { drawScene, W, H } from './scene.js';
import { drawCat, drawEben, drawPip, CAT_CLOCK_SPOT, CAT_RUG_SPOT, EBEN_SPOT, PIP_START } from './characters.js';
import { HOTSPOTS, cursorLabelFor, hotspotAt, nextObjectiveId } from './hotspots.js';
import { advanceDialogue, coaxCat, lookOutWindow, openDrawer, openPantry, searchWorkbench, talkToEben, tryDrawerCode, tryDoor, windClock } from './puzzles.js';
import { bindInput, canvasPoint } from './input.js';
import { stageShot } from './shots.js';
import { playClick, playStep, playTick, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const labelEl = document.getElementById('cursor-label');
const statusEl = document.getElementById('status');

const ITEM_NAMES = {
  spectacles: 'Spectacles',
  'brass-key': 'Brass Key',
  sardine: 'Sardine Tin',
};

const ACTIONS = {
  talkToEben, searchWorkbench, openPantry, openDrawer, coaxCat, windClock,
  lookOutWindow, tryDoor,
};

// --- state -----------------------------------------------------------------
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
let state;
let pip;
if (shotName) {
  const staged = stageShot(shotName);
  state = staged.state;
  pip = staged.pip;
} else {
  state = freshState();
  pip = { ...PIP_START, walkPhase: 0, facing: 1, moving: false };
}

let target = null;        // { x, y, spot } Pip is walking to, or null
let pendingAction = null; // hotspot action to run when Pip arrives
let hoveredSpot = null;
let cycledIndex = -1;
let lastTick = 0;
let winAt = 0;

// --- walking ---------------------------------------------------------------
function walkTo(spot) {
  target = { x: spot.stand[0], y: spot.stand[1], spot };
  pendingAction = spot.action;
  pip.moving = true;
  state.dialogue = null;
  state.dialogueQueue = [];
}

function walkToFloor(x, y) {
  const clampedY = Math.max(560, Math.min(660, y));
  target = { x: Math.max(60, Math.min(1220, x)), y: clampedY, spot: null };
  pendingAction = null;
  pip.moving = true;
}

function stepWalk(dt) {
  if (!target) return;
  const dx = target.x - pip.x;
  const dy = target.y - pip.y;
  const dist = Math.hypot(dx, dy);
  const speed = 340 * (dt / 1000);
  if (dist <= speed) {
    pip.x = target.x;
    pip.y = target.y;
    pip.moving = false;
    const action = pendingAction;
    target = null;
    pendingAction = null;
    if (action && ACTIONS[action]) {
      playClick();
      ACTIONS[action](state);
      if (state.won) winAt = performance.now();
    }
    return;
  }
  pip.x += (dx / dist) * speed;
  pip.y += (dy / dist) * speed;
  pip.facing = dx >= 0 ? 1 : -1;
  pip.walkPhase += dt / 90;
  if (Math.floor(pip.walkPhase) !== Math.floor(pip.walkPhase - dt / 90)) playStep();
}

// --- dialogue / panels -----------------------------------------------------
function dialogueBox() {
  if (!state.dialogue) return null;
  return { x: 90, y: 576, w: 1100, h: 80 };
}

function inventoryStrip() {
  return { x: 90, y: 668, w: 1100, h: 44 };
}

function codePanel() {
  if (!state.codePanelOpen) return null;
  return { x: 440, y: 180, w: 400, h: 260 };
}

function codeDigitAt(x, y) {
  const panel = codePanel();
  if (!panel) return -1;
  for (let i = 0; i < 4; i += 1) {
    const dx = panel.x + 60 + i * 72;
    if (x >= dx && x <= dx + 56 && y >= panel.y + 90 && y <= panel.y + 150) return i;
  }
  return -1;
}

function codeUnlockAt(x, y) {
  const panel = codePanel();
  if (!panel) return false;
  return x >= panel.x + 120 && x <= panel.x + 280 && y >= panel.y + 180 && y <= panel.y + 222;
}

function inventorySlotAt(x, y) {
  const strip = inventoryStrip();
  if (y < strip.y || y > strip.y + strip.h) return -1;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = strip.x + 170 + i * 150;
    if (x >= sx && x <= sx + 140) return i;
  }
  return -1;
}

// --- clicks ----------------------------------------------------------------
function clickAt(x, y) {
  unlockAudio();
  // the code dial eats its own clicks
  if (state.codePanelOpen) {
    const digit = codeDigitAt(x, y);
    if (digit >= 0) {
      state.codeDigits[digit] = (state.codeDigits[digit] + 1) % 10;
      playClick();
      return;
    }
    if (codeUnlockAt(x, y)) {
      tryDrawerCode(state);
      return;
    }
    state.codePanelOpen = false;
    return;
  }
  // inventory: click an item to select it, click again to put it back
  const slot = inventorySlotAt(x, y);
  if (slot >= 0) {
    const item = state.inventory[slot];
    state.selectedItem = state.selectedItem === item ? null : item;
    playClick();
    return;
  }
  // dialogue: click advances, and clears when the queue is done
  if (state.dialogue) {
    const box = dialogueBox();
    if (box && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
      if (!advanceDialogue(state)) playClick();
      return;
    }
  }
  // win overlay: click anywhere restarts
  if (state.won && performance.now() - winAt > 1500) {
    restart();
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) {
    walkTo(spot);
    return;
  }
  if (y > 470) walkToFloor(x, y);
}

function restart() {
  state = freshState();
  pip = { ...PIP_START, walkPhase: 0, facing: 1, moving: false };
  target = null;
  pendingAction = null;
  winAt = 0;
}

function cycleHotspot(direction) {
  cycledIndex = (cycledIndex + direction + HOTSPOTS.length) % HOTSPOTS.length;
  const spot = HOTSPOTS[cycledIndex];
  hoveredSpot = spot;
  state.hintFlash = 45;
  statusEl.textContent = spot.label;
}

function useKey() {
  if (state.dialogue) {
    advanceDialogue(state);
    return;
  }
  if (state.codePanelOpen) {
    tryDrawerCode(state);
    return;
  }
  const spot = hoveredSpot || HOTSPOTS[cycledIndex >= 0 ? cycledIndex : 0];
  if (spot) walkTo(spot);
}

function nudge(direction) {
  walkToFloor(pip.x + direction * 60, pip.y);
}

function closePanels() {
  if (state.codePanelOpen) {
    state.codePanelOpen = false;
    return;
  }
  if (state.dialogue) {
    advanceDialogue(state);
  }
}

bindInput(canvas, labelEl, {
  state: () => state,
  hoverLabel: (spot) => cursorLabelFor(spot, state),
  clickAt: (x, y) => clickAt(x, y),
  cycleHotspot,
  useKey,
  closePanels,
  nudge,
});

// --- drawing ---------------------------------------------------------------
function drawHotspotMarkers(time) {
  const next = nextObjectiveId(state);
  for (const spot of HOTSPOTS) {
    const [rx, ry, rw, rh] = spot.rect;
    const cx = rx + rw / 2;
    const cy = Math.max(16, ry - 14);
    const isNext = spot.id === next;
    const isHovered = hoveredSpot && hoveredSpot.id === spot.id;
    if (!isNext && !isHovered) continue;
    const pulse = 0.55 + 0.35 * Math.sin(time / 300);
    ctx.save();
    ctx.globalAlpha = isHovered ? 0.95 : pulse;
    ctx.fillStyle = isNext ? '#ffd76a' : '#ffe9b0';
    ctx.beginPath();
    ctx.arc(cx, cy, isHovered ? 9 : 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b1a10';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#2b1a10';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(spot.verb.toUpperCase(), cx, cy + 3);
    ctx.restore();
    if (isHovered) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,233,176,0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.restore();
    }
  }
}

function drawDialogue() {
  if (!state.dialogue) return;
  const box = dialogueBox();
  ctx.fillStyle = 'rgba(18,12,6,0.92)';
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 2;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.fillStyle = '#c9a35c';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.dialogue.speaker, box.x + 18, box.y + 20);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '16px Georgia, serif';
  wrapText(state.dialogue.text, box.x + 18, box.y + 44, box.w - 36, 22);
  if (state.dialogueQueue.length > 0) {
    ctx.fillStyle = '#c9a35c';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', box.x + box.w - 14, box.y + 20);
  }
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawItemIcon(x, y, item) {
  if (item === 'spectacles') {
    ctx.strokeStyle = '#ffe9b0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 8, y, 7, 0, Math.PI * 2);
    ctx.arc(x + 26, y, 7, 0, Math.PI * 2);
    ctx.moveTo(x + 15, y);
    ctx.lineTo(x + 19, y);
    ctx.stroke();
  } else if (item === 'brass-key') {
    ctx.strokeStyle = '#d9b36a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 9, y, 6, 0, Math.PI * 2);
    ctx.moveTo(x + 15, y);
    ctx.lineTo(x + 32, y);
    ctx.moveTo(x + 27, y);
    ctx.lineTo(x + 27, y + 6);
    ctx.moveTo(x + 32, y);
    ctx.lineTo(x + 32, y + 6);
    ctx.stroke();
  } else if (item === 'sardine') {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(x, y - 7, 34, 14);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SARDINE', x + 17, y + 3);
  }
}

function drawInventory() {
  const strip = inventoryStrip();
  ctx.fillStyle = 'rgba(18,12,6,0.92)';
  ctx.fillRect(strip.x, strip.y, strip.w, strip.h);
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 2;
  ctx.strokeRect(strip.x, strip.y, strip.w, strip.h);
  ctx.fillStyle = '#c9a35c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('PIP\'S SATCHEL', strip.x + 14, strip.y + 28);
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('empty — click the workbench, the pantry, the drawer', strip.x + 170, strip.y + 28);
  }
  state.inventory.forEach((item, i) => {
    const sx = strip.x + 170 + i * 150;
    const selected = state.selectedItem === item;
    ctx.fillStyle = selected ? 'rgba(255,215,106,0.25)' : 'rgba(255,233,176,0.08)';
    ctx.fillRect(sx, strip.y + 6, 140, 32);
    ctx.strokeStyle = selected ? '#ffd76a' : '#8a6a2a';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, strip.y + 6, 140, 32);
    drawItemIcon(sx + 8, strip.y + 22, item);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(ITEM_NAMES[item] || item, sx + 48, strip.y + 27);
  });
}

function drawHud(time) {
  ctx.fillStyle = 'rgba(18,12,6,0.85)';
  ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TICK & TOCK — 14 Lantern Lane', 14, 22);
  const clockText = state.clockWound ? '12:00 — MIDNIGHT STRUCK' : '11:47 PM — 13 minutes to midnight';
  ctx.textAlign = 'right';
  ctx.fillText(clockText, W - 14, 22);
  ctx.textAlign = 'left';
  // objective line under the title bar
  const objectives = [
    'Find Eben\'s spectacles on the workbench',
    'Open the brass drawer — code 1889',
    'Lure Marmalade off the pendulum with a sardine',
    'Wind the Harbor Clock before midnight',
  ];
  const done = state.clockWound ? 4 : state.stage;
  ctx.fillStyle = 'rgba(18,12,6,0.7)';
  ctx.fillRect(14, 42, 430, 26);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '13px Georgia, serif';
  const label = state.clockWound ? 'DONE — forty-seven boats sail at dawn' : `TASK ${done + 1} OF 4 — ${objectives[Math.min(done, 3)]}`;
  ctx.fillText(label, 22, 60);
}

function drawCodePanel() {
  const panel = codePanel();
  if (!panel) return;
  ctx.fillStyle = 'rgba(10,6,3,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2b1a0e';
  ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 3;
  ctx.strokeRect(panel.x, panel.y, panel.w, panel.h);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE BRASS DRAWER', panel.x + panel.w / 2, panel.y + 36);
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Four digits. The code is a year —', panel.x + panel.w / 2, panel.y + 62);
  ctx.fillText('the year on the clock\'s plaque.', panel.x + panel.w / 2, panel.y + 82);
  for (let i = 0; i < 4; i += 1) {
    const dx = panel.x + 60 + i * 72;
    ctx.fillStyle = '#f4ead0';
    ctx.fillRect(dx, panel.y + 90, 56, 60);
    ctx.fillStyle = '#2b1a10';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(String(state.codeDigits[i]), dx + 28, panel.y + 132);
    ctx.fillStyle = '#c9a35c';
    ctx.font = '11px Georgia, serif';
    ctx.fillText('click to turn', dx + 28, panel.y + 168);
  }
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(panel.x + 120, panel.y + 180, 160, 42);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('UNLOCK', panel.x + panel.w / 2, panel.y + 207);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('click outside to step away', panel.x + panel.w / 2, panel.y + 244);
}

function drawWinOverlay(time) {
  if (!state.won) return;
  const age = Math.min(1, (performance.now() - winAt) / 2000);
  ctx.fillStyle = `rgba(247,200,115,${0.25 * age})`;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(18,12,6,0.88)';
  ctx.fillRect(290, 220, 700, 200);
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 3;
  ctx.strokeRect(290, 220, 700, 200);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MIDNIGHT — THE CLOCK LIVES', 640, 285);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Twelve strokes. Forty-seven boats sail at dawn.', 640, 325);
  ctx.fillText('Eben smiled for the first time in 47 days.', 640, 355);
  ctx.fillStyle = '#c9a35c';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('click anywhere to play again', 640, 395);
}

function frame(time) {
  const dt = Math.min(100, time - (lastTick || time));
  lastTick = time;
  stepWalk(dt);
  if (state.clockWound && Math.floor(time / 1000) !== Math.floor((time - dt) / 1000)) playTick();
  drawScene(ctx, state, time);
  // characters, back to front by height
  drawEben(ctx, EBEN_SPOT.x, EBEN_SPOT.y, time, state.stage > 0);
  const catSpot = state.catMoved ? CAT_RUG_SPOT : CAT_CLOCK_SPOT;
  drawCat(ctx, catSpot.x, catSpot.y, time, !state.catMoved);
  drawPip(ctx, pip.x, pip.y, pip.walkPhase, pip.facing, pip.moving);
  drawHotspotMarkers(time);
  drawHud(time);
  drawDialogue();
  drawInventory();
  drawCodePanel();
  drawWinOverlay(time);
  if (state.dialogue) statusEl.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
