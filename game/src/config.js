// The Lantern Keeper's Attic — configuration: canvas, colours, hotspots, dialogue.
// Everything the game shows or says lives here, so the story can be tuned in one place.
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const COLORS = {
  wallTop: '#3a2a1e',
  wallBottom: '#241a12',
  floorTop: '#5a3d24',
  floorBottom: '#3a2716',
  beam: '#2c1e12',
  gold: '#f2c14e',
  goldDim: '#b98a2e',
  parchment: '#f5e6c4',
  ink: '#2b1d10',
  dialogueBg: 'rgba(24, 16, 8, 0.88)',
  dialogueBorder: '#f2c14e',
  rug: '#7a2e2e',
  rugTrim: '#d9a441',
  moon: '#f7f0d0',
  night: '#1b2a4a',
};

// Hotspots in 1280x720 scene coordinates. Every one is drawn with a glowing ring
// and a label, so the screenshots always show three or more usable hotspots.
export const HOTSPOTS = [
  { id: 'chest', label: 'Old Chest', x: 150, y: 470, w: 210, h: 150, cx: 255, cy: 545 },
  { id: 'bookshelf', label: 'Dusty Bookshelf', x: 470, y: 190, w: 210, h: 330, cx: 575, cy: 355 },
  { id: 'cat', label: 'Clockwork Cat', x: 730, y: 440, w: 160, h: 180, cx: 810, cy: 530 },
  { id: 'window', label: 'Moonlit Window', x: 950, y: 110, w: 230, h: 250, cx: 1065, cy: 235 },
  { id: 'lantern', label: "Grandma's Lantern", x: 380, y: 60, w: 100, h: 170, cx: 430, cy: 145 },
];

// Inventory items, in the order they can be found.
export const ITEMS = [
  { id: 'key', name: 'Brass Key', hint: 'Fits the old chest' },
  { id: 'jar', name: 'Firefly Jar', hint: 'Living light, wriggling' },
];

// The story's dialogue lines. The cat is the NPC who remembers what Mira did.
export const LINES = {
  intro: 'The lantern has gone out, and dusk is coming. Find a way to light it again.',
  chestLocked: "Locked tight. A brass key would fit this old lock.",
  chestOpen: "The key turns! Inside: a fresh wick and Grandma's note — 'Light is meant to be shared.'",
  chestAlreadyOpen: 'The chest stands open, empty but for the smell of cedar.',
  bookshelfKey: 'Behind the cookbooks — a brass key, warm as if it was waiting.',
  bookshelfAgain: 'Cookbooks, star charts, and one very smug dust bunny.',
  catFirst: 'Mrrp. The key hides where stories sleep, little keeper.',
  catKey: 'You found it! Now the window — fireflies carry living light. Catch some in the jar.',
  catJar: 'The jar glows! The lantern is thirsty for that light.',
  catDone: 'Purrr. The attic remembers being bright.',
  windowJar: 'I cup the fireflies into the old jam jar. Living light, wriggling and warm.',
  windowAgain: 'Moonlight and moths. The fireflies have moved on.',
  lanternDark: 'Dark and cold. It needs a living spark.',
  lanternLit: 'The lantern blooms. The whole attic glows gold.',
  useKeyChest: 'I fit the brass key into the chest and turn it.',
  useJarLantern: 'I lift the jar to the lantern, and the fireflies pour their light in.',
  useWrong: 'That does not belong there.',
  selectKey: 'Brass Key selected — click something to use it on.',
  selectJar: 'Firefly Jar selected — click something to use it on.',
  win: "The attic glows again — and Grandma's note was right: light is meant to be shared.",
};

export const OBJECTIVE = [
  'Find the brass key',
  'Ask the cat, catch the fireflies',
  'Open the chest',
  'Light the lantern',
];
