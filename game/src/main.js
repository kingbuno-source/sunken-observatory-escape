// main.js — boot, the render loop, mouse + keyboard input, inventory and
// hint handling, and the deterministic ?shot= states used for screenshots.
// The Sunken Observatory: one room, three locks, a chart that counts.

import { freshState, say, toast, nextHint, has, hintTargetId } from './state.js';
import { drawRoom } from './room-art.js';
import { drawCloseup } from './closeups.js';
import {
  drawHud, drawTitleScreen, drawWinScreen, drawHoverLabel, drawHotspotGlow,
  slotRect, HINT_BUTTON, START_BUTTON, AGAIN_BUTTON,
} from './hud.js';
import { hotspotAt, roomHotspots, handleRoomClick, handleCloseupClick, pressKeypadKey, turnDial, setDial } from './puzzles.js';
import { sfx, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;

let state = freshState();
let mouse = { x: -100, y: -100 };
let hover = null;
let shotMode = null;

function startGame() {
  state = freshState();
  state.screen = 'room';
  state.elapsed = 0;
  say(state, 'The steel door sealed at high tide. Three locks: iron key, keypad, dial. Search the room.');
  say(state, 'You wake in the archivist\u2019s study. Dawn is coming — if you can reach it.');
  sfx.click();
}

function useHint() {
  if (state.screen !== 'room') return;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 25);
  state.lastProgressAt = state.elapsed; // a hint restarts the stall timer
  state.hintGlowUntil = state.elapsed + 3.5;
  say(state, nextHint(state));
  toast(state, '💡 Hint (−25 pts)', 1.8);
  sfx.hintChime();
}

function clickInventory(x, y) {
  for (let i = 0; i < 6; i++) {
    const r = slotRect(i);
    if (x < r.x || x > r.x + r.w || y < r.y || y > r.y + r.h) continue;
    const itemId = state.inventory[i];
    if (!itemId) return true;
    if (itemId === 'note') {
      state.view = 'note';
      sfx.click();
      say(state, 'You unfold the archivist\u2019s torn note.');
      return true;
    }
    state.selected = state.selected === itemId ? null : itemId;
    sfx.select();
    return true;
  }
  return false;
}

function inButton(x, y, b) {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

export function clickAt(x, y) {
  unlockAudio();
  if (state.screen === 'title') {
    if (inButton(x, y, START_BUTTON)) startGame();
    return;
  }
  if (state.screen === 'win') {
    if (state.doorOpen >= 1 && inButton(x, y, AGAIN_BUTTON)) startGame();
    return;
  }
  if (inButton(x, y, HINT_BUTTON)) { useHint(); return; }
  if (y >= 646 && clickInventory(x, y)) return;
  const spot = hotspotAt(state, x, y);
  if (!spot) {
    if (state.view !== 'room') { state.view = 'room'; sfx.click(); }
    return;
  }
  if (state.view !== 'room') { handleCloseupClick(state, spot.id); return; }
  // Wrong-item feedback: a selected item that does not belong on this
  // hotspot says so instead of silently doing the hotspot's own action.
  const itemTargets = {
    brassKey: ['drawer'], fuse: ['fusebox'], crank: ['painting'],
    ironKey: ['keyLock', 'door'], starGem: [], note: [],
  };
  if (state.selected && itemTargets[state.selected]
      && !itemTargets[state.selected].includes(spot.id)
      && !['chart', 'clock', 'keypad', 'dial'].includes(spot.id)) {
    const names = { brassKey: 'brass key', fuse: 'fuse', crank: 'crank', ironKey: 'iron key', starGem: 'star gem' };
    say(state, `The ${names[state.selected]} does not fit there. Try it on what it was made for.`);
    sfx.denied();
    return;
  }
  handleRoomClick(state, spot.id);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  mouse = canvasPoint(event);
  const next = state.screen === 'room' ? hotspotAt(state, mouse.x, mouse.y) : null;
  if ((next && next.id) !== (hover && hover.id) && next) sfx.hoverTick();
  hover = next;
  canvas.style.cursor = hover || state.screen !== 'room' ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (event) => {
  const p = canvasPoint(event);
  mouse = p;
  clickAt(p.x, p.y);
  canvas.focus();
});
canvas.addEventListener('pointerleave', () => { hover = null; mouse = { x: -100, y: -100 }; });

window.addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key;
  if (state.screen === 'title' && (key === 'Enter' || key === ' ')) { startGame(); return; }
  if (state.screen === 'win' && key === 'Enter') { startGame(); return; }
  if (state.screen !== 'room') return;
  if (key === 'Escape' && state.view !== 'room') {
    state.view = 'room';
    sfx.click();
    return;
  }
  if (key === 'h' || key === 'H') { useHint(); return; }
  if (state.view === 'room' && /^[1-6]$/.test(key)) {
    const itemId = state.inventory[Number(key) - 1];
    if (itemId === 'note') { state.view = 'note'; sfx.click(); }
    else if (itemId) {
      state.selected = state.selected === itemId ? null : itemId;
      sfx.select();
    }
    return;
  }
  if (state.view === 'keypad') {
    if (/^[0-9]$/.test(key)) pressKeypadKey(state, key);
    else if (key === 'Enter') pressKeypadKey(state, '⏎');
    else if (key === 'Backspace' || key === 'c' || key === 'C') pressKeypadKey(state, 'C');
  }
  if (state.view === 'dial') {
    if (key === 'ArrowLeft') turnDial(state, event.shiftKey ? -5 : -1);
    else if (key === 'ArrowRight') turnDial(state, event.shiftKey ? 5 : 1);
    else if (key === 'Enter' || key === ' ') setDial(state);
  }
});

// ---- deterministic screenshot staging (?shot=cover|keypad|dial|win) ----

function stageShot(name) {
  shotMode = name;
  state = freshState();
  state.screen = 'room';
  const f = state.flags;
  if (name === 'cover') {
    Object.assign(f, {
      plantSearched: true, drawerOpen: true, fuseTaken: true, noteTaken: true,
      powerOn: true, rugMoved: true, hatchOpen: true, crankTaken: true,
      paintingMoved: true, telescopeLooked: true, booksRead: true,
    });
    state.inventory = ['brassKey', 'fuse', 'note', 'crank'];
    state.selected = 'crank';
    state.locks.keypad = true;
    state.dialValue = 35; state.dialStep = 1; state.dialSpin = 35;
    state.score = 640; state.elapsed = 462; state.frozenSeconds = 462;
    say(state, 'The painting swings aside — a WALL SAFE with a crank socket!');
    say(state, '4-2-7-3 — the star counts were the code! KEYPAD LOCK OPEN ✓');
    say(state, 'You lift out the CRANK HANDLE from the floor hatch.');
  } else if (name === 'keypad') {
    Object.assign(f, {
      plantSearched: true, drawerOpen: true, fuseTaken: true, noteTaken: true, powerOn: true,
    });
    state.inventory = ['brassKey', 'fuse', 'note'];
    state.view = 'keypad';
    state.keypadEntry = '427';
    state.score = 340; state.elapsed = 318; state.frozenSeconds = 318;
    say(state, 'Power hums. The star chart counts what the keypad asks: I · II · III · IV.');
  } else if (name === 'dial') {
    Object.assign(f, {
      plantSearched: true, drawerOpen: true, fuseTaken: true, noteTaken: true,
      powerOn: true, rugMoved: true, hatchOpen: true, crankTaken: true,
      paintingMoved: true, safeOpen: true, ironKeyTaken: true,
    });
    state.inventory = ['brassKey', 'fuse', 'note', 'crank', 'ironKey'];
    state.locks.keypad = true;
    state.view = 'dial';
    state.dialValue = 35; state.dialStep = 1; state.dialSpin = 35;
    state.score = 980; state.elapsed = 551; state.frozenSeconds = 551;
    say(state, 'A tumbler falls with a thunk. 1 of 3 numbers set — the clock said 8, then 35…');
  } else if (name === 'win') {
    Object.assign(f, {
      plantSearched: true, drawerOpen: true, fuseTaken: true, noteTaken: true,
      powerOn: true, rugMoved: true, hatchOpen: true, crankTaken: true,
      paintingMoved: true, safeOpen: true, ironKeyTaken: true, gemTaken: true,
    });
    state.inventory = ['brassKey', 'fuse', 'note', 'crank', 'ironKey', 'starGem'];
    state.locks = { key: true, keypad: true, dial: true };
    state.screen = 'win';
    state.doorOpen = 1;
    state.score = 1875; state.hintsUsed = 1;
    state.elapsed = 623; state.frozenSeconds = 623;
    say(state, 'All three locks open — the steel door swings wide onto the dawn. YOU ESCAPED!');
  } else if (name === 'title') {
    state.screen = 'title';
    state.elapsed = 0; state.frozenSeconds = 0;
  }
  state.lastProgressAt = state.elapsed;
}

const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) stageShot(shotParam);
else {
  state.screen = 'title';
  say(state, 'The Sunken Observatory — click BEGIN THE ESCAPE.');
}

// ---- render loop --------------------------------------------------------

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  const time = now / 1000;
  if (!shotMode && state.screen === 'room') state.elapsed += dt;
  if (state.screen === 'win' && state.doorOpen < 1) {
    state.doorOpen = Math.min(1, state.doorOpen + dt * 0.55);
  }
  // ease the dial wheel toward its value along the shortest arc
  let diff = state.dialValue - state.dialSpin;
  if (diff > 20) diff -= 40;
  if (diff < -20) diff += 40;
  state.dialSpin += diff * Math.min(1, dt * 10);

  ctx.clearRect(0, 0, W, H);
  if (state.screen === 'win' && state.doorOpen >= 1) {
    drawWinScreen(ctx, state, time);
  } else {
    drawRoom(ctx, state, time);
    if (state.screen === 'title') drawTitleScreen(ctx, state, time);
    if (state.view !== 'room' && state.screen === 'room') drawCloseup(ctx, state, time);
    if (state.screen === 'room' && hover && hover.rect && hover.id !== 'close') {
      drawHotspotGlow(ctx, hover.rect, time);
      drawHoverLabel(ctx, hover.label, mouse.x, mouse.y);
    }
    if (state.screen === 'room' && state.view === 'room'
        && state.elapsed < state.hintGlowUntil) {
      const target = roomHotspots(state).find((s) => s.id === hintTargetId(state));
      if (target) drawHotspotGlow(ctx, target.rect, time * 1.6);
    }
  }
  drawHud(ctx, state, time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks: scripted play-throughs drive the real click path.
window.OBS = {
  get state() { return state; },
  clickAt,
  startGame,
  has: (id) => has(state, id),
};
