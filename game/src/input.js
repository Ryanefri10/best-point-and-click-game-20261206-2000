// Mouse and keyboard input for Pip and the Clockwork Lighthouse.
// Clicks are mapped from page pixels to the 1280x720 logical view; hover
// state drives the hotspot glow and the pointer cursor. Keyboard: Tab /
// arrow keys cycle hotspots, Enter or Space uses the highlighted one,
// 1-5 select a pocket item, Esc puts an item away, M mutes, R restarts.

import { DIALOGUE, HOTSPOTS, INVENTORY, VIEW } from './config.js';
import { advanceDialogue, clickFloor, clickHotspot, clickInventory, hotspotAt, restart, startGame } from './world.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { toggleMute } from './audio.js';

export function attachInput(canvas, world) {
  let keys = new Set();

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = VIEW.width / rect.width;
    const scaleY = VIEW.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function inventoryIndexAt(x, y) {
    const inv = INVENTORY;
    if (y < inv.top + 6 || y > inv.top + 6 + inv.slot) return -1;
    const startX = 130;
    const slot = inv.slot + inv.gap;
    const i = Math.floor((x - startX) / slot);
    if (i < 0 || i > 4) return -1;
    const within = x - startX - i * slot;
    if (within < 0 || within > inv.slot) return -1;
    return i;
  }

  function inDialogue(x, y) {
    return (
      world.screen === SCREEN_PLAY &&
      world.dialogue !== null &&
      x >= 24 && x <= VIEW.width - 24 &&
      y >= DIALOGUE.top && y <= DIALOGUE.bottom
    );
  }

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toLogical(event);
    world.hover = null;
    world.hoverItem = null;
    if (world.screen === SCREEN_PLAY) {
      world.hover = hotspotAt(x, y);
      const idx = inventoryIndexAt(x, y);
      if (idx >= 0 && world.inventory[idx] !== undefined) world.hoverItem = idx;
      canvas.style.cursor = world.hover !== null || world.hoverItem !== null ? 'pointer' : 'default';
    } else {
      canvas.style.cursor = 'pointer';
    }
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toLogical(event);
    if (world.screen === SCREEN_TITLE) {
      startGame(world);
      return;
    }
    if (world.screen === SCREEN_WIN) {
      restart(world);
      return;
    }
    if (world.screen !== SCREEN_PLAY) return;
    if (inDialogue(x, y)) {
      advanceDialogue(world);
      return;
    }
    const idx = inventoryIndexAt(x, y);
    if (idx >= 0 && world.inventory[idx] !== undefined) {
      clickInventory(world, idx);
      return;
    }
    const hot = hotspotAt(x, y);
    if (hot !== null) {
      clickHotspot(world, hot);
      return;
    }
    if (y < INVENTORY.top && y < DIALOGUE.top) clickFloor(world, x);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'm' || key === 'M') {
      toggleMute();
      return;
    }
    if (key === 'r' || key === 'R') {
      if (world.screen !== SCREEN_TITLE) restart(world);
      return;
    }
    if (world.screen === SCREEN_TITLE && (key === 'Enter' || key === ' ')) {
      startGame(world);
      return;
    }
    if (world.screen === SCREEN_WIN && (key === 'Enter' || key === ' ')) {
      restart(world);
      return;
    }
    if (world.screen !== SCREEN_PLAY) return;
    if (key === 'Escape') {
      world.selected = null;
      return;
    }
    if (key >= '1' && key <= '5') {
      clickInventory(world, Number(key) - 1);
      return;
    }
    if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowLeft') {
      event.preventDefault();
      const dir = key === 'ArrowLeft' ? -1 : 1;
      const cur = world.hover === null ? -1 : HOTSPOTS.findIndex((h) => h.id === world.hover);
      const next = HOTSPOTS[(cur + dir + HOTSPOTS.length) % HOTSPOTS.length];
      world.hover = next.id;
      return;
    }
    if ((key === 'Enter' || key === ' ') && world.hover !== null) {
      event.preventDefault();
      clickHotspot(world, world.hover);
    }
  });

  window.addEventListener('keyup', (event) => {
    keys.delete(event.key);
  });
  keys = keys;
}
