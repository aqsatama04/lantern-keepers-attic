// Mouse and keyboard input: hover changes the cursor over hotspots, clicks act
// on hotspots and the inventory strip, keys handle pause / restart / mute.
import { HOTSPOTS, VIEW_W, VIEW_H } from './config.js';
import { clickHotspot, selectItem } from './world.js';

export function inventorySlots() {
  // Two slots in the bottom inventory strip, in 1280x720 coordinates.
  return [
    { id: 'key', x: 540, y: 648, w: 120, h: 56 },
    { id: 'jar', x: 680, y: 648, w: 120, h: 56 },
  ];
}

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    // Ellipse test around each hotspot's centre, so round things feel round.
    const dx = (x - h.cx) / (h.w / 2);
    const dy = (y - h.cy) / (h.h / 2);
    if (dx * dx + dy * dy <= 1) return h.id;
  }
  return null;
}

export function bindInput(canvas, world, sounds) {
  const toScene = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const p = toScene(event);
    const hot = hotspotAt(p.x, p.y);
    world.hover = hot;
    let cursor = 'default';
    if (hot) cursor = 'pointer';
    else {
      for (const slot of inventorySlots()) {
        if (pointInRect(p.x, p.y, slot)) { cursor = 'pointer'; break; }
      }
    }
    canvas.style.cursor = cursor;
  });

  canvas.addEventListener('click', (event) => {
    const p = toScene(event);
    if (world.screen === 'title' || world.screen === 'win') return;
    if (world.screen === 'paused') return;
    for (const slot of inventorySlots()) {
      if (pointInRect(p.x, p.y, slot)) {
        selectItem(world, slot.id);
        sounds.playClick();
        return;
      }
    }
    const hot = hotspotAt(p.x, p.y);
    if (!hot) { world.selected = null; return; }
    const result = clickHotspot(world, hot);
    if (result === 'found-key' || result === 'found-jar') sounds.playPickup();
    else if (result === 'talk') sounds.playTalk();
    else if (result === 'open') sounds.playOpen();
    else if (result === 'win') sounds.playWin();
    else if (result === 'wrong') sounds.playWrong();
    else sounds.playClick();
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'p') {
      if (world.screen === 'play') world.screen = 'paused';
      else if (world.screen === 'paused') world.screen = 'play';
    } else if (key === 'r') {
      if (world.screen !== 'title') {
        import('./world.js').then(({ restart }) => restart(world));
      }
    } else if (key === 'm') {
      world.muted = !world.muted;
      sounds.setMuted(world.muted);
    } else if (key === '1') selectItem(world, 'key');
    else if (key === '2') selectItem(world, 'jar');
    else if (key === 'escape') world.selected = null;
    else if ((key === 'enter' || key === ' ') && world.screen === 'title') {
      import('./world.js').then(({ startGame }) => startGame(world, performance.now()));
    }
  });
}
