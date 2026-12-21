// items.js — inventory item definitions and their hand-drawn canvas icons.
// Every icon is vector-drawn at slot size; no image assets anywhere.

export const ITEMS = {
  brassKey: { name: 'Brass Key', blurb: 'Small, warm from the fern soil. Desk-sized.' },
  fuse:     { name: 'Glass Fuse', blurb: 'Intact filament. The door panel is starving.' },
  note:     { name: 'Torn Note', blurb: 'Click it to read the archivist\u2019s hand.' },
  crank:    { name: 'Crank Handle', blurb: 'Heavy iron crank. Something wants turning.' },
  ironKey:  { name: 'Iron Key', blurb: 'Cold and long. Made for the steel door.' },
  starGem:  { name: 'Star Gem', blurb: 'A cut sapphire that holds a constellation.' },
};

export function drawItemIcon(ctx, itemId, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (itemId === 'brassKey' || itemId === 'ironKey') drawKeyIcon(ctx, s, itemId === 'brassKey');
  else if (itemId === 'fuse') drawFuseIcon(ctx, s);
  else if (itemId === 'note') drawNoteIcon(ctx, s);
  else if (itemId === 'crank') drawCrankIcon(ctx, s);
  else if (itemId === 'starGem') drawGemIcon(ctx, s);
  ctx.restore();
}

function drawKeyIcon(ctx, s, brass) {
  const metal = brass ? '#e8b64c' : '#c7d2e0';
  const dark = brass ? '#9a6f1e' : '#5d6b7d';
  ctx.strokeStyle = metal;
  ctx.lineWidth = s * 0.13;
  ctx.beginPath(); ctx.arc(-s * 0.34, -s * 0.3, s * 0.26, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = dark; ctx.lineWidth = s * 0.05;
  ctx.beginPath(); ctx.arc(-s * 0.34, -s * 0.3, s * 0.26, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
  ctx.strokeStyle = metal; ctx.lineWidth = s * 0.13;
  ctx.beginPath(); ctx.moveTo(-s * 0.16, -s * 0.12); ctx.lineTo(s * 0.42, s * 0.42); ctx.stroke();
  ctx.lineWidth = s * 0.11;
  ctx.beginPath(); ctx.moveTo(s * 0.2, s * 0.2); ctx.lineTo(s * 0.42, s * 0.08); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.36, s * 0.36); ctx.lineTo(s * 0.56, s * 0.24); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.beginPath(); ctx.arc(-s * 0.44, -s * 0.42, s * 0.05, 0, Math.PI * 2); ctx.fill();
}

function drawFuseIcon(ctx, s) {
  ctx.rotate(-0.5);
  const grad = ctx.createLinearGradient(0, -s * 0.2, 0, s * 0.2);
  grad.addColorStop(0, 'rgba(190,230,255,.95)');
  grad.addColorStop(0.5, 'rgba(120,180,230,.55)');
  grad.addColorStop(1, 'rgba(70,120,180,.8)');
  ctx.fillStyle = grad;
  roundRect(ctx, -s * 0.34, -s * 0.19, s * 0.68, s * 0.38, s * 0.1); ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = s * 0.06;
  ctx.beginPath();
  ctx.moveTo(-s * 0.3, 0);
  ctx.lineTo(-s * 0.12, -s * 0.1); ctx.lineTo(s * 0.02, s * 0.1); ctx.lineTo(s * 0.3, 0);
  ctx.stroke();
  ctx.fillStyle = '#aeb9c6';
  roundRect(ctx, -s * 0.52, -s * 0.21, s * 0.18, s * 0.42, s * 0.05); ctx.fill();
  roundRect(ctx, s * 0.34, -s * 0.21, s * 0.18, s * 0.42, s * 0.05); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  roundRect(ctx, -s * 0.3, -s * 0.17, s * 0.6, s * 0.09, s * 0.04); ctx.fill();
}

function drawNoteIcon(ctx, s) {
  ctx.rotate(-0.08);
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath();
  ctx.moveTo(-s * 0.34, -s * 0.46);
  ctx.lineTo(s * 0.36, -s * 0.4);
  ctx.lineTo(s * 0.3, s * 0.3);
  ctx.lineTo(s * 0.08, s * 0.46);
  ctx.lineTo(-s * 0.3, s * 0.38);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b8a678'; ctx.lineWidth = s * 0.04; ctx.stroke();
  ctx.strokeStyle = '#6d5b34'; ctx.lineWidth = s * 0.055;
  for (let i = 0; i < 4; i++) {
    const y = -s * 0.26 + i * s * 0.17;
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, y);
    ctx.bezierCurveTo(-s * 0.05, y - s * 0.05, s * 0.05, y + s * 0.05, s * (0.2 - i * 0.03), y);
    ctx.stroke();
  }
  ctx.fillStyle = '#a33b2e';
  ctx.beginPath(); ctx.arc(s * 0.18, s * 0.3, s * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#efe3c2';
  ctx.font = `bold ${s * 0.14}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('A', s * 0.18, s * 0.31);
}

function drawCrankIcon(ctx, s) {
  ctx.strokeStyle = '#8fa0b4'; ctx.lineWidth = s * 0.14;
  ctx.beginPath(); ctx.arc(-s * 0.36, s * 0.34, s * 0.17, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#39465a';
  ctx.beginPath(); ctx.arc(-s * 0.36, s * 0.34, s * 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#aebdd0'; ctx.lineWidth = s * 0.12;
  ctx.beginPath(); ctx.moveTo(-s * 0.36, s * 0.34); ctx.lineTo(s * 0.18, -s * 0.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.18, -s * 0.2); ctx.lineTo(s * 0.44, -s * 0.2); ctx.stroke();
  const grad = ctx.createLinearGradient(0, -s * 0.42, 0, -s * 0.05);
  grad.addColorStop(0, '#8a5a33'); grad.addColorStop(1, '#5d3a1e');
  ctx.fillStyle = grad;
  roundRect(ctx, s * 0.36, -s * 0.44, s * 0.17, s * 0.46, s * 0.08); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = s * 0.035;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(s * 0.37, -s * 0.34 + i * s * 0.13);
    ctx.lineTo(s * 0.52, -s * 0.34 + i * s * 0.13);
    ctx.stroke();
  }
}

function drawGemIcon(ctx, s) {
  const grad = ctx.createLinearGradient(-s * 0.4, -s * 0.45, s * 0.4, s * 0.5);
  grad.addColorStop(0, '#9fd8ff'); grad.addColorStop(0.45, '#2f7fe0'); grad.addColorStop(1, '#123a8f');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.5);
  ctx.lineTo(s * 0.42, -s * 0.12);
  ctx.lineTo(s * 0.2, s * 0.48);
  ctx.lineTo(-s * 0.2, s * 0.48);
  ctx.lineTo(-s * 0.42, -s * 0.12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,245,255,.9)'; ctx.lineWidth = s * 0.045; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = s * 0.035;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.5); ctx.lineTo(0, s * 0.48);
  ctx.moveTo(-s * 0.42, -s * 0.12); ctx.lineTo(s * 0.42, -s * 0.12);
  ctx.moveTo(0, -s * 0.5); ctx.lineTo(-s * 0.2, s * 0.48);
  ctx.moveTo(0, -s * 0.5); ctx.lineTo(s * 0.2, s * 0.48);
  ctx.stroke();
  drawSparkle(ctx, -s * 0.14, -s * 0.3, s * 0.14);
  drawSparkle(ctx, s * 0.2, s * 0.12, s * 0.09);
}

export function drawSparkle(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,.95)';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y); ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr); ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h); ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr); ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}
