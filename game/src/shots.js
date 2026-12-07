// Deterministic screenshot scenes (?shot=...): the same game, staged at four
// moments, so the screenshots are real renders of the game's own code.
import { LINES } from './config.js';

export function applyShot(world, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  world.screen = 'play';
  world.hover = null;
  if (shot === 'start') {
    world.screen = 'title';
  } else if (shot === 'play') {
    world.hasKey = true;
    world.metCat = true;
    world.speaker = 'Clockwork Cat';
    world.dialogue = LINES.catKey;
    world.log.push({ who: 'Clockwork Cat', text: LINES.catKey });
    world.steps = 1;
  } else if (shot === 'puzzle') {
    world.hasKey = true;
    world.hasJar = true;
    world.chestOpen = true;
    world.metCat = true;
    world.speaker = 'Mira';
    world.dialogue = LINES.chestOpen;
    world.log.push({ who: 'Mira', text: LINES.chestOpen });
    world.steps = 3;
  } else if (shot === 'complete') {
    world.hasKey = true;
    world.hasJar = true;
    world.chestOpen = true;
    world.lanternLit = true;
    world.metCat = true;
    world.steps = 4;
    world.clicks = 14;
    world.screen = 'win';
    world.speaker = 'Mira';
    world.dialogue = LINES.win;
  }
  return true;
}
