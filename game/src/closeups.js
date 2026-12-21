// closeups.js — full-frame detail views the player opens by clicking the
// room: the star chart, the door keypad, the dial wheel, the wall safe,
// the stopped clock and the archivist's torn note. Each is a dense,
// labelled panel over the dimmed room, closed with ✕ or Escape.

import { roundRect, drawSparkle, drawItemIcon } from './items.js';
import { drawStarChart, drawKeypadPanel, drawDialWheel, drawClockFace, drawLockPip } from './room-art.js';
import { DIAL_SEQUENCE } from './state.js';

export const PANEL = { x: 216, y: 74, w: 848, h: 556 };
export const CLOSE_BUTTON = { x: PANEL.x + PANEL.w - 58, y: PANEL.y + 14, w: 44, h: 44 };
export const KEYPAD_BIG = { x: 300, y: 162, w: 302, h: 402 };
export const DIAL_BIG = { cx: 500, cy: 372, r: 148 };
export const DIAL_BUTTONS = [
  { id: 'dialMinus5', label: '−5', x: 716, y: 300, w: 74, h: 56 },
  { id: 'dialMinus1', label: '−1', x: 800, y: 300, w: 74, h: 56 },
  { id: 'dialPlus1', label: '+1', x: 716, y: 368, w: 74, h: 56 },
  { id: 'dialPlus5', label: '+5', x: 800, y: 368, w: 74, h: 56 },
  { id: 'dialSet', label: 'SET ▸', x: 716, y: 448, w: 158, h: 64 },
];
export const SAFE_ITEMS = {
  ironKey: { x: 520, y: 300, w: 170, h: 150 },
  starGem: { x: 720, y: 300, w: 150, h: 150 },
};
export const SAFE_CRANK_ZONE = { x: 520, y: 260, w: 240, h: 240 };

export function keypadKeyRect(index) {
  const { x, y, w, h } = KEYPAD_BIG;
  const kw = w * 0.24, kh = h * 0.145, gapX = w * 0.05, gapY = h * 0.035;
  const x0 = x + (w - (kw * 3 + gapX * 2)) / 2, y0 = y + h * 0.34;
  return {
    x: x0 + (index % 3) * (kw + gapX),
    y: y0 + Math.floor(index / 3) * (kh + gapY),
    w: kw, h: kh,
  };
}
export const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];

function panelShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(5,9,18,.72)';
  ctx.fillRect(0, 58, 1280, 588);
  const { x, y, w, h } = PANEL;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#1e3049'); grad.addColorStop(1, '#111d30');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,143,46,.35)'; ctx.lineWidth = 1.5;
  roundRect(ctx, x + 10, y + 10, w - 20, h - 20, 15); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 31px Georgia, serif';
  ctx.fillText(title, 640, y + 42);
  ctx.fillStyle = '#b8cbe2';
  ctx.font = 'italic 16.5px Georgia, serif';
  ctx.fillText(subtitle, 640, y + 74);
  // close button
  const c = CLOSE_BUTTON;
  ctx.fillStyle = '#33445a';
  roundRect(ctx, c.x, c.y, c.w, c.h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('✕', c.x + c.w / 2, c.y + c.h / 2 + 1);
}

function footer(ctx, text) {
  ctx.fillStyle = '#8fa8c4';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 640, PANEL.y + PANEL.h - 26);
}

export function drawCloseup(ctx, state, time) {
  if (state.view === 'chart') drawChartCloseup(ctx, state);
  else if (state.view === 'keypad') drawKeypadCloseup(ctx, state, time);
  else if (state.view === 'dial') drawDialCloseup(ctx, state);
  else if (state.view === 'safe') drawSafeCloseup(ctx, state, time);
  else if (state.view === 'clock') drawClockCloseup(ctx, state);
  else if (state.view === 'note') drawNoteCloseup(ctx, state);
}

function drawChartCloseup(ctx, state) {
  panelShell(ctx, '✦ CHART OF THE SUNKEN STARS ✦',
    'Four constellations are circled in gold. The archivist counted stars the way other people count coins.');
  drawStarChart(ctx, state, 340, 168, 600, 400, false);
  ctx.strokeStyle = '#5d3d22'; ctx.lineWidth = 10;
  ctx.strokeRect(340, 168, 600, 400);
  ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 2;
  ctx.strokeRect(334, 162, 612, 412);
  footer(ctx, 'Count the bright stars inside each gold circle, in order I · II · III · IV — a keypad somewhere is listening.');
}

function drawKeypadCloseup(ctx, state, time) {
  panelShell(ctx, '⌨ DOOR KEYPAD — LOCK 2 OF 3',
    state.flags.powerOn
      ? 'Power hums through the panel. Four digits, counted from the star chart.'
      : 'The panel is dead. No power reaches the door — check the fuse box.');
  drawKeypadPanel(ctx, state, KEYPAD_BIG.x, KEYPAD_BIG.y, KEYPAD_BIG.w, KEYPAD_BIG.h, true);
  // right column: mini chart reminder + lock status
  const rx = 668, rw = 330;
  ctx.fillStyle = 'rgba(255,255,255,.05)';
  roundRect(ctx, rx, 168, rw, 262, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(201,143,46,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('THE CLUE, IN PLAIN SIGHT', rx + rw / 2, 194);
  drawStarChart(ctx, state, rx + 26, 212, rw - 52, 186, false);
  // lock status strip
  const locks = [
    ['key', 'IRON KEY LOCK'], ['keypad', 'KEYPAD LOCK'], ['dial', 'DIAL LOCK'],
  ];
  locks.forEach(([id, name], i) => {
    const ly = 456 + i * 46;
    ctx.fillStyle = state.locks[id] ? 'rgba(57,217,138,.14)' : 'rgba(224,72,62,.12)';
    roundRect(ctx, rx, ly, rw, 38, 9); ctx.fill();
    drawLockPip(ctx, rx + 26, ly + 19, state.locks[id], 9);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e8eef6';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(name, rx + 48, ly + 20);
    ctx.textAlign = 'right';
    ctx.fillStyle = state.locks[id] ? '#7fe0a8' : '#ff9d8a';
    ctx.fillText(state.locks[id] ? 'OPEN ✓' : 'LOCKED', rx + rw - 18, ly + 20);
  });
  if (!state.flags.powerOn) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 4);
    ctx.fillStyle = `rgba(255,157,138,${0.7 + pulse * 0.3})`;
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ NO POWER — FIT A FUSE FIRST', 640, 150);
  }
  footer(ctx, 'Click the keys or type 0–9 · C clears · Enter submits · Esc steps back.');
}

function drawDialCloseup(ctx, state) {
  panelShell(ctx, '◎ DOOR DIAL WHEEL — LOCK 3 OF 3',
    'A heavy wheel, forty numbers. It wants three, set one at a time — the clock remembers them.');
  drawDialWheel(ctx, state, DIAL_BIG.cx, DIAL_BIG.cy, DIAL_BIG.r, true);
  // current value readout
  ctx.fillStyle = '#0d2b1e';
  roundRect(ctx, DIAL_BIG.cx - 74, 168, 148, 56, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(120,200,160,.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#7fe0a8';
  ctx.font = 'bold 38px "Courier New", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(state.dialValue).padStart(2, '0'), DIAL_BIG.cx, 197);
  // sequence pips
  ctx.fillStyle = '#b8cbe2';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('SEQUENCE', 795, 196);
  DIAL_SEQUENCE.forEach((_, i) => {
    const px = 738 + i * 58, py = 232;
    const done = state.locks.dial || i < state.dialStep;
    const current = !state.locks.dial && i === state.dialStep;
    ctx.fillStyle = done ? '#1f7a44' : current ? '#7a5c1e' : '#22334a';
    ctx.beginPath(); ctx.arc(px, py, 23, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = current ? '#ffd76a' : 'rgba(180,200,225,.5)';
    ctx.lineWidth = current ? 3 : 1.5; ctx.stroke();
    ctx.fillStyle = '#f2e7c8';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(done ? '✓' : ['I', 'II', 'III'][i], px, py + 1);
  });
  if (state.locks.dial) {
    ctx.fillStyle = '#7fe0a8';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText('DIAL LOCK OPEN ✓', 795, 274);
  } else {
    ctx.fillStyle = '#b8cbe2';
    ctx.font = 'italic 15.5px Georgia, serif';
    ctx.fillText('turn, then SET each number', 795, 274);
  }
  // turn buttons
  for (const b of DIAL_BUTTONS) {
    const isSet = b.id === 'dialSet';
    const grad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
    grad.addColorStop(0, isSet ? '#a8791f' : '#42566e');
    grad.addColorStop(1, isSet ? '#7a5514' : '#2c3d52');
    ctx.fillStyle = grad;
    roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = isSet ? '#ffe9b0' : 'rgba(180,200,225,.5)';
    ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff6dd';
    ctx.font = `bold ${isSet ? 25 : 24}px Georgia, serif`;
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  // clock reminder inset
  ctx.fillStyle = 'rgba(255,255,255,.05)';
  roundRect(ctx, 716, 528, 282, 74, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(201,143,46,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  drawClockFace(ctx, 762, 565, 31, 8, 35, 12);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2e7c8';
  ctx.font = 'bold 16.5px Georgia, serif';
  ctx.fillText('The clock stopped at 8:35,', 806, 552);
  ctx.fillText('second hand on the 12.', 806, 576);
  footer(ctx, 'Click − / + to turn the wheel (or ← → keys), SET to lock each number in. A wrong SET resets the sequence.');
}

function drawSafeCloseup(ctx, state, time) {
  panelShell(ctx, '▣ WALL SAFE — BEHIND THE PAINTING',
    state.flags.safeOpen
      ? 'The crank did its work. Take what the archivist hid.'
      : 'No keyhole, no dial — just a square crank socket, waiting for a handle.');
  const x = 420, y = 176, w = 440, h = 400;
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#46586e'); steel.addColorStop(0.5, '#33445a'); steel.addColorStop(1, '#22334a');
  ctx.fillStyle = steel;
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#141e2c'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#1b2635';
  for (const [rx, ry] of [[x + 26, y + 26], [x + w - 26, y + 26], [x + 26, y + h - 26], [x + w - 26, y + h - 26]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7d90a8'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(rx - 6, ry); ctx.lineTo(rx + 6, ry); ctx.stroke();
  }
  if (!state.flags.safeOpen) {
    // big crank socket
    ctx.fillStyle = '#141e2c';
    ctx.beginPath(); ctx.arc(640, 372, 92, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8fa0b4'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(143,160,180,.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(640, 372, 70, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#05080e';
    ctx.fillRect(640 - 26, 372 - 26, 52, 52);
    ctx.strokeStyle = '#c7d2e0'; ctx.lineWidth = 3; ctx.strokeRect(640 - 26, 372 - 26, 52, 52);
    ctx.fillStyle = '#e8eef6';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('CRANK SOCKET', 640, 512);
    ctx.fillStyle = '#b8cbe2';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText(state.inventory.includes('crank')
      ? 'Your crank handle fits. Click the socket to turn it.'
      : 'You need a crank handle. Floors keep secrets…', 640, 542);
    if (state.inventory.includes('crank')) {
      drawItemIcon(ctx, 'crank', 640, 372, 74);
      drawSparkle(ctx, 566, 300, 11 + Math.sin(time * 4) * 3);
    }
  } else {
    // open interior with shelves
    ctx.fillStyle = '#0a0f16';
    roundRect(ctx, x + 34, y + 34, w - 68, h - 68, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(201,143,46,.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#1b2635';
    ctx.fillRect(x + 34, y + 238, w - 68, 10);
    // ledgers + coin stacks for density
    const cols = ['#7a2e2e', '#2e5a7a', '#3f6b3a', '#8a6a2a'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      roundRect(ctx, x + 62 + i * 34, y + 160, 28, 78, 3); ctx.fill();
      ctx.fillStyle = 'rgba(240,214,150,.8)';
      ctx.fillRect(x + 66 + i * 34, y + 172, 20, 3);
    });
    for (let s = 0; s < 3; s++) {
      for (let i = 0; i < 5 - s; i++) {
        ctx.fillStyle = '#e8b64c';
        ctx.beginPath();
        ctx.ellipse(x + 300 + s * 44, y + 228 - i * 9, 19, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#9a6f1e'; ctx.lineWidth = 1.2; ctx.stroke();
      }
    }
    ctx.fillStyle = '#b8cbe2';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ledgers, harbour coins — and two things that matter:', 640, y + 66);
    // the two takeable items, big and labelled
    if (!state.flags.ironKeyTaken) {
      drawItemIcon(ctx, 'ironKey', 605, 375, 96);
      drawSparkle(ctx, 566, 330, 12 + Math.sin(time * 4) * 3);
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText('IRON KEY — click to take', 605, 452);
    } else {
      ctx.fillStyle = '#7fe0a8';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText('IRON KEY TAKEN ✓', 605, 400);
    }
    if (!state.flags.gemTaken) {
      drawItemIcon(ctx, 'starGem', 795, 375, 88);
      drawSparkle(ctx, 760, 326, 11 + Math.cos(time * 4) * 3);
      ctx.fillStyle = '#bfe4ff';
      ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText('STAR GEM +150 — click', 795, 452);
    } else {
      ctx.fillStyle = '#7fe0a8';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText('STAR GEM TAKEN ✓', 795, 400);
    }
  }
  footer(ctx, 'Esc or ✕ steps back to the room.');
}

function drawClockCloseup(ctx, state) {
  panelShell(ctx, '🕰 THE GRANDFATHER CLOCK',
    'It stopped the night the tide came in — and it has been pointing at the answer ever since.');
  // case
  const cx = 520, cy = 372;
  ctx.fillStyle = '#4c3018';
  roundRect(ctx, cx - 168, 168, 336, 428, 18); ctx.fill();
  ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, 176, 168, Math.PI, 0); ctx.fill();
  drawClockFace(ctx, cx, cy - 40, 148, 8, 35, 12);
  // pendulum still behind glass
  ctx.fillStyle = 'rgba(140,190,220,.14)';
  roundRect(ctx, cx - 92, 492, 184, 88, 10); ctx.fill();
  ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#c9a24c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, 496); ctx.lineTo(cx + 26, 556); ctx.stroke();
  ctx.fillStyle = '#c98f2e';
  ctx.beginPath(); ctx.arc(cx + 28, 560, 17, 0, Math.PI * 2); ctx.fill();
  // reading panel
  const rx = 742, rw = 286;
  ctx.fillStyle = 'rgba(255,255,255,.05)';
  roundRect(ctx, rx, 200, rw, 330, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(201,143,46,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('READ THE HANDS', rx + rw / 2, 234);
  const readings = [
    ['Hour hand', 'VIII  →  8'],
    ['Minute hand', 'VII  →  35'],
    ['Second hand', 'XII  →  12'],
  ];
  readings.forEach(([k, v], i) => {
    const ry = 292 + i * 74;
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    roundRect(ctx, rx + 22, ry - 30, rw - 44, 60, 10); ctx.fill();
    ctx.fillStyle = '#9fb4cc';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(k, rx + rw / 2, ry - 13);
    ctx.fillStyle = '#f2e7c8';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(v, rx + rw / 2, ry + 14);
  });
  ctx.fillStyle = '#b8cbe2';
  ctx.font = 'italic 15.5px Georgia, serif';
  ctx.fillText('Three numbers, in that order.', rx + rw / 2, 512);
  footer(ctx, 'The door\u2019s dial wheel wants three numbers. You are looking at them.');
  void state;
}

function drawNoteCloseup(ctx, state) {
  panelShell(ctx, '✉ THE ARCHIVIST\u2019S TORN NOTE',
    'Found in the desk drawer, under the spare fuse. The hand is hurried but clear.');
  ctx.save();
  ctx.translate(640, 384); ctx.rotate(-0.02);
  const paper = ctx.createLinearGradient(-300, -190, 300, 190);
  paper.addColorStop(0, '#f4e9cb'); paper.addColorStop(1, '#e2d0a4');
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.moveTo(-302, -188); ctx.lineTo(296, -176); ctx.lineTo(282, 150);
  ctx.lineTo(190, 192); ctx.lineTo(-268, 178); ctx.lineTo(-300, 60);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b8a678'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#4a3a1e';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'italic bold 27px Georgia, serif';
  const lines = [
    'If the tide seals the door, remember:',
    '',
    'the CHART counts what the keypad asks,',
    'the CLOCK remembers when we left,',
    'and the FLOOR keeps what the painting guards.',
    '',
    'Water the fern. Feed Miso. — A.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 0, -128 + i * 42));
  // wax seal
  ctx.fillStyle = '#a33b2e';
  ctx.beginPath(); ctx.arc(216, 128, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a2a20'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#f4e9cb';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('A', 216, 130);
  ctx.restore();
  footer(ctx, 'Chart → keypad · Clock → dial · Floor → painting. Esc steps back.');
  void state;
}
