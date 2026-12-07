// The Lantern Keeper's Attic — game loop and wiring.
// Canvas, state, input, sound and the deterministic screenshot scenes.
import { VIEW_W, VIEW_H } from './config.js';
import { newWorld, startGame, snapshot } from './world.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import * as sounds from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = newWorld();
const params = new URLSearchParams(window.location.search);
const staged = applyShot(world, params);

bindInput(canvas, world, sounds);

canvas.addEventListener('click', () => {
  if (world.screen === 'title') {
    startGame(world, performance.now());
    sounds.playClick();
  } else if (world.screen === 'win') {
    // A click on the win screen does nothing; R restarts.
  }
});

// The test hook: screenshots and play-tests read the live state from here.
window.__lantern = snapshot(world);
window.__lantern.staged = staged;

let last = performance.now();
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  if (world.screen === 'play') world.elapsed += dt;
  render(ctx, world, now);
  window.__lantern = snapshot(world);
  window.__lantern.staged = staged;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
