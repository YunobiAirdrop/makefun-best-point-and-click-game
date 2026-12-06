// Input: mouse and keyboard. A click walks Pip to the hotspot and uses it the
// moment he arrives — walking and using answer at once, never a wait. Tab cycles
// hotspots, Enter uses the nearest, Escape closes dialogue. The cursor label
// lives in the DOM so it tracks the real mouse, not the canvas scale.
import { hotspotAt, cursorLabelFor } from './hotspots.js';
import { unlockAudio } from './audio.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/**
 * Wire the canvas to the game. `hooks` carries the game's callbacks:
 * clickHotspot(spot), clickFloor(x, y), advanceDialogue(), cycleHotspot(),
 * useNearestHotspot(), closePanels(), inventoryClick(index).
 */
export function bindInput(canvas, labelEl, hooks) {
  let hovered = null;
  let mouse = { x: 0, y: 0 };

  function updateHover(event) {
    mouse = { x: event.clientX, y: event.clientY };
    const point = canvasPoint(canvas, event);
    hovered = hotspotAt(point.x, point.y);
    const label = hooks.hoverLabel ? hooks.hoverLabel(hovered) : cursorLabelFor(hovered, hooks.state());
    if (label) {
      labelEl.textContent = label;
      labelEl.style.display = 'block';
      labelEl.style.left = `${mouse.x + 14}px`;
      labelEl.style.top = `${mouse.y + 16}px`;
      canvas.style.cursor = 'pointer';
    } else {
      labelEl.style.display = 'none';
      canvas.style.cursor = 'default';
    }
  }

  canvas.addEventListener('pointermove', updateHover);
  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    const point = canvasPoint(canvas, event);
    if (hooks.clickAt) hooks.clickAt(point.x, point.y, event);
  });
  canvas.addEventListener('pointerleave', () => {
    labelEl.style.display = 'none';
    canvas.style.cursor = 'default';
    hovered = null;
  });

  window.addEventListener('keydown', (event) => {
    unlockAudio();
    if (event.key === 'Tab') {
      event.preventDefault();
      if (hooks.cycleHotspot) hooks.cycleHotspot(event.shiftKey ? -1 : 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (hooks.useKey) hooks.useKey();
    } else if (event.key === 'Escape') {
      if (hooks.closePanels) hooks.closePanels();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      if (hooks.nudge) hooks.nudge(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  return {
    hoveredSpot: () => hovered,
  };
}
