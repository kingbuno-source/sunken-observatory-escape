// room-art.js — paints the Sunken Observatory study in one frame: perspective
// walls and floorboards, the three-lock steel door, star chart, stopped
// clock, telescope, desk, fern, painting safe, fuse box and rug hatch.
// Everything is canvas vector art with a seeded scatter for stars and books.

import { roundRect, drawSparkle } from './items.js';

export const ROOM = { top: 58, floor: 646, backL: 170, backR: 1110, backT: 84, backB: 486 };
export const DOOR = { x: 896, y: 100, w: 208, h: 386 };

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function label(ctx, text, x, y, size = 13, color = '#e9d9ae') {
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = 'rgba(16,20,32,.82)';
  roundRect(ctx, x - w / 2, y - size * 0.78, w, size * 1.56, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,.55)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 1);
}

export function drawRoom(ctx, state, time) {
  drawShell(ctx, state);
  drawBookshelf(ctx, state);
  drawGrandfatherClock(ctx, state, time);
  drawStarChart(ctx, state, 404, 112, 208, 196, true);
  drawWindow(ctx, state, time);
  drawPaintingAndSafe(ctx, state);
  drawSteelDoor(ctx, state, time);
  drawFuseBox(ctx, state, time);
  drawRugAndHatch(ctx, state);
  drawDesk(ctx, state, time);
  drawTelescope(ctx, state);
  drawFernPot(ctx, state, time);
  drawFloorClutter(ctx, state);
  drawCat(ctx, time);
  drawLightAndAir(ctx, state, time);
}

function drawShell(ctx, state) {
  const { top, floor, backL, backR, backT, backB } = ROOM;
  // back wall: deep teal plaster with panel mouldings
  const wall = ctx.createLinearGradient(0, backT, 0, backB);
  wall.addColorStop(0, '#274b57'); wall.addColorStop(0.6, '#1d3a47'); wall.addColorStop(1, '#162c38');
  ctx.fillStyle = wall;
  ctx.fillRect(backL, backT, backR - backL, backB - backT);
  ctx.strokeStyle = 'rgba(214,178,106,.20)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const x = backL + 18 + i * 154;
    ctx.strokeRect(x, backT + 16, 132, 150);
    ctx.strokeRect(x, backT + 196, 132, 150);
  }
  // damask dots
  ctx.fillStyle = 'rgba(233,217,174,.07)';
  for (let x = backL + 30; x < backR - 10; x += 46)
    for (let y = backT + 34; y < backB - 16; y += 46) {
      ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  // side walls
  poly(ctx, [[0, top], [backL, backT], [backL, backB], [0, floor]], '#1a3342');
  poly(ctx, [[backR, backT], [1280, top], [1280, floor], [backR, backB]], '#203d4c');
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(backL, backT); ctx.lineTo(backL, backB);
  ctx.moveTo(backR, backT); ctx.lineTo(backR, backB); ctx.stroke();
  // ceiling + beams + hanging star lamp
  poly(ctx, [[0, top], [1280, top], [backR, backT], [backL, backT]], '#12222e');
  ctx.fillStyle = '#0d1a24';
  for (const bx of [300, 560, 820]) poly(ctx, [[bx, top], [bx + 26, top], [bx + 14, backT], [bx - 12, backT]], '#0d1a24');
  ctx.strokeStyle = '#3a2c18'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, top); ctx.lineTo(640, 104); ctx.stroke();
  const lampGlow = ctx.createRadialGradient(640, 122, 4, 640, 122, 150);
  lampGlow.addColorStop(0, 'rgba(255,214,130,.34)'); lampGlow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = lampGlow; ctx.fillRect(470, 58, 340, 230);
  drawStarLamp(ctx, 640, 124, 26);
  // floorboards in perspective
  poly(ctx, [[0, floor], [backL, backB], [backR, backB], [1280, floor]], '#4a3220');
  const rnd = seeded(77);
  for (let i = 0; i <= 14; i++) {
    const bx = backL + (backR - backL) * (i / 14);
    const fx = (1280) * (i / 14);
    ctx.strokeStyle = 'rgba(20,12,6,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx, backB); ctx.lineTo(fx, floor); ctx.stroke();
  }
  for (let i = 1; i < 5; i++) {
    const t = i / 5, y = backB + (floor - backB) * t * t;
    ctx.strokeStyle = 'rgba(20,12,6,.4)';
    ctx.beginPath(); ctx.moveTo(backL - 170 * t, y); ctx.lineTo(backR + 170 * t, y); ctx.stroke();
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(${120 + rnd() * 60},${80 + rnd() * 40},40,${0.05 + rnd() * 0.08})`;
    ctx.fillRect(rnd() * 1280, backB + rnd() * (floor - backB), 30 + rnd() * 90, 3);
  }
  // skirting
  ctx.fillStyle = '#2c1d10';
  ctx.fillRect(backL, backB - 14, backR - backL, 14);
  // cobweb, top-left corner
  ctx.strokeStyle = 'rgba(220,230,240,.35)'; ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(backL, backT + i * 14); ctx.lineTo(backL + 56 - i * 8, backT); ctx.stroke();
  }
  for (let r = 14; r < 58; r += 14) {
    ctx.beginPath(); ctx.arc(backL, backT, r, 0, Math.PI / 2); ctx.stroke();
  }
  void state;
}

function drawStarLamp(ctx, cx, cy, r) {
  ctx.save(); ctx.translate(cx, cy);
  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
  grad.addColorStop(0, '#ffe9b0'); grad.addColorStop(1, '#c98f2e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a5514'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
}

function drawBookshelf(ctx, state) {
  const x = 182, y = 118, w = 120, h = 368;
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.fillRect(x + 8, y + h - 6, w, 14);
  const wood = ctx.createLinearGradient(x, 0, x + w, 0);
  wood.addColorStop(0, '#5d3d22'); wood.addColorStop(0.5, '#77512e'); wood.addColorStop(1, '#4c3018');
  ctx.fillStyle = wood; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#3d2712'; ctx.fillRect(x - 5, y - 12, w + 10, 16);
  ctx.fillStyle = '#2e1c0c'; ctx.fillRect(x + 8, y + 10, w - 16, h - 22);
  const rnd = seeded(1234);
  const spineColors = ['#7a2e2e', '#2e5a7a', '#3f6b3a', '#8a6a2a', '#5a3a6e', '#94502e', '#2a6e6a', '#a33b2e'];
  for (let shelf = 0; shelf < 5; shelf++) {
    const sy = y + 16 + shelf * 70;
    let bx = x + 13;
    while (bx < x + w - 24) {
      const bw = 9 + rnd() * 8, bh = 44 + rnd() * 12;
      ctx.fillStyle = spineColors[Math.floor(rnd() * spineColors.length)];
      ctx.fillRect(bx, sy + 56 - bh, bw, bh);
      ctx.fillStyle = 'rgba(240,214,150,.75)';
      ctx.fillRect(bx + 2, sy + 56 - bh + 6, bw - 4, 2);
      ctx.fillRect(bx + 2, sy + 56 - bh + bh - 10, bw - 4, 2);
      if (rnd() < 0.14) { // a leaning book
        ctx.save(); ctx.translate(bx + bw, sy + 56); ctx.rotate(0.22);
        ctx.fillStyle = spineColors[Math.floor(rnd() * spineColors.length)];
        ctx.fillRect(0, -bh, bw, bh); ctx.restore();
        bx += bw + 10;
      } else bx += bw + 1.5;
    }
    ctx.fillStyle = '#6b4726'; ctx.fillRect(x + 8, sy + 56, w - 16, 6);
  }
  // numbered spines on the middle shelf — a quiet red herring / flavour
  ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#f2dfae';
  ['IV', 'IX', 'II', 'VII'].forEach((n, i) => ctx.fillText(n, x + 30 + i * 22, y + 16 + 2 * 70 + 34));
  // brass plaque
  label(ctx, state.flags.booksRead ? 'ARCHIVE · READ' : 'ARCHIVE', x + w / 2, y - 24, 11);
}

export function drawClockFace(ctx, cx, cy, r, hour, minute, second) {
  const face = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  face.addColorStop(0, '#f6ecd2'); face.addColorStop(1, '#d9c69a');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = r * 0.07; ctx.stroke();
  ctx.strokeStyle = '#5d4a22'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#3a2c14';
  ctx.font = `bold ${r * 0.24}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(numerals[i], cx + Math.cos(ang) * r * 0.7, cy + Math.sin(ang) * r * 0.7);
    ctx.save();
    ctx.translate(cx + Math.cos(ang) * r * 0.86, cy + Math.sin(ang) * r * 0.86);
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillRect(-1.5, -r * 0.05, 3, r * 0.1);
    ctx.restore();
  }
  const hand = (ang, len, width, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len); ctx.stroke();
  };
  hand(((hour % 12) + minute / 60) / 12 * Math.PI * 2 - Math.PI / 2, r * 0.48, r * 0.09, '#2c2110');
  hand(minute / 60 * Math.PI * 2 - Math.PI / 2, r * 0.72, r * 0.06, '#2c2110');
  hand(second / 60 * Math.PI * 2 - Math.PI / 2, r * 0.8, r * 0.03, '#a33b2e');
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.09, 0, Math.PI * 2); ctx.fill();
}

function drawGrandfatherClock(ctx, state, time) {
  const x = 314, y = 104, w = 72, h = 382;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 6, y + h - 4, w, 12);
  const wood = ctx.createLinearGradient(x, 0, x + w, 0);
  wood.addColorStop(0, '#4c3018'); wood.addColorStop(0.5, '#6b4726'); wood.addColorStop(1, '#3d2712');
  ctx.fillStyle = wood;
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w / 2, y + 6, w / 2, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c98f2e';
  ctx.beginPath(); ctx.arc(x + w / 2, y - w / 2 + 2, 7, 0, Math.PI * 2); ctx.fill();
  drawClockFace(ctx, x + w / 2, y + 58, 31, 8, 35, 12);
  // glass pendulum door — pendulum still, the clock stopped at 8:35:12
  ctx.fillStyle = 'rgba(140,190,220,.16)';
  roundRect(ctx, x + 12, y + 108, w - 24, 200, 6); ctx.fill();
  ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#c9a24c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 116); ctx.lineTo(x + w / 2 + 10, y + 262); ctx.stroke();
  const bob = ctx.createRadialGradient(x + w / 2 + 6, y + 268, 2, x + w / 2 + 10, y + 272, 18);
  bob.addColorStop(0, '#ffe9b0'); bob.addColorStop(1, '#9a6f1e');
  ctx.fillStyle = bob;
  ctx.beginPath(); ctx.arc(x + w / 2 + 10, y + 272, 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 1.5; ctx.stroke();
  // weights
  for (const wx of [x + 20, x + w - 20]) {
    ctx.strokeStyle = 'rgba(200,170,100,.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(wx, y + 112); ctx.lineTo(wx, y + 196); ctx.stroke();
    ctx.fillStyle = '#7a5c26'; roundRect(ctx, wx - 5, y + 196, 10, 34, 4); ctx.fill();
  }
  ctx.fillStyle = '#3d2712'; ctx.fillRect(x + 6, y + h - 46, w - 12, 34);
  ctx.strokeStyle = 'rgba(214,178,106,.5)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 12, y + h - 40, w - 24, 22);
  label(ctx, 'STOPPED 8:35', x + w / 2, y + 104, 10.5, '#ffd76a');
  void state; void time;
}

// The clue in plain sight: four circled star groups, counts 4-2-7-3.
export const CHART_GROUPS = [
  { numeral: 'I', stars: [[0.2, 0.3], [0.42, 0.16], [0.6, 0.38], [0.38, 0.55]] },
  { numeral: 'II', stars: [[0.3, 0.35], [0.62, 0.55]] },
  { numeral: 'III', stars: [[0.14, 0.5], [0.3, 0.28], [0.48, 0.42], [0.62, 0.2], [0.78, 0.4], [0.55, 0.62], [0.34, 0.66]] },
  { numeral: 'IV', stars: [[0.25, 0.55], [0.5, 0.28], [0.75, 0.55]] },
];

export function drawStarChart(ctx, state, x, y, w, h, framed) {
  if (framed) {
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x + 6, y + 8, w, h);
    ctx.fillStyle = '#5d3d22'; ctx.fillRect(x - 7, y - 7, w + 14, h + 14);
    ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 2; ctx.strokeRect(x - 7, y - 7, w + 14, h + 14);
  }
  const paper = ctx.createLinearGradient(x, y, x, y + h);
  paper.addColorStop(0, '#10233e'); paper.addColorStop(1, '#0a1830');
  ctx.fillStyle = paper; ctx.fillRect(x, y, w, h);
  // faint background stars + grid
  const rnd = seeded(4242);
  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = `rgba(220,235,255,${0.25 + rnd() * 0.6})`;
    ctx.beginPath(); ctx.arc(x + rnd() * w, y + rnd() * h, rnd() * 1.4 + 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(140,180,230,.16)'; ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 6) * i, y); ctx.lineTo(x + (w / 6) * i, y + h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + (h / 5) * i); ctx.lineTo(x + w, y + (h / 5) * i); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(214,178,106,.65)';
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.46, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.34, 0, Math.PI * 2); ctx.stroke();
  // title
  ctx.fillStyle = '#e9d9ae';
  let titleSize = Math.max(12, w * 0.072);
  ctx.font = `bold ${titleSize}px Georgia, serif`;
  while (ctx.measureText('CHART OF THE SUNKEN STARS').width > w * 0.94 && titleSize > 9) {
    titleSize -= 1;
    ctx.font = `bold ${titleSize}px Georgia, serif`;
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('CHART OF THE SUNKEN STARS', x + w / 2, y + h * 0.09);
  // four circled groups in a 2x2
  const cellW = w / 2, cellH = h * 0.38, top = y + h * 0.16;
  CHART_GROUPS.forEach((group, gi) => {
    const gx = x + (gi % 2) * cellW, gy = top + Math.floor(gi / 2) * cellH;
    const cx = gx + cellW / 2, cy = gy + cellH / 2;
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = Math.max(2, w * 0.011);
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.ellipse(cx, cy, cellW * 0.4, cellH * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    // constellation lines then bright stars
    ctx.strokeStyle = 'rgba(160,210,255,.75)'; ctx.lineWidth = Math.max(1.4, w * 0.007);
    ctx.beginPath();
    group.stars.forEach(([sx, sy], si) => {
      const px = gx + sx * cellW, py = gy + sy * cellH;
      if (si === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
    for (const [sx, sy] of group.stars) {
      const px = gx + sx * cellW, py = gy + sy * cellH;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, w * 0.045);
      glow.addColorStop(0, 'rgba(255,244,200,.95)'); glow.addColorStop(1, 'rgba(255,244,200,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(px, py, w * 0.045, 0, Math.PI * 2); ctx.fill();
      drawSparkle(ctx, px, py, Math.max(5, w * 0.026));
    }
    ctx.fillStyle = '#ffd76a';
    ctx.font = `bold ${Math.max(14, w * 0.08)}px Georgia, serif`;
    ctx.fillText(group.numeral, gx + cellW * 0.14, gy + cellH * 0.16);
  });
  if (framed) label(ctx, 'STAR CHART — COUNT THE CIRCLES', x + w / 2, y + h + 16, 11.5, '#ffd76a');
  void state;
}

function drawWindow(ctx, state, time) {
  const x = 632, y = 100, w = 110, h = 246;
  // arched night window
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0a1a38'); sky.addColorStop(0.7, '#14304f'); sky.addColorStop(1, '#1d4460');
  ctx.fillStyle = sky; ctx.fill();
  ctx.save(); ctx.clip();
  const rnd = seeded(99);
  for (let i = 0; i < 70; i++) {
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.4 + i));
    ctx.fillStyle = `rgba(230,240,255,${0.35 * tw + 0.2})`;
    ctx.beginPath(); ctx.arc(x + rnd() * w, y + rnd() * h * 0.85, rnd() * 1.5 + 0.4, 0, Math.PI * 2); ctx.fill();
  }
  // moon + halo
  const halo = ctx.createRadialGradient(x + 72, y + 58, 6, x + 72, y + 58, 62);
  halo.addColorStop(0, 'rgba(220,235,255,.5)'); halo.addColorStop(1, 'rgba(220,235,255,0)');
  ctx.fillStyle = halo; ctx.fillRect(x, y, w, 140);
  ctx.fillStyle = '#eef4ff';
  ctx.beginPath(); ctx.arc(x + 72, y + 58, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(170,190,215,.55)';
  for (const [mx, my, mr] of [[64, 50, 5], [80, 66, 4], [70, 72, 3]]) {
    ctx.beginPath(); ctx.arc(x + mx, y + my, mr, 0, Math.PI * 2); ctx.fill();
  }
  // sea horizon — the observatory is sunken, water laps the glass
  ctx.fillStyle = 'rgba(24,80,110,.85)';
  ctx.beginPath(); ctx.moveTo(x, y + h - 44);
  for (let i = 0; i <= 8; i++) ctx.lineTo(x + (w / 8) * i, y + h - 44 + Math.sin(time * 1.6 + i * 1.3) * 3);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(180,225,255,.7)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const px = x + (w / 8) * i, py = y + h - 44 + Math.sin(time * 1.6 + i * 1.3) * 3;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
  // frame + mullions
  ctx.strokeStyle = '#3d2712'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 2); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 120); ctx.lineTo(x + w, y + 120);
  ctx.moveTo(x, y + 196); ctx.lineTo(x + w, y + 196); ctx.stroke();
  // curtains
  for (const side of [0, 1]) {
    const cx0 = side === 0 ? x - 12 : x + w + 12;
    const grad = ctx.createLinearGradient(cx0 - 16, 0, cx0 + 16, 0);
    grad.addColorStop(0, '#4a1f2e'); grad.addColorStop(0.5, '#6e2c42'); grad.addColorStop(1, '#3c1826');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx0 - 15, y - 4);
    ctx.quadraticCurveTo(cx0 + (side === 0 ? 12 : -12), y + 120, cx0 - 8, y + h + 16);
    ctx.lineTo(cx0 + 14, y + h + 16);
    ctx.quadraticCurveTo(cx0 + (side === 0 ? -4 : 4), y + 120, cx0 + 15, y - 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c98f2e';
    ctx.fillRect(cx0 - 13, y + 150, 27, 7);
  }
  ctx.fillStyle = '#2e1c0c'; ctx.fillRect(x - 16, y + h, w + 32, 10);
  void state;
}

function drawPaintingAndSafe(ctx, state) {
  const x = 758, y = 120, w = 122, h = 162;
  if (state.flags.paintingMoved) {
    // wall safe revealed
    ctx.fillStyle = '#10161f'; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    const steel = ctx.createLinearGradient(x, y, x + w, y + h);
    steel.addColorStop(0, '#46586e'); steel.addColorStop(0.5, '#33445a'); steel.addColorStop(1, '#24334a');
    ctx.fillStyle = steel;
    roundRect(ctx, x + 10, y + 12, w - 20, h - 24, 8); ctx.fill();
    ctx.strokeStyle = '#141e2c'; ctx.lineWidth = 3; ctx.stroke();
    if (state.flags.safeOpen) {
      ctx.fillStyle = '#0a0f16';
      roundRect(ctx, x + 20, y + 24, w - 40, h - 52, 6); ctx.fill();
      if (!state.flags.ironKeyTaken) {
        ctx.strokeStyle = '#c7d2e0'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(x + 52, y + 74, 12, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 60, y + 82); ctx.lineTo(x + 84, y + 106); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 76, y + 98); ctx.lineTo(x + 90, y + 92); ctx.stroke();
      }
      if (!state.flags.gemTaken) drawSparkle(ctx, x + 84, y + 58, 11);
      label(ctx, 'SAFE OPEN', x + w / 2, y + h + 14, 11, '#7fe0a8');
    } else {
      // crank socket
      ctx.fillStyle = '#141e2c';
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 - 8, 21, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8fa0b4'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#0a0f16';
      ctx.fillRect(x + w / 2 - 6, y + h / 2 - 14, 12, 12);
      ctx.fillStyle = '#c7d2e0';
      ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('CRANK SOCKET', x + w / 2, y + h / 2 + 34);
      label(ctx, 'WALL SAFE', x + w / 2, y + h + 14, 11, '#ffd76a');
    }
    // painting swung aside on its hinge
    ctx.save();
    ctx.translate(x + 2, y);
    ctx.transform(0.58, 0.05, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(-w + 6, 8, w, h);
    drawPaintingFace(ctx, -w, 0, w, h);
    ctx.restore();
    ctx.fillStyle = '#c98f2e';
    ctx.fillRect(x - 3, y + 18, 6, 26);
    ctx.fillRect(x - 3, y + h - 44, 6, 26);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x + 6, y + 8, w, h);
    drawPaintingFace(ctx, x, y, w, h);
    label(ctx, 'THE DROWNED MOON', x + w / 2, y + h + 14, 11);
  }
}

function drawPaintingFace(ctx, x, y, w, h) {
  ctx.fillStyle = '#8a6a2a'; ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  ctx.strokeStyle = '#5d4514'; ctx.lineWidth = 2; ctx.strokeRect(x - 6, y - 6, w + 12, h + 12);
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#16324f'); sea.addColorStop(0.55, '#1d4a63'); sea.addColorStop(1, '#0f2c40');
  ctx.fillStyle = sea; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#eef4ff';
  ctx.beginPath(); ctx.arc(x + w * 0.68, y + h * 0.3, w * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190,225,255,.8)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const wy = y + h * (0.52 + i * 0.08);
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = wy + Math.sin(px * 0.14 + i * 2) * 2.4;
      if (px === 0) ctx.moveTo(x + px, py); else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // a tiny lighthouse on rocks
  ctx.fillStyle = '#10161f';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.12, y + h * 0.62); ctx.lineTo(x + w * 0.3, y + h * 0.62);
  ctx.lineTo(x + w * 0.36, y + h * 0.78); ctx.lineTo(x + w * 0.06, y + h * 0.78);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d8dee8'; ctx.fillRect(x + w * 0.17, y + h * 0.34, w * 0.09, h * 0.28);
  ctx.fillStyle = '#a33b2e'; ctx.fillRect(x + w * 0.17, y + h * 0.44, w * 0.09, h * 0.07);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(x + w * 0.215, y + h * 0.31, 5, 0, Math.PI * 2); ctx.fill();
  const beam = ctx.createLinearGradient(x + w * 0.22, y, x + w, y);
  beam.addColorStop(0, 'rgba(255,215,106,.4)'); beam.addColorStop(1, 'rgba(255,215,106,0)');
  ctx.fillStyle = beam;
  poly(ctx, [[x + w * 0.22, y + h * 0.29], [x + w, y + h * 0.12], [x + w, y + h * 0.42]], beam);
}

export function drawLockPip(ctx, x, y, open, r = 7) {
  ctx.fillStyle = open ? '#39d98a' : '#e0483e';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, Math.PI * 2); ctx.fill();
}

function drawSteelDoor(ctx, state, time) {
  const { x, y, w, h } = DOOR;
  const openAmt = state.doorOpen;
  // frame + dawn light spilling when open
  ctx.fillStyle = '#2e1c0c'; ctx.fillRect(x - 12, y - 12, w + 24, h + 12);
  ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 2; ctx.strokeRect(x - 12, y - 12, w + 24, h + 12);
  if (openAmt > 0) {
    const dawn = ctx.createLinearGradient(x, y, x, y + h);
    dawn.addColorStop(0, '#ffe9b0'); dawn.addColorStop(0.55, '#ffb26a'); dawn.addColorStop(1, '#e07a4a');
    ctx.fillStyle = dawn; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff6dd';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.62, 34, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[x, y + h], [x, y + h * 0.8], [x + w * 0.4, y + h * 0.72], [x + w, y + h * 0.84], [x + w, y + h]], '#7a4a3a');
  }
  ctx.save();
  if (openAmt > 0) { // door swings toward viewer-left, foreshortened
    ctx.translate(x, 0);
    ctx.transform(1 - openAmt * 0.82, openAmt * 0.05, 0, 1, 0, 0);
    ctx.translate(-x, 0);
  }
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#4d6076'); steel.addColorStop(0.45, '#38495e'); steel.addColorStop(1, '#28374a');
  ctx.fillStyle = steel; ctx.fillRect(x, y, w, h);
  // rivets + plate seams
  ctx.fillStyle = '#1b2635';
  for (let i = 0; i < 9; i++) {
    for (const rx of [x + 12, x + w - 12]) {
      ctx.beginPath(); ctx.arc(rx, y + 18 + i * (h - 36) / 8, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7d90a8';
      ctx.beginPath(); ctx.arc(rx - 1.2, y + 16.8 + i * (h - 36) / 8, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1b2635';
    }
  }
  ctx.strokeStyle = 'rgba(10,16,26,.6)'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 22, y + 16, w - 44, 104);
  ctx.strokeRect(x + 22, y + h - 118, w - 44, 100);
  // porthole with sea + bubbles outside
  ctx.fillStyle = '#0e2c42';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 66, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 6; ctx.stroke();
  const rnd = seeded(31);
  for (let i = 0; i < 12; i++) {
    const bx = x + w / 2 - 26 + rnd() * 52;
    const by = y + 66 + 26 - ((time * 14 + rnd() * 60) % 56);
    ctx.strokeStyle = 'rgba(190,230,255,.65)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(bx, by, 2 + rnd() * 3, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(200,235,255,.5)';
  ctx.beginPath(); ctx.ellipse(x + w / 2 - 12, y + 48, 14, 6, -0.6, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'STEEL DOOR · 3 LOCKS', x + w / 2, y - 24, 12.5, '#ffd76a');

  // LOCK 2 — keypad panel (upper left of door)
  drawKeypadPanel(ctx, state, x + 30, y + 138, 66, 96, false);
  label(ctx, state.locks.keypad ? 'KEYPAD ✓' : 'KEYPAD', x + 63, y + 248, 11, state.locks.keypad ? '#7fe0a8' : '#e9d9ae');
  drawLockPip(ctx, x + 63, y + 130, state.locks.keypad);

  // LOCK 3 — dial wheel (centre right)
  drawDialWheel(ctx, state, x + 146, y + 186, 42, false);
  label(ctx, state.locks.dial ? 'DIAL ✓' : 'DIAL', x + 146, y + 248, 11, state.locks.dial ? '#7fe0a8' : '#e9d9ae');
  drawLockPip(ctx, x + 146, y + 130, state.locks.dial);

  // LOCK 1 — iron key lock (lower centre) with bolt bar
  const boltY = y + 300;
  ctx.fillStyle = state.locks.key ? '#2c4a3a' : '#5a2e2a';
  roundRect(ctx, x + 26, boltY - 13, w - 52, 26, 6); ctx.fill();
  ctx.strokeStyle = '#141e2c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#d8dee8';
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.locks.key ? 'BOLT DRAWN ✓' : 'BOLT SHOT', x + w / 2, boltY + 1);
  const kx = x + w / 2, ky = y + 344;
  const brass = ctx.createRadialGradient(kx - 8, ky - 8, 4, kx, ky, 30);
  brass.addColorStop(0, '#ffe9b0'); brass.addColorStop(1, '#9a6f1e');
  ctx.fillStyle = brass;
  ctx.beginPath(); ctx.arc(kx, ky, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d4514'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#14100a';
  ctx.beginPath(); ctx.arc(kx, ky - 6, 8, 0, Math.PI * 2); ctx.fill();
  poly(ctx, [[kx - 5, ky - 2], [kx + 5, ky - 2], [kx + 8, ky + 16], [kx - 8, ky + 16]], '#14100a');
  label(ctx, state.locks.key ? 'IRON KEY ✓' : 'IRON KEY LOCK', kx, ky + 42, 11, state.locks.key ? '#7fe0a8' : '#e9d9ae');
  drawLockPip(ctx, kx - 40, ky, state.locks.key);
  ctx.restore();
}

export function drawKeypadPanel(ctx, state, x, y, w, h, big) {
  const shake = state.elapsed < state.keypadShakeUntil
    ? Math.sin(state.elapsed * 70) * (big ? 7 : 3) : 0;
  ctx.save(); ctx.translate(shake, 0);
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#2c3a4e'); body.addColorStop(1, '#18222f');
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, big ? 16 : 8); ctx.fill();
  ctx.strokeStyle = state.flags.powerOn ? '#39d98a' : '#0c121c';
  ctx.lineWidth = big ? 3 : 2; ctx.stroke();
  // display
  const dispH = h * 0.2;
  ctx.fillStyle = state.flags.powerOn ? '#0d2b1e' : '#10151d';
  roundRect(ctx, x + w * 0.09, y + h * 0.07, w * 0.82, dispH, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(120,200,160,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.font = `bold ${Math.min(dispH * 0.72, w * 0.155)}px "Courier New", monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (!state.flags.powerOn) {
    ctx.fillStyle = '#5d6b7d';
    ctx.fillText('NO PWR', x + w / 2, y + h * 0.07 + dispH / 2 + 1);
  } else if (state.locks.keypad) {
    ctx.fillStyle = '#39d98a';
    ctx.fillText('OPEN ✓', x + w / 2, y + h * 0.07 + dispH / 2 + 1);
  } else {
    const shown = (state.keypadEntry + '····').slice(0, 4).split('').join(' ');
    ctx.fillStyle = '#7fe0a8';
    ctx.fillText(shown, x + w / 2, y + h * 0.07 + dispH / 2 + 1);
  }
  // 3x4 keys
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  const kw = w * 0.24, kh = h * 0.145, gapX = w * 0.05, gapY = h * 0.035;
  const x0 = x + (w - (kw * 3 + gapX * 2)) / 2, y0 = y + h * 0.34;
  keys.forEach((key, i) => {
    const kx = x0 + (i % 3) * (kw + gapX), ky = y0 + Math.floor(i / 3) * (kh + gapY);
    const lit = state.flags.powerOn && !state.locks.keypad;
    const grad = ctx.createLinearGradient(kx, ky, kx, ky + kh);
    grad.addColorStop(0, lit ? '#4d6076' : '#2c3646');
    grad.addColorStop(1, lit ? '#33445a' : '#1d2735');
    ctx.fillStyle = grad;
    roundRect(ctx, kx, ky, kw, kh, big ? 10 : 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = key === '⏎' ? '#7fe0a8' : key === 'C' ? '#ff9d8a' : '#e8eef6';
    ctx.font = `bold ${kh * 0.62}px Georgia, serif`;
    ctx.fillText(key, kx + kw / 2, ky + kh / 2 + 1);
  });
  ctx.restore();
  return { x0, y0, kw, kh, gapX, gapY };
}

export function drawDialWheel(ctx, state, cx, cy, r, big) {
  // outer numbered ring 0..39
  ctx.fillStyle = '#18222f';
  ctx.beginPath(); ctx.arc(cx, cy, r + (big ? 26 : 12), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = big ? 4 : 2.5; ctx.stroke();
  ctx.font = `bold ${big ? 21 : 10.5}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let n = 0; n < 40; n++) {
    const ang = (n / 40) * Math.PI * 2 - Math.PI / 2;
    const rr = r + (big ? 14 : 6);
    if (n % 5 === 0) {
      ctx.fillStyle = n === state.dialValue ? '#ffd76a' : '#c7d2e0';
      ctx.fillText(String(n), cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr);
    } else {
      ctx.fillStyle = 'rgba(199,210,224,.55)';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, big ? 2.2 : 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // wheel with spokes, rotated by the eased dial spin
  const spin = (state.dialSpin / 40) * Math.PI * 2;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(spin);
  const steel = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  steel.addColorStop(0, '#6e8299'); steel.addColorStop(0.7, '#42566e'); steel.addColorStop(1, '#2c3d52');
  ctx.fillStyle = steel;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#141e2c'; ctx.lineWidth = big ? 4 : 2.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(16,24,36,.85)'; ctx.lineWidth = r * 0.17; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r * 0.22, Math.sin(ang) * r * 0.22);
    ctx.lineTo(Math.cos(ang) * r * 0.8, Math.sin(ang) * r * 0.8);
    ctx.stroke();
  }
  ctx.fillStyle = '#c98f2e';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d4514'; ctx.lineWidth = 2; ctx.stroke();
  // pointer notch at the wheel's zero
  ctx.fillStyle = '#ffd76a';
  poly(ctx, [[-r * 0.09, -r * 0.98], [r * 0.09, -r * 0.98], [0, -r * 0.74]], '#ffd76a');
  ctx.restore();
  // fixed index marker at top
  ctx.fillStyle = '#e0483e';
  poly(ctx, [[cx - (big ? 13 : 7), cy - r - (big ? 34 : 18)],
             [cx + (big ? 13 : 7), cy - r - (big ? 34 : 18)],
             [cx, cy - r - (big ? 16 : 8)]], '#e0483e');
}

function drawFuseBox(ctx, state, time) {
  const x = 1140, y = 236, w = 96, h = 128;
  // conduit running to the door
  ctx.strokeStyle = '#141e2c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 20); ctx.lineTo(1118, y + 20); ctx.lineTo(1118, 300); ctx.lineTo(1106, 300);
  ctx.stroke();
  ctx.strokeStyle = state.flags.powerOn ? 'rgba(57,217,138,.75)' : 'rgba(120,140,165,.4)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 20); ctx.lineTo(1118, y + 20); ctx.lineTo(1118, 300); ctx.lineTo(1106, 300);
  ctx.stroke();
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#5a4632'); body.addColorStop(1, '#3a2c1c');
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = '#1c130a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#241a10';
  roundRect(ctx, x + 10, y + 12, w - 20, h - 44, 6); ctx.fill();
  // two fuse slots: one filled, one waiting
  for (let i = 0; i < 2; i++) {
    const fy = y + 30 + i * 40;
    ctx.fillStyle = '#39465a';
    roundRect(ctx, x + 18, fy - 9, 16, 18, 3); ctx.fill();
    roundRect(ctx, x + w - 34, fy - 9, 16, 18, 3); ctx.fill();
    const filled = i === 0 || state.flags.powerOn;
    if (filled) {
      ctx.fillStyle = 'rgba(170,220,255,.85)';
      roundRect(ctx, x + 32, fy - 7, w - 64, 14, 6); ctx.fill();
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 36, fy); ctx.lineTo(x + w / 2 - 6, fy - 4);
      ctx.lineTo(x + w / 2 + 6, fy + 4); ctx.lineTo(x + w - 36, fy);
      ctx.stroke();
      if (state.flags.powerOn && i === 1) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 5);
        ctx.fillStyle = `rgba(255,215,106,${0.25 + pulse * 0.3})`;
        ctx.beginPath(); ctx.arc(x + w / 2, fy, 17, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.strokeStyle = '#e0483e'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      roundRect(ctx, x + 32, fy - 7, w - 64, 14, 6); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ff9d8a';
      ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('EMPTY', x + w / 2, fy + 1);
    }
  }
  // warning triangle + label
  ctx.fillStyle = '#ffd76a';
  poly(ctx, [[x + w / 2, y + h - 28], [x + w / 2 - 11, y + h - 8], [x + w / 2 + 11, y + h - 8]], '#ffd76a');
  ctx.fillStyle = '#3a2c1c';
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('!', x + w / 2, y + h - 13);
  label(ctx, state.flags.powerOn ? 'FUSE BOX · LIVE' : 'FUSE BOX', x + w / 2, y + h + 16, 11,
    state.flags.powerOn ? '#7fe0a8' : '#ffd76a');
}

function drawRugAndHatch(ctx, state) {
  // perspective rug
  const rug = [[392, 646], [452, 538], [872, 538], [952, 646]];
  poly(ctx, rug, '#5e2436');
  poly(ctx, [[420, 646], [474, 552], [852, 552], [922, 646]], '#722c42');
  poly(ctx, [[452, 646], [498, 566], [830, 566], [892, 646]], '#5e2436');
  ctx.strokeStyle = 'rgba(232,182,76,.65)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(420, 646); ctx.lineTo(474, 552); ctx.lineTo(852, 552); ctx.lineTo(922, 646);
  ctx.stroke();
  // diamond pattern
  ctx.fillStyle = 'rgba(233,217,174,.5)';
  for (let i = 0; i < 5; i++) {
    const cx = 540 + i * 66, cy = 604;
    poly(ctx, [[cx, cy - 13], [cx + 17, cy], [cx, cy + 13], [cx - 17, cy]], 'rgba(233,217,174,.4)');
  }
  if (state.flags.rugMoved) {
    // folded-back corner + floor hatch beneath
    poly(ctx, [[872, 538], [952, 646], [838, 646], [800, 560]], '#4a1c2a');
    ctx.fillStyle = '#241407';
    poly(ctx, [[726, 646], [756, 556], [842, 556], [838, 646]], '#1c1006');
    ctx.strokeStyle = '#6b4726'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(726, 646); ctx.lineTo(756, 556); ctx.lineTo(842, 556); ctx.lineTo(838, 646);
    ctx.stroke();
    if (state.flags.hatchOpen) {
      // hatch lid propped open, crank visible inside until taken
      poly(ctx, [[756, 556], [842, 556], [866, 500], [786, 500]], '#5d3d22');
      ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(756, 556); ctx.lineTo(786, 500); ctx.lineTo(866, 500); ctx.lineTo(842, 556); ctx.stroke();
      if (!state.flags.crankTaken) {
        ctx.strokeStyle = '#aebdd0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(772, 616); ctx.lineTo(812, 584); ctx.stroke();
        ctx.fillStyle = '#8a5a33';
        roundRect(ctx, 806, 562, 13, 30, 6); ctx.fill();
        drawSparkle(ctx, 812, 576, 10);
      }
      label(ctx, state.flags.crankTaken ? 'FLOOR HATCH' : 'HATCH — A CRANK!', 692, 624, 11, '#ffd76a');
    } else {
      ctx.strokeStyle = '#8fa0b4'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(796, 600, 13, 0, Math.PI * 2); ctx.stroke();
      label(ctx, 'FLOOR HATCH', 692, 624, 11, '#ffd76a');
    }
  } else {
    // a suspicious lifted corner
    poly(ctx, [[872, 538], [900, 574], [838, 566]], '#722c42');
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    poly(ctx, [[872, 538], [838, 566], [852, 552]], 'rgba(0,0,0,.45)');
  }
}

function drawDesk(ctx, state, time) {
  const x = 252, topY = 452, w = 356;
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, 596, w * 0.56, 20, 0, 0, Math.PI * 2); ctx.fill();
  // body
  const wood = ctx.createLinearGradient(x, topY, x, 590);
  wood.addColorStop(0, '#6b4726'); wood.addColorStop(1, '#452a14');
  ctx.fillStyle = wood; ctx.fillRect(x + 10, topY + 14, w - 20, 128);
  // kneehole + side drawers
  ctx.fillStyle = '#2e1c0c'; ctx.fillRect(x + 128, topY + 44, 104, 98);
  for (const dx of [x + 22, x + w - 118]) {
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = '#5d3d22';
      ctx.fillRect(dx, topY + 26 + i * 58, 96, 50);
      ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 2.5;
      ctx.strokeRect(dx, topY + 26 + i * 58, 96, 50);
      ctx.fillStyle = '#c98f2e';
      ctx.beginPath(); ctx.arc(dx + 48, topY + 51 + i * 58, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // THE locked centre drawer
  const drX = x + 122, drY = topY + 18, drW = 116, drH = 24;
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#1c1006'; ctx.fillRect(drX, drY, drW, drH + 8);
    poly(ctx, [[drX, drY + drH + 8], [drX + drW, drY + drH + 8], [drX + drW - 10, drY + drH + 34], [drX + 10, drY + drH + 34]], '#77512e');
    ctx.fillStyle = '#5d3d22';
    ctx.fillRect(drX + 6, drY + drH + 12, drW - 12, 16);
    if (!state.flags.fuseTaken) {
      ctx.fillStyle = 'rgba(170,220,255,.9)';
      roundRect(ctx, drX + 22, drY + drH + 16, 34, 9, 4); ctx.fill();
      drawSparkle(ctx, drX + 40, drY + drH + 14, 8);
    }
    if (!state.flags.noteTaken) {
      ctx.fillStyle = '#efe3c2';
      ctx.save(); ctx.translate(drX + 84, drY + drH + 20); ctx.rotate(-0.15);
      ctx.fillRect(-14, -8, 28, 16); ctx.restore();
    }
    label(ctx, 'DRAWER OPEN', drX + drW / 2, drY - 8, 10.5, '#7fe0a8');
  } else {
    ctx.fillStyle = '#77512e'; ctx.fillRect(drX, drY, drW, drH);
    ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 2.5; ctx.strokeRect(drX, drY, drW, drH);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.arc(drX + drW / 2, drY + drH / 2, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14100a';
    ctx.beginPath(); ctx.arc(drX + drW / 2, drY + drH / 2 - 2, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(drX + drW / 2 - 2, drY + drH / 2, 4, 6);
    label(ctx, 'LOCKED DRAWER', drX + drW / 2, drY - 8, 10.5, '#ffd76a');
  }
  // desktop slab
  poly(ctx, [[x - 8, topY + 16], [x + 14, topY - 8], [x + w - 14, topY - 8], [x + w + 8, topY + 16]], '#8a5f36');
  ctx.fillStyle = '#6b4726'; ctx.fillRect(x - 8, topY + 16, w + 16, 8);
  // green banker's lamp, lit when power is on (candle-glow before)
  const lampX = x + 96, lampY = topY - 8;
  const glowR = state.flags.powerOn ? 190 : 110;
  const glow = ctx.createRadialGradient(lampX, lampY - 56, 6, lampX, lampY - 56, glowR);
  glow.addColorStop(0, state.flags.powerOn ? 'rgba(255,224,150,.5)' : 'rgba(255,190,110,.34)');
  glow.addColorStop(1, 'rgba(255,210,130,0)');
  ctx.fillStyle = glow; ctx.fillRect(lampX - glowR, lampY - 56 - glowR, glowR * 2, glowR * 2);
  ctx.fillStyle = '#2c2110';
  ctx.beginPath(); ctx.ellipse(lampX, lampY, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lampX, lampY); ctx.quadraticCurveTo(lampX - 4, lampY - 44, lampX + 12, lampY - 58); ctx.stroke();
  const shade = ctx.createLinearGradient(lampX - 30, 0, lampX + 44, 0);
  shade.addColorStop(0, '#14532d'); shade.addColorStop(0.5, '#1f7a44'); shade.addColorStop(1, '#0f4023');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(lampX - 18, lampY - 44);
  ctx.quadraticCurveTo(lampX + 12, lampY - 84, lampX + 44, lampY - 44);
  ctx.quadraticCurveTo(lampX + 12, lampY - 34, lampX - 18, lampY - 44);
  ctx.fill();
  ctx.fillStyle = state.flags.powerOn ? '#ffe9b0' : '#ffcf8a';
  ctx.beginPath(); ctx.ellipse(lampX + 13, lampY - 42, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  // scattered charts, inkwell, astrolabe, stacked books on the desk
  ctx.save(); ctx.translate(x + 170, topY + 2); ctx.rotate(-0.06);
  ctx.fillStyle = '#efe3c2'; ctx.fillRect(-52, -12, 104, 24);
  ctx.strokeStyle = '#8a7a52'; ctx.lineWidth = 1.5; ctx.strokeRect(-52, -12, 104, 24);
  ctx.strokeStyle = '#3a5a8a';
  ctx.beginPath(); ctx.arc(-24, 0, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-10, -8); ctx.stroke();
  ctx.strokeStyle = '#6d5b34';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(2, -7 + i * 7); ctx.lineTo(44 - i * 8, -7 + i * 7); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#141e2c';
  roundRect(ctx, x + 246, topY - 16, 18, 16, 3); ctx.fill();
  ctx.strokeStyle = '#d8dee8'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x + 255, topY - 14); ctx.lineTo(x + 282, topY - 40); ctx.stroke();
  ctx.fillStyle = '#eef4ff';
  poly(ctx, [[x + 282, topY - 40], [x + 268, topY - 30], [x + 276, topY - 24]], '#eef4ff');
  // astrolabe rings
  ctx.save(); ctx.translate(x + 312, topY - 26);
  ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.save(); ctx.rotate(0.7 + Math.sin(time * 0.4) * 0.05);
  ctx.beginPath(); ctx.ellipse(0, 0, 22, 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.stroke();
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(-4, 20, 8, 12);
  ctx.restore();
  // book stack
  const stackCols = ['#7a2e2e', '#2e5a7a', '#3f6b3a'];
  stackCols.forEach((c, i) => {
    ctx.fillStyle = c;
    roundRect(ctx, x + 96 - i * 3, topY - 14 - i * 13, 62, 13, 2); ctx.fill();
    ctx.fillStyle = 'rgba(240,214,150,.8)';
    ctx.fillRect(x + 100 - i * 3, topY - 10 - i * 13, 40, 2.5);
  });
}

function drawTelescope(ctx, state) {
  const px = 700, py = 470; // mount point
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.ellipse(px + 6, 612, 96, 15, 0, 0, Math.PI * 2); ctx.fill();
  // tripod
  ctx.strokeStyle = '#4c3018'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const [fx, fy] of [[px - 66, 608], [px + 8, 616], [px + 78, 604]]) {
    ctx.beginPath(); ctx.moveTo(px, py + 26); ctx.lineTo(fx, fy); ctx.stroke();
  }
  ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(px - 40, 556); ctx.lineTo(px + 46, 550); ctx.stroke();
  // tube aimed up-left at the window
  ctx.save(); ctx.translate(px, py); ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -24, 0, 24);
  tube.addColorStop(0, '#8a5f36'); tube.addColorStop(0.35, '#c98f2e');
  tube.addColorStop(0.6, '#a8791f'); tube.addColorStop(1, '#6e4f12');
  ctx.fillStyle = tube;
  roundRect(ctx, -128, -21, 196, 42, 12); ctx.fill();
  ctx.strokeStyle = '#4a3408'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#5d4514';
  for (const bx of [-104, -40, 34]) ctx.fillRect(bx, -23, 12, 46);
  // objective lens
  const lens = ctx.createRadialGradient(-128, 0, 2, -128, 0, 24);
  lens.addColorStop(0, '#cfeaff'); lens.addColorStop(0.6, '#5a9ad8'); lens.addColorStop(1, '#1d4460');
  ctx.fillStyle = lens;
  ctx.beginPath(); ctx.ellipse(-128, 0, 9, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2c08'; ctx.lineWidth = 3; ctx.stroke();
  drawSparkle(ctx, -132, -9, 7);
  // eyepiece + finder scope
  ctx.fillStyle = '#2c2110';
  roundRect(ctx, 68, -9, 34, 18, 5); ctx.fill();
  ctx.fillStyle = '#8a6a2a';
  roundRect(ctx, -84, -38, 84, 13, 6); ctx.fill();
  ctx.strokeStyle = '#4a3408'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  // mount gears
  ctx.fillStyle = '#39465a';
  ctx.beginPath(); ctx.arc(px, py + 24, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#141e2c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#c98f2e';
  ctx.beginPath(); ctx.arc(px, py + 24, 6, 0, Math.PI * 2); ctx.fill();
  label(ctx, state.flags.telescopeLooked ? 'TELESCOPE · MOON' : 'TELESCOPE', px + 6, 632, 11);
}

function drawFernPot(ctx, state, time) {
  const x = 846, baseY = 606;
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.ellipse(x, baseY + 4, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
  // fronds
  const sway = Math.sin(time * 1.1) * 3;
  for (let i = 0; i < 11; i++) {
    const ang = -Math.PI / 2 + (i - 5) * 0.24;
    const len = 86 + (i % 3) * 22;
    const ex = x + Math.cos(ang) * len + sway, ey = baseY - 52 + Math.sin(ang) * len * 0.82;
    ctx.strokeStyle = i % 2 ? '#2e7a44' : '#3f9a55';
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, baseY - 52);
    ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.5, baseY - 52 + Math.sin(ang) * len * 0.72 - 16, ex, ey + 20);
    ctx.stroke();
    ctx.lineWidth = 2;
    for (let j = 1; j <= 4; j++) {
      const t = j / 5;
      const lx = x + (ex - x) * t, ly = (baseY - 52) + (ey + 20 - (baseY - 52)) * t - Math.sin(t * Math.PI) * 14;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - 12, ly - 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 12, ly - 7); ctx.stroke();
    }
  }
  // terracotta pot
  const pot = ctx.createLinearGradient(x - 42, 0, x + 42, 0);
  pot.addColorStop(0, '#8a4a2e'); pot.addColorStop(0.5, '#b0623a'); pot.addColorStop(1, '#743c22');
  ctx.fillStyle = pot;
  poly(ctx, [[x - 44, baseY - 58], [x + 44, baseY - 58], [x + 32, baseY], [x - 32, baseY]], pot);
  ctx.fillStyle = '#96522f';
  roundRect(ctx, x - 48, baseY - 70, 96, 16, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,14,.6)'; ctx.lineWidth = 2; ctx.stroke();
  // soil — disturbed once searched, brass key glinting before
  ctx.fillStyle = '#2c1a0e';
  ctx.beginPath(); ctx.ellipse(x, baseY - 62, 40, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.plantSearched) {
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x + 16, baseY - 66, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 21, baseY - 61); ctx.lineTo(x + 34, baseY - 52); ctx.stroke();
    drawSparkle(ctx, x + 12, baseY - 74, 8 + Math.sin(time * 4) * 2);
  } else {
    ctx.fillStyle = '#1c1006';
    ctx.beginPath(); ctx.ellipse(x + 14, baseY - 62, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  label(ctx, state.flags.plantSearched ? 'FERN POT · DUG' : 'FERN POT', x, baseY + 24, 11,
    state.flags.plantSearched ? '#a8b8c8' : '#ffd76a');
}

function drawFloorClutter(ctx, state) {
  // crate of bottles, left foreground
  const cx = 96, cy = 566;
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.ellipse(cx + 44, cy + 66, 66, 12, 0, 0, Math.PI * 2); ctx.fill();
  for (const [bx, col] of [[cx + 14, '#2e6e5a'], [cx + 38, '#7a4a6e'], [cx + 62, '#2e5a7a']]) {
    ctx.fillStyle = col;
    roundRect(ctx, bx, cy - 26, 17, 44, 5); ctx.fill();
    ctx.fillRect(bx + 5, cy - 40, 7, 16);
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.fillRect(bx + 3, cy - 20, 4, 32);
  }
  ctx.fillStyle = '#6b4726'; ctx.fillRect(cx, cy + 8, 92, 56);
  ctx.strokeStyle = '#3d2712'; ctx.lineWidth = 3; ctx.strokeRect(cx, cy + 8, 92, 56);
  ctx.beginPath(); ctx.moveTo(cx, cy + 36); ctx.lineTo(cx + 92, cy + 36); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 6, cy + 62); ctx.lineTo(cx + 86, cy + 10); ctx.stroke();
  // stool with an open atlas
  ctx.fillStyle = '#4c3018';
  ctx.beginPath(); ctx.ellipse(160, 512, 40, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d2712'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const [lx] of [[132], [188]]) {
    ctx.beginPath(); ctx.moveTo(lx, 518); ctx.lineTo(lx - 6, 574); ctx.stroke();
  }
  ctx.save(); ctx.translate(160, 500); ctx.rotate(-0.05);
  ctx.fillStyle = '#efe3c2';
  poly(ctx, [[-38, 0], [0, -8], [0, 12], [-38, 18]], '#efe3c2');
  poly(ctx, [[38, 0], [0, -8], [0, 12], [38, 18]], '#e6d6ae');
  ctx.strokeStyle = '#3a5a8a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(-19, 4, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(19, 4, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // fallen books + a dropped brass astrolabe disc on the floor
  ctx.save(); ctx.translate(1064, 596); ctx.rotate(0.4);
  ctx.fillStyle = '#5a3a6e'; roundRect(ctx, -34, -9, 68, 18, 3); ctx.fill();
  ctx.fillStyle = 'rgba(240,214,150,.8)'; ctx.fillRect(-28, -2, 44, 3);
  ctx.restore();
  ctx.save(); ctx.translate(1018, 622); ctx.rotate(-0.25);
  ctx.fillStyle = '#2e5a7a'; roundRect(ctx, -30, -8, 60, 16, 3); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(1148, 620, 26, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(1148, 620, 15, 5, 0, 0, Math.PI * 2); ctx.stroke();
  void state;
}

function drawCat(ctx, time) {
  // Miso the observatory cat, asleep on the rug — pure life, no puzzle
  const x = 566, y = 610, breathe = Math.sin(time * 1.6) * 1.6;
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 16, 58, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath(); ctx.ellipse(x, y, 52, 21 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(16,18,24,.7)'; ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x - 26 + i * 16, y - 4, 15, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
  }
  // head tucked in
  ctx.fillStyle = '#454b58';
  ctx.beginPath(); ctx.arc(x + 42, y + 4, 17, 0, Math.PI * 2); ctx.fill();
  poly(ctx, [[x + 30, y - 8], [x + 36, y - 24], [x + 44, y - 10]], '#454b58');
  poly(ctx, [[x + 46, y - 10], [x + 56, y - 22], [x + 58, y - 6]], '#454b58');
  ctx.fillStyle = '#c98a9a';
  poly(ctx, [[x + 34, y - 11], [x + 37, y - 20], [x + 41, y - 11]], '#c98a9a');
  // closed eye + nose
  ctx.strokeStyle = '#14161c'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + 48, y + 3, 5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.fillStyle = '#c98a9a';
  poly(ctx, [[x + 57, y + 8], [x + 61, y + 8], [x + 59, y + 12]], '#c98a9a');
  // tail curled round, tip flicking
  const flick = Math.sin(time * 2.2) * 4;
  ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 48, y + 8);
  ctx.quadraticCurveTo(x - 10, y + 26, x + 34, y + 18);
  ctx.quadraticCurveTo(x + 52, y + 14, x + 56, y + 4 + flick);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(16,18,24,.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 44, y + 16); ctx.lineTo(x + 48, y + 8 + flick * 0.5); ctx.stroke();
  // floating Zzz
  ctx.fillStyle = 'rgba(220,235,255,.75)';
  ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  const zz = (time * 0.35) % 1;
  ctx.globalAlpha = 1 - zz;
  ctx.fillText('z', x + 66, y - 16 - zz * 26);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.globalAlpha = Math.max(0, 1 - ((time * 0.35 + 0.4) % 1));
  ctx.fillText('Z', x + 78, y - 30 - ((time * 0.35 + 0.4) % 1) * 26);
  ctx.globalAlpha = 1;
}

function drawLightAndAir(ctx, state, time) {
  // moonbeam from window to floor
  const beam = ctx.createLinearGradient(686, 150, 560, 620);
  beam.addColorStop(0, 'rgba(190,225,255,.20)');
  beam.addColorStop(1, 'rgba(190,225,255,0)');
  ctx.fillStyle = beam;
  poly(ctx, [[648, 130], [726, 130], [640, 626], [470, 626]], beam);
  // dust motes drifting in the beam
  const rnd = seeded(555);
  for (let i = 0; i < 42; i++) {
    const mx = 500 + rnd() * 260;
    const my = 150 + ((rnd() * 460 + time * (6 + rnd() * 8)) % 460);
    ctx.fillStyle = `rgba(255,240,200,${0.12 + rnd() * 0.3})`;
    ctx.beginPath(); ctx.arc(mx, my, 1 + rnd() * 1.8, 0, Math.PI * 2); ctx.fill();
  }
  // vignette for unease
  const vig = ctx.createRadialGradient(640, 350, 380, 640, 360, 820);
  vig.addColorStop(0, 'rgba(4,8,16,0)');
  vig.addColorStop(1, 'rgba(4,8,16,.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, ROOM.top, 1280, ROOM.floor - ROOM.top);
  void state;
}
