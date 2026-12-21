// puzzles.js — every hotspot in the room and the clue chain that links
// them: fern soil → brass key → desk drawer → fuse + note → fuse box →
// star-chart code → keypad lock; rug → hatch → crank → painting safe →
// iron key; stopped clock → dial sequence; iron key → final bolt.

import {
  has, giveItem, addScore, say, toast, markProgress, allLocksOpen,
  KEYPAD_CODE, DIAL_SEQUENCE,
} from './state.js';
import { sfx } from './audio.js';
import {
  CLOSE_BUTTON, KEYPAD_KEYS, keypadKeyRect, DIAL_BUTTONS, DIAL_BIG,
  SAFE_ITEMS, SAFE_CRANK_ZONE, PANEL,
} from './closeups.js';

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

// Room hotspots, most specific first. Labels double as hover tooltips and
// teach the player what each object is for.
export function roomHotspots(state) {
  const f = state.flags;
  return [
    { id: 'keypad', label: state.locks.keypad ? 'Keypad lock — OPEN ✓' : 'Door keypad — click to use', rect: { x: 920, y: 232, w: 78, h: 108 } },
    { id: 'dial', label: state.locks.dial ? 'Dial lock — OPEN ✓' : 'Door dial wheel — click to turn', rect: { x: 992, y: 226, w: 104, h: 118 } },
    { id: 'keyLock', label: state.locks.key ? 'Iron key lock — OPEN ✓' : 'Iron key lock', rect: { x: 952, y: 398, w: 96, h: 92 } },
    { id: 'door', label: allLocksOpen(state) ? 'Steel door — PUSH IT OPEN!' : 'Steel door — three locks', rect: { x: 896, y: 100, w: 208, h: 386 } },
    { id: 'chart', label: 'Star chart — count the circled stars', rect: { x: 396, y: 104, w: 224, h: 224 } },
    { id: 'clock', label: 'Grandfather clock — stopped at 8:35', rect: { x: 308, y: 96, w: 84, h: 396 } },
    { id: 'bookshelf', label: 'Archive bookshelf', rect: { x: 176, y: 106, w: 132, h: 384 } },
    { id: 'window', label: 'Arched window — the sea outside', rect: { x: 614, y: 96, w: 148, h: 260 } },
    { id: 'painting', label: f.paintingMoved ? (f.safeOpen ? 'Wall safe — open' : 'Wall safe — crank socket') : 'Painting: The Drowned Moon', rect: { x: 750, y: 112, w: 138, h: 188 } },
    { id: 'fusebox', label: f.powerOn ? 'Fuse box — LIVE ⚡' : 'Fuse box — one slot empty', rect: { x: 1132, y: 228, w: 112, h: 152 } },
    { id: 'drawer', label: f.drawerOpen ? 'Desk drawer — open' : 'Locked desk drawer', rect: { x: 368, y: 458, w: 128, h: 84 } },
    { id: 'fern', label: f.plantSearched ? 'Fern pot — soil dug' : 'Fern pot — something glints in the soil', rect: { x: 798, y: 446, w: 100, h: 118 } },
    { id: 'hatch', label: !f.rugMoved ? 'Rug — a corner is lifted' : f.hatchOpen ? (f.crankTaken ? 'Floor hatch — empty' : 'Floor hatch — a crank handle!') : 'Floor hatch — lift the ring', rect: { x: 700, y: 540, w: 262, h: 106 } },
    { id: 'cat', label: 'Miso the observatory cat (asleep)', rect: { x: 504, y: 580, w: 150, h: 62 } },
    { id: 'telescope', label: 'Brass telescope — look through it', rect: { x: 552, y: 340, w: 252, h: 292 } },
    { id: 'desk', label: 'Archivist\u2019s desk', rect: { x: 240, y: 352, w: 384, h: 104 } },
    { id: 'rug', label: 'Worn rug', rect: { x: 392, y: 536, w: 330, h: 110 } },
    { id: 'crate', label: 'Crate of harbour bottles', rect: { x: 88, y: 520, w: 108, h: 112 } },
    { id: 'atlas', label: 'Open star atlas on a stool', rect: { x: 112, y: 478, w: 100, h: 100 } },
  ];
}

export function hotspotAt(state, x, y) {
  if (state.screen !== 'room') return null;
  if (state.view !== 'room') return closeupHotspotAt(state, x, y);
  for (const spot of roomHotspots(state)) {
    if (inRect(x, y, spot.rect)) return spot;
  }
  return null;
}

function closeupHotspotAt(state, x, y) {
  if (inRect(x, y, CLOSE_BUTTON)) return { id: 'close', label: 'Step back (Esc)', rect: CLOSE_BUTTON };
  if (!inRect(x, y, PANEL)) return { id: 'close', label: 'Step back', rect: { x: 0, y: 58, w: 1280, h: 588 } };
  if (state.view === 'keypad') {
    for (let i = 0; i < KEYPAD_KEYS.length; i++) {
      const r = keypadKeyRect(i);
      if (inRect(x, y, r)) return { id: 'key:' + KEYPAD_KEYS[i], label: 'Key ' + KEYPAD_KEYS[i], rect: r };
    }
  }
  if (state.view === 'dial') {
    for (const b of DIAL_BUTTONS) {
      if (inRect(x, y, b)) return { id: b.id, label: b.id === 'dialSet' ? 'Set this number' : 'Turn ' + b.label, rect: b };
    }
    const dx = x - DIAL_BIG.cx, dy = y - DIAL_BIG.cy;
    if (dx * dx + dy * dy < (DIAL_BIG.r + 30) ** 2) {
      return { id: x < DIAL_BIG.cx ? 'dialMinus1' : 'dialPlus1', label: x < DIAL_BIG.cx ? 'Turn wheel −1' : 'Turn wheel +1', rect: { x: DIAL_BIG.cx - DIAL_BIG.r, y: DIAL_BIG.cy - DIAL_BIG.r, w: DIAL_BIG.r * 2, h: DIAL_BIG.r * 2 } };
    }
  }
  if (state.view === 'safe') {
    if (!state.flags.safeOpen && inRect(x, y, SAFE_CRANK_ZONE)) {
      return { id: 'safeCrank', label: has(state, 'crank') ? 'Fit the crank and turn!' : 'Crank socket — needs a handle', rect: SAFE_CRANK_ZONE };
    }
    if (state.flags.safeOpen && !state.flags.ironKeyTaken && inRect(x, y, SAFE_ITEMS.ironKey)) {
      return { id: 'takeIronKey', label: 'Take the iron key', rect: SAFE_ITEMS.ironKey };
    }
    if (state.flags.safeOpen && !state.flags.gemTaken && inRect(x, y, SAFE_ITEMS.starGem)) {
      return { id: 'takeGem', label: 'Take the star gem (+150)', rect: SAFE_ITEMS.starGem };
    }
  }
  return null;
}

// ---- the chain ----------------------------------------------------------

function openView(state, view) {
  state.view = view;
  sfx.click();
}

export function handleRoomClick(state, id) {
  const f = state.flags;
  switch (id) {
    case 'fern': {
      if (!f.plantSearched) {
        f.plantSearched = true;
        giveItem(state, 'brassKey', 846, 520, 'Brass Key');
        addScore(state, 60);
        sfx.pickup();
        say(state, 'Buried in the fern soil: a small BRASS KEY. The archivist hid it in plain sight.');
        toast(state, '🔑 Found the Brass Key!');
      } else {
        sfx.click();
        say(state, 'Just damp soil and fern roots now. Miso has clearly napped here.');
      }
      break;
    }
    case 'drawer': {
      if (f.drawerOpen) {
        if (!f.fuseTaken || !f.noteTaken) takeDrawerContents(state);
        else { sfx.click(); say(state, 'The drawer is empty but for dust and a smell of cedar.'); }
      } else if (has(state, 'brassKey')) {
        f.drawerOpen = true;
        state.selected = null;
        addScore(state, 80);
        sfx.keyTurn(); sfx.drawerSlide();
        say(state, 'The brass key turns with a soft click. Inside: a GLASS FUSE and a TORN NOTE.');
        toast(state, 'Drawer unlocked!');
        takeDrawerContents(state);
      } else {
        sfx.denied();
        say(state, 'Locked. A small brass keyhole — the key must be hidden somewhere in this room.');
      }
      break;
    }
    case 'fusebox': {
      if (f.powerOn) {
        sfx.click();
        say(state, 'Both fuses glow warm. Power hums through the door panel. ⚡');
      } else if (has(state, 'fuse')) {
        f.powerOn = true;
        state.selected = null;
        addScore(state, 100);
        sfx.fuseSeat(); sfx.powerHum();
        say(state, 'The fuse seats with a click — the lamp flares and the KEYPAD wakes up. ⚡');
        toast(state, '⚡ Power restored!');
      } else {
        sfx.denied();
        say(state, 'One fuse slot is EMPTY. That is why the keypad is dead. Find a spare fuse.');
      }
      break;
    }
    case 'chart': openView(state, 'chart'); break;
    case 'clock': openView(state, 'clock'); sfx.clockChime(); break;
    case 'keypad': openView(state, 'keypad'); break;
    case 'dial': openView(state, 'dial'); break;
    case 'painting': {
      if (!f.paintingMoved) {
        f.paintingMoved = true;
        addScore(state, 60);
        sfx.paintingSwing();
        say(state, 'The painting swings aside on a hidden hinge — a WALL SAFE with a crank socket!');
        toast(state, 'A wall safe!');
        openView(state, 'safe');
      } else {
        openView(state, 'safe');
      }
      break;
    }
    case 'hatch': {
      if (!f.rugMoved) {
        f.rugMoved = true;
        addScore(state, 40);
        sfx.rugFold();
        say(state, 'You fold the rug back. A FLOOR HATCH with an iron ring hides underneath.');
        toast(state, 'A floor hatch!');
      } else if (!f.hatchOpen) {
        f.hatchOpen = true;
        addScore(state, 40);
        sfx.hatchCreak();
        say(state, 'The hatch creaks open. In the dark below: a heavy CRANK HANDLE.');
      } else if (!f.crankTaken) {
        f.crankTaken = true;
        giveItem(state, 'crank', 800, 560, 'Crank Handle');
        addScore(state, 60);
        sfx.pickup();
        say(state, 'You lift out the CRANK HANDLE. Something heavy in this room wants turning.');
        toast(state, '⚙ Found the Crank Handle!');
      } else {
        sfx.click();
        say(state, 'The hatch space is empty now, smelling of tide and old rope.');
      }
      break;
    }
    case 'keyLock': {
      if (state.locks.key) {
        sfx.click();
        say(state, 'The iron bolt is drawn. This lock is done. ✓');
      } else if (has(state, 'ironKey')) {
        state.locks.key = true;
        state.selected = null;
        addScore(state, 150);
        sfx.keyTurn(); sfx.bolt();
        say(state, 'The IRON KEY turns like it was oiled yesterday. BOLT DRAWN — lock 1 of 3 open! ✓');
        toast(state, '🔓 Iron key lock OPEN!');
        checkDoorReady(state);
      } else {
        sfx.denied();
        say(state, 'A long iron keyhole. The key is locked away somewhere — think painting, think safe.');
      }
      break;
    }
    case 'door': {
      if (allLocksOpen(state)) {
        state.screen = 'win';
        state.view = 'room';
        state.doorOpen = 0.001;
        const timeBonus = Math.max(0, 900 - Math.floor(state.elapsed)) ;
        addScore(state, 300 + timeBonus);
        sfx.doorOpen();
        say(state, 'All three locks open — the steel door swings wide onto the dawn. YOU ESCAPED!');
      } else {
        sfx.denied();
        const open = (state.locks.key ? 1 : 0) + (state.locks.keypad ? 1 : 0) + (state.locks.dial ? 1 : 0);
        say(state, `The steel door does not move. ${open} of 3 locks open — key, keypad and dial must all give way.`);
      }
      break;
    }
    case 'bookshelf': {
      sfx.click();
      if (!f.booksRead) {
        f.booksRead = true;
        addScore(state, 15);
        say(state, 'Tide tables, star atlases, harbour law. One spine is numbered IV-IX-II-VII — a red herring, probably.');
      } else say(state, 'You have read the interesting spines already. The chart and clock matter more.');
      break;
    }
    case 'telescope': {
      sfx.click();
      if (!f.telescopeLooked) {
        f.telescopeLooked = true;
        addScore(state, 20);
        say(state, 'Through the telescope: the moon, huge and calm, and gulls asleep on the drowned pier.');
      } else say(state, 'The moon again. Beautiful, but it opens no locks.');
      break;
    }
    case 'window': {
      sfx.click();
      say(state, 'Sea water laps halfway up the glass. The only way out is the steel door.');
      break;
    }
    case 'desk': {
      sfx.click();
      say(state, 'Charts, an astrolabe, a green lamp. The centre drawer is the interesting part.');
      break;
    }
    case 'cat': {
      sfx.click();
      say(state, 'Miso opens one eye, judges you, and goes back to sleep. (Petting counts as progress.)');
      markProgress(state);
      break;
    }
    case 'rug': {
      sfx.click();
      say(state, 'A worn rug, salt-stained. One corner looks… lifted. Try the right-hand end.');
      break;
    }
    case 'crate': {
      sfx.click();
      say(state, 'Harbour bottles, all empty. The archivist celebrated something, once.');
      break;
    }
    case 'atlas': {
      sfx.click();
      say(state, 'An open atlas: the same four circled constellations as the wall chart.');
      break;
    }
    default: break;
  }
}

function takeDrawerContents(state) {
  const f = state.flags;
  if (!f.fuseTaken) {
    f.fuseTaken = true;
    giveItem(state, 'fuse', 414, 452, 'Glass Fuse');
    addScore(state, 40);
  }
  if (!f.noteTaken) {
    f.noteTaken = true;
    giveItem(state, 'note', 470, 452, 'Torn Note');
    addScore(state, 30);
  }
  sfx.pickup();
  say(state, 'Taken: GLASS FUSE and TORN NOTE. Click the note in your inventory to read it.');
}

function checkDoorReady(state) {
  if (allLocksOpen(state)) {
    toast(state, '🔓 ALL 3 LOCKS OPEN — push the door!', 3.2);
    say(state, 'All three locks are open! Click the STEEL DOOR to escape into the dawn.');
  }
}

// ---- close-up actions ---------------------------------------------------

export function pressKeypadKey(state, key) {
  if (state.locks.keypad) {
    sfx.click();
    say(state, 'The keypad already reads OPEN. Two locks to go — or one, if the dial behaved.');
    return;
  }
  if (!state.flags.powerOn) {
    sfx.denied();
    say(state, 'Dead keys. No power — the fuse box on the right wall has an empty slot.');
    return;
  }
  if (key === 'C') {
    state.keypadEntry = '';
    sfx.keypadBeep(0);
    return;
  }
  if (key === '⏎') { submitKeypad(state); return; }
  if (state.keypadEntry.length >= 4) return;
  state.keypadEntry += key;
  sfx.keypadBeep(Number(key));
  if (state.keypadEntry.length === 4) submitKeypad(state);
}

function submitKeypad(state) {
  if (state.keypadEntry === KEYPAD_CODE) {
    state.locks.keypad = true;
    state.keypadEntry = '';
    addScore(state, 150);
    sfx.keypadGood(); sfx.bolt();
    say(state, '4-2-7-3 — the star counts were the code! KEYPAD LOCK OPEN ✓');
    toast(state, '🔓 Keypad lock OPEN!');
    checkDoorReady(state);
  } else {
    state.keypadEntry = '';
    state.keypadShakeUntil = state.elapsed + 0.45;
    sfx.keypadBad();
    toast(state, '✕ Wrong code', 1.6);
    say(state, 'Wrong code — the panel buzzes and clears. Count the circled stars again, I to IV.');
  }
}

export function turnDial(state, delta) {
  if (state.locks.dial) { sfx.click(); return; }
  state.dialValue = ((state.dialValue + delta) % 40 + 40) % 40;
  sfx.dialTick();
}

export function setDial(state) {
  if (state.locks.dial) { sfx.click(); return; }
  const wanted = DIAL_SEQUENCE[state.dialStep];
  if (state.dialValue === wanted) {
    state.dialStep += 1;
    sfx.dialSet();
    if (state.dialStep >= DIAL_SEQUENCE.length) {
      state.locks.dial = true;
      addScore(state, 150);
      sfx.bolt(); sfx.keypadGood();
      say(state, '8… 35… 12 — the wheel clunks deep in the door. DIAL LOCK OPEN ✓');
      toast(state, '🔓 Dial lock OPEN!');
      checkDoorReady(state);
    } else {
      addScore(state, 40);
      say(state, `A tumbler falls with a thunk. ${state.dialStep} of 3 numbers set — next one.`);
      toast(state, `Tumbler ${state.dialStep} of 3 ✓`, 1.6);
    }
  } else {
    state.dialStep = 0;
    sfx.denied();
    toast(state, '✕ Wrong number — sequence reset', 1.8);
    say(state, 'The wheel spins free and resets. Wrong number — the clock stopped at 8:35, second hand on 12.');
  }
}

export function handleCloseupClick(state, id) {
  if (id === 'close') {
    state.view = 'room';
    sfx.click();
    return;
  }
  if (id.startsWith('key:')) { pressKeypadKey(state, id.slice(4)); return; }
  if (id === 'dialMinus5') turnDial(state, -5);
  else if (id === 'dialMinus1') turnDial(state, -1);
  else if (id === 'dialPlus1') turnDial(state, 1);
  else if (id === 'dialPlus5') turnDial(state, 5);
  else if (id === 'dialSet') setDial(state);
  else if (id === 'safeCrank') {
    if (has(state, 'crank')) {
      state.flags.safeOpen = true;
      state.selected = null;
      addScore(state, 100);
      sfx.crankTurn(); sfx.bolt();
      say(state, 'The crank turns, gears groan — the WALL SAFE swings open! Iron key and a star gem inside.');
      toast(state, '▣ Safe open!');
    } else {
      sfx.denied();
      say(state, 'A square socket, empty. You need a CRANK HANDLE — the floor keeps secrets.');
    }
  } else if (id === 'takeIronKey') {
    state.flags.ironKeyTaken = true;
    giveItem(state, 'ironKey', 605, 330, 'Iron Key');
    addScore(state, 80);
    sfx.pickup();
    say(state, 'Taken: the IRON KEY, cold and long. It belongs in the steel door.');
    toast(state, '🔑 Found the Iron Key!');
  } else if (id === 'takeGem') {
    state.flags.gemTaken = true;
    giveItem(state, 'starGem', 795, 330, 'Star Gem');
    addScore(state, 150);
    sfx.pickup(); sfx.hintChime();
    say(state, 'Taken: the STAR GEM, holding a whole constellation. +150 score.');
    toast(state, '✦ Star Gem +150!');
  }
}
