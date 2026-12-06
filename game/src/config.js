// Pip and the Clockwork Lighthouse — configuration.
// A point-and-click adventure: one painted lamp-room scene, a walking
// character, clickable hotspots, an inventory strip and a dialogue box.
// All art is drawn procedurally on canvas; no image or audio files, no
// network requests. Logical view is 1280x720, scaled to the window.

export const VIEW = { width: 1280, height: 720 };

// Layout bands (y coordinates).
export const SCENE = { top: 0, bottom: 556 }; // painted room
export const DIALOGUE = { top: 562, bottom: 636 }; // dialogue box
export const INVENTORY = { top: 644, bottom: 712, slot: 56, gap: 10 }; // strip
export const FLOOR_Y = 486; // where Pip's feet walk

// Palette: dusk in a lighthouse lamp room — warm brass against a cold sea.
export const PALETTE = {
  skyTop: '#2b3a67',
  skyMid: '#7a5a8e',
  skyLow: '#e08a4e',
  sunCore: '#ffd98a',
  seaDeep: '#1d3a52',
  seaLight: '#3f6d8a',
  wall: '#4a3428',
  wallDark: '#3a281e',
  floor: '#6b4a2f',
  floorDark: '#54371f',
  brass: '#c9973f',
  brassDark: '#8a6420',
  brassLight: '#f0c268',
  iron: '#5a6068',
  ironDark: '#3a3e44',
  wood: '#7a5230',
  woodDark: '#5d3c20',
  parchment: '#f2e3c0',
  ink: '#2e2118',
  dialogueBg: 'rgba(24, 16, 10, 0.92)',
  dialogueEdge: '#c9973f',
  lampGlow: '#ffd98a',
  beam: 'rgba(255, 217, 138, 0.35)',
};

// Hotspot definitions: id, label, rect (click/hover), floorX (where Pip
// stands to use it), and whether it stays usable after its puzzle is done.
export const HOTSPOTS = [
  { id: 'lamp', label: 'Great Lamp', x: 560, y: 84, w: 160, h: 196, floorX: 640 },
  { id: 'telescope', label: 'Brass Telescope', x: 958, y: 236, w: 176, h: 234, floorX: 1046 },
  { id: 'drawer', label: 'Old Drawer', x: 104, y: 352, w: 176, h: 118, floorX: 192 },
  { id: 'chest', label: 'Iron Chest', x: 872, y: 402, w: 196, h: 78, floorX: 970 },
  { id: 'lantern', label: 'Storm Lantern', x: 596, y: 396, w: 92, h: 74, floorX: 642 },
  { id: 'gull', label: 'Seagull', x: 268, y: 316, w: 96, h: 62, floorX: 316 },
];

// Inventory items: id, name, and a short description shown on examine.
export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', blurb: 'A dented oil can, still half full.' },
  note: { id: 'note', name: "Keeper's Note", blurb: 'Folded paper, in a careful hand.' },
  key: { id: 'key', name: 'Brass Key', blurb: 'Green with age. The keyhole is star-shaped.' },
  lens: { id: 'lens', name: 'Glass Lens', blurb: 'A round lens, bright as a held breath.' },
};

export const NOTE_TEXT =
  "Keeper's note: key in the drawer, lens in the chest, oil for the wick. Light the lamp before nightfall. — M.";

// Dialogue lines. speaker: 'Pip' | 'Note' | '' (narrator).
export const LINES = {
  intro: { speaker: 'Pip', text: 'The storm is coming, and a little ship is still out there. I have to light the great lamp before nightfall.' },
  drawerLocked: { speaker: 'Pip', text: 'An old drawer. The handle is stiff, but it opens.' },
  drawerKey: { speaker: 'Pip', text: 'Inside: a brass key, green with age. It must fit the old chest.' },
  drawerEmpty: { speaker: 'Pip', text: 'Empty now — just dust and a bent nail.' },
  chestLocked: { speaker: 'Pip', text: 'Locked tight. The keyhole is shaped like a little star.' },
  chestNoKey: { speaker: 'Pip', text: 'Locked. I need the key first — the drawer might hold it.' },
  chestOpen: { speaker: 'Pip', text: 'The chest sighs open. Inside, wrapped in cloth: a glass lens, still bright.' },
  chestEmpty: { speaker: 'Pip', text: 'The chest stands open, its cloth lining empty.' },
  lampDark: { speaker: 'Pip', text: 'The great lamp is dark. Its lens is missing — no lens, no beam.' },
  lampLens: { speaker: 'Pip', text: 'The lens clicks home. The lamp is whole again — it only needs light.' },
  lampLit: { speaker: 'Pip', text: 'The beam sweeps the sea — the little ship turns for home!' },
  lanternDry: { speaker: 'Pip', text: "The storm lantern's wick is dry as old paper. It needs oil." },
  lanternOiled: { speaker: 'Pip', text: 'Oil soaks the wick. One spark and it will burn.' },
  lanternLit: { speaker: 'Pip', text: 'The lantern catches — a small brave flame.' },
  telescope: { speaker: 'Pip', text: 'Through the brass tube: a little ship, fighting the swell. We have to light the lamp!' },
  telescopeLens: { speaker: 'Pip', text: 'Through the tube, clearer now: the ship is turning toward our light.' },
  gull: { speaker: 'Pip', text: 'The gull scolds me and flaps off into the dusk.' },
  gullGone: { speaker: 'Pip', text: 'Only feathers on the sill where the gull sat.' },
  useWrong: { speaker: 'Pip', text: "That doesn't fit here." },
  walkFirst: { speaker: '', text: '' },
};

export const WALK_SPEED = 150; // px per second
export const TYPE_SPEED = 34; // dialogue chars per second
