// scenes.js — the five illustrated panels, painted fresh every frame.
// paintScene(ctx, levelId, altered) draws one 596x592 panel; `altered` is a
// Set of difference ids (empty for the left panel, full for the right), and
// each painter branches on its ids exactly where config.js puts the click
// target, so what you see changed is precisely what you can click.
import {
  INK, rng, rr, fillRR, circ, ell, line, skyGradient, glow, star, sparkle,
  leaf, flower, tulip, pot, shade, text, clockFace, cat, bird, butterfly,
  lantern, bookRow, jar, loaf, moon,
} from './draw-helpers.js';

export const SCENE_W = 596;
export const SCENE_H = 592;

/* ---------------------------------------------------------- 1 · conservatory */
function paintConservatory(c, alt) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#a8ddcf'], [0.45, '#d9efc9'], [1, '#f7e7b8']]);
  glow(c, 512, 74, 120, 'rgba(255,236,170,0.65)');
  circ(c, 512, 74, 30, '#ffe9a3'); circ(c, 512, 74, 23, '#fff3c4');
  // distant tree line seen through the glass
  const rand = rng(11);
  for (let i = 0; i < 26; i++) {
    const x = rand() * SCENE_W, r = 26 + rand() * 42;
    ell(c, x, 372 - rand() * 60, r, r * 0.72, i % 2 ? 'rgba(74,140,96,0.5)' : 'rgba(52,118,80,0.45)');
  }
  // glass dome: concentric arches + mullions
  c.strokeStyle = 'rgba(240,255,248,0.75)'; c.lineWidth = 5;
  for (const r of [300, 252, 204]) { c.beginPath(); c.arc(298, 392, r, Math.PI, 0); c.stroke(); }
  c.lineWidth = 3.4;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    line(c, 298 + Math.cos(a) * 120, 392 + Math.sin(a) * 120, 298 + Math.cos(a) * 300, 392 + Math.sin(a) * 300, 'rgba(240,255,248,0.6)', 3.4);
  }
  fillRR(c, 0, 386, SCENE_W, 10, 4, 'rgba(70,110,88,0.55)');
  const hedgeFlowers = rng(37);
  for (let i = 0; i < 42; i++) {
    const x = hedgeFlowers() * SCENE_W, y = 322 + hedgeFlowers() * 62;
    circ(c, x, y, 3.2, ['#ffd1e8', '#fff3c4', '#ffffff'][i % 3]);
  }
  // soft clouds + distant birds behind the glass
  for (const [x, y, s] of [[120, 92, 1], [392, 66, 0.8], [540, 150, 0.7]]) {
    ell(c, x, y, 44 * s, 15 * s, 'rgba(255,255,255,0.55)');
    ell(c, x + 26 * s, y + 4 * s, 32 * s, 12 * s, 'rgba(255,255,255,0.45)');
    ell(c, x - 28 * s, y + 5 * s, 28 * s, 11 * s, 'rgba(255,255,255,0.4)');
  }
  for (const [x, y] of [[176, 210], [214, 196], [120, 238]]) {
    c.beginPath(); c.moveTo(x - 11, y); c.quadraticCurveTo(x - 4, y - 6, x, y);
    c.quadraticCurveTo(x + 4, y - 6, x + 11, y);
    c.strokeStyle = 'rgba(70,100,90,0.65)'; c.lineWidth = 2.2; c.stroke();
  }
  // string lights swooping across the dome
  c.beginPath(); c.moveTo(18, 300); c.quadraticCurveTo(298, 392, 578, 292);
  c.strokeStyle = 'rgba(90,70,40,0.5)'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const x = 18 + 560 * t, y = 300 + (392 - 300) * 2 * t * (1 - t) + (292 - 300) * t + 8;
    glow(c, x, y, 17, 'rgba(255,220,150,0.4)');
    circ(c, x, y, 4.6, ['#ffd970', '#ef7fa5', '#7fc4bd'][i % 3]);
  }
  // hanging plants from the dome ribs
  for (const [x, len] of [[70, 96], [150, 66], [448, 72], [532, 104]]) {
    line(c, x, 0, x, len, 'rgba(60,90,60,0.6)', 2.4);
    pot(c, x, len, 0.85, '#a34d2c');
    for (let i = 0; i < 7; i++) leaf(c, x, len - 4, 34, -Math.PI / 2 + (i - 3) * 0.42, i % 2 ? '#2f8f57' : '#46a86b');
    for (let i = 0; i < 4; i++) leaf(c, x + (i - 1.5) * 12, len + 18, 30, Math.PI / 2 + (i - 1.5) * 0.35, '#37955e');
  }
  // the great brass clock on its arch (difference: the time)
  line(c, 298, 392, 298, 190, '#6d4a26', 9);
  ell(c, 298, 398, 40, 10, 'rgba(90,60,30,0.35)');
  clockFace(c, 298, 128, 47, alt.has('clock') ? 5.6 : 2.35, alt.has('clock') ? 0.5 : 4.2);
  star(c, 298, 62, 11, '#e8b64c');
  // plant sign (difference: its word)
  line(c, 96, 392, 96, 282, '#6d4a26', 7);
  fillRR(c, 44, 226, 104, 52, 8, '#7c5228');
  fillRR(c, 50, 232, 92, 40, 6, '#96683a');
  text(c, alt.has('sign') ? 'HERBS' : 'FERNS', 96, 253, 25, '#fdf0d0');
  // shelving with potted plants, left and right
  for (const sx of [26, 452]) {
    for (const sy of [330, 396]) {
      fillRR(c, sx, sy, 118, 9, 3, '#7c5228');
      for (let i = 0; i < 3; i++) {
        const px = sx + 24 + i * 38;
        pot(c, px, sy - 22, 0.72, ['#b45a32', '#2e7d74', '#c9862b'][i]);
        for (let j = 0; j < 5; j++) leaf(c, px, sy - 26, 26, -Math.PI / 2 + (j - 2) * 0.5, j % 2 ? '#2f8f57' : '#57b877');
        if (i === 1) flower(c, px + 8, sy - 48, 7, '#ef7fa5');
      }
    }
    line(c, sx + 6, 330, sx + 6, 470, '#6d4a26', 6);
    line(c, sx + 112, 330, sx + 112, 470, '#6d4a26', 6);
  }
  // bird on a branch, upper right
  line(c, 356, 150, 470, 122, '#6d4a26', 7);
  for (let i = 0; i < 6; i++) leaf(c, 372 + i * 17, 142 - i * 4, 30, -0.9 + (i % 3) * 0.4, '#3d9963');
  bird(c, 428, 116, 1.05, '#3e7cb1', '#2b5d8a', -1);
  // butterfly (difference: present / flown away)
  if (!alt.has('butterfly')) butterfly(c, 468, 196, 1.25, '#9b59c9');
  else { leaf(c, 452, 210, 34, -0.5, '#46a86b'); leaf(c, 452, 210, 30, 0.25, '#2f8f57'); }
  butterfly(c, 196, 168, 0.85, '#ef8f3c', 0.35);
  // hanging lantern, right (difference: glow colour)
  line(c, 508, 238, 508, 300, 'rgba(60,45,30,0.7)', 2.6);
  lantern(c, 508, 330, 1.15, alt.has('lantern') ? '#37b8a5' : '#ffb84d');
  lantern(c, 176, 322, 0.8, '#ff8f6b');
  // ground, stone path, grass
  skyGradient(c, SCENE_W, SCENE_H, [[0.66, 'rgba(0,0,0,0)'], [0.7, '#79b96a'], [1, '#4c8a4e']]);
  c.beginPath(); c.moveTo(252, 592); c.lineTo(284, 404); c.lineTo(322, 404); c.lineTo(372, 592); c.closePath();
  c.fillStyle = '#d9c49a'; c.fill();
  for (let i = 0; i < 6; i++) ell(c, 303 + (i % 2 ? 12 : -12), 430 + i * 28, 26 - i, 9, 'rgba(160,135,95,0.55)');
  const grass = rng(23);
  for (let i = 0; i < 90; i++) {
    const x = grass() * SCENE_W, y = 420 + grass() * 165;
    line(c, x, y, x + (grass() - 0.5) * 8, y - 9 - grass() * 8, grass() < 0.5 ? '#3d7d43' : '#5da653', 2);
  }
  // tulip bed, lower left (difference: flower colour)
  ell(c, 128, 530, 104, 40, '#5d4630');
  ell(c, 128, 522, 98, 34, '#6e543a');
  const tulipCols = alt.has('tulips') ? ['#f7c948', '#f2a93b', '#ffd970'] : ['#ef5f8f', '#e8437a', '#f78fb0'];
  const tr = rng(31);
  for (let i = 0; i < 13; i++) tulip(c, 48 + tr() * 162, 508 + tr() * 34, 0.95, tulipCols[i % 3]);
  for (let i = 0; i < 8; i++) flower(c, 470 + tr() * 110, 452 + tr() * 26, 8, ['#ffffff', '#ffd1e8', '#c9b8f5'][i % 3]);
  // monstera leaves framing the path
  for (const [x, y, a] of [[226, 470, -2.4], [238, 512, -1.9], [392, 442, -0.7]]) {
    leaf(c, x, y, 74, a, '#2e7d4f'); leaf(c, x, y, 58, a + 0.45, '#37955e');
  }
  // watering can + mushrooms
  ell(c, 222, 556, 26, 20, '#2e7d74');
  line(c, 200, 548, 176, 530, '#2e7d74', 8); circ(c, 174, 529, 8, '#25665e');
  c.beginPath(); c.arc(224, 540, 17, Math.PI, 0); c.strokeStyle = '#25665e'; c.lineWidth = 5; c.stroke();
  for (const [x, y, s] of [[56, 452, 1], [76, 462, 0.7], [540, 452, 0.85]]) {
    fillRR(c, x - 4 * s, y, 8 * s, 13 * s, 3, '#f3e6cf');
    c.beginPath(); c.arc(x, y + 2, 13 * s, Math.PI, 0); c.closePath(); c.fillStyle = '#c6453c'; c.fill();
    circ(c, x - 5 * s, y - 6 * s, 2.4 * s, '#fff'); circ(c, x + 5 * s, y - 3 * s, 2 * s, '#fff');
  }
  // rug + cat (difference: bow colour)
  ell(c, 392, 516, 92, 30, '#a83e4f'); ell(c, 392, 516, 76, 23, '#c25468'); ell(c, 392, 516, 56, 16, '#a83e4f');
  cat(c, 380, 482, 1.18, '#e8933c', alt.has('bow') ? '#2e6fd8' : '#d63b4f');
  // pond stones, lower right (difference: a frog appears)
  ell(c, 520, 552, 66, 26, '#7fc4bd'); ell(c, 520, 548, 56, 20, '#9ad6cf');
  ell(c, 478, 540, 20, 8, '#4c9a5f'); ell(c, 552, 560, 16, 7, '#4c9a5f');
  flower(c, 548, 556, 7, '#ffb7d5');
  for (const [x, y] of [[462, 562], [576, 538], [500, 574]]) ell(c, x, y, 17, 10, '#9aa39b');
  if (alt.has('frog')) {
    ell(c, 520, 540, 17, 12, '#58b368');
    circ(c, 510, 528, 6.5, '#58b368'); circ(c, 530, 528, 6.5, '#58b368');
    circ(c, 510, 527, 3, '#fff'); circ(c, 530, 527, 3, '#fff');
    circ(c, 510, 527, 1.6, '#1d2b1d'); circ(c, 530, 527, 1.6, '#1d2b1d');
    c.beginPath(); c.arc(520, 540, 8, 0.25, Math.PI - 0.25); c.strokeStyle = '#2c6e3a'; c.lineWidth = 2.2; c.stroke();
    ell(c, 503, 550, 9, 5, '#58b368'); ell(c, 537, 550, 9, 5, '#58b368');
  }
}

/* --------------------------------------------------------------- 2 · bakery */
function paintBakery(c, alt) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#fdeed3'], [0.7, '#f7dcb2'], [1, '#eebd8d']]);
  // tiled backsplash band + floor boards
  c.fillStyle = '#bfe0d8'; c.fillRect(0, 356, SCENE_W, 92);
  c.strokeStyle = 'rgba(90,140,130,0.35)'; c.lineWidth = 1.6;
  for (let x = 0; x <= SCENE_W; x += 42) line(c, x, 356, x, 448, 'rgba(90,140,130,0.35)', 1.6);
  line(c, 0, 402, SCENE_W, 402, 'rgba(90,140,130,0.35)', 1.6);
  c.fillStyle = '#b07a45'; c.fillRect(0, 500, SCENE_W, 92);
  for (let x = -40; x < SCENE_W; x += 74) line(c, x, 592, x + 46, 500, 'rgba(90,55,25,0.4)', 3);
  line(c, 0, 500, SCENE_W, 500, 'rgba(90,55,25,0.5)', 4);
  // striped awning (difference: one stripe)
  for (let i = 0; i < 10; i++) {
    const x = i * 59.6;
    const col = i % 2 ? '#fdf3dd' : '#d6504a';
    c.beginPath(); c.moveTo(x, 26); c.lineTo(x + 59.6, 26); c.lineTo(x + 52, 104); c.lineTo(x + 7, 104); c.closePath();
    c.fillStyle = col; c.fill();
    c.beginPath(); c.arc(x + 29.8, 104, 22.8, 0, Math.PI); c.fillStyle = col; c.fill();
    if (i === 2 && alt.has('awning')) {
      for (const [dx, dy] of [[20, 48], [40, 62], [24, 82], [42, 96], [30, 116]])
        circ(c, x + dx, dy, 5.5, '#fdf3dd');
    }
  }
  fillRR(c, 0, 14, SCENE_W, 16, 4, '#8a5a2b');
  // arched window with morning sun, left
  fillRR(c, 34, 140, 118, 168, 52, '#8a5a2b');
  fillRR(c, 44, 150, 98, 148, 44, '#bfe6f2');
  glow(c, 112, 196, 56, 'rgba(255,230,160,0.8)'); circ(c, 112, 196, 19, '#ffe9a3');
  ell(c, 66, 282, 42, 20, '#7fb069'); ell(c, 122, 290, 40, 17, '#679c55');
  line(c, 93, 150, 93, 298, '#8a5a2b', 6); line(c, 44, 226, 142, 226, '#8a5a2b', 6);
  pot(c, 93, 316, 0.8, '#b45a32');
  for (let i = 0; i < 6; i++) leaf(c, 93, 310, 30, -Math.PI / 2 + (i - 2.5) * 0.45, '#37955e');
  flower(c, 80, 286, 7, '#ef7fa5'); flower(c, 106, 282, 7, '#f7c948');
  // bunting under the awning (difference: one flag)
  c.beginPath(); c.moveTo(16, 268); c.quadraticCurveTo(150, 322, 300, 276);
  c.strokeStyle = 'rgba(90,60,35,0.65)'; c.lineWidth = 2.4; c.stroke();
  const flagCols = ['#d6504a', '#f2a93b', '#2e9e8f', '#4a7fc9', '#ef7fa5', '#7fb069'];
  for (let i = 0; i < 8; i++) {
    const t = i / 7, x = 24 + t * 268, y = 272 + Math.sin(t * Math.PI) * 26 - t * 4;
    const col = i === 1 && alt.has('bunting') ? '#8b5cc9' : flagCols[i % 6];
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26, y + 3); c.lineTo(x + 13, y + 30); c.closePath();
    c.fillStyle = col; c.fill();
  }
  // hanging lamps (difference: the middle one is out)
  for (const [x, id] of [[210, 'a'], [300, 'lamp'], [390, 'b']]) {
    const lit = !(id === 'lamp' && alt.has('lamp'));
    line(c, x, 104, x, 138, 'rgba(70,50,30,0.7)', 2.6);
    if (lit) glow(c, x, 162, 58, 'rgba(255,214,130,0.5)');
    c.beginPath(); c.moveTo(x - 26, 164); c.quadraticCurveTo(x, 122, x + 26, 164); c.closePath();
    c.fillStyle = lit ? '#2e7d74' : '#7a756c'; c.fill();
    circ(c, x, 166, 9, lit ? '#ffe6a8' : '#a49c90');
  }
  // wall clock + framed picture + herb bundles fill the back wall
  clockFace(c, 258, 224, 33, 2.1, 5.5);
  fillRR(c, 330, 206, 62, 76, 6, '#8a5a2b');
  fillRR(c, 337, 213, 48, 62, 4, '#fdf3dd');
  loaf(c, 361, 248, 0.62);
  flower(c, 361, 228, 7, '#ef7fa5');
  for (const hx of [176, 404]) {
    line(c, hx, 150, hx, 176, 'rgba(90,60,35,0.7)', 2.4);
    for (let i = 0; i < 6; i++) leaf(c, hx, 176, 34, Math.PI / 2 + (i - 2.5) * 0.32, i % 2 ? '#37955e' : '#2f8f57');
    fillRR(c, hx - 7, 170, 14, 9, 3, '#c9862b');
  }
  // chalk menu board (difference: the special)
  fillRR(c, 420, 146, 128, 132, 8, '#6d4a26');
  fillRR(c, 428, 154, 112, 116, 5, '#33524a');
  text(c, 'TODAY', 484, 176, 19, '#fdf0d0');
  line(c, 446, 192, 522, 192, 'rgba(253,240,208,0.6)', 2);
  text(c, alt.has('menu') ? 'PIE · 5' : 'RYE · 3', 484, 216, 27, '#ffe6a8');
  text(c, 'sourdough', 484, 244, 16, 'rgba(253,240,208,0.85)', 'center', 'normal');
  text(c, 'croissant', 484, 264, 16, 'rgba(253,240,208,0.85)', 'center', 'normal');
  // bread shelves
  for (const sy of [300, 356]) {
    fillRR(c, 196, sy, 250, 9, 3, '#8a5a2b');
    for (let i = 0; i < 4; i++) loaf(c, 232 + i * 60, sy - 16, 0.82, ['#d99a4e', '#c9862b', '#e2ac62', '#b97a35'][i]);
  }
  // jam jars on a side shelf (difference: one flavour)
  fillRR(c, 356, 356, 150, 9, 3, '#8a5a2b');
  jar(c, 382, 342, 0.95, '#d63b4f');
  jar(c, 420, 342, 0.95, alt.has('jam') ? '#58b368' : '#d63b4f');
  jar(c, 458, 342, 0.95, '#f2a93b');
  jar(c, 492, 342, 0.8, '#8b5cc9');
  // counter with cake stand of cupcakes (difference: a cherry)
  fillRR(c, 60, 448, 476, 18, 6, '#7c5228');
  fillRR(c, 76, 466, 444, 44, 6, '#96683a');
  for (let i = 0; i < 6; i++) fillRR(c, 96 + i * 72, 474, 52, 28, 4, 'rgba(90,55,25,0.35)');
  ell(c, 196, 448, 74, 12, '#fdf6df'); ell(c, 196, 444, 74, 12, '#fffdf4');
  line(c, 196, 448, 196, 466, '#c9b8a0', 7);
  const cupCols = ['#ef7fa5', '#7fc4bd', '#f7c948', '#c9b8f5', '#f2a93b'];
  for (let i = 0; i < 5; i++) {
    const x = 146 + i * 26, y = 430 - (i % 2) * 8;
    c.beginPath(); c.moveTo(x - 11, y); c.lineTo(x + 11, y); c.lineTo(x + 8, y + 15); c.lineTo(x - 8, y + 15); c.closePath();
    c.fillStyle = '#e8d9b8'; c.fill();
    ell(c, x, y - 3, 12, 8, cupCols[i]);
    if (!(i === 2 && alt.has('cherry'))) { circ(c, x, y - 12, 5, '#c81f3e'); line(c, x, y - 16, x + 4, y - 21, '#2c6e3a', 1.8); }
  }
  // croissant tray + teapot + rolling pin
  ell(c, 330, 442, 58, 11, '#d9c49a');
  for (let i = 0; i < 3; i++) {
    const x = 302 + i * 28;
    c.beginPath(); c.arc(x, 434, 15, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = '#d99a4e'; c.lineWidth = 11; c.stroke();
    c.beginPath(); c.arc(x, 434, 15, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = 'rgba(140,85,30,0.5)'; c.lineWidth = 3; c.stroke();
  }
  ell(c, 436, 430, 24, 19, '#4a7fc9'); circ(c, 436, 410, 6, '#33598f');
  line(c, 456, 424, 476, 414, '#4a7fc9', 7);
  c.beginPath(); c.arc(414, 428, 13, Math.PI * 0.6, Math.PI * 1.7); c.strokeStyle = '#33598f'; c.lineWidth = 5; c.stroke();
  fillRR(c, 96, 428, 66, 13, 6, '#d9b380');
  circ(c, 92, 434, 6, '#b07a45'); circ(c, 166, 434, 6, '#b07a45');
  // flour sacks + basket of loaves (difference: an extra loaf)
  for (const [x, s] of [[84, 1], [138, 0.8]]) {
    fillRR(c, x - 26 * s, 512, 52 * s, 62 * s, 12 * s, '#e8dcc0');
    fillRR(c, x - 26 * s, 512, 52 * s, 14 * s, 6 * s, '#d6c69e');
    text(c, 'FLOUR', x, 548, 14 * s, '#8a6d42');
  }
  c.beginPath(); c.moveTo(428, 492); c.lineTo(556, 492); c.lineTo(538, 556); c.lineTo(446, 556); c.closePath();
  c.fillStyle = '#a9743c'; c.fill();
  for (let i = 0; i < 4; i++) line(c, 434 + i * 4, 508 + i * 14, 550 - i * 4, 508 + i * 14, 'rgba(90,55,25,0.45)', 3);
  loaf(c, 464, 486, 0.95); loaf(c, 516, 484, 0.95, '#c9862b');
  if (alt.has('loaf')) loaf(c, 490, 462, 0.9, '#e2ac62');
  // sleeping cat on the warm floor + a mouse watching
  ell(c, 300, 556, 58, 17, '#a83e4f'); ell(c, 300, 556, 44, 12, '#c25468');
  ell(c, 298, 544, 40, 17, '#8d9299'); circ(c, 332, 538, 15, '#8d9299');
  for (const dx of [322, 340]) { c.beginPath(); c.moveTo(dx - 5, 528); c.lineTo(dx, 516); c.lineTo(dx + 6, 528); c.closePath(); c.fillStyle = '#8d9299'; c.fill(); }
  line(c, 326, 540, 334, 540, '#3a3f45', 2.4);
  text(c, 'z', 356, 516, 20, 'rgba(90,70,50,0.7)'); text(c, 'z', 370, 500, 15, 'rgba(90,70,50,0.55)');
  ell(c, 210, 566, 15, 9, '#b8a89a'); circ(c, 223, 560, 8, '#b8a89a');
  circ(c, 219, 552, 5, '#d9c4b8'); circ(c, 226, 561, 1.8, '#26221e');
  c.beginPath(); c.moveTo(196, 568); c.quadraticCurveTo(176, 576, 168, 564);
  c.strokeStyle = '#c9a08e'; c.lineWidth = 3; c.stroke();
}

/* -------------------------------------------------------------- 3 · harbour */
function paintHarbour(c, alt) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#2c2a5e'], [0.34, '#7a4a7e'], [0.58, '#e2703a'], [0.72, '#f7b267'], [1, '#f7b267']]);
  const rand = rng(41);
  for (let i = 0; i < 60; i++) {
    const x = rand() * SCENE_W, y = rand() * 210;
    circ(c, x, y, 1 + rand() * 1.6, `rgba(255,244,214,${0.35 + rand() * 0.6})`);
  }
  moon(c, 84, 92, 30, alt.has('moon') ? 0.85 : 0, '#37306b');
  glow(c, 298, 428, 150, 'rgba(255,170,90,0.5)');
  circ(c, 298, 428, 44, '#ffb267');
  // far headland + cottages with lit windows (difference: one dark)
  c.beginPath(); c.moveTo(0, 428); c.quadraticCurveTo(120, 372, 238, 420); c.lineTo(238, 448); c.lineTo(0, 448); c.closePath();
  c.fillStyle = '#3d3358'; c.fill();
  const cottages = [[36, 396], [92, 404], [150, 398]];
  cottages.forEach(([x, y], ci) => {
    fillRR(c, x - 24, y - 26, 48, 40, 3, '#4a3f66');
    c.beginPath(); c.moveTo(x - 30, y - 24); c.lineTo(x, y - 48); c.lineTo(x + 30, y - 24); c.closePath();
    c.fillStyle = '#2e2748'; c.fill();
    const dark = ci === 1 && alt.has('window');
    fillRR(c, x - 14, y - 14, 12, 15, 2, dark ? '#241f3d' : '#ffd98a');
    fillRR(c, x + 4, y - 14, 12, 15, 2, '#ffd98a');
    if (!dark) glow(c, x - 8, y - 6, 20, 'rgba(255,205,120,0.35)');
  });
  // sea
  skyGradient(c, SCENE_W, SCENE_H, [[0.72, 'rgba(0,0,0,0)'], [0.735, '#2e5f7a'], [1, '#1d4258']]);
  const waves = rng(53);
  for (let i = 0; i < 70; i++) {
    const x = waves() * SCENE_W, y = 448 + waves() * 132, w = 16 + waves() * 34;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y);
    c.strokeStyle = `rgba(190,225,235,${0.14 + waves() * 0.3})`; c.lineWidth = 2.2; c.stroke();
  }
  for (let i = 0; i < 26; i++) { // sunset glitter path
    const y = 448 + i * 5.4, w = 26 + i * 3.4;
    fillRR(c, 298 - w / 2 + (waves() - 0.5) * 26, y, w, 3, 2, `rgba(255,190,110,${0.5 - i * 0.014})`);
  }
  // gulls (difference: one missing)
  const gull = (x, y, s) => {
    c.beginPath(); c.moveTo(x - 16 * s, y); c.quadraticCurveTo(x - 6 * s, y - 9 * s, x, y);
    c.quadraticCurveTo(x + 6 * s, y - 9 * s, x + 16 * s, y);
    c.strokeStyle = 'rgba(250,246,235,0.9)'; c.lineWidth = 2.8 * s; c.lineCap = 'round'; c.stroke();
  };
  gull(210, 96, 0.9); gull(258, 140, 0.7); gull(150, 168, 0.8); gull(420, 84, 0.75);
  if (!alt.has('gull')) gull(330, 128, 1.15);
  // big sailboat (difference: sail emblem)
  line(c, 176, 238, 176, 438, '#5d4630', 6);
  c.beginPath(); c.moveTo(184, 248); c.quadraticCurveTo(252, 340, 188, 428); c.closePath();
  c.fillStyle = '#fdf3dd'; c.fill();
  c.beginPath(); c.moveTo(168, 262); c.quadraticCurveTo(112, 344, 164, 428); c.closePath();
  c.fillStyle = '#f2dfba'; c.fill();
  if (alt.has('sail')) { circ(c, 200, 330, 17, '#7a4a9e'); circ(c, 208, 324, 14, '#fdf3dd'); }
  else star(c, 198, 330, 19, '#d6504a');
  c.beginPath(); c.moveTo(104, 432); c.lineTo(256, 432); c.lineTo(232, 466); c.lineTo(128, 466); c.closePath();
  c.fillStyle = '#8a4a2b'; c.fill();
  fillRR(c, 104, 424, 152, 11, 4, '#a85f36');
  circ(c, 150, 448, 6, '#ffd98a'); circ(c, 182, 448, 6, '#ffd98a'); circ(c, 214, 448, 6, '#ffd98a');
  // small boat with flag (difference: flag colour)
  line(c, 392, 282, 392, 420, '#5d4630', 5);
  c.beginPath(); c.moveTo(398, 296); c.quadraticCurveTo(438, 356, 400, 414); c.closePath();
  c.fillStyle = '#bfe0d8'; c.fill();
  c.beginPath(); c.moveTo(392, 282); c.lineTo(392, 306); c.lineTo(420, 294); c.closePath();
  c.fillStyle = alt.has('flag') ? '#2e9e5b' : '#d63b4f'; c.fill();
  c.beginPath(); c.moveTo(344, 420); c.lineTo(446, 420); c.lineTo(428, 448); c.lineTo(360, 448); c.closePath();
  c.fillStyle = '#2e7d74'; c.fill();
  // lighthouse on rocks (difference: one stripe)
  for (const [x, y, rx] of [[488, 462, 78], [436, 478, 44], [540, 480, 46]]) ell(c, x, y, rx, 26, '#3a3350');
  const beam = c.createLinearGradient(488, 168, 180, 250);
  beam.addColorStop(0, 'rgba(255,236,170,0.5)'); beam.addColorStop(1, 'rgba(255,236,170,0)');
  c.beginPath(); c.moveTo(488, 158); c.lineTo(170, 222); c.lineTo(186, 288); c.lineTo(488, 182); c.closePath();
  c.fillStyle = beam; c.fill();
  const stripeCols = ['#fdf3dd', '#d6504a', '#fdf3dd', '#d6504a', '#fdf3dd'];
  for (let i = 0; i < 5; i++) {
    const y0 = 196 + i * 52, wTop = 34 + i * 4.4, wBot = 34 + (i + 1) * 4.4;
    const col = i === 1 && alt.has('stripe') ? '#2e9e8f' : stripeCols[i];
    c.beginPath();
    c.moveTo(488 - wTop / 2, y0); c.lineTo(488 + wTop / 2, y0);
    c.lineTo(488 + wBot / 2, y0 + 52); c.lineTo(488 - wBot / 2, y0 + 52); c.closePath();
    c.fillStyle = col; c.fill();
  }
  fillRR(c, 462, 182, 52, 16, 4, '#2e2748');
  glow(c, 488, 166, 52, 'rgba(255,236,170,0.75)');
  fillRR(c, 472, 148, 32, 34, 4, '#ffe9a3');
  line(c, 488, 148, 488, 182, '#2e2748', 3);
  c.beginPath(); c.moveTo(464, 150); c.lineTo(488, 122); c.lineTo(512, 150); c.closePath();
  c.fillStyle = '#2e2748'; c.fill();
  fillRR(c, 480, 318, 16, 24, 7, '#ffd98a');
  fillRR(c, 478, 412, 20, 34, 8, '#2e2748');
  // pier, crates, barrels, lantern posts
  fillRR(c, 0, 512, 210, 14, 4, '#6d4a26');
  for (const x of [24, 84, 144, 196]) fillRR(c, x, 512, 11, 62, 3, '#5d3d20');
  for (const [x, y] of [[44, 478], [88, 478], [66, 444]]) {
    fillRR(c, x, y, 36, 36, 3, '#a9743c');
    line(c, x, y, x + 36, y + 36, 'rgba(90,55,25,0.55)', 3);
    line(c, x + 36, y, x, y + 36, 'rgba(90,55,25,0.55)', 3);
  }
  for (const x of [150, 182]) {
    ell(c, x, 492, 15, 20, '#8a5a2b'); ell(c, x, 474, 13, 5, '#a9743c');
    line(c, x - 15, 486, x + 15, 486, 'rgba(60,40,20,0.6)', 3);
  }
  line(c, 226, 512, 226, 452, '#3a3350', 6);
  lantern(c, 226, 440, 0.85, '#ffb84d');
  // rowing boat in the foreground (difference: hull colour)
  ell(c, 300, 540, 108, 13, 'rgba(10,30,45,0.35)');
  c.beginPath(); c.moveTo(196, 492); c.lineTo(404, 492); c.lineTo(368, 538); c.lineTo(232, 538); c.closePath();
  c.fillStyle = alt.has('hull') ? '#c6453c' : '#2e7d8f'; c.fill();
  fillRR(c, 196, 484, 208, 13, 5, '#8a5a2b');
  fillRR(c, 252, 500, 96, 10, 4, 'rgba(253,243,221,0.75)');
  line(c, 330, 500, 402, 462, '#a9743c', 6); ell(c, 408, 460, 14, 6, '#a9743c', -0.5);
  line(c, 268, 500, 204, 468, '#a9743c', 6); ell(c, 198, 466, 14, 6, '#a9743c', 0.5);
  circ(c, 300, 486, 9, '#f2c49b'); // rower
  c.beginPath(); c.arc(300, 480, 11, Math.PI, 0); c.fillStyle = '#d6504a'; c.fill();
  fillRR(c, 288, 494, 24, 16, 6, '#f2a93b');
}

/* -------------------------------------------------------------- 4 · library */
function paintLibrary(c, alt) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#1d3550'], [0.7, '#24425e'], [1, '#16283e']]);
  const palette = ['#a83e4f', '#2e7d74', '#c9862b', '#4a5fa5', '#6b4a8a', '#3d7d43', '#b45a32', '#8a6d42'];
  // tall shelves left and right, three rows each
  for (const sx of [22, 402]) {
    fillRR(c, sx - 8, 66, 188, 386, 8, '#4a3220');
    for (let row = 0; row < 3; row++) {
      const y = 82 + row * 124;
      bookRow(c, sx, y, 172, 104, 100 + sx + row * 7, palette);
      fillRR(c, sx - 8, y + 106, 188, 11, 3, '#5d3d20');
    }
  }
  // arched window between the shelves (difference: moon phase)
  fillRR(c, 232, 58, 132, 252, 60, '#4a3220');
  fillRR(c, 242, 68, 112, 232, 52, '#101d38');
  const rand = rng(67);
  for (let i = 0; i < 34; i++) circ(c, 250 + rand() * 96, 78 + rand() * 200, 1.4, 'rgba(255,244,214,0.85)');
  moon(c, 298, 140, 30, alt.has('moonwin') ? 0.85 : 0, '#101d38');
  ell(c, 268, 292, 46, 20, '#1d2c4a'); ell(c, 332, 298, 42, 17, '#16233c');
  line(c, 298, 68, 298, 300, '#4a3220', 7); line(c, 242, 196, 354, 196, '#4a3220', 7);
  fillRR(c, 224, 306, 148, 13, 4, '#5d3d20');
  pot(c, 262, 292, 0.7, '#2e7d74');
  for (let i = 0; i < 6; i++) leaf(c, 262, 286, 28, -Math.PI / 2 + (i - 2.5) * 0.45, '#37955e');
  cat(c, 332, 296, 0.62, '#3a3f4a', '#e8b64c', -1); // windowsill cat
  // the one book that changed (difference: spine colour) — second row, left
  fillRR(c, 138, 148, 25, 98, 3, alt.has('spine') ? '#2e9e5b' : '#d63b4f');
  fillRR(c, 142, 160, 17, 5, 2, '#f7d774'); fillRR(c, 142, 176, 17, 5, 2, '#f7d774');
  fillRR(c, 142, 222, 17, 5, 2, '#f7d774');
  star(c, 150.5, 200, 7, '#f7d774');
  // owl on the right shelf top (difference: eyes)
  line(c, 452, 82, 560, 82, '#5d3d20', 8);
  ell(c, 500, 150, 27, 34, '#8a6d42');
  ell(c, 500, 160, 18, 24, '#e8dcc0');
  for (const dx of [-16, 16]) {
    c.beginPath(); c.moveTo(500 + dx - 7, 122); c.lineTo(500 + dx, 104); c.lineTo(500 + dx + 8, 122); c.closePath();
    c.fillStyle = '#8a6d42'; c.fill();
  }
  circ(c, 489, 136, 11, '#fdf6df'); circ(c, 511, 136, 11, '#fdf6df');
  if (alt.has('owl')) {
    line(c, 482, 137, 496, 137, '#3a2a18', 3); line(c, 504, 137, 518, 137, '#3a2a18', 3);
  } else { circ(c, 489, 136, 5, '#26221e'); circ(c, 511, 136, 5, '#26221e'); }
  c.beginPath(); c.moveTo(494, 146); c.lineTo(506, 146); c.lineTo(500, 154); c.closePath();
  c.fillStyle = '#e8912d'; c.fill();
  ell(c, 474, 152, 9, 20, '#75592f', 0.25); ell(c, 526, 152, 9, 20, '#75592f', -0.25);
  line(c, 490, 184, 490, 192, '#e8912d', 3.4); line(c, 510, 184, 510, 192, '#e8912d', 3.4);
  // rolling ladder against the left shelves
  line(c, 196, 470, 238, 120, '#7c5228', 8); line(c, 232, 470, 274, 120, '#7c5228', 8);
  for (let i = 0; i < 7; i++) line(c, 202 + i * 6, 428 - i * 46, 238 + i * 6, 428 - i * 46, '#96683a', 6);
  circ(c, 198, 480, 10, '#3a2a18'); circ(c, 234, 480, 10, '#3a2a18');
  // floor + rug (difference: medallion colour)
  c.fillStyle = '#3d2a1a'; c.fillRect(0, 478, SCENE_W, 114);
  for (let x = -30; x < SCENE_W; x += 66) line(c, x, 592, x + 40, 478, 'rgba(20,12,6,0.45)', 3);
  ell(c, 298, 532, 196, 48, '#6e2f3f'); ell(c, 298, 532, 176, 40, '#84394c');
  c.save(); c.translate(298, 528); c.rotate(Math.PI / 4);
  fillRR(c, -34, -34, 68, 68, 8, alt.has('rug') ? '#2e9e8f' : '#e8b64c');
  fillRR(c, -22, -22, 44, 44, 6, '#84394c');
  c.restore();
  circ(c, 298, 528, 11, alt.has('rug') ? '#2e9e8f' : '#e8b64c');
  for (const dx of [-140, -96, 96, 140]) { star(c, 298 + dx, 532, 9, 'rgba(247,215,116,0.8)'); }
  // armchair with cushion + open book
  fillRR(c, 96, 404, 104, 96, 26, '#5d4a8a');
  fillRR(c, 82, 448, 30, 62, 14, '#4c3c74'); fillRR(c, 184, 448, 30, 62, 14, '#4c3c74');
  fillRR(c, 108, 470, 80, 34, 12, '#6b589e');
  fillRR(c, 122, 420, 52, 44, 10, '#c9862b');
  c.beginPath(); c.moveTo(148, 486); c.quadraticCurveTo(128, 476, 112, 484); c.lineTo(112, 500);
  c.quadraticCurveTo(130, 492, 148, 500); c.quadraticCurveTo(166, 492, 184, 500); c.lineTo(184, 484);
  c.quadraticCurveTo(168, 476, 148, 486); c.closePath(); c.fillStyle = '#fdf6df'; c.fill();
  line(c, 148, 486, 148, 500, 'rgba(120,90,50,0.6)', 2);
  // candelabra on a side table (difference: one flame out)
  fillRR(c, 52, 486, 88, 10, 4, '#5d3d20');
  line(c, 66, 496, 60, 548, '#4a3220', 7); line(c, 126, 496, 132, 548, '#4a3220', 7);
  line(c, 96, 486, 96, 452, '#c9a24a', 5);
  c.beginPath(); c.moveTo(70, 452); c.quadraticCurveTo(96, 472, 122, 452);
  c.strokeStyle = '#c9a24a'; c.lineWidth = 5; c.stroke();
  [[70, 452, 'candle'], [96, 444, 'mid'], [122, 452, 'right']].forEach(([x, y, id]) => {
    fillRR(c, x - 5, y - 26, 10, 28, 3, '#fdf6df');
    const lit = !(id === 'candle' && alt.has('candle'));
    if (lit) {
      glow(c, x, y - 36, 30, 'rgba(255,205,110,0.45)');
      ell(c, x, y - 36, 5.5, 10, '#ffb84d'); ell(c, x, y - 33, 2.8, 5.5, '#ffe9a3');
    } else line(c, x, y - 28, x + 3, y - 38, 'rgba(200,200,210,0.7)', 2);
  });
  // globe on its stand (difference: a continent)
  line(c, 470, 452, 470, 386, '#5d3d20', 8);
  ell(c, 470, 458, 40, 9, '#4a3220');
  c.beginPath(); c.arc(470, 330, 56, Math.PI * 0.72, Math.PI * 1.95);
  c.strokeStyle = '#c9a24a'; c.lineWidth = 5; c.stroke();
  circ(c, 470, 330, 50, '#2e6f9e');
  ell(c, 448, 308, 22, 15, alt.has('globe') ? '#9b59c9' : '#e8912d', -0.4);
  ell(c, 492, 352, 18, 13, '#58b368', 0.5);
  ell(c, 478, 300, 12, 8, '#58b368', 0.3);
  ell(c, 440, 352, 11, 8, '#e8c96a', -0.3);
  c.beginPath(); c.ellipse(470, 330, 50, 16, 0, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(220,240,250,0.4)'; c.lineWidth = 1.8; c.stroke();
  c.beginPath(); c.ellipse(470, 330, 18, 50, 0, 0, Math.PI * 2); c.stroke();
  ell(c, 452, 306, 15, 8, 'rgba(255,255,255,0.35)', -0.6);
  // reading lamp (difference: shade colour) + stacked books
  fillRR(c, 396, 500, 76, 10, 4, '#5d3d20');
  line(c, 408, 510, 402, 556, '#4a3220', 7); line(c, 460, 510, 466, 556, '#4a3220', 7);
  line(c, 420, 500, 420, 466, '#c9a24a', 5); ell(c, 420, 502, 17, 6, '#c9a24a');
  glow(c, 420, 452, 62, 'rgba(255,214,130,0.4)');
  c.beginPath(); c.moveTo(394, 468); c.lineTo(406, 428); c.lineTo(434, 428); c.lineTo(446, 468); c.closePath();
  c.fillStyle = alt.has('shade') ? '#c6453c' : '#2e7d5b'; c.fill();
  ell(c, 420, 468, 26, 6, 'rgba(255,230,170,0.85)');
  const stack = ['#a83e4f', '#2e7d74', '#c9862b'];
  stack.forEach((col, i) => fillRR(c, 500 - i * 4, 528 - i * 17, 66, 16, 3, col));
  fillRR(c, 506, 532, 54, 4, 2, 'rgba(253,240,208,0.7)');
  // fireplace glow, far right edge
  fillRR(c, 548, 470, 48, 84, 6, '#5d3d20');
  ell(c, 572, 524, 17, 24, '#e2703a'); ell(c, 572, 532, 11, 16, '#ffb84d'); ell(c, 572, 540, 6, 9, '#ffe9a3');
  glow(c, 566, 524, 56, 'rgba(255,160,80,0.35)');
}

/* ------------------------------------------------------------- 5 · festival */
function paintFestival(c, alt) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#191938'], [0.55, '#33255c'], [1, '#4a2c5e']]);
  const rand = rng(83);
  for (let i = 0; i < 90; i++) {
    const x = rand() * SCENE_W, y = rand() * 330;
    circ(c, x, y, 0.9 + rand() * 1.5, `rgba(255,244,214,${0.3 + rand() * 0.65})`);
  }
  if (!alt.has('star')) { sparkle(c, 76, 84, 17, '#ffe9a3'); glow(c, 76, 84, 40, 'rgba(255,233,163,0.4)'); }
  sparkle(c, 540, 60, 10, '#fff3c4'); sparkle(c, 250, 52, 8, '#fff3c4');
  // ferris wheel behind the stalls (difference: bottom cabin)
  const wx = 452, wy = 168, wr = 104;
  line(c, wx, wy, wx - 66, 420, 'rgba(200,190,230,0.55)', 7);
  line(c, wx, wy, wx + 66, 420, 'rgba(200,190,230,0.55)', 7);
  c.beginPath(); c.arc(wx, wy, wr, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(220,210,245,0.8)'; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.arc(wx, wy, wr - 26, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(220,210,245,0.4)'; c.lineWidth = 3; c.stroke();
  const cabinCols = ['#ef7fa5', '#f2a93b', '#7fc4bd', '#c9b8f5', '#f7c948', '#8fd18f', '#f28f6b', '#7fb2e5'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 2; // i=0 is the bottom cabin
    const x = wx + Math.cos(a) * wr, y = wy + Math.sin(a) * wr;
    line(c, wx, wy, x, y, 'rgba(220,210,245,0.45)', 3);
    circ(c, x, y, 4, '#ffe9a3');
    const col = i === 0 && alt.has('cabin') ? '#2e9e8f' : cabinCols[i];
    line(c, x, y, x, y + 10, 'rgba(220,210,245,0.7)', 3);
    fillRR(c, x - 17, y + 10, 34, 26, 8, col);
    fillRR(c, x - 11, y + 15, 22, 12, 4, 'rgba(255,246,220,0.9)');
  }
  circ(c, wx, wy, 13, '#e8b64c'); star(c, wx, wy, 9, '#fff3c4');
  // string lanterns in two swags (difference: one lantern's colour)
  const swag = (x0, x1, y0, sag, seed, special) => {
    c.beginPath(); c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0);
    c.strokeStyle = 'rgba(240,230,210,0.5)'; c.lineWidth = 2.2; c.stroke();
    const cols = ['#e8503a', '#f2a93b', '#ef7fa5', '#37b8a5', '#f7c948', '#8b5cc9'];
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + sag * 2 * 2 * t * (1 - t) + 16;
      let col = cols[(i + seed) % 6];
      if (special === i) col = alt.has('lantern') ? '#3a7bd8' : '#e8503a';
      lantern(c, x, y, 0.78, col);
    }
  };
  swag(-10, 330, 62, 44, 0, 3);       // special lantern lands near (170,120)
  swag(266, 606, 40, 38, 2, -1);
  swag(-10, 250, 168, 30, 4, -1);
  // balloons, left (difference: one drifts away)
  const balloon = (x, y, col) => {
    ell(c, x, y, 21, 26, col);
    ell(c, x - 7, y - 9, 6, 10, 'rgba(255,255,255,0.45)', -0.4);
    c.beginPath(); c.moveTo(x - 4, y + 26); c.lineTo(x + 4, y + 26); c.lineTo(x, y + 33); c.closePath();
    c.fillStyle = shade(col, -25); c.fill();
    c.beginPath(); c.moveTo(x, y + 33); c.quadraticCurveTo(x - 8, y + 62, x + 2, y + 92);
    c.strokeStyle = 'rgba(240,230,210,0.65)'; c.lineWidth = 1.8; c.stroke();
  };
  balloon(58, 262, '#ef7fa5'); balloon(128, 238, '#37b8a5');
  if (!alt.has('balloon')) balloon(94, 206, '#f2a93b');
  // banner across the middle (difference: its word)
  line(c, 150, 196, 150, 330, '#5d3d20', 7); line(c, 446, 196, 446, 330, '#5d3d20', 7);
  fillRR(c, 150, 182, 296, 54, 10, '#a83e4f');
  fillRR(c, 158, 189, 280, 40, 7, '#c25468');
  for (const x of [172, 424]) star(c, x, 209, 11, '#f7d774');
  text(c, alt.has('banner') ? 'FAIR DAY' : 'FESTIVAL', 298, 210, 34, '#fdf0d0');
  // ground + crowd silhouettes
  c.fillStyle = '#2c2145'; c.fillRect(0, 486, SCENE_W, 106);
  ell(c, 298, 560, 240, 44, 'rgba(255,205,130,0.13)');
  // fruit stall, left (difference: the fruit)
  fillRR(c, 36, 368, 184, 14, 5, '#7c5228');
  for (let i = 0; i < 6; i++) {
    const x = 36 + i * 30.6;
    c.beginPath(); c.moveTo(x, 368); c.lineTo(x + 30.6, 368); c.lineTo(x + 26, 322); c.lineTo(x + 4, 322); c.closePath();
    c.fillStyle = i % 2 ? '#fdf3dd' : '#d6504a'; c.fill();
  }
  line(c, 48, 382, 48, 540, '#5d3d20', 8); line(c, 208, 382, 208, 540, '#5d3d20', 8);
  fillRR(c, 40, 470, 176, 16, 5, '#96683a');
  fillRR(c, 52, 486, 152, 54, 6, '#6d4a26');
  const fruitCol = alt.has('fruit') ? '#7fc94e' : '#f28c28';
  for (const [cx, col] of [[92, fruitCol], [160, '#c81f3e']]) {
    c.beginPath(); c.moveTo(cx - 34, 470); c.lineTo(cx + 34, 470); c.lineTo(cx + 26, 442); c.lineTo(cx - 26, 442); c.closePath();
    c.fillStyle = '#a9743c'; c.fill();
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++)
      circ(c, cx - 21 + i * 14 + r * 7, 446 - r * 12, 8.5, col);
    circ(c, cx - 3, 424, 3, 'rgba(255,255,255,0.6)');
  }
  jar(c, 196, 452, 0.8, '#f7c948'); jar(c, 62, 452, 0.8, '#8b5cc9');
  lantern(c, 128, 402, 0.9, '#ffb84d');
  // toy & jar stall, right
  fillRR(c, 392, 368, 184, 14, 5, '#7c5228');
  for (let i = 0; i < 6; i++) {
    const x = 392 + i * 30.6;
    c.beginPath(); c.moveTo(x, 368); c.lineTo(x + 30.6, 368); c.lineTo(x + 26, 322); c.lineTo(x + 4, 322); c.closePath();
    c.fillStyle = i % 2 ? '#2e7d74' : '#fdf3dd'; c.fill();
  }
  line(c, 404, 382, 404, 540, '#5d3d20', 8); line(c, 564, 382, 564, 540, '#5d3d20', 8);
  fillRR(c, 396, 470, 176, 16, 5, '#96683a');
  fillRR(c, 408, 486, 152, 54, 6, '#6d4a26');
  for (let i = 0; i < 4; i++) jar(c, 436 + i * 34, 452, 0.85, ['#ef7fa5', '#37b8a5', '#f2a93b', '#8b5cc9'][i]);
  for (let i = 0; i < 3; i++) { // pinwheels
    const x = 448 + i * 42, y = 412;
    line(c, x, y, x, y + 34, '#d9c49a', 3);
    for (let b = 0; b < 4; b++) {
      const a = b * Math.PI / 2 + 0.5;
      ell(c, x + Math.cos(a) * 11, y + Math.sin(a) * 11, 11, 6,
        ['#ef7fa5', '#f7c948', '#7fc4bd', '#c9b8f5'][b], a);
    }
    circ(c, x, y, 3.6, '#fdf0d0');
  }
  lantern(c, 484, 402, 0.9, '#ef7fa5');
  // festival drum, centre foreground (difference: its pattern)
  ell(c, 330, 566, 54, 11, 'rgba(0,0,0,0.35)');
  fillRR(c, 286, 492, 88, 66, 10, '#a83e4f');
  ell(c, 330, 494, 44, 13, '#fdf0d0'); ell(c, 330, 494, 34, 9, '#f3e2bc');
  if (alt.has('drum')) {
    for (const dx of [-28, -10, 10, 28]) { circ(c, 330 + dx, 518, 7, '#f7d774'); circ(c, 330 + dx, 540, 7, '#7fc4bd'); }
  } else {
    for (const dx of [-30, -15, 0, 15, 30]) line(c, 330 + dx, 500, 330 + dx * 0.8, 552, '#f7d774', 6);
  }
  line(c, 296, 492, 262, 452, '#d9b380', 6); circ(c, 260, 450, 8, '#d6504a');
  line(c, 364, 492, 398, 452, '#d9b380', 6); circ(c, 400, 450, 8, '#d6504a');
  // crowd heads + a cat weaving through
  const crowd = rng(97);
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 68 + crowd() * 18, y = 566 + crowd() * 16;
    if (x > 262 && x < 404) continue;
    circ(c, x, y, 15, '#1d1733');
    ell(c, x, y + 26, 21, 15, '#1d1733');
    circ(c, x - 5, y - 6, 4, 'rgba(255,214,150,0.25)');
  }
  cat(c, 238, 548, 0.78, '#2c2c38', '#e8b64c');
}

const PAINTERS = {
  conservatory: paintConservatory,
  bakery: paintBakery,
  harbour: paintHarbour,
  library: paintLibrary,
  festival: paintFestival,
};

/** Paint one panel of a level; `altered` is a Set of difference ids. */
export function paintScene(c, levelId, altered) {
  c.save();
  c.beginPath(); c.rect(0, 0, SCENE_W, SCENE_H); c.clip();
  PAINTERS[levelId](c, altered);
  // gentle vignette so panels read as framed pictures
  const v = c.createRadialGradient(298, 280, 260, 298, 300, 470);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,14,8,0.20)');
  c.fillStyle = v; c.fillRect(0, 0, SCENE_W, SCENE_H);
  c.restore();
}
