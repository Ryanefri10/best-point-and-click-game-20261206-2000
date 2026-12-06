// Game state and point-and-click rules for Pip and the Clockwork Lighthouse.
//
// One scene, one puzzle chain: drawer -> brass key -> chest -> glass lens ->
// great lamp -> oil the storm lantern -> light it -> the beam saves the ship.
// Clicking a hotspot walks Pip to it first, then the action runs. Clicking
// an inventory item selects it; clicking a hotspot with an item selected
// tries to use the item there. Dialogue is a single current line with a
// typewriter reveal; clicking the dialogue box finishes or clears it.

import { HOTSPOTS, ITEMS, LINES, NOTE_TEXT, TYPE_SPEED, WALK_SPEED } from './config.js';
import { sfx } from './audio.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const EVENT_WIN = 1;

export function createWorld(seed) {
  return {
    seed,
    screen: SCREEN_TITLE,
    time: 0, // seconds since play began (drives waves, clouds, gull)
    clicks: 0,
    startedAt: 0,
    // Pip, the apprentice keeper.
    pip: { x: 640, targetX: 640, walking: false, face: 1, bob: 0 },
    // Puzzle flags.
    drawerOpen: false,
    hasKey: false,
    chestOpen: false,
    hasLens: false,
    lensFitted: false,
    lanternOiled: false,
    lanternLit: false,
    lampLit: false,
    gullGone: false,
    peeked: false,
    // Inventory: item ids in strip order; selected id or null.
    inventory: ['oil', 'note'],
    selected: null,
    // Dialogue: { speaker, text, shown } — shown grows by TYPE_SPEED.
    dialogue: null,
    // Pending action once Pip arrives at a hotspot.
    pending: null,
    winAt: null,
    winTimer: 0,
    winScore: 0,
    hover: null, // hotspot id under the mouse, or null
    hoverItem: null, // inventory index under the mouse, or null
  };
}

export function startGame(world) {
  world.screen = SCREEN_PLAY;
  world.startedAt = world.time;
  world.clicks = 0;
  setDialogue(world, LINES.intro);
  sfx.click();
}

export function restart(world) {
  const seed = world.seed;
  const fresh = createWorld(seed);
  fresh.screen = SCREEN_PLAY;
  fresh.startedAt = fresh.time;
  Object.assign(world, fresh);
  setDialogue(world, LINES.intro);
}

export function setDialogue(world, line) {
  world.dialogue = { speaker: line.speaker, text: line.text, shown: 0 };
}

function dialogueDone(world) {
  return world.dialogue !== null && world.dialogue.shown >= world.dialogue.text.length;
}

export function advanceDialogue(world) {
  if (world.dialogue === null) return false;
  if (!dialogueDone(world)) {
    world.dialogue.shown = world.dialogue.text.length;
    return true;
  }
  world.dialogue = null;
  return true;
}

function addItem(world, id) {
  if (!world.inventory.includes(id)) world.inventory.push(id);
  sfx.pickup();
}

function removeItem(world, id) {
  world.inventory = world.inventory.filter((x) => x !== id);
  if (world.selected === id) world.selected = null;
}

function score(world) {
  const seconds = Math.max(0, Math.floor(world.time - world.startedAt));
  return Math.max(100, 1000 - 5 * world.clicks - 2 * seconds);
}

/** The action that runs when Pip arrives at a hotspot. Exported so the
 *  screenshot stager can stage a scene through the same action a player
 *  triggers by walking there. */
export function runHotspot(world, id) {
  const used = world.selected;
  switch (id) {
    case 'drawer': {
      if (!world.drawerOpen) {
        world.drawerOpen = true;
        world.hasKey = true;
        addItem(world, 'key');
        setDialogue(world, LINES.drawerKey);
        sfx.clunk();
      } else {
        setDialogue(world, LINES.drawerEmpty);
        sfx.click();
      }
      return;
    }
    case 'chest': {
      if (world.chestOpen) {
        setDialogue(world, LINES.chestEmpty);
        sfx.click();
        return;
      }
      if (used === 'key') {
        world.chestOpen = true;
        world.hasLens = true;
        removeItem(world, 'key');
        addItem(world, 'lens');
        setDialogue(world, LINES.chestOpen);
        sfx.unlock();
      } else if (used !== null) {
        setDialogue(world, LINES.useWrong);
        sfx.wrong();
      } else if (!world.hasKey) {
        setDialogue(world, LINES.chestNoKey);
        sfx.wrong();
      } else {
        setDialogue(world, LINES.chestLocked);
        sfx.wrong();
      }
      return;
    }
    case 'lamp': {
      if (world.lampLit) {
        setDialogue(world, LINES.lampLit);
        sfx.click();
        return;
      }
      if (!world.lensFitted) {
        if (used === 'lens') {
          world.lensFitted = true;
          removeItem(world, 'lens');
          setDialogue(world, LINES.lampLens);
          sfx.clunk();
        } else if (used !== null) {
          setDialogue(world, LINES.useWrong);
          sfx.wrong();
        } else {
          setDialogue(world, LINES.lampDark);
          sfx.click();
        }
        return;
      }
      // Lens fitted: the lamp still needs the lantern's flame to catch.
      if (world.lanternLit) {
        lightTheLamp(world);
      } else {
        setDialogue(world, { speaker: 'Pip', text: 'The lens is in. Now I need a flame — the storm lantern, oiled and lit.' });
        sfx.click();
      }
      return;
    }
    case 'lantern': {
      if (world.lanternLit) {
        setDialogue(world, LINES.lanternLit);
        sfx.click();
        return;
      }
      if (!world.lanternOiled) {
        if (used === 'oil') {
          world.lanternOiled = true;
          setDialogue(world, LINES.lanternOiled);
          sfx.clunk();
        } else if (used !== null) {
          setDialogue(world, LINES.useWrong);
          sfx.wrong();
        } else {
          setDialogue(world, LINES.lanternDry);
          sfx.click();
        }
        return;
      }
      // Oiled: lighting it also lights the great lamp when the lens is in.
      world.lanternLit = true;
      sfx.light();
      if (world.lensFitted) {
        lightTheLamp(world);
      } else {
        setDialogue(world, LINES.lanternLit);
      }
      return;
    }
    case 'telescope': {
      world.peeked = true;
      setDialogue(world, world.lampLit ? LINES.telescopeLens : LINES.telescope);
      sfx.click();
      return;
    }
    case 'gull': {
      if (world.gullGone) {
        setDialogue(world, LINES.gullGone);
      } else {
        world.gullGone = true;
        setDialogue(world, LINES.gull);
        sfx.squawk();
      }
      return;
    }
    default:
      return;
  }
}

function lightTheLamp(world) {
  world.lampLit = true;
  world.winAt = world.time;
  world.winTimer = 0;
  world.winScore = score(world);
  setDialogue(world, LINES.lampLit);
  sfx.win();
}

/** Click a hotspot: walk Pip there, then act. Returns true if handled. */
export function clickHotspot(world, id) {
  const spot = HOTSPOTS.find((h) => h.id === id);
  if (!spot) return false;
  world.clicks += 1;
  world.pip.targetX = spot.floorX;
  world.pip.walking = true;
  world.pending = id;
  sfx.step();
  return true;
}

/** Click an inventory slot: select the item, or read the note. */
export function clickInventory(world, index) {
  const id = world.inventory[index];
  if (id === undefined) return false;
  world.clicks += 1;
  if (id === 'note') {
    setDialogue(world, { speaker: 'Note', text: NOTE_TEXT });
    sfx.click();
    return true;
  }
  world.selected = world.selected === id ? null : id;
  const item = ITEMS[id];
  setDialogue(world, { speaker: 'Pip', text: `${item.name} — ${item.blurb}` });
  sfx.click();
  return true;
}

/** Click on empty floor: Pip walks there. */
export function clickFloor(world, x) {
  world.clicks += 1;
  world.selected = null;
  world.pip.targetX = Math.max(90, Math.min(1190, x));
  world.pip.walking = true;
  world.pending = null;
  sfx.step();
}

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
  }
  return null;
}

/** Advance the world by dt seconds. Returns EVENT_WIN when the win screen opens. */
export function step(world, dt) {
  world.time += dt;
  const pip = world.pip;
  if (pip.walking) {
    const dx = pip.targetX - pip.x;
    const stepLen = WALK_SPEED * dt;
    if (Math.abs(dx) <= stepLen) {
      pip.x = pip.targetX;
      pip.walking = false;
      pip.bob = 0;
      if (world.pending !== null) {
        const id = world.pending;
        world.pending = null;
        runHotspot(world, id);
      }
    } else {
      pip.x += Math.sign(dx) * stepLen;
      pip.face = Math.sign(dx);
      pip.bob += dt * 10;
    }
  }
  if (world.dialogue !== null && world.dialogue.shown < world.dialogue.text.length) {
    world.dialogue.shown = Math.min(
      world.dialogue.text.length,
      world.dialogue.shown + TYPE_SPEED * dt,
    );
  }
  if (world.lampLit && world.screen === SCREEN_PLAY) {
    world.winTimer += dt;
    if (world.winTimer >= 2.2) {
      world.screen = SCREEN_WIN;
      return EVENT_WIN;
    }
  }
  return 0;
}
