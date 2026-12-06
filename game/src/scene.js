// Scene: the painted shop interior of Tick & Tock, drawn in code — wooden floor,
// brick wall, the window over the harbour, the shelves of clocks, the workbench,
// the pantry, and the Harbor Clock herself, the focal point. No image files:
// every brushstroke is a canvas path, so the art is original and ships with the game.

export const W = 1280;
export const H = 720;
export const FLOOR_Y = 470;

/** A vertical gradient helper — the painter's base coat. */
function gradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** A soft radial glow, for lamplight and dawn. */
function glow(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function brickWall(ctx) {
  gradient(ctx, 0, 0, W, FLOOR_Y, [[0, '#6b4a2f'], [0.7, '#54382a'], [1, '#46301f']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 28; y < FLOOR_Y; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    const offset = (y / 46) % 2 === 0 ? 0 : 45;
    for (let x = offset; x < W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 46);
      ctx.stroke();
    }
  }
}

function floorBoards(ctx) {
  gradient(ctx, 0, FLOOR_Y, W, H - FLOOR_Y, [[0, '#7a5230'], [1, '#4a2f1a']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 30, H);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(W, FLOOR_Y);
  ctx.stroke();
  // a worn rug in the middle of the shop
  ctx.fillStyle = '#8e2f2f';
  ctx.beginPath();
  ctx.moveTo(480, 545);
  ctx.lineTo(800, 545);
  ctx.lineTo(830, 625);
  ctx.lineTo(450, 625);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217,179,106,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(510, 565);
  ctx.lineTo(770, 565);
  ctx.moveTo(500, 605);
  ctx.lineTo(780, 605);
  ctx.stroke();
}

function windowWithHarbour(ctx, dawn) {
  // frame
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(55, 55, 210, 230);
  const sky = dawn
    ? [[0, '#f7c873'], [0.6, '#e8905a'], [1, '#7a4a6b']]
    : [[0, '#0d1b33'], [0.6, '#1c3358'], [1, '#3a2b4a']];
  gradient(ctx, 67, 67, 186, 206, sky);
  // moon or low dawn sun
  ctx.fillStyle = dawn ? '#fff3c4' : '#f4ead0';
  ctx.beginPath();
  ctx.arc(dawn ? 200 : 105, dawn ? 90 : 105, dawn ? 26 : 20, 0, Math.PI * 2);
  ctx.fill();
  if (!dawn) {
    ctx.fillStyle = '#fff';
    for (const [sx, sy] of [[85, 85], [150, 95], [210, 80], [120, 150], [190, 160], [90, 200]]) {
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  // the 47 boats: hulls and lanterns on the water
  ctx.fillStyle = dawn ? '#c96a3a' : '#0a1428';
  ctx.fillRect(67, 205, 186, 68);
  for (let i = 0; i < 7; i += 1) {
    const bx = 75 + i * 26;
    ctx.fillStyle = '#2b1a10';
    ctx.beginPath();
    ctx.moveTo(bx, 232);
    ctx.lineTo(bx + 18, 232);
    ctx.lineTo(bx + 14, 240);
    ctx.lineTo(bx + 4, 240);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = dawn ? '#ffd76a' : '#ffca5a';
    ctx.fillRect(bx + 7, 224, 3, 6);
  }
  // mullions
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(155, 67, 10, 206);
  ctx.fillRect(67, 165, 186, 10);
  glow(ctx, 160, 170, 180, dawn ? 'rgba(255,190,90,0.25)' : 'rgba(120,160,255,0.12)');
}

function clockShelves(ctx) {
  // two shelves of small clocks and gears, upper wall
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(300, 130, 300, 14);
  ctx.fillRect(300, 250, 300, 14);
  const faces = ['#e8d9a8', '#c9d6e8', '#e8c9a8', '#d8e8c9', '#e8d9c9', '#c9c9e8'];
  for (let i = 0; i < 6; i += 1) {
    const x = 320 + (i % 3) * 95;
    const y = i < 3 ? 88 : 208;
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = faces[i];
    ctx.beginPath();
    ctx.arc(x, y, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b1a10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 13);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 9, y - 4);
    ctx.stroke();
  }
  // loose gears on the lower shelf
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 3;
  for (const [gx, gy, gr] of [[540, 240, 12], [565, 236, 9]]) {
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function harborClock(ctx, state, time) {
  const x = 905, y = 70, w = 255, h = 430;
  // case: dark oak, brass trim
  gradient(ctx, x, y, w, h, [[0, '#4a2c17'], [1, '#2b1a0e']]);
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 5;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
  // arched top with the shop's name
  ctx.fillStyle = '#c9a35c';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARBOR CLOCK · 1889', x + w / 2, y + 32);
  // face
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 130, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1a10';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#2b1a10';
  ctx.font = 'bold 13px Georgia, serif';
  for (let n = 1; n <= 12; n += 1) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(n), x + w / 2 + Math.cos(a) * 64, y + 130 + Math.sin(a) * 64 + 5);
  }
  // hands: stopped at 11:47, or 12:00 once wound
  const wound = state.clockWound;
  const hourAngle = wound ? -Math.PI / 2 : ((11 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minAngle = wound ? -Math.PI / 2 : (47 / 60) * Math.PI * 2 - Math.PI / 2;
  const cx = x + w / 2, cy = y + 130;
  ctx.strokeStyle = '#1a120a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 42, cy + Math.sin(hourAngle) * 42);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minAngle) * 62, cy + Math.sin(minAngle) * 62);
  ctx.stroke();
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  // pendulum window: brass rod swinging when wound, still when stopped
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  ctx.fillRect(x + 55, y + 250, w - 110, 190);
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 55, y + 250, w - 110, 190);
  const swing = wound ? Math.sin(time / 500) * 0.35 : 0;
  const px = x + w / 2, py = y + 258;
  const bobX = px + Math.sin(swing) * 55;
  const bobY = py + Math.cos(swing) * 130;
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();
  ctx.fillStyle = '#d9b36a';
  ctx.beginPath();
  ctx.arc(bobX, bobY, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.arc(bobX, bobY, 15, 0, Math.PI * 2);
  ctx.fill();
}

function brassDrawer(ctx, state) {
  const x = 620, y = 210, w = 140, h = 130;
  gradient(ctx, x, y, w, h, [[0, '#7a5a28'], [1, '#4a3410']]);
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.fillStyle = '#d9b36a';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BRASS DRAWER', x + w / 2, y + 22);
  // the 4-digit dial
  for (let i = 0; i < 4; i += 1) {
    const dx = x + 16 + i * 30;
    ctx.fillStyle = '#2b1a0e';
    ctx.fillRect(dx, y + 40, 26, 34);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(String(state.codeDigits[i]), dx + 13, y + 64);
  }
  ctx.fillStyle = state.drawerOpen ? '#2f7a3a' : '#c0392b';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 100, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(state.drawerOpen ? 'OPEN — the key is gone' : 'LOCKED · code is a year', x + w / 2, y + 122);
}

function workbench(ctx, state) {
  const x = 215, y = 420, w = 320, h = 150;
  // bench top and legs
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x, y, w, 22);
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(x + 14, y + 22, 18, h - 22);
  ctx.fillRect(x + w - 32, y + 22, 18, h - 22);
  // gears, tools, half-built clocks on top
  ctx.fillStyle = '#c9a35c';
  for (const [gx, gy, gr] of [[260, 405, 14], [300, 400, 10], [470, 402, 12]]) {
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2417';
    ctx.beginPath();
    ctx.arc(gx, gy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a35c';
  }
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(340, 392, 60, 26);
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(370, 405, 11, 0, Math.PI * 2);
  ctx.fill();
  // the spectacles glint until taken
  if (!state.spectaclesTaken) {
    ctx.strokeStyle = '#ffe9b0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(430, 408, 9, 0, Math.PI * 2);
    ctx.arc(452, 408, 9, 0, Math.PI * 2);
    ctx.moveTo(439, 408);
    ctx.lineTo(443, 408);
    ctx.stroke();
    glow(ctx, 441, 408, 26, 'rgba(255,233,176,0.5)');
  }
  // drawer front under the bench
  ctx.fillStyle = '#4a2c17';
  ctx.fillRect(x + 60, y + 60, 200, 60);
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 60, y + 60, 200, 60);
}

function pantry(ctx, state) {
  const x = 95, y = 370, w = 120, h = 210;
  gradient(ctx, x, y, w, h, [[0, '#5a3a22'], [1, '#3a2417']]);
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 3);
  ctx.lineTo(x + w / 2, y + h - 3);
  ctx.stroke();
  ctx.fillStyle = '#d9b36a';
  ctx.beginPath();
  ctx.arc(x + w / 2 - 8, y + h / 2, 5, 0, Math.PI * 2);
  ctx.arc(x + w / 2 + 8, y + h / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PANTRY', x + w / 2, y + 26);
  if (!state.sardineTaken) {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(x + 18, y + 150, 30, 18);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '9px Georgia, serif';
    ctx.fillText('SARDINE', x + 33, y + 162);
  }
}

function door(ctx) {
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(0, 380, 70, 230);
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 384, 62, 222);
  ctx.fillStyle = '#d9b36a';
  ctx.beginPath();
  ctx.arc(56, 500, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN', 35, 400);
  ctx.fillText('LANE', 35, 414);
}

function hangingLantern(ctx, x, y, time, dawn) {
  ctx.strokeStyle = '#2b1a10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, y - 26);
  ctx.stroke();
  const sway = Math.sin(time / 1400 + x) * 3;
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath();
  ctx.moveTo(x + sway - 16, y - 26);
  ctx.lineTo(x + sway + 16, y - 26);
  ctx.lineTo(x + sway + 12, y + 18);
  ctx.lineTo(x + sway - 12, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = dawn ? '#ffd76a' : '#ffca5a';
  ctx.beginPath();
  ctx.arc(x + sway, y - 4, 9, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, x + sway, y - 4, 70, dawn ? 'rgba(255,200,100,0.22)' : 'rgba(255,180,80,0.3)');
}

/** Draw the whole shop. `time` is the animation clock in ms. */
export function drawScene(ctx, state, time) {
  const dawn = state.clockWound;
  brickWall(ctx);
  floorBoards(ctx);
  windowWithHarbour(ctx, dawn);
  clockShelves(ctx);
  door(ctx);
  pantry(ctx, state);
  workbench(ctx, state);
  brassDrawer(ctx, state);
  harborClock(ctx, state, time);
  hangingLantern(ctx, 420, 90, time, dawn);
  hangingLantern(ctx, 830, 70, time, dawn);
  if (dawn) {
    glow(ctx, 1020, 200, 320, 'rgba(255,210,120,0.20)');
  }
}
