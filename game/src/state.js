// state.js — the whole game state for The Sunken Observatory, plus the
// objective ladder and hint script that read it. One plain object, mutated
// only through the helpers below so every puzzle step is easy to trace.

export const KEYPAD_CODE = '4273';        // star counts of the circled groups I..IV
export const DIAL_SEQUENCE = [8, 35, 12]; // the stopped clock: hour, minute, second mark

export function freshState() {
  return {
    screen: 'title',          // title | room | win
    view: 'room',             // room | chart | keypad | dial | safe | clock | note
    startedAt: 0,             // performance.now() when play began
    frozenSeconds: null,      // screenshot staging pins the clock display
    elapsed: 0,               // seconds of play, ticked by main.js
    score: 0,
    hintsUsed: 0,
    lastProgressAt: 0,        // elapsed time of the last puzzle step (stall timer)
    hintGlowUntil: 0,
    inventory: [],            // item ids, in pickup order
    selected: null,           // selected inventory item id
    log: [],                  // newest-first message lines for the HUD log
    toast: null,              // { text, until } big centre feedback
    flags: {
      plantSearched: false,   // brass key taken from the fern pot
      drawerOpen: false,      // desk drawer unlocked with the brass key
      fuseTaken: false,
      noteTaken: false,
      powerOn: false,         // fuse seated in the fuse box
      rugMoved: false,        // rug folded back, floor hatch visible
      hatchOpen: false,
      crankTaken: false,
      paintingMoved: false,   // painting swung aside, wall safe visible
      safeOpen: false,        // crank turned, iron key + star gem inside
      ironKeyTaken: false,
      gemTaken: false,
      telescopeLooked: false,
      booksRead: false,
    },
    locks: { key: false, keypad: false, dial: false }, // true = open
    keypadEntry: '',
    keypadShakeUntil: 0,
    dialValue: 0,             // 0..39 on the door wheel
    dialStep: 0,              // how many of DIAL_SEQUENCE are set
    dialSpin: 0,              // visual rotation easing toward dialValue
    doorOpen: 0,              // 0..1 win animation
    pickupFx: [],             // floating "+ item" sparkles {x,y,text,until}
  };
}

export function has(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId, x, y, label) {
  if (!has(state, itemId)) state.inventory.push(itemId);
  state.pickupFx.push({ x, y, text: '+ ' + label, born: state.elapsed });
  markProgress(state);
}

export function markProgress(state) {
  state.lastProgressAt = state.elapsed;
}

export function addScore(state, points) {
  state.score += points;
  markProgress(state);
}

export function say(state, line) {
  state.log.unshift(line);
  if (state.log.length > 5) state.log.length = 5;
  const el = document.getElementById('status');
  if (el) el.textContent = line;
}

export function toast(state, text, seconds = 2.4) {
  state.toast = { text, until: state.elapsed + seconds };
}

export function locksOpen(state) {
  return (state.locks.key ? 1 : 0) + (state.locks.keypad ? 1 : 0) + (state.locks.dial ? 1 : 0);
}

export function allLocksOpen(state) {
  return state.locks.key && state.locks.keypad && state.locks.dial;
}

// The objective ladder: first unmet rung is what the HUD shows, so the
// player always has a direction without being handed the solution.
export function currentObjective(state) {
  const f = state.flags;
  if (state.screen === 'win') return 'You escaped the Sunken Observatory.';
  if (!f.plantSearched) return 'Search the room — something small is hidden in plain sight.';
  if (!f.drawerOpen) return 'A brass key. What in this room has a brass lock?';
  if (!f.powerOn) return 'The keypad is dead. Restore power to the door.';
  if (!state.locks.keypad) return 'Power hums. The star chart counts what the keypad asks.';
  if (!f.crankTaken) return 'One lock down. Look low — floors keep secrets too.';
  if (!f.safeOpen) return 'A crank handle. Something heavy wants turning.';
  if (!state.locks.dial) return 'The door wheel wants numbers. The clock remembers three.';
  if (!state.locks.key) return 'Two locks down. The iron key finishes it.';
  return 'All three locks open — push the steel door.';
}

// Hints are specific but never free: each costs score, and the button only
// pulses once the player has genuinely stalled (see hud.js).
export function nextHint(state) {
  const f = state.flags;
  if (!f.plantSearched) return 'Hint: the fern pot by the telescope — dig in the soil.';
  if (!f.drawerOpen) return 'Hint: select the brass key, then click the desk drawer.';
  if (!f.powerOn) return 'Hint: the fuse from the drawer fits the fuse box on the right wall.';
  if (!state.locks.keypad) return 'Hint: open the star chart. Count stars in each circled group, I to IV.';
  if (!f.crankTaken) return 'Hint: fold back the rug corner, then lift the floor hatch.';
  if (!f.safeOpen) return 'Hint: swing the painting aside; the safe behind it takes the crank.';
  if (!state.locks.dial) return 'Hint: the grandfather clock stopped at 8:35, second hand on 12. Set the wheel to each in turn.';
  if (!state.locks.key) return 'Hint: select the iron key and turn it in the door\u2019s key lock.';
  return 'Hint: click the steel door — dawn is waiting.';
}

// Which room hotspot a hint should glow, matching the objective ladder.
export function hintTargetId(state) {
  const f = state.flags;
  if (!f.plantSearched) return 'fern';
  if (!f.drawerOpen) return 'drawer';
  if (!f.powerOn) return 'fusebox';
  if (!state.locks.keypad) return 'chart';
  if (!f.crankTaken) return 'hatch';
  if (!f.safeOpen) return 'painting';
  if (!state.locks.dial) return 'clock';
  if (!state.locks.key) return 'keyLock';
  return 'door';
}

export function stalledSeconds(state) {
  return state.elapsed - state.lastProgressAt;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return mm + ':' + ss;
}

export function finalRank(state) {
  const t = state.elapsed;
  if (state.hintsUsed === 0 && t < 420) return 'Master Archivist';
  if (t < 600) return 'Night Archivist';
  if (t < 900) return 'Star Keeper';
  return 'Dawn Escapee';
}
