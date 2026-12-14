// Everything drawn: sky, water, pier, angler, line, bobber, fish, HUD, the
// day's log, the shop, and every screen. All art is drawn on canvas.
import { BAITS, COLOURS, DAY_CASTS, DAYS_TOTAL, PIER_X, RODS, SPECIES, TARGET_COINS, VIEW, WATER_TOP } from './config.js';
import { buttonRects, currentBait, currentRod, currentSpot, currentTime, dayCoins } from './world.js';
import { clamp, lerp } from './random.js';

export const SCREEN_TITLE = 'title';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align = 'left', weight = '600') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// Draw one fish of a species, facing right (flip to face left).
export function drawFish(ctx, speciesId, x, y, size, flip, alpha = 1) {
  const spec = SPECIES[speciesId];
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;
  const s = size / 40;
  ctx.fillStyle = spec.colour;
  ctx.strokeStyle = 'rgba(20, 40, 50, 0.35)';
  ctx.lineWidth = 1.5;
  if (spec.shape === 'eel') {
    ctx.beginPath();
    ctx.moveTo(-34 * s, 0);
    ctx.quadraticCurveTo(-10 * s, -10 * s, 12 * s, -4 * s);
    ctx.quadraticCurveTo(30 * s, 0, 34 * s, 3 * s);
    ctx.quadraticCurveTo(12 * s, 10 * s, -10 * s, 8 * s);
    ctx.quadraticCurveTo(-28 * s, 6 * s, -34 * s, 0);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = spec.belly;
    ctx.beginPath(); ctx.ellipse(6 * s, 4 * s, 16 * s, 3.5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22303a';
    ctx.beginPath(); ctx.arc(26 * s, -1 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  // Body.
  ctx.beginPath();
  ctx.ellipse(0, 0, 20 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // Tail.
  ctx.beginPath();
  ctx.moveTo(-16 * s, 0);
  ctx.lineTo(-30 * s, -10 * s);
  ctx.lineTo(-30 * s, 10 * s);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-4 * s, -10 * s);
  ctx.quadraticCurveTo(2 * s, -18 * s, 10 * s, -9 * s);
  ctx.closePath();
  ctx.fill();
  // Belly.
  ctx.fillStyle = spec.belly;
  ctx.beginPath();
  ctx.ellipse(2 * s, 4 * s, 14 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Species marks.
  if (spec.shape === 'perch') {
    ctx.strokeStyle = 'rgba(20, 60, 30, 0.5)';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.moveTo(i * 8 * s - 2 * s, -10 * s); ctx.lineTo(i * 8 * s + 2 * s, 10 * s); ctx.stroke();
    }
  }
  if (spec.shape === 'trout' || spec.shape === 'koi') {
    ctx.fillStyle = 'rgba(30, 30, 40, 0.55)';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath(); ctx.arc(-12 * s + i * 6 * s, (i % 2 ? -4 : 4) * s, 1.6 * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (spec.shape === 'carp') {
    ctx.strokeStyle = '#f7d08a';
    ctx.beginPath(); ctx.moveTo(14 * s, 6 * s); ctx.quadraticCurveTo(20 * s, 10 * s, 24 * s, 8 * s); ctx.stroke();
  }
  if (spec.shape === 'moonfin') {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(-2 * s, -6 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6 * s, -7 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
  }
  // Eye.
  ctx.fillStyle = '#22303a';
  ctx.beginPath(); ctx.arc(12 * s, -3 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(13 * s, -4 * s, 1 * s, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSky(ctx, world) {
  const t = currentTime(world);
  const g = ctx.createLinearGradient(0, 0, 0, WATER_TOP);
  g.addColorStop(0, t.sky[0]);
  g.addColorStop(0.55, t.sky[1]);
  g.addColorStop(1, t.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, WATER_TOP);
  // Sun or moon.
  ctx.fillStyle = t.sun;
  ctx.beginPath(); ctx.arc(1080, t.sunY, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.beginPath(); ctx.arc(1080, t.sunY, 52, 0, Math.PI * 2); ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + world.time * (6 + i * 2)) % 1500) - 120;
    const cy = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 44, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hills on the far shore.
  ctx.fillStyle = t.hill;
  ctx.beginPath();
  ctx.moveTo(0, WATER_TOP);
  ctx.quadraticCurveTo(220, WATER_TOP - 92, 470, WATER_TOP - 18);
  ctx.quadraticCurveTo(700, WATER_TOP - 110, 960, WATER_TOP - 30);
  ctx.quadraticCurveTo(1140, WATER_TOP - 70, 1280, WATER_TOP - 22);
  ctx.lineTo(1280, WATER_TOP);
  ctx.closePath();
  ctx.fill();
  // A lantern post on the far shore.
  ctx.strokeStyle = '#2c2418';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(880, WATER_TOP - 58); ctx.lineTo(880, WATER_TOP); ctx.stroke();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath(); ctx.arc(880, WATER_TOP - 66, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(247, 201, 72, 0.3)';
  ctx.beginPath(); ctx.arc(880, WATER_TOP - 66, 20, 0, Math.PI * 2); ctx.fill();
}

function drawWater(ctx, world) {
  const t = currentTime(world);
  const g = ctx.createLinearGradient(0, WATER_TOP, 0, VIEW.height);
  g.addColorStop(0, t.water[0]);
  g.addColorStop(0.5, t.water[1]);
  g.addColorStop(1, t.water[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_TOP, VIEW.width, VIEW.height - WATER_TOP);
  // Sun glitter on the water.
  ctx.fillStyle = 'rgba(255, 243, 196, 0.5)';
  for (let i = 0; i < 14; i += 1) {
    const x = 980 + Math.sin(world.time * 0.7 + i * 1.7) * 60 + (i % 3) * 26;
    const y = WATER_TOP + 14 + i * 24;
    const w = 26 + Math.sin(world.time * 1.3 + i) * 10;
    ctx.fillRect(x, y, w, 3);
  }
  // Wave lines.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = WATER_TOP + 26 + row * 62;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 32) {
      const yy = y + Math.sin(x * 0.02 + world.time * 1.4 + row * 2.1) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Lily pads at the pond.
  if (world.spotId === 'pond') {
    ctx.fillStyle = '#3f7d4a';
    for (const [lx, ly, lr] of [[420, 470, 26], [520, 560, 32], [980, 520, 24], [1080, 620, 30]]) {
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0.3, Math.PI * 2 - 0.3);
      ctx.lineTo(lx, ly);
      ctx.fill();
    }
    ctx.fillStyle = '#e8a0c8';
    ctx.beginPath(); ctx.arc(520, 552, 8, 0, Math.PI * 2); ctx.fill();
  }
  // Fish shadows under the surface.
  for (const s of world.shadows) {
    const wob = Math.sin(s.wobble) * 3;
    ctx.fillStyle = 'rgba(10, 40, 55, 0.35)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + wob, s.size, s.size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ripples.
  for (const r of world.ripples) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${clamp(r.alpha, 0, 1)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawPierAndAngler(ctx, world) {
  // Wooden pier from the left.
  ctx.fillStyle = '#8a5f3c';
  ctx.fillRect(0, 296, 210, 18);
  ctx.fillStyle = '#6e4a2e';
  for (let x = 8; x < 210; x += 34) ctx.fillRect(x, 296, 3, 18);
  ctx.fillRect(18, 314, 10, 40);
  ctx.fillRect(180, 314, 10, 40);
  // Lantern on the pier post.
  ctx.strokeStyle = '#2c2418';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(196, 296); ctx.lineTo(196, 238); ctx.stroke();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath(); ctx.arc(196, 228, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(247, 201, 72, 0.35)';
  ctx.beginPath(); ctx.arc(196, 228, 24, 0, Math.PI * 2); ctx.fill();
  // The angler: a small figure in a straw hat, facing the water.
  const ax = PIER_X; const ay = 296;
  ctx.fillStyle = '#3a5a7a';
  ctx.beginPath(); ctx.ellipse(ax, ay - 26, 13, 26, 0, 0, Math.PI * 2); ctx.fill(); // body
  ctx.fillStyle = '#e8c8a0';
  ctx.beginPath(); ctx.arc(ax + 2, ay - 58, 11, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(ax + 2, ay - 64, 20, 6, 0, 0, Math.PI * 2); ctx.fill(); // hat brim
  ctx.beginPath(); ctx.arc(ax + 2, ay - 66, 9, Math.PI, 0); ctx.fill(); // hat top
  // Rod: from the hands up and out over the water.
  const tipX = 178 + Math.sin(world.time * 0.8) * 2;
  const tipY = 250;
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ax + 8, ay - 34);
  ctx.quadraticCurveTo(150, 268, tipX, tipY);
  ctx.stroke();
  return { tipX, tipY };
}

function drawLineAndBobber(ctx, world, tip) {
  if (world.phase === 'idle' && world.screen === 'play') return;
  const b = world.bobber;
  const sag = world.phase === 'reeling' ? 12 : 26;
  const midX = (tip.tipX + b.x) / 2;
  const midY = Math.max(tip.tipY, b.y) + sag - 40;
  ctx.strokeStyle = 'rgba(240, 244, 245, 0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo(midX, midY, b.x, b.y);
  ctx.stroke();
  // Bobber.
  const bob = b.splash > 0 ? Math.sin(b.splash * Math.PI) * -8 : 0;
  ctx.fillStyle = '#e05a4e';
  ctx.beginPath(); ctx.arc(b.x, b.y + bob - 4, 7, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.beginPath(); ctx.arc(b.x, b.y + bob + 2, 7, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#22303a';
  ctx.fillRect(b.x - 1, b.y + bob - 12, 2, 6);
  // The hooked fish, on the end of the line.
  if (world.phase === 'reeling' && world.fight) {
    const fy = b.y + 26 + Math.sin(world.time * 10) * 5;
    drawFish(ctx, world.fight.species, b.x, fy, 44, false, 0.95);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(b.x - 12 + i * 12, fy + 18 + (i % 2) * 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Bite marker.
  if (world.phase === 'bite') {
    const pulse = 1 + Math.sin(world.time * 18) * 0.18;
    ctx.save();
    ctx.translate(b.x, b.y - 52);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#e05a4e';
    ctx.beginPath(); ctx.arc(0, -8, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    text(ctx, '!', 0, 2, 26, '#ffffff', 'center', '800');
    ctx.restore();
    text(ctx, 'STRIKE!  Click or press SPACE', b.x, b.y - 84, 17, '#ffffff', 'center', '800');
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLOURS.panel;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = COLOURS.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(16, 32, 40, 0.55)';
  roundRect(ctx, 12, 12, 1108, 46, 10);
  ctx.fill();
  text(ctx, `🎣 Lantern Fishing`, 26, 42, 20, '#fdf6e3', 'left', '800');
  text(ctx, `Day ${world.day}/${DAYS_TOTAL}`, 250, 42, 17, '#f7d08a');
  text(ctx, currentTime(world).name, 360, 42, 17, '#fdf6e3');
  text(ctx, `Casts left: ${world.castsLeft}`, 450, 42, 17, '#fdf6e3');
  // Coins and catch count, top right of the bar.
  text(ctx, `🪙 ${world.coins}`, 700, 42, 19, COLOURS.gold, 'left', '800');
  text(ctx, `🐟 ${world.stats.caught} caught`, 800, 42, 17, '#fdf6e3');
  text(ctx, `Target ${TARGET_COINS}c`, 940, 42, 17, '#a8d8b8');
  // Shop button.
  const b = buttonRects().shop;
  ctx.fillStyle = '#f7c948';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  text(ctx, '🛒 Shop  (S)', b.x + b.w / 2, b.y + 27, 17, '#22303a', 'center', '800');
  // Message line.
  if (world.messageT > 0 && world.message) {
    ctx.fillStyle = 'rgba(16, 32, 40, 0.7)';
    const w = ctx.measureText(world.message).width + 36;
    roundRect(ctx, 640 - w / 2, 66, w, 34, 9);
    ctx.fill();
    text(ctx, world.message, 640, 90, 16, '#fdf6e3', 'center');
  }
}

function drawLog(ctx, world) {
  panel(ctx, 1000, 76, 256, 330);
  text(ctx, `📒 Today's Catch`, 1016, 104, 17, '#f7d08a', 'left', '800');
  text(ctx, `${world.catches.length} fish · ${dayCoins(world)} coins`, 1016, 126, 14, '#fdf6e3');
  ctx.strokeStyle = 'rgba(247, 208, 138, 0.4)';
  ctx.beginPath(); ctx.moveTo(1016, 136); ctx.lineTo(1240, 136); ctx.stroke();
  if (world.catches.length === 0) {
    text(ctx, 'Nothing yet.', 1016, 162, 15, '#c8d6dd');
    text(ctx, 'Cast a line and', 1016, 184, 14, '#c8d6dd');
    text(ctx, 'the log fills up.', 1016, 204, 14, '#c8d6dd');
    text(ctx, 'Rare fish pay best.', 1016, 232, 14, '#a8d8b8');
  } else {
    const shown = world.catches.slice(-7);
    shown.forEach((c, i) => {
      const y = 160 + i * 22;
      text(ctx, `${c.name}`, 1016, y, 14, '#fdf6e3');
      text(ctx, `${c.kg}kg · ${c.coins}c`, 1240, y, 14, COLOURS.gold, 'right');
    });
  }
  // Gear line under the log.
  text(ctx, `Rod: ${currentRod(world).name}`, 1016, 348, 14, '#fdf6e3');
  text(ctx, `Bait: ${currentBait(world).name}`, 1016, 370, 14, '#fdf6e3');
  text(ctx, `Spot: ${currentSpot(world).name}`, 1016, 392, 14, '#fdf6e3');
}

function drawSpots(ctx, world) {
  const b = buttonRects();
  b.spots.forEach((r, i) => {
    const spot = [ 'pier', 'pond', 'channel' ][i];
    const active = world.spotId === spot;
    ctx.fillStyle = active ? '#f7c948' : 'rgba(16, 32, 40, 0.75)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = COLOURS.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, `${i + 1} · ${[ 'Lantern Pier', 'Lily Pond', 'Deep Channel' ][i]}`, r.x + r.w / 2, r.y + 26, 15, active ? '#22303a' : '#fdf6e3', 'center', '800');
  });
  if (!world.shopOpen && world.phase !== 'reeling') {
    text(ctx, 'Click the water to cast · Space to strike · hold mouse / Space to reel · S shop · M mute', 640, 652, 14, 'rgba(253, 246, 227, 0.9)', 'center');
  }
}

function drawReelMeters(ctx, world) {
  if (world.phase !== 'reeling' || !world.fight) return;
  const f = world.fight;
  const cx = 640;
  // Distance bar: the fish is coming in.
  panel(ctx, cx - 220, 596, 440, 56);
  text(ctx, 'REEL IT IN — hold to reel, ease off when the line strains', cx, 616, 13, '#f7d08a', 'center', '800');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, cx - 200, 624, 400, 12, 6); ctx.fill();
  ctx.fillStyle = COLOURS.green;
  roundRect(ctx, cx - 200, 624, 400 * (1 - f.distance / 100), 12, 6); ctx.fill();
  text(ctx, f.running ? '⚠ It is running!' : 'Steady…', cx - 200, 652, 13, f.running ? '#ff9a8a' : '#fdf6e3');
  // Tension bar.
  const tx = cx + 230;
  text(ctx, 'LINE', tx, 616, 13, '#f7d08a', 'center', '800');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, tx - 60, 624, 120, 12, 6); ctx.fill();
  ctx.fillStyle = f.tension > 75 ? COLOURS.red : COLOURS.gold;
  roundRect(ctx, tx - 60, 624, 120 * (f.tension / 100), 12, 6); ctx.fill();
  text(ctx, `${Math.round(f.tension)}%`, tx, 652, 13, '#fdf6e3', 'center');
}

function drawCatchPanel(ctx, world) {
  if (world.phase !== 'caught' || !world.lastCatch) return;
  const c = world.lastCatch;
  ctx.fillStyle = 'rgba(10, 20, 26, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 440, 150, 400, 300);
  text(ctx, '🎉 Caught!', 640, 196, 30, COLOURS.gold, 'center', '800');
  drawFish(ctx, c.species, 640, 260, 110, false, 1);
  text(ctx, c.name, 640, 320, 24, '#fdf6e3', 'center', '800');
  text(ctx, `${c.kg} kg  ·  +${c.coins} coins`, 640, 350, 19, COLOURS.gold, 'center', '800');
  text(ctx, `Total today: ${world.catches.length} fish · ${dayCoins(world)} coins`, 640, 384, 16, '#fdf6e3', 'center');
  text(ctx, 'Click or press Enter to keep fishing', 640, 424, 15, '#c8d6dd', 'center');
}

function drawLostPanel(ctx, world) {
  if (world.phase !== 'lost') return;
  panel(ctx, 440, 250, 400, 120);
  text(ctx, world.lastLoss === 'snap' ? '💥 Line snapped!' : '💨 It got away!', 640, 296, 24, '#ff9a8a', 'center', '800');
  text(ctx, 'Ease off the reel when the line strains.', 640, 330, 15, '#fdf6e3', 'center');
  text(ctx, 'Click to cast again', 640, 354, 14, '#c8d6dd', 'center');
}

function drawShop(ctx, world) {
  if (!world.shopOpen) return;
  ctx.fillStyle = 'rgba(10, 20, 26, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 340, 80, 600, 580);
  text(ctx, '🛒 Tackle Shop', 370, 122, 26, COLOURS.gold, 'left', '800');
  text(ctx, `Your coins: ${world.coins}`, 640, 122, 18, '#fdf6e3', 'center', '800');
  const b = buttonRects();
  text(ctx, 'Rods — cast farther, hold more tension', 370, 158, 16, '#f7d08a', 'left', '800');
  RODS.forEach((r, i) => {
    const y = 164 + i * 84;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, 370, y, 540, 76, 10); ctx.fill();
    text(ctx, r.name, 386, y + 28, 18, '#fdf6e3', 'left', '800');
    text(ctx, r.desc, 386, y + 54, 14, '#c8d6dd');
    text(ctx, r.price === 0 ? 'Owned' : `${r.price}c`, 700, y + 30, 16, COLOURS.gold, 'right', '800');
    const rb = b.rodBuy[i];
    const owned = world.rodId === r.id;
    ctx.fillStyle = owned ? 'rgba(255,255,255,0.2)' : '#f7c948';
    roundRect(ctx, rb.x, rb.y, rb.w, rb.h, 8); ctx.fill();
    text(ctx, owned ? 'In use' : 'Buy', rb.x + rb.w / 2, rb.y + 23, 15, '#22303a', 'center', '800');
  });
  text(ctx, 'Bait — bites come sooner, rare fish notice', 370, 424, 16, '#f7d08a', 'left', '800');
  BAITS.forEach((ba, i) => {
    const y = 432 + i * 68;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, 370, y, 540, 60, 10); ctx.fill();
    text(ctx, ba.name, 386, y + 26, 18, '#fdf6e3', 'left', '800');
    text(ctx, ba.desc, 386, y + 50, 14, '#c8d6dd');
    text(ctx, ba.price === 0 ? 'Owned' : `${ba.price}c`, 700, y + 28, 16, COLOURS.gold, 'right', '800');
    const bb = b.baitBuy[i];
    const owned = world.baitId === ba.id;
    ctx.fillStyle = owned ? 'rgba(255,255,255,0.2)' : '#f7c948';
    roundRect(ctx, bb.x, bb.y, bb.w, bb.h, 8); ctx.fill();
    text(ctx, owned ? 'In use' : 'Buy', bb.x + bb.w / 2, bb.y + 23, 15, '#22303a', 'center', '800');
  });
  if (world.shopMsg) text(ctx, world.shopMsg, 640, 648, 15, COLOURS.gold, 'center');
  const cb = buttonRects().shopClose;
  ctx.fillStyle = '#f7c948';
  roundRect(ctx, cb.x, cb.y, cb.w, cb.h, 8); ctx.fill();
  text(ctx, 'Close (S)', cb.x + cb.w / 2, cb.y + 24, 15, '#22303a', 'center', '800');
}

function drawTitle(ctx, world) {
  drawSky(ctx, world);
  drawWater(ctx, world);
  const tip = drawPierAndAngler(ctx, world);
  void tip;
  ctx.fillStyle = 'rgba(10, 20, 26, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, '🎣', 640, 150, 72, '#ffffff', 'center');
  text(ctx, 'LANTERN FISHING', 640, 220, 64, '#fdf6e3', 'center', '800');
  text(ctx, 'Three days. Three waters. One lantern-lit rod.', 640, 262, 22, '#f7d08a', 'center');
  text(ctx, 'Cast where the fish are, strike when the bobber dips,', 640, 300, 18, '#fdf6e3', 'center');
  text(ctx, 'and reel with a light hand — a strained line snaps.', 640, 326, 18, '#fdf6e3', 'center');
  text(ctx, `Earn ${TARGET_COINS} coins in ${DAYS_TOTAL} days to win the season.`, 640, 362, 18, '#a8d8b8', 'center');
  const b = buttonRects().start;
  ctx.fillStyle = '#f7c948';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  text(ctx, 'Start fishing  (Enter)', b.x + b.w / 2, b.y + 37, 22, '#22303a', 'center', '800');
  text(ctx, 'Mouse + keyboard · no network · your catches are logged on the right', 640, 650, 14, 'rgba(253,246,227,0.85)', 'center');
}

function drawDayEnd(ctx, world) {
  const total = world.dayTotals[world.dayTotals.length - 1];
  drawSky(ctx, world);
  drawWater(ctx, world);
  ctx.fillStyle = 'rgba(10, 20, 26, 0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 390, 130, 500, 380);
  text(ctx, `🌙 Day ${world.day} done`, 640, 186, 32, COLOURS.gold, 'center', '800');
  text(ctx, `${total.fish} fish caught`, 640, 240, 22, '#fdf6e3', 'center');
  text(ctx, `worth ${total.coins} coins`, 640, 276, 22, COLOURS.gold, 'center', '800');
  text(ctx, `Season total: ${world.coins} coins of ${TARGET_COINS}`, 640, 318, 18, '#fdf6e3', 'center');
  text(ctx, 'The log so far:', 640, 356, 16, '#f7d08a', 'center');
  world.allCatches.slice(-5).forEach((c, i) => {
    text(ctx, `${c.name} — ${c.kg}kg · ${c.coins}c`, 640, 384 + i * 24, 15, '#fdf6e3', 'center');
  });
  const b = buttonRects().next;
  ctx.fillStyle = '#f7c948';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  text(ctx, 'Next day  (Enter)', b.x + b.w / 2, b.y + 37, 22, '#22303a', 'center', '800');
}

function drawFinal(ctx, world) {
  drawSky(ctx, world);
  drawWater(ctx, world);
  ctx.fillStyle = 'rgba(10, 20, 26, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const won = world.coins >= TARGET_COINS;
  panel(ctx, 390, 120, 500, 420);
  text(ctx, won ? '🏆 Season won!' : '🎣 Season over', 640, 180, 34, won ? COLOURS.gold : '#fdf6e3', 'center', '800');
  text(ctx, `${world.stats.caught} fish · ${world.coins} coins`, 640, 232, 22, '#fdf6e3', 'center');
  text(ctx, won ? `You beat the ${TARGET_COINS}-coin target!` : `Target was ${TARGET_COINS} coins — so close.`, 640, 268, 18, won ? COLOURS.gold : '#c8d6dd', 'center');
  text(ctx, `Casts ${world.stats.casts} · snapped ${world.stats.snapped} · escaped ${world.stats.escaped}`, 640, 306, 16, '#fdf6e3', 'center');
  text(ctx, 'Best catch:', 640, 344, 16, '#f7d08a', 'center');
  const best = [...world.allCatches].sort((a, b2) => b2.coins - a.coins)[0];
  if (best) {
    drawFish(ctx, best.species, 640, 396, 90, false, 1);
    text(ctx, `${best.name} — ${best.kg}kg · ${best.coins}c`, 640, 452, 18, '#fdf6e3', 'center');
  } else {
    text(ctx, 'No fish this season.', 640, 396, 16, '#c8d6dd', 'center');
  }
  const b = buttonRects().again;
  ctx.fillStyle = '#f7c948';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  text(ctx, 'Fish again  (Enter)', b.x + b.w / 2, b.y + 37, 22, '#22303a', 'center', '800');
}

export function render(ctx, world) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.screen === 'title') { drawTitle(ctx, world); return; }
  if (world.screen === 'dayend') { drawDayEnd(ctx, world); return; }
  if (world.screen === 'final') { drawFinal(ctx, world); return; }
  // Play screen.
  drawSky(ctx, world);
  drawWater(ctx, world);
  const tip = drawPierAndAngler(ctx, world);
  drawLineAndBobber(ctx, world, tip);
  drawParticles(ctx, world);
  drawHud(ctx, world);
  drawLog(ctx, world);
  drawSpots(ctx, world);
  drawReelMeters(ctx, world);
  drawCatchPanel(ctx, world);
  drawLostPanel(ctx, world);
  drawShop(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(247, 201, 72, ${world.flash * 0.18})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (world.phase === 'idle' && world.castsLeft > 0 && world.screen === 'play') {
    const pulse = 0.6 + Math.sin(world.time * 3) * 0.25;
    ctx.fillStyle = `rgba(253, 246, 227, ${pulse})`;
    text(ctx, 'Click the water to cast', 640, 470, 20, `rgba(253, 246, 227, ${pulse})`, 'center', '800');
  }
}
