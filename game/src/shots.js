// Screenshot scenes behind ?shot=start|play|puzzle|end. Each scene is staged
// through the game's own rules — the same hotspot actions a player triggers
// by walking there — so the frame is what a short real game looks like, and
// the same seed always gives the same frame.

import { SCREEN_WIN, runHotspot, setDialogue, startGame } from './world.js';
import { LINES } from './config.js';

const FLOOR_X = { drawer: 192, chest: 970, lamp: 640, lantern: 642, telescope: 1046, gull: 316 };

/** Place Pip at a hotspot and run its action, as arrival would. */
function useHotspot(world, id, selected = null) {
  world.selected = selected;
  world.pip.x = FLOOR_X[id];
  world.pip.targetX = FLOOR_X[id];
  world.pip.walking = false;
  world.pending = null;
  runHotspot(world, id);
  world.selected = null;
}

function openDrawer(world) {
  useHotspot(world, 'drawer');
}

function openChest(world) {
  useHotspot(world, 'chest', 'key');
}

function fitLens(world) {
  useHotspot(world, 'lamp', 'lens');
}

function oilLantern(world) {
  useHotspot(world, 'lantern', 'oil');
}

function lightLantern(world) {
  useHotspot(world, 'lantern');
}

/**
 * Stage the named scene (start, play, puzzle or end; any other name is
 * start). The world is left on the screen the renderer draws.
 */
export function stageShot(name, world) {
  if (name !== 'play' && name !== 'puzzle' && name !== 'end') {
    world.screen = 'title';
    world.time = 4;
    return;
  }
  startGame(world);
  world.time = 6;
  world.dialogue = null;

  if (name === 'play') {
    // Mid-game: drawer opened (brass key in pockets), Pip standing at the
    // chest with the key held, the locked-chest line showing.
    openDrawer(world);
    world.pip.x = 970;
    world.pip.targetX = 970;
    world.pip.face = 1;
    world.selected = 'key';
    setDialogue(world, LINES.chestLocked);
    world.dialogue.shown = world.dialogue.text.length;
    world.time = 26;
    return;
  }

  if (name === 'puzzle') {
    // Late game: key used, lens fitted, lantern oiled, Pip at the lamp,
    // "light it" line showing.
    openDrawer(world);
    openChest(world);
    fitLens(world);
    oilLantern(world);
    world.pip.x = 640;
    world.pip.targetX = 640;
    world.pip.face = -1;
    setDialogue(world, { speaker: 'Pip', text: 'The lens is in. The wick is oiled. Light it!' });
    world.dialogue.shown = world.dialogue.text.length;
    world.time = 58;
    return;
  }

  // end: the lamp lit, beam sweeping, win screen with the score.
  openDrawer(world);
  openChest(world);
  fitLens(world);
  oilLantern(world);
  world.clicks = 14; // a plausible click count for the staged win screen
  lightLantern(world);
  world.time = 90;
  world.screen = SCREEN_WIN;
}
