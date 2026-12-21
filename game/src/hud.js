// hud.js — the frame around the room: title bar with objective, timer,
// score and the three lock pips; the inventory bar with drawn item icons;
// the message log, toasts, hover labels, and the title / escape screens.

import { ITEMS, drawItemIcon, roundRect, drawSparkle } from './items.js';
import { currentObjective, formatClock, locksOpen, finalRank, stalledSeconds } from './state.js';
import { drawLockPip } from './room-art.js';

export const INVENTORY_Y = 646;
export const SLOT = { size: 62, gap: 10, x0: 196 };
export const HINT_BUTTON = { x: 1136, y: 656, w: 124, h: 44 };
export const START_BUTTON = { x: 490, y: 520, w: 300, h: 64 };
export const AGAIN_BUTTON = { x: 500, y: 560, w: 280, h: 56 };

export function slotRect(index) {
  return { x: SLOT.x0 + index * (SLOT.size + SLOT.gap), y: INVENTORY_Y + 8, w: SLOT.size, h: SLOT.size };
}

export function drawHud(ctx, state, time) {
  drawTopBar(ctx, state, time);
  drawInventoryBar(ctx, state, time);
  if (state.screen === 'room' && state.view === 'room') drawMessageLog(ctx, state);
  drawPickupFx(ctx, state);
  if (state.toast && state.elapsed < state.toast.until) drawToast(ctx, state);
}

function drawTopBar(ctx, state, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, 58);
  grad.addColorStop(0, '#1b2a42'); grad.addColorStop(1, '#101a2c');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = '#c98f2e'; ctx.fillRect(0, 57, 1280, 2);
  // game name
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('THE SUNKEN OBSERVATORY', 18, 20);
  ctx.fillStyle = '#9fb4cc';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('an escape room in one locked study', 18, 42);
  // objective, centre
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8fa8c4';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('OBJECTIVE', 640, 13);
  ctx.fillStyle = '#f2e7c8';
  ctx.font = 'bold 18.5px Georgia, serif';
  ctx.fillText(currentObjective(state), 640, 37);
  // lock pips + count
  const pipY = 21;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8fa8c4';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('DOOR LOCKS', 1032, 13);
  const lockNames = [['key', 'KEY'], ['keypad', 'PAD'], ['dial', 'DIAL']];
  lockNames.forEach(([id, name], i) => {
    const px = 946 + i * 44;
    drawLockPip(ctx, px, pipY + 12, state.locks[id], 8);
    ctx.fillStyle = state.locks[id] ? '#7fe0a8' : '#c7d2e0';
    ctx.font = 'bold 10.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(name, px, pipY + 27);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2e7c8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(locksOpen(state) + ' / 3 OPEN', 1076, 30);
  // timer + score
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8fa8c4';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('TIME', 1258, 13);
  ctx.fillStyle = '#f2e7c8';
  ctx.font = 'bold 22px "Courier New", monospace';
  const shown = state.frozenSeconds !== null ? state.frozenSeconds : state.elapsed;
  ctx.fillText(formatClock(shown), 1258, 37);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8fa8c4';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('SCORE ' + state.score, 1076, 48);
  void time;
}

function drawInventoryBar(ctx, state, time) {
  const grad = ctx.createLinearGradient(0, INVENTORY_Y, 0, 720);
  grad.addColorStop(0, '#16233a'); grad.addColorStop(1, '#0c1424');
  ctx.fillStyle = grad; ctx.fillRect(0, INVENTORY_Y, 1280, 720 - INVENTORY_Y);
  ctx.fillStyle = '#c98f2e'; ctx.fillRect(0, INVENTORY_Y, 1280, 2);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('INVENTORY', 18, INVENTORY_Y + 24);
  ctx.fillStyle = '#8fa8c4';
  ctx.font = '12.5px Georgia, serif';
  ctx.fillText(state.selected ? 'selected: ' + ITEMS[state.selected].name : 'click an item, then its target', 18, INVENTORY_Y + 48);
  // six slots, filled or ghosted
  for (let i = 0; i < 6; i++) {
    const r = slotRect(i);
    const itemId = state.inventory[i];
    const selected = itemId && state.selected === itemId;
    ctx.fillStyle = selected ? '#3a4f2a' : 'rgba(255,255,255,.055)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : 'rgba(180,200,225,.35)';
    ctx.lineWidth = selected ? 3 : 1.5; ctx.stroke();
    if (itemId) {
      drawItemIcon(ctx, itemId, r.x + r.w / 2, r.y + 24, 34);
      const shortName = {
        brassKey: 'BRASS KEY', fuse: 'FUSE', note: 'NOTE',
        crank: 'CRANK', ironKey: 'IRON KEY', starGem: 'STAR GEM',
      }[itemId];
      ctx.fillStyle = selected ? '#ffe9b0' : '#dbe6f4';
      ctx.font = 'bold 10.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(shortName, r.x + r.w / 2, r.y + 52);
    } else {
      ctx.strokeStyle = 'rgba(180,200,225,.18)';
      ctx.setLineDash([5, 5]);
      roundRect(ctx, r.x + 9, r.y + 9, r.w - 18, r.h - 18, 8); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // selected item blurb / controls line
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c7d2e0';
  ctx.font = 'italic 14px Georgia, serif';
  const blurb = state.selected
    ? ITEMS[state.selected].blurb
    : 'Mouse: search & use · H: hint · Esc: close close-up · 1-9: keypad keys';
  ctx.fillText(blurb, 652, INVENTORY_Y + 38);
  // hint button — pulses only once the player has stalled a while
  const b = HINT_BUTTON;
  const stalled = stalledSeconds(state) > 75 && state.screen === 'room';
  const pulse = stalled ? 0.5 + 0.5 * Math.sin(time * 5) : 0;
  const bg = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  bg.addColorStop(0, stalled ? '#7a5c1e' : '#33445a');
  bg.addColorStop(1, stalled ? '#5d4514' : '#22334a');
  ctx.fillStyle = bg;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = stalled ? `rgba(255,215,106,${0.55 + pulse * 0.45})` : 'rgba(180,200,225,.45)';
  ctx.lineWidth = stalled ? 3 : 1.5; ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('💡 HINT', b.x + b.w / 2, b.y + 17);
  ctx.fillStyle = '#c7d2e0';
  ctx.font = '11.5px Georgia, serif';
  ctx.fillText('−25 pts · used ' + state.hintsUsed, b.x + b.w / 2, b.y + 35);
}

function drawMessageLog(ctx, state) {
  if (!state.log.length) return;
  const lines = state.log.slice(0, 3);
  ctx.font = '13.5px Georgia, serif';
  const w = Math.min(512, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28);
  const h = lines.length * 21 + 14;
  const x = 16, y = INVENTORY_Y - h - 10;
  ctx.fillStyle = 'rgba(10,16,28,.78)';
  roundRect(ctx, x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(201,143,46,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  lines.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? '#f2e7c8' : 'rgba(199,210,224,.72)';
    ctx.font = (i === 0 ? 'bold ' : '') + '13.5px Georgia, serif';
    ctx.fillText(line, x + 14, y + 17 + i * 21);
  });
}

function drawPickupFx(ctx, state) {
  state.pickupFx = state.pickupFx.filter((fx) => state.elapsed - fx.born < 1.8);
  for (const fx of state.pickupFx) {
    const t = (state.elapsed - fx.born) / 1.8;
    ctx.globalAlpha = 1 - t * t;
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(10,16,28,.85)'; ctx.lineWidth = 4;
    const y = fx.y - t * 56;
    ctx.strokeText(fx.text, fx.x, y);
    ctx.fillText(fx.text, fx.x, y);
    drawSparkle(ctx, fx.x - 70, y, 9 * (1 - t) + 3);
    drawSparkle(ctx, fx.x + 70, y - 6, 7 * (1 - t) + 2);
    ctx.globalAlpha = 1;
  }
}

function drawToast(ctx, state) {
  const remain = state.toast.until - state.elapsed;
  const alpha = Math.min(1, remain / 0.5, (2.4 - remain) / 0.25 + 0.2);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = 'bold 30px Georgia, serif';
  const w = ctx.measureText(state.toast.text).width + 56;
  ctx.fillStyle = 'rgba(12,20,36,.9)';
  roundRect(ctx, 640 - w / 2, 76, w, 52, 12); ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.toast.text, 640, 103);
  ctx.globalAlpha = 1;
}

export function drawHoverLabel(ctx, text, x, y) {
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(text).width + 26;
  const lx = Math.max(8, Math.min(1280 - w - 8, x - w / 2));
  const ly = Math.max(66, y - 46);
  ctx.fillStyle = 'rgba(12,20,36,.92)';
  roundRect(ctx, lx, ly, w, 32, 8); ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, lx + w / 2, ly + 17);
}

export function drawHotspotGlow(ctx, rect, time) {
  const pulse = 0.55 + 0.35 * Math.sin(time * 6);
  ctx.strokeStyle = `rgba(255,215,106,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 6]);
  ctx.lineDashOffset = -time * 30;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawTitleScreen(ctx, state, time) {
  // the room behind is drawn by main.js; this is the title card over it
  ctx.fillStyle = 'rgba(6,10,20,.62)';
  ctx.fillRect(0, 58, 1280, 588);
  const cardX = 290, cardY = 118, cardW = 700, cardH = 462;
  const grad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  grad.addColorStop(0, 'rgba(22,36,58,.97)'); grad.addColorStop(1, 'rgba(12,20,36,.97)');
  ctx.fillStyle = grad;
  roundRect(ctx, cardX, cardY, cardW, cardH, 20); ctx.fill();
  ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,143,46,.4)'; ctx.lineWidth = 1.5;
  roundRect(ctx, cardX + 12, cardY + 12, cardW - 24, cardH - 24, 14); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#8fa8c4';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('· AN ESCAPE ROOM IN ONE LOCKED STUDY ·', 640, cardY + 48);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('THE SUNKEN', 640, cardY + 102);
  ctx.fillText('OBSERVATORY', 640, cardY + 160);
  drawSparkle(ctx, 400, cardY + 92, 13);
  drawSparkle(ctx, 880, cardY + 150, 10);
  ctx.fillStyle = '#dbe6f4';
  ctx.font = '18px Georgia, serif';
  const story = [
    'The tide took the observatory in the night, and the steel door',
    'sealed itself with three locks: an iron key, a keypad, a dial.',
    'Everything you need is in this room — the chart counts,',
    'the clock remembers, and the floor keeps secrets.',
  ];
  story.forEach((line, i) => ctx.fillText(line, 640, cardY + 216 + i * 27));
  // three lock chips
  const chips = ['🔑 IRON KEY', '⌨ KEYPAD', '◎ DIAL WHEEL'];
  chips.forEach((chip, i) => {
    const cx = 640 + (i - 1) * 196;
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    roundRect(ctx, cx - 86, cardY + 338, 172, 40, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(201,143,46,.65)'; ctx.lineWidth = 1.5; ctx.stroke();
    drawLockPip(ctx, cx - 66, cardY + 358, false, 7);
    ctx.fillStyle = '#f2e7c8';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(chip, cx + 10, cardY + 359);
  });
  const b = START_BUTTON;
  const pulse = 0.5 + 0.5 * Math.sin(time * 3.4);
  const bg = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  bg.addColorStop(0, '#a8791f'); bg.addColorStop(1, '#7a5514');
  ctx.fillStyle = bg;
  roundRect(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
  ctx.strokeStyle = `rgba(255,233,176,${0.6 + pulse * 0.4})`;
  ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('▶  BEGIN THE ESCAPE', 640, b.y + b.h / 2 + 1);
  void state;
}

export function drawWinScreen(ctx, state, time) {
  // dawn terrace vista behind the score card
  const sky = ctx.createLinearGradient(0, 58, 0, 646);
  sky.addColorStop(0, '#2c4a7a'); sky.addColorStop(0.45, '#e08a5a');
  sky.addColorStop(0.72, '#ffb26a'); sky.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = sky; ctx.fillRect(0, 58, 1280, 588);
  // fading stars + dawn cloud bands
  for (let i = 0; i < 60; i++) {
    const sx = (i * 173) % 1280, sy = 70 + ((i * 97) % 190);
    ctx.fillStyle = `rgba(230,240,255,${Math.max(0, 0.55 - sy / 420)})`;
    ctx.beginPath(); ctx.arc(sx, sy, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  for (const [cy, cw, alpha] of [[210, 420, 0.35], [286, 560, 0.3], [352, 380, 0.26]]) {
    ctx.fillStyle = `rgba(255,190,150,${alpha})`;
    for (const cx of [180, 640, 1090]) {
      ctx.beginPath();
      ctx.ellipse(cx + (cy % 90), cy, cw / 2, 17, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // sun + rays, right of the card so the vista reads
  const sunX = 1010, sunY = 462;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 340);
  halo.addColorStop(0, 'rgba(255,246,221,.9)'); halo.addColorStop(1, 'rgba(255,246,221,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 58, 1280, 588);
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath(); ctx.arc(sunX, sunY, 58, 0, Math.PI * 2); ctx.fill();
  // sea with sun glitter path
  ctx.fillStyle = '#2a5a7a'; ctx.fillRect(0, 486, 1280, 160);
  for (let i = 0; i < 46; i++) {
    const gy = 494 + (i * 37) % 140;
    const spread = 30 + (gy - 486) * 0.9;
    const gx = sunX + Math.sin(i * 12.9898) * spread;
    ctx.fillStyle = `rgba(255,220,150,${0.35 + 0.4 * Math.abs(Math.sin(time * 2 + i))})`;
    ctx.fillRect(gx - 16 - (gy - 486) * 0.16, gy, 32 + (gy - 486) * 0.32, 3);
  }
  // observatory dome silhouette left, rocks right, gulls
  ctx.fillStyle = '#1c2a42';
  ctx.fillRect(84, 428, 168, 132);
  ctx.beginPath(); ctx.arc(168, 428, 84, Math.PI, 0); ctx.fill();
  ctx.save(); ctx.translate(168, 428); ctx.rotate(-0.55);
  ctx.fillRect(-11, -168, 22, 104); ctx.restore();
  ctx.fillStyle = '#ffd76a';
  roundRect(ctx, 128, 478, 26, 36, 12); ctx.fill();
  roundRect(ctx, 196, 478, 26, 36, 12); ctx.fill();
  ctx.fillStyle = '#141e2c';
  roundRect(ctx, 156, 500, 28, 60, 6); ctx.fill();
  ctx.fillStyle = '#1c2a42';
  ctx.beginPath();
  ctx.moveTo(1020, 646); ctx.lineTo(1096, 548); ctx.lineTo(1186, 592); ctx.lineTo(1280, 566);
  ctx.lineTo(1280, 646); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(28,42,66,.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const gx = 320 + i * 150 + Math.sin(time * 0.7 + i * 2) * 16;
    const gy = 150 + (i % 3) * 44 + Math.cos(time * 1.1 + i) * 7;
    const flap = Math.sin(time * 6 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 17, gy + flap);
    ctx.quadraticCurveTo(gx - 6, gy - 7, gx, gy);
    ctx.quadraticCurveTo(gx + 6, gy - 7, gx + 17, gy + flap);
    ctx.stroke();
  }
  // score card
  const cardX = 390, cardY = 108, cardW = 500, cardH = 420;
  ctx.fillStyle = 'rgba(14,22,40,.93)';
  roundRect(ctx, cardX, cardY, cardW, cardH, 20); ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('🌅 YOU ESCAPED!', 640, cardY + 58);
  ctx.fillStyle = '#dbe6f4';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Dawn breaks over the water. The three locks hang open', 640, cardY + 102);
  ctx.fillText('behind you — and Miso the cat slips out first, of course.', 640, cardY + 128);
  const rows = [
    ['Escape time', formatClock(state.frozenSeconds !== null ? state.frozenSeconds : state.elapsed)],
    ['Final score', String(state.score)],
    ['Hints used', String(state.hintsUsed)],
    ['Star gem', state.flags.gemTaken ? 'recovered ✦' : 'left in the safe'],
    ['Rank', finalRank(state)],
  ];
  rows.forEach(([k, v], i) => {
    const ry = cardY + 176 + i * 42;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.02)';
    roundRect(ctx, cardX + 44, ry - 19, cardW - 88, 38, 8); ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9fb4cc';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(k, cardX + 66, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = i === rows.length - 1 ? '#ffd76a' : '#f2e7c8';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(v, cardX + cardW - 66, ry);
    ctx.textAlign = 'center';
  });
  const b = AGAIN_BUTTON;
  const bg = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  bg.addColorStop(0, '#a8791f'); bg.addColorStop(1, '#7a5514');
  ctx.fillStyle = bg;
  roundRect(ctx, b.x, b.y, b.w, b.h, 13); ctx.fill();
  ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('↻  PLAY AGAIN', 640, b.y + b.h / 2 + 1);
}
