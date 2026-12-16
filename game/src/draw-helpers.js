// draw-helpers.js — small painter's toolkit shared by every scene.
// All artwork is procedural Canvas 2D: no images, no fonts, no network.
// Coordinates are panel space (596 x 592); scenes.js translates per panel.

export const INK = 'rgba(38,28,20,0.55)';

/** Deterministic RNG so both panels scatter stars/books/flowers identically. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function fillRR(c, x, y, w, h, r, color) { rr(c, x, y, w, h, r); c.fillStyle = color; c.fill(); }

export function circ(c, x, y, r, color) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill();
}

export function ell(c, x, y, rx, ry, color, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = color; c.fill();
}

export function line(c, x1, y1, x2, y2, color, width = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
}

export function skyGradient(c, w, h, stops) {
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}

export function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

export function star(c, x, y, r, color, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = color; c.fill();
}

export function sparkle(c, x, y, r, color) {
  c.beginPath();
  c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fillStyle = color; c.fill();
}

export function leaf(c, x, y, len, angle, color) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  c.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  c.fillStyle = color; c.fill();
  line(c, 2, 0, len - 3, 0, 'rgba(20,60,35,0.35)', 1.4);
  c.restore();
}

export function flower(c, x, y, r, petal, centre = '#f7c948') {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ell(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.42, petal, a);
  }
  circ(c, x, y, r * 0.42, centre);
}

export function tulip(c, x, y, s, color) {
  line(c, x, y, x, y - 26 * s, '#2f7d4f', 3 * s);
  leaf(c, x, y - 4 * s, 20 * s, -0.7, '#3d9963');
  c.beginPath();
  c.moveTo(x - 9 * s, y - 26 * s);
  c.quadraticCurveTo(x - 10 * s, y - 46 * s, x - 4 * s, y - 40 * s);
  c.lineTo(x, y - 48 * s); c.lineTo(x + 4 * s, y - 40 * s);
  c.quadraticCurveTo(x + 10 * s, y - 46 * s, x + 9 * s, y - 26 * s);
  c.quadraticCurveTo(x, y - 20 * s, x - 9 * s, y - 26 * s);
  c.fillStyle = color; c.fill();
}

export function pot(c, x, y, s, color = '#b45a32') {
  c.beginPath();
  c.moveTo(x - 16 * s, y); c.lineTo(x + 16 * s, y);
  c.lineTo(x + 11 * s, y + 24 * s); c.lineTo(x - 11 * s, y + 24 * s);
  c.closePath(); c.fillStyle = color; c.fill();
  fillRR(c, x - 18 * s, y - 6 * s, 36 * s, 8 * s, 3 * s, shade(color, -18));
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const cl = (v) => Math.max(0, Math.min(255, v));
  const r = cl((n >> 16) + amt), g = cl(((n >> 8) & 255) + amt), b = cl((n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}

export function text(c, str, x, y, size, color, align = 'center', weight = 'bold') {
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = color; c.fillText(str, x, y);
}

export function clockFace(c, x, y, r, hourAngle, minuteAngle) {
  circ(c, x, y, r + 5, '#8a5a2b');
  circ(c, x, y, r, '#fdf6df');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(c, x + Math.sin(a) * (r - 8), y - Math.cos(a) * (r - 8), i % 3 ? 2 : 3.4, '#5b4326');
  }
  line(c, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, '#3a2a18', 5);
  line(c, x, y, x + Math.sin(minuteAngle) * r * 0.78, y - Math.cos(minuteAngle) * r * 0.78, '#3a2a18', 3.4);
  circ(c, x, y, 4.5, '#b45a32');
}

/** Sitting cat, side profile; `flip` mirrors it, `bow` colours its ribbon. */
export function cat(c, x, y, s, fur, bow, flip = 1) {
  c.save(); c.translate(x, y); c.scale(flip * s, s);
  ell(c, 0, 0, 34, 24, fur);                       // body
  circ(c, 26, -26, 19, fur);                       // head
  for (const dx of [14, 36]) {                     // ears
    c.beginPath(); c.moveTo(dx - 7, -38); c.lineTo(dx, -54); c.lineTo(dx + 8, -38);
    c.closePath(); c.fillStyle = fur; c.fill();
    c.beginPath(); c.moveTo(dx - 3, -40); c.lineTo(dx, -49); c.lineTo(dx + 4, -40);
    c.closePath(); c.fillStyle = '#e8a0a8'; c.fill();
  }
  c.beginPath();                                   // tail curling round
  c.moveTo(-30, 8); c.quadraticCurveTo(-52, 22, -26, 24);
  c.quadraticCurveTo(-4, 26, 6, 18);
  c.strokeStyle = fur; c.lineWidth = 9; c.lineCap = 'round'; c.stroke();
  for (const dx of [-16, -4, 8]) line(c, dx, -20, dx - 3, -8, 'rgba(0,0,0,0.18)', 4); // stripes
  ell(c, 20, 20, 16, 7, fur);                      // front paw
  circ(c, 33, -28, 3, '#26221e');                  // eye
  ell(c, 43, -20, 3.4, 2.4, '#d97b8c');            // nose
  line(c, 40, -16, 54, -18, 'rgba(60,50,40,0.6)', 1.2); // whiskers
  line(c, 40, -13, 53, -10, 'rgba(60,50,40,0.6)', 1.2);
  ell(c, 12, -12, 8, 5.5, bow, -0.5);              // bow
  ell(c, 12, -12, 8, 5.5, bow, 0.9);
  circ(c, 12, -12, 3.6, shade(bow.startsWith('#') ? bow : '#c0392b', -25));
  c.restore();
}

export function bird(c, x, y, s, body, wing, flip = 1, crest = true) {
  c.save(); c.translate(x, y); c.scale(flip * s, s);
  ell(c, 0, 0, 17, 12, body, -0.25);
  circ(c, 13, -9, 9, body);
  if (crest) for (let i = 0; i < 3; i++) line(c, 10 + i * 3, -16, 6 + i * 5, -26, wing, 2.6);
  ell(c, -2, -2, 11, 6.5, wing, -0.5);
  c.beginPath(); c.moveTo(-14, 2); c.lineTo(-30, 10); c.lineTo(-13, 9); c.closePath();
  c.fillStyle = wing; c.fill();
  c.beginPath(); c.moveTo(21, -10); c.lineTo(30, -7); c.lineTo(21, -4); c.closePath();
  c.fillStyle = '#e8912d'; c.fill();
  circ(c, 15, -11, 2.2, '#26221e');
  line(c, 2, 11, 2, 17, '#8a5a2b', 2); line(c, 8, 10, 8, 17, '#8a5a2b', 2);
  c.restore();
}

export function butterfly(c, x, y, s, color, flap = 0.6) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const dir of [-1, 1]) {
    ell(c, dir * 11, -7, 12, 8, color, dir * -flap);
    ell(c, dir * 9, 6, 9, 6.5, shade(color, 28), dir * flap * 0.7);
    circ(c, dir * 13, -8, 2.6, 'rgba(255,255,255,0.75)');
  }
  ell(c, 0, 0, 3, 11, '#3a2a3f');
  line(c, 0, -10, -7, -18, '#3a2a3f', 1.6);
  line(c, 0, -10, 7, -18, '#3a2a3f', 1.6);
  c.restore();
}

export function lantern(c, x, y, s, color, lit = true) {
  if (lit) glow(c, x, y, 46 * s, 'rgba(255,205,110,0.35)');
  line(c, x, y - 30 * s, x, y - 16 * s, 'rgba(40,30,20,0.7)', 2);
  ell(c, x, y, 17 * s, 20 * s, lit ? color : '#6b6259');
  for (const k of [-0.55, 0, 0.55]) {
    c.beginPath();
    c.ellipse(x, y, Math.abs(17 * s * Math.cos(k * 1.4)) + 2, 20 * s, 0, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(90,40,20,0.35)'; c.lineWidth = 1.4; c.stroke();
  }
  fillRR(c, x - 8 * s, y - 23 * s, 16 * s, 6 * s, 2, '#8a5a2b');
  fillRR(c, x - 8 * s, y + 17 * s, 16 * s, 6 * s, 2, '#8a5a2b');
  line(c, x, y + 23 * s, x, y + 34 * s, '#c0392b', 2.4);
  circ(c, x, y + 37 * s, 3 * s, '#e8b64c');
}

export function bookRow(c, x, y, w, h, seed, palette) {
  const rand = rng(seed);
  let bx = x;
  while (bx < x + w - 12) {
    const bw = 13 + rand() * 13, bh = h * (0.78 + rand() * 0.22);
    const col = palette[Math.floor(rand() * palette.length)];
    fillRR(c, bx, y + h - bh, bw, bh, 2, col);
    fillRR(c, bx + 2.5, y + h - bh + 7, bw - 5, 3, 1, 'rgba(255,240,200,0.55)');
    fillRR(c, bx + 2.5, y + h - 12, bw - 5, 3, 1, 'rgba(255,240,200,0.4)');
    bx += bw + 2.5;
    if (rand() < 0.08) bx += 14; // occasional gap
  }
}

export function jar(c, x, y, s, contents, lid = '#8a5a2b') {
  fillRR(c, x - 15 * s, y - 26 * s, 30 * s, 40 * s, 7 * s, 'rgba(220,238,240,0.5)');
  fillRR(c, x - 12 * s, y - 14 * s, 24 * s, 25 * s, 5 * s, contents);
  fillRR(c, x - 16 * s, y - 33 * s, 32 * s, 9 * s, 3 * s, lid);
  ell(c, x - 6 * s, y - 6 * s, 3.4 * s, 9 * s, 'rgba(255,255,255,0.45)', 0.2);
}

export function loaf(c, x, y, s, color = '#d99a4e') {
  ell(c, x, y, 30 * s, 17 * s, color);
  ell(c, x, y - 5 * s, 27 * s, 13 * s, shade(color, 22));
  for (const dx of [-14, 0, 14]) line(c, x + dx * s - 5 * s, y - 13 * s, x + dx * s + 4 * s, y - 6 * s, 'rgba(120,70,25,0.55)', 2.6 * s);
}

export function moon(c, x, y, r, phase = 0, shadow = 'rgba(24,32,64,0.92)') {
  // phase 0 = full disc, 1 = crescent (shadow disc slides across)
  glow(c, x, y, r * 2.6, 'rgba(250,240,200,0.28)');
  circ(c, x, y, r, '#f6ead0');
  circ(c, x - r * 0.35, y - r * 0.2, r * 0.16, 'rgba(190,170,130,0.5)');
  circ(c, x + r * 0.3, y + r * 0.35, r * 0.12, 'rgba(190,170,130,0.45)');
  if (phase > 0) circ(c, x + r * phase * 1.15, y - r * 0.12, r * 0.92, shadow);
}
