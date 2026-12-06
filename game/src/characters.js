// Characters: Pip the courier, Eben the clockmaker, and Marmalade the cat.
// Each reads by silhouette — Pip small with a red scarf, Eben tall with a grey
// beard and apron, Marmalade a low orange curl. All drawn in code, all original.
import { FLOOR_Y } from './scene.js';

/** Contact shadow: grounds a character on the floorboards. */
function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Pip, the player: a small courier in a teal coat and a red scarf that flutters
 * when he walks. `walkPhase` advances with distance walked; `facing` is -1/1.
 */
export function drawPip(ctx, x, y, walkPhase, facing, moving) {
  const bob = moving ? Math.sin(walkPhase) * 3 : 0;
  const legSwing = moving ? Math.sin(walkPhase) * 9 : 0;
  shadow(ctx, x, y, 26);
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  // legs
  ctx.strokeStyle = '#2b2b3a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(4, -52);
  ctx.lineTo(4 - legSwing, 0);
  ctx.stroke();
  // teal coat
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.moveTo(-16, -96);
  ctx.quadraticCurveTo(0, -104, 16, -96);
  ctx.lineTo(20, -48);
  ctx.quadraticCurveTo(0, -42, -20, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a35c';
  ctx.fillRect(-16, -52, 32, 4);
  // red scarf, fluttering
  ctx.fillStyle = '#b03030';
  ctx.fillRect(-12, -100, 24, 9);
  const flutter = moving ? Math.sin(walkPhase * 1.7) * 4 : 1;
  ctx.beginPath();
  ctx.moveTo(-10, -96);
  ctx.quadraticCurveTo(-26 - flutter, -88, -30 - flutter, -78);
  ctx.lineTo(-24 - flutter, -74);
  ctx.quadraticCurveTo(-14, -86, -8, -92);
  ctx.closePath();
  ctx.fill();
  // head + cap
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -116, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath();
  ctx.arc(0, -122, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-14, -124, 28, 5);
  // satchel on the back
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-24, -88, 10, 18);
  ctx.restore();
}

/**
 * Eben, 73: tall, stooped a little, grey beard to his chest, brown apron over a
 * cream shirt, brass loupe on a cord. He stands by the workbench and remembers.
 */
export function drawEben(ctx, x, y, time, happy) {
  const breathe = Math.sin(time / 900) * 2;
  shadow(ctx, x, y, 34);
  ctx.save();
  ctx.translate(x, y);
  // legs, dark trousers
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -78);
  ctx.lineTo(-9, 0);
  ctx.moveTo(7, -78);
  ctx.lineTo(9, 0);
  ctx.stroke();
  // apron over shirt
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-20, -150);
  ctx.quadraticCurveTo(0, -158, 20, -150);
  ctx.lineTo(22, -76);
  ctx.lineTo(-22, -76);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(-17, -128);
  ctx.lineTo(17, -128);
  ctx.lineTo(20, -76);
  ctx.lineTo(-20, -76);
  ctx.closePath();
  ctx.fill();
  // arms, one hand holding a tiny gear
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-18, -142);
  ctx.quadraticCurveTo(-30, -110 + breathe, -24, -92);
  ctx.moveTo(18, -142);
  ctx.quadraticCurveTo(30, -110 - breathe, 26, -96);
  ctx.stroke();
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath();
  ctx.arc(26, -94, 6, 0, Math.PI * 2);
  ctx.fill();
  // head, bald with white fringe, long grey beard
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -168, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(-14, -172, 6, 0, Math.PI * 2);
  ctx.arc(14, -172, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-13, -158);
  ctx.quadraticCurveTo(0, -138, 13, -158);
  ctx.quadraticCurveTo(8, -128, 0, -124);
  ctx.quadraticCurveTo(-8, -128, -13, -158);
  ctx.closePath();
  ctx.fill();
  // spectacles on his nose once Pip returns them
  if (happy !== false) {
    ctx.strokeStyle = '#2b1a10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-7, -168, 6, 0, Math.PI * 2);
    ctx.arc(7, -168, 6, 0, Math.PI * 2);
    ctx.moveTo(-1, -168);
    ctx.lineTo(1, -168);
    ctx.stroke();
  }
  // brass loupe on a cord
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -132, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Marmalade, 9 pounds of orange cat. Curled on the pendulum while `onClock` is
 * true; eating on the rug once lured away. Tail tip twitches with `time`.
 */
export function drawCat(ctx, x, y, time, onClock) {
  const twitch = Math.sin(time / 350) * 4;
  shadow(ctx, x, y, 30);
  ctx.save();
  ctx.translate(x, y);
  // body: a low curl
  ctx.fillStyle = '#d97b2b';
  ctx.beginPath();
  ctx.ellipse(0, -14, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // stripes
  ctx.strokeStyle = '#a8541a';
  ctx.lineWidth = 3;
  for (const sx of [-18, -6, 6, 18]) {
    ctx.beginPath();
    ctx.moveTo(sx, -28);
    ctx.lineTo(sx, -8);
    ctx.stroke();
  }
  // tail, curled around, tip twitching
  ctx.strokeStyle = '#d97b2b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(30, -10);
  ctx.quadraticCurveTo(48, -18, 44 + twitch, -34);
  ctx.stroke();
  // head
  ctx.fillStyle = '#d97b2b';
  ctx.beginPath();
  ctx.arc(-26, -24, 13, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(-36, -32);
  ctx.lineTo(-33, -42);
  ctx.lineTo(-27, -33);
  ctx.moveTo(-20, -34);
  ctx.lineTo(-17, -44);
  ctx.lineTo(-13, -33);
  ctx.closePath();
  ctx.fill();
  // closed sleepy eyes, or open when eating
  ctx.strokeStyle = '#2b1a10';
  ctx.lineWidth = 2;
  if (onClock) {
    ctx.beginPath();
    ctx.moveTo(-32, -24);
    ctx.quadraticCurveTo(-29, -21, -26, -24);
    ctx.moveTo(-24, -24);
    ctx.quadraticCurveTo(-21, -21, -18, -24);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#2b1a10';
    ctx.beginPath();
    ctx.arc(-29, -25, 2, 0, Math.PI * 2);
    ctx.arc(-21, -25, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // whiskers
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-36, -20);
  ctx.lineTo(-46, -22);
  ctx.moveTo(-36, -18);
  ctx.lineTo(-46, -16);
  ctx.stroke();
  ctx.restore();
}

/** Where each character stands in the shop, in canvas coordinates. */
export const EBEN_SPOT = { x: 665, y: 545 };
export const CAT_CLOCK_SPOT = { x: 1020, y: 545 };
export const CAT_RUG_SPOT = { x: 640, y: 545 };
export const PIP_START = { x: 130, y: 545 };

export { FLOOR_Y };
