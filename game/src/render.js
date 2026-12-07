// Painted rendering for The Lantern Keeper's Attic — every pixel is drawn in code,
// no image files. A warm attic at dusk: moonlit window, dusty bookshelf, brass
// chest, a clockwork cat, Mira the lantern keeper, and Grandma's lantern.
import { COLORS, HOTSPOTS, ITEMS, VIEW_W, VIEW_H } from './config.js';
import { inventoryOf, objectiveText } from './world.js';
import { makeScatter } from './random.js';

const dust = makeScatter(7, 46, 60, 60, 1220, 640);
const fireflies = makeScatter(21, 14, 970, 130, 1160, 340);
const stars = makeScatter(99, 22, 960, 120, 1170, 330);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWallAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, COLORS.wallTop);
  wall.addColorStop(1, COLORS.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, 560);
  // Roof beams.
  ctx.fillStyle = COLORS.beam;
  ctx.fillRect(0, 0, VIEW_W, 26);
  ctx.save();
  ctx.translate(0, 0);
  ctx.fillRect(430, 26, 26, 534);
  ctx.fillRect(900, 26, 26, 534);
  ctx.restore();
  // Plank floor.
  const floor = ctx.createLinearGradient(0, 560, 0, VIEW_H);
  floor.addColorStop(0, COLORS.floorTop);
  floor.addColorStop(1, COLORS.floorBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, VIEW_W, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 580; y < VIEW_H; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // Rug under the scene's centre.
  ctx.fillStyle = COLORS.rug;
  ctx.beginPath();
  ctx.ellipse(640, 640, 330, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.rugTrim;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 640, 300, 42, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWindow(ctx, time, lit) {
  const x = 950, y = 110, w = 230, h = 250;
  ctx.fillStyle = '#101c33';
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#24365e');
  sky.addColorStop(1, '#0e1830');
  ctx.fillStyle = sky;
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 8);
  ctx.fill();
  // Moon and stars.
  ctx.fillStyle = COLORS.moon;
  ctx.beginPath(); ctx.arc(x + 170, y + 55, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#24365e';
  ctx.beginPath(); ctx.arc(x + 158, y + 48, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  for (const s of stars) {
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 0.001 * s.speed + s.phase);
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Window cross bars.
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(x + w / 2 - 5, y, 10, h);
  ctx.fillRect(x, y + h / 2 - 5, w, 10);
  // Fireflies drifting outside the glass.
  for (const f of fireflies) {
    const fx = f.x + Math.sin(time * 0.0006 * f.speed + f.phase) * 12;
    const fy = f.y + Math.cos(time * 0.0005 * f.speed + f.phase) * 8;
    const glow = lit ? 0.9 : 0.45 + 0.4 * Math.sin(time * 0.002 * f.speed + f.phase);
    ctx.globalAlpha = Math.max(0.15, glow);
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(fx, fy, f.r + 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 8;
  rr(ctx, x, y, w, h, 10);
  ctx.stroke();
}

function drawBookshelf(ctx) {
  const x = 470, y = 190, w = 210, h = 330;
  ctx.fillStyle = '#4a2f1c';
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  const spineColors = ['#8a3b2e', '#2e5d8a', '#5d8a2e', '#8a6d2e', '#6d2e8a', '#2e8a7a'];
  let ci = 0;
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 18 + shelf * 108;
    for (let i = 0; i < 7; i++) {
      const bx = x + 12 + i * 28;
      const bh = 78 + ((i * 37 + shelf * 11) % 18);
      ctx.fillStyle = spineColors[ci++ % spineColors.length];
      ctx.fillRect(bx, sy + 88 - bh, 22, bh);
      ctx.fillStyle = 'rgba(255,235,180,0.5)';
      ctx.fillRect(bx + 3, sy + 88 - bh + 8, 16, 4);
    }
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(x + 6, sy + 88, w - 12, 10);
  }
  // A brass key glints on the middle shelf until it is taken.
}

function drawChest(ctx, open) {
  const x = 150, y = 470, w = 210, h = 150;
  ctx.fillStyle = '#5a3418';
  rr(ctx, x, y + 30, w, h - 30, 10);
  ctx.fill();
  ctx.fillStyle = '#6d3f1e';
  ctx.beginPath();
  ctx.moveTo(x, y + 46);
  ctx.ellipse(x + w / 2, y + 46, w / 2, 52, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 8, y + 52, w - 16, h - 62);
  // Brass bands and lock.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(x + 44, y + 30, 14, h - 30);
  ctx.fillRect(x + w - 58, y + 30, 14, h - 30);
  ctx.fillStyle = open ? '#8a6d1f' : '#f2c14e';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 78, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1d10';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 78, 6, 0, Math.PI * 2); ctx.fill();
  if (open) {
    // Grandma's note floats out of the open chest, above the lid.
    ctx.fillStyle = '#f5e6c4';
    ctx.beginPath();
    ctx.moveTo(x + 58, y - 18);
    ctx.lineTo(x + 152, y - 18);
    ctx.lineTo(x + 138, y - 68);
    ctx.lineTo(x + 72, y - 68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2b1d10';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('“Light is meant', x + w / 2, y - 50);
    ctx.fillText('to be shared.”', x + w / 2, y - 32);
  }
}

function drawCat(ctx, time) {
  const cx = 810, cy = 530;
  const bob = Math.sin(time * 0.0012) * 3;
  // Body: a round clockwork cat, brass and teal.
  ctx.fillStyle = '#3f6d6a';
  ctx.beginPath(); ctx.ellipse(cx, cy + 40, 62, 52, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#35605d';
  ctx.beginPath(); ctx.arc(cx, cy - 18 + bob, 44, 0, Math.PI * 2); ctx.fill();
  // Ears.
  ctx.fillStyle = '#3f6d6a';
  ctx.beginPath(); ctx.moveTo(cx - 38, cy - 48 + bob); ctx.lineTo(cx - 26, cy - 84 + bob); ctx.lineTo(cx - 8, cy - 54 + bob); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 38, cy - 48 + bob); ctx.lineTo(cx + 26, cy - 84 + bob); ctx.lineTo(cx + 8, cy - 54 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.moveTo(cx - 32, cy - 52 + bob); ctx.lineTo(cx - 26, cy - 72 + bob); ctx.lineTo(cx - 14, cy - 54 + bob); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 32, cy - 52 + bob); ctx.lineTo(cx + 26, cy - 72 + bob); ctx.lineTo(cx + 14, cy - 54 + bob); ctx.closePath(); ctx.fill();
  // Brass gear on its chest.
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy + 42, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy + 42, 7, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + time * 0.0002;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 18, cy + 42 + Math.sin(a) * 18);
    ctx.lineTo(cx + Math.cos(a) * 25, cy + 42 + Math.sin(a) * 25);
    ctx.stroke();
  }
  // Glowing eyes.
  ctx.fillStyle = '#ffe066';
  ctx.beginPath(); ctx.ellipse(cx - 16, cy - 22 + bob, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 16, cy - 22 + bob, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1b2a20';
  ctx.beginPath(); ctx.ellipse(cx - 16, cy - 22 + bob, 2.5, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 16, cy - 22 + bob, 2.5, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Tail, curled with a brass tip.
  ctx.strokeStyle = '#3f6d6a';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 56, cy + 62);
  ctx.quadraticCurveTo(cx + 110, cy + 70, cx + 100, cy + 20);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(cx + 100, cy + 18, 8, 0, Math.PI * 2); ctx.fill();
  // Whiskers.
  ctx.strokeStyle = 'rgba(245,230,196,0.7)';
  ctx.lineWidth = 1.5;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(cx + side * 30, cy - 8 + bob); ctx.lineTo(cx + side * 62, cy - 16 + bob); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + side * 30, cy - 2 + bob); ctx.lineTo(cx + side * 62, cy + 2 + bob); ctx.stroke();
  }
}

function drawMira(ctx, time) {
  const x = 360, y = 520;
  const sway = Math.sin(time * 0.001) * 2;
  // Dress: deep teal with a cream apron.
  ctx.fillStyle = '#2e5d6d';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 100);
  ctx.quadraticCurveTo(x - 30, y - 10, x, y - 22);
  ctx.quadraticCurveTo(x + 30, y - 10, x + 34, y + 100);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5e6c4';
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 96);
  ctx.quadraticCurveTo(x - 16, y + 10, x, y + 2);
  ctx.quadraticCurveTo(x + 16, y + 10, x + 20, y + 96);
  ctx.closePath();
  ctx.fill();
  // Head and hair.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(x, y - 46, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath(); ctx.arc(x, y - 52, 23, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 23, y - 54, 8, 42);
  ctx.fillRect(x + 15, y - 54, 8, 42);
  // Hair bun with a brass pin.
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath(); ctx.arc(x, y - 72, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(x, y - 72, 3, 0, Math.PI * 2); ctx.fill();
  // Eyes and smile.
  ctx.fillStyle = '#2b1d10';
  ctx.beginPath(); ctx.arc(x - 8, y - 48, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 8, y - 48, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b1d10';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y - 40, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Arm reaching toward the scene, lantern in hand (unlit until the end).
  ctx.strokeStyle = '#2e5d6d';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 18, y + 6); ctx.lineTo(x + 52 + sway, y + 34); ctx.stroke();
  ctx.fillStyle = '#8a6d1f';
  ctx.beginPath(); ctx.arc(x + 56 + sway, y + 40, 9, 0, Math.PI * 2); ctx.fill();
}

function drawLantern(ctx, time, lit) {
  const cx = 430, cy = 145;
  // Chain from the beam.
  ctx.strokeStyle = '#8a6d1f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, 26); ctx.lineTo(cx, cy - 52); ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 190);
    glow.addColorStop(0, 'rgba(255, 214, 102, 0.55)');
    glow.addColorStop(1, 'rgba(255, 214, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 190, 0, Math.PI * 2); ctx.fill();
  }
  const flicker = lit ? Math.sin(time * 0.008) * 2 : 0;
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(cx - 22, cy - 58, 44, 12);
  ctx.fillStyle = lit ? '#ffe066' : '#4a3a22';
  rr(ctx, cx - 26, cy - 46, 52, 78, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 4;
  rr(ctx, cx - 26, cy - 46, 52, 78, 8);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - 46); ctx.lineTo(cx, cy + 32); ctx.stroke();
  if (lit) {
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 6 + flicker, 9, 18 + flicker, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(cx - 28, cy + 32, 56, 10);
}

function drawHotspotMarkers(ctx, world, time, showLabels) {
  for (const h of HOTSPOTS) {
    const hovered = world.hover === h.id;
    const pulse = 0.55 + 0.35 * Math.sin(time * 0.003 + h.cx);
    ctx.strokeStyle = hovered ? '#ffe066' : `rgba(242, 193, 78, ${pulse})`;
    ctx.lineWidth = hovered ? 4 : 3;
    ctx.beginPath();
    ctx.ellipse(h.cx, h.cy, h.w / 2, h.h / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Small diamond marker at the top of the ring.
    ctx.fillStyle = hovered ? '#ffe066' : COLORS.gold;
    ctx.save();
    ctx.translate(h.cx, h.cy - h.h / 2 - 6);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
    if (hovered || showLabels) {
      ctx.font = 'bold 17px Georgia, serif';
      const tw = ctx.measureText(h.label).width;
      const lx = Math.max(8, Math.min(VIEW_W - tw - 28, h.cx - tw / 2 - 10));
      const ly = h.cy - h.h / 2 - 34;
      ctx.fillStyle = 'rgba(24, 16, 8, 0.9)';
      rr(ctx, lx, ly, tw + 20, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, lx + 10, ly + 14);
    }
  }
}

function drawKeyOnShelf(ctx, hasKey) {
  if (hasKey) return;
  // The brass key glints on the bookshelf until Mira takes it.
  const x = 560, y = 296;
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y); ctx.lineTo(x + 26, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 20, y); ctx.lineTo(x + 20, y + 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 26, y); ctx.lineTo(x + 26, y + 7); ctx.stroke();
}

function drawInventory(ctx, world) {
  const items = inventoryOf(world);
  ctx.fillStyle = 'rgba(24, 16, 8, 0.85)';
  rr(ctx, 420, 640, 440, 64, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.goldDim;
  ctx.lineWidth = 2;
  rr(ctx, 420, 640, 440, 64, 10);
  ctx.stroke();
  ctx.fillStyle = '#f5e6c4';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 436, 658);
  const slots = [
    { id: 'key', x: 540, y: 648, w: 120, h: 56 },
    { id: 'jar', x: 680, y: 648, w: 120, h: 56 },
  ];
  for (const slot of slots) {
    const has = items.includes(slot.id);
    const selected = world.selected === slot.id;
    ctx.fillStyle = selected ? 'rgba(242,193,78,0.35)' : 'rgba(255,255,255,0.06)';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe066' : '#6b4a26';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    if (has) {
      if (slot.id === 'key') {
        ctx.strokeStyle = '#f2c14e';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(slot.x + 26, slot.y + 28, 10, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(slot.x + 36, slot.y + 28); ctx.lineTo(slot.x + 58, slot.y + 28); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(slot.x + 50, slot.y + 28); ctx.lineTo(slot.x + 50, slot.y + 36); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(slot.x + 58, slot.y + 28); ctx.lineTo(slot.x + 58, slot.y + 36); ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(255, 224, 102, 0.9)';
        rr(ctx, slot.x + 18, slot.y + 14, 34, 30, 6);
        ctx.fill();
        ctx.fillStyle = '#3a2c14';
        ctx.fillRect(slot.x + 28, slot.y + 8, 14, 8);
        ctx.fillStyle = '#ffe066';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.arc(slot.x + 26 + i * 9, slot.y + 30, 3, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = '#f5e6c4';
      ctx.font = '12px Georgia, serif';
      ctx.fillText(slot.id === 'key' ? 'Brass Key' : 'Firefly Jar', slot.x + 62, slot.y + 29);
    } else {
      ctx.fillStyle = 'rgba(245,230,196,0.4)';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('empty', slot.x + 44, slot.y + 29);
    }
  }
}

function drawDialogue(ctx, world) {
  const boxY = 560;
  ctx.fillStyle = COLORS.dialogueBg;
  rr(ctx, 40, boxY, 1200, 72, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.dialogueBorder;
  ctx.lineWidth = 2;
  rr(ctx, 40, boxY, 1200, 72, 12);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(world.speaker, 64, boxY + 26);
  ctx.fillStyle = '#f5e6c4';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, world.dialogue, 64, boxY + 52, 1150, 22);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(24, 16, 8, 0.75)';
  rr(ctx, 16, 12, 560, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText("The Lantern Keeper's Attic", 30, 30);
  ctx.fillStyle = '#f5e6c4';
  ctx.font = '14px Georgia, serif';
  const obj = objectiveText(world);
  const ow = ctx.measureText(obj).width;
  ctx.fillStyle = 'rgba(24, 16, 8, 0.75)';
  rr(ctx, VIEW_W - ow - 48, 12, ow + 32, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#f5e6c4';
  ctx.fillText(obj, VIEW_W - ow - 32, 30);
  ctx.fillStyle = '#c9a227';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('P pause · R restart · M sound · 1/2 use item · Click to explore', 30, VIEW_H - 8);
  if (world.muted) {
    ctx.fillStyle = '#c9a227';
    ctx.textAlign = 'right';
    ctx.fillText('muted', VIEW_W - 20, VIEW_H - 8);
    ctx.textAlign = 'left';
  }
}

function drawOverlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(12, 8, 4, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = accent;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, VIEW_W / 2, 300);
  ctx.fillStyle = '#f5e6c4';
  ctx.font = '20px Georgia, serif';
  let y = 350;
  for (const line of lines) {
    ctx.fillText(line, VIEW_W / 2, y);
    y += 34;
  }
  ctx.textAlign = 'left';
}

export function render(ctx, world, time) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawWallAndFloor(ctx);
  drawWindow(ctx, time, world.lanternLit);
  drawBookshelf(ctx);
  drawKeyOnShelf(ctx, world.hasKey);
  drawChest(ctx, world.chestOpen);
  drawMira(ctx, time);
  drawCat(ctx, time);
  drawLantern(ctx, time, world.lanternLit);
  // Dust motes drifting in the lamplight.
  ctx.fillStyle = '#ffe9a8';
  for (const d of dust) {
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(time * 0.001 * d.speed + d.phase);
    ctx.beginPath(); ctx.arc(d.x, d.y + Math.sin(time * 0.0004 + d.phase) * 6, d.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (world.screen === 'play' || world.screen === 'paused') {
    drawHotspotMarkers(ctx, world, time, world.screen === 'play');
    drawDialogue(ctx, world);
    drawInventory(ctx, world);
  }
  drawHud(ctx, world);
  if (world.screen === 'title') {
    drawOverlay(ctx, "The Lantern Keeper's Attic", [
      'A point and click tale of one small keeper,',
      'a clockwork cat, and a lantern gone dark.',
      '',
      'Click anywhere to begin — find the key, catch the light.',
    ], '#f2c14e');
  } else if (world.screen === 'paused') {
    drawOverlay(ctx, 'Paused', ['P to resume · R to restart'], '#f5e6c4');
  } else if (world.screen === 'win') {
    drawOverlay(ctx, 'The Attic Glows Again!', [
      'Mira lit the lantern. The fireflies hum, the cat purrs,',
      'and Grandma\'s note was right: light is meant to be shared.',
      '',
      `Solved in ${world.clicks} clicks — press R to play again.`,
    ], '#ffe066');
  }
}
