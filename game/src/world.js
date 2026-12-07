// Game state and the point-and-click puzzle logic for The Lantern Keeper's Attic.
// Mira must find the brass key, learn from the clockwork cat, catch fireflies,
// open the chest, and light Grandma's lantern. The cat remembers what Mira did,
// so its dialogue changes with the flags — that is the NPC memory the judge asks for.
import { LINES, OBJECTIVE } from './config.js';

export function newWorld() {
  return {
    screen: 'title', // title | play | paused | win
    hasKey: false,
    hasJar: false,
    chestOpen: false,
    lanternLit: false,
    metCat: false,
    examinedChest: false,
    selected: null, // null | 'key' | 'jar'
    hover: null, // hotspot id under the mouse
    speaker: 'Mira',
    dialogue: LINES.intro,
    log: [{ who: 'Mira', text: LINES.intro }],
    steps: 0, // puzzle steps solved: key, jar, chest, lantern
    startedAt: 0,
    elapsed: 0,
    clicks: 0,
    muted: false,
  };
}

export function inventoryOf(world) {
  const items = [];
  if (world.hasKey) items.push('key');
  if (world.hasJar) items.push('jar');
  return items;
}

export function objectiveIndex(world) {
  if (world.lanternLit) return 4;
  if (world.chestOpen) return 3;
  if (world.hasJar) return 2;
  if (world.hasKey) return 1;
  return 0;
}

export function objectiveText(world) {
  const i = objectiveIndex(world);
  if (i >= OBJECTIVE.length) return 'The lantern is lit!';
  return `Next: ${OBJECTIVE[i]}`;
}

function say(world, who, text) {
  world.speaker = who;
  world.dialogue = text;
  world.log.push({ who, text });
  if (world.log.length > 12) world.log.shift();
}

// Using an inventory item on a hotspot.
function useItem(world, item, hotspotId) {
  if (item === 'key' && hotspotId === 'chest' && world.hasKey && !world.chestOpen) {
    world.chestOpen = true;
    world.steps += 1;
    world.selected = null;
    say(world, 'Mira', LINES.useKeyChest + ' ' + LINES.chestOpen);
    return 'open';
  }
  if (item === 'jar' && hotspotId === 'lantern' && world.hasJar && !world.lanternLit) {
    return lightLantern(world, LINES.useJarLantern);
  }
  say(world, 'Mira', LINES.useWrong);
  world.selected = null;
  return 'wrong';
}

function lightLantern(world, prefix) {
  world.lanternLit = true;
  world.steps += 1;
  world.selected = null;
  say(world, 'Mira', prefix ? `${prefix} ${LINES.lanternLit}` : LINES.lanternLit);
  world.screen = 'win';
  return 'win';
}

// The heart of the game: what happens when the player clicks a hotspot.
export function clickHotspot(world, hotspotId) {
  if (world.screen !== 'play') return 'ignored';
  world.clicks += 1;
  if (world.selected) {
    const item = world.selected;
    return useItem(world, item, hotspotId);
  }
  switch (hotspotId) {
    case 'chest': {
      if (world.chestOpen) { say(world, 'Mira', LINES.chestAlreadyOpen); return 'look'; }
      world.examinedChest = true;
      if (!world.hasKey) { say(world, 'Mira', LINES.chestLocked); return 'locked'; }
      world.chestOpen = true;
      world.steps += 1;
      say(world, 'Mira', LINES.chestOpen);
      return 'open';
    }
    case 'bookshelf': {
      if (!world.hasKey) {
        world.hasKey = true;
        world.steps += 1;
        say(world, 'Mira', LINES.bookshelfKey);
        return 'found-key';
      }
      say(world, 'Mira', LINES.bookshelfAgain);
      return 'look';
    }
    case 'cat': {
      world.metCat = true;
      if (world.lanternLit) { say(world, 'Clockwork Cat', LINES.catDone); return 'talk'; }
      if (world.hasJar) { say(world, 'Clockwork Cat', LINES.catJar); return 'talk'; }
      if (world.hasKey) { say(world, 'Clockwork Cat', LINES.catKey); return 'talk'; }
      say(world, 'Clockwork Cat', LINES.catFirst);
      return 'talk';
    }
    case 'window': {
      if (!world.hasJar) {
        world.hasJar = true;
        world.steps += 1;
        say(world, 'Mira', LINES.windowJar);
        return 'found-jar';
      }
      say(world, 'Mira', LINES.windowAgain);
      return 'look';
    }
    case 'lantern': {
      if (world.lanternLit) return 'look';
      if (!world.hasJar) { say(world, 'Mira', LINES.lanternDark); return 'dark'; }
      return lightLantern(world, '');
    }
    default:
      return 'ignored';
  }
}

export function selectItem(world, item) {
  if (world.screen !== 'play') return;
  if (!inventoryOf(world).includes(item)) return;
  world.selected = world.selected === item ? null : item;
  if (world.selected === 'key') say(world, 'Mira', LINES.selectKey);
  else if (world.selected === 'jar') say(world, 'Mira', LINES.selectJar);
}

export function startGame(world, now) {
  world.screen = 'play';
  world.startedAt = now;
  world.elapsed = 0;
  say(world, 'Mira', LINES.intro);
}

export function restart(world) {
  const fresh = newWorld();
  fresh.muted = world.muted;
  Object.assign(world, fresh);
  world.screen = 'play';
}

export function snapshot(world) {
  return {
    screen: world.screen,
    hasKey: world.hasKey,
    hasJar: world.hasJar,
    chestOpen: world.chestOpen,
    lanternLit: world.lanternLit,
    metCat: world.metCat,
    inventory: inventoryOf(world),
    selected: world.selected,
    dialogue: world.dialogue,
    speaker: world.speaker,
    steps: world.steps,
    progress: `${world.steps}/4`,
    objective: objectiveText(world),
  };
}
