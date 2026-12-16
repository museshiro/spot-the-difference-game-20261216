// main.js — game state, screens, HUD and the render loop.
// The two pictures are pre-rendered once per level into offscreen canvases
// (scenes.js paints them); each frame then only blits the panels and draws
// markers, particles and UI, so animation stays smooth on any desktop.
import { VIEW, PANEL, RULES, LEVELS, formatTime } from './config.js';
import { paintScene, SCENE_W, SCENE_H } from './scenes.js';
import { rr, fillRR, circ, ell, line, star, sparkle, text, glow } from './draw-helpers.js';
import { attachInput, panelAt, Crosshair } from './input.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const SS = 2; // supersample factor: crisp lines when the page scales down
canvas.width = VIEW.w * SS;
canvas.height = VIEW.h * SS;
ctx.scale(SS, SS);
document.getElementById('fallback')?.remove();

const GOLD = '#e8b64c', CREAM = '#f3e9cf', INK = '#17352a', PANEL_BG = '#123528';

/* ------------------------------------------------------------ persistence */
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(`conservatory.${key}`); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem(`conservatory.${key}`, JSON.stringify(value)); } catch { /* private mode */ } },
};

/* ------------------------------------------------------------------ state */
const game = {
  screen: 'title',           // title | playing | paused | levelComplete | gameComplete
  levelIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  wrongMarks: [],            // {side,x,y,at}
  particles: [],
  elapsed: 0,
  levelScore: 0,
  bankedScore: 0,
  mistakes: 0,
  hintsLeft: RULES.hintsPerLevel,
  hintPulse: null,           // {diff, until}
  message: '',
  messageUntil: 0,
  shakeUntil: 0,
  lastBonus: 0,
  lastStars: 0,
  unlocked: store.get('unlocked', 1),
  stars: store.get('stars', [0, 0, 0, 0, 0]),
  best: store.get('best', 0),
  shotMode: false,
};
setMuted(store.get('muted', false));
const crosshair = new Crosshair();
let hover = { x: -99, y: -99 };
let buttons = [];            // rebuilt every frame: {x,y,w,h,label,action,disabled}
const now = () => performance.now() / 1000;
const level = () => LEVELS[game.levelIndex];
const totalScore = () => game.bankedScore + game.levelScore;

function say(message, seconds = 3.2) {
  game.message = message;
  game.messageUntil = now() + seconds;
}

/* ------------------------------------------------------- pre-rendered art */
const panelCache = new Map();
function panelArt(levelIndex, alteredSide) {
  const key = `${levelIndex}:${alteredSide}`;
  if (!panelCache.has(key)) {
    const off = document.createElement('canvas');
    off.width = SCENE_W * SS; off.height = SCENE_H * SS;
    const c = off.getContext('2d');
    c.scale(SS, SS);
    const altered = alteredSide ? new Set(LEVELS[levelIndex].diffs.map((d) => d.id)) : new Set();
    paintScene(c, LEVELS[levelIndex].id, altered);
    panelCache.set(key, off);
  }
  return panelCache.get(key);
}

/* --------------------------------------------------------------- gameplay */
function startLevel(index, { keepBanked = false } = {}) {
  game.levelIndex = index;
  game.found = new Set();
  game.foundAt = new Map();
  game.wrongMarks = [];
  game.particles = [];
  game.elapsed = 0;
  game.levelScore = 0;
  game.mistakes = 0;
  game.hintsLeft = RULES.hintsPerLevel;
  game.hintPulse = null;
  if (!keepBanked) game.bankedScore = 0;
  game.screen = 'playing';
  say(`${level().name} — find all 7 differences. Click either picture!`, 4);
}

function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 40 + Math.random() * 110;
    game.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 30,
      born: now(), life: 0.7 + Math.random() * 0.5,
      color: ['#ffd970', '#fff3c4', '#ef7fa5', '#7fc4bd'][i % 4],
      r: 2 + Math.random() * 3,
    });
  }
}

function guess(side, x, y) {
  if (game.screen !== 'playing') return;
  const hit = level().diffs.find(
    (d) => !game.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (hit) {
    game.found.add(hit.id);
    game.foundAt.set(hit.id, now());
    game.levelScore += RULES.perFind;
    if (game.hintPulse?.diff.id === hit.id) game.hintPulse = null;
    burst((side ? PANEL.rightX : PANEL.leftX) + hit.x, PANEL.y + hit.y);
    burst((side ? PANEL.leftX : PANEL.rightX) + hit.x, PANEL.y + hit.y);
    sfx.found();
    const left = level().diffs.length - game.found.size;
    say(left ? `Found: ${hit.label}. ${left} to go.` : `Found: ${hit.label}!`, 3.4);
    if (left === 0) completeLevel();
  } else {
    game.mistakes += 1;
    game.levelScore = Math.max(0, game.levelScore + RULES.wrongClick);
    game.wrongMarks.push({ side, x, y, at: now() });
    game.shakeUntil = now() + 0.32;
    sfx.wrong();
    say('Nothing different there — look again. (−25)', 2.2);
  }
  syncDataset();
}

function useHint() {
  if (game.screen !== 'playing') return;
  const remaining = level().diffs.filter((d) => !game.found.has(d.id));
  if (!remaining.length) return;
  if (game.hintsLeft <= 0) { say('No hints left this level.', 2); return; }
  game.hintsLeft -= 1;
  game.levelScore = Math.max(0, game.levelScore + RULES.hintCost);
  const diff = remaining[Math.floor(Math.random() * remaining.length)];
  game.hintPulse = { diff, until: now() + 3 };
  sfx.hint();
  say(`Hint: something changed around the pulsing ring. (−50, ${game.hintsLeft} left)`, 3);
}

function completeLevel() {
  const parLeft = Math.max(0, Math.round(level().par - game.elapsed));
  game.lastBonus = parLeft * RULES.speedBonusPerSecond;
  game.levelScore += game.lastBonus;
  const flaws = game.mistakes + (RULES.hintsPerLevel - game.hintsLeft);
  game.lastStars = flaws === 0 && game.elapsed <= level().par ? 3 : flaws <= 3 ? 2 : 1;
  game.bankedScore += game.levelScore;
  game.levelScore = 0;
  game.stars[game.levelIndex] = Math.max(game.stars[game.levelIndex], game.lastStars);
  game.unlocked = Math.max(game.unlocked, Math.min(LEVELS.length, game.levelIndex + 2));
  if (totalScore() > game.best) game.best = totalScore();
  store.set('stars', game.stars); store.set('unlocked', game.unlocked); store.set('best', game.best);
  game.screen = game.levelIndex === LEVELS.length - 1 ? 'gameComplete' : 'levelComplete';
  sfx.win();
  syncDataset();
}

function syncDataset() {
  document.body.dataset.state = JSON.stringify({
    screen: game.screen, level: game.levelIndex + 1,
    found: game.found.size, of: level().diffs.length,
    score: totalScore(), mistakes: game.mistakes,
  });
}

/* -------------------------------------------------------------------- UI */
function button(x, y, w, h, label, action, opts = {}) {
  buttons.push({ x, y, w, h, label, action, disabled: !!opts.disabled });
  const hot = !opts.disabled && hover.x >= x && hover.x <= x + w && hover.y >= y && hover.y <= y + h;
  fillRR(ctx, x, y, w, h, h / 2, opts.disabled ? 'rgba(243,233,207,0.16)' : hot ? '#f2c96b' : GOLD);
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size ?? 17, opts.disabled ? 'rgba(243,233,207,0.55)' : '#3a2a10');
}

function drawBackdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#17402f'); g.addColorStop(1, '#0d2a20');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.strokeStyle = 'rgba(232,182,76,0.35)'; ctx.lineWidth = 2;
  rr(ctx, 10, 10, VIEW.w - 20, VIEW.h - 20, 16); ctx.stroke();
}

function drawHud() {
  text(ctx, level().place.toUpperCase(), 36, 34, 15, 'rgba(243,233,207,0.75)', 'left');
  text(ctx, level().name, 36, 62, 27, CREAM, 'left');
  // counter pill: the heart of the game — found / total, and how many remain
  const found = game.found.size, total = level().diffs.length, left = total - found;
  fillRR(ctx, 404, 18, 472, 58, 29, 'rgba(9,32,24,0.72)');
  ctx.strokeStyle = 'rgba(232,182,76,0.65)'; ctx.lineWidth = 2;
  rr(ctx, 404, 18, 472, 58, 29); ctx.stroke();
  text(ctx, `Found ${found} / ${total}`, 548, 42, 29, '#ffd970');
  text(ctx, left ? `${left} still hidden` : 'all found!', 700, 43, 20, CREAM);
  for (let i = 0; i < total; i++) {
    const x = 460 + i * 24;
    if (i < found) { circ(ctx, x, 65, 6.5, GOLD); text(ctx, '✓', x, 66, 10, '#3a2a10'); }
    else { ctx.beginPath(); ctx.arc(x, 65, 6.5, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(243,233,207,0.55)'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  text(ctx, `⏱ ${formatTime(game.elapsed)}`, 920, 36, 21, CREAM, 'left');
  text(ctx, `Score ${totalScore()}`, 920, 64, 21, '#ffd970', 'left');
  button(1052, 20, 96, 36, `Hint · ${game.hintsLeft}`, 'hint', { disabled: game.hintsLeft <= 0, size: 16 });
  button(1156, 20, 88, 36, game.screen === 'paused' ? 'Resume' : 'Pause', 'pause', { size: 16 });
  button(1052, 62, 96, 30, 'Restart', 'restart', { size: 14 });
  button(1156, 62, 88, 30, isMuted() ? 'Sound off' : 'Sound on', 'mute', { size: 14 });
}

function drawPanels(t) {
  const shake = t < game.shakeUntil ? Math.sin(t * 90) * 3 : 0;
  for (const side of [0, 1]) {
    const px = (side ? PANEL.rightX : PANEL.leftX) + shake;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    fillRR(ctx, px - 5, PANEL.y - 5, PANEL.w + 10, PANEL.h + 10, 16, '#0a2018');
    ctx.restore();
    ctx.save();
    rr(ctx, px, PANEL.y, PANEL.w, PANEL.h, 12); ctx.clip();
    ctx.drawImage(panelArt(game.levelIndex, side), px, PANEL.y, PANEL.w, PANEL.h);
    ctx.restore();
    ctx.strokeStyle = 'rgba(232,182,76,0.8)'; ctx.lineWidth = 2.5;
    rr(ctx, px, PANEL.y, PANEL.w, PANEL.h, 12); ctx.stroke();
    // picture label chip
    fillRR(ctx, px + 12, PANEL.y + 12, 118, 28, 14, 'rgba(9,32,24,0.78)');
    text(ctx, side ? 'PICTURE B' : 'PICTURE A', px + 71, PANEL.y + 27, 15, '#ffd970');
    drawMarkers(side, px, t);
  }
}

function drawMarkers(side, px, t) {
  for (const d of level().diffs) {
    if (!game.found.has(d.id)) continue;
    const age = t - (game.foundAt.get(d.id) ?? 0);
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.45 : 1;
    const r = 30 * pop;
    const x = px + d.x, y = PANEL.y + d.y;
    glow(ctx, x, y, r * 1.7, 'rgba(255,217,112,0.30)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(58,42,16,0.85)'; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd970'; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,243,196,0.75)'; ctx.lineWidth = 2; ctx.stroke();
    circ(ctx, x + r * 0.72, y - r * 0.72, 11, GOLD);
    text(ctx, '✓', x + r * 0.72, y - r * 0.72 + 1, 14, '#3a2a10');
  }
  if (game.hintPulse && t < game.hintPulse.until) {
    const d = game.hintPulse.diff;
    const phase = game.shotMode ? 0.45 : (t % 1);
    const x = px + d.x, y = PANEL.y + d.y;
    ctx.beginPath(); ctx.arc(x, y, 18 + phase * 44, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(127,196,189,${0.95 - phase * 0.8})`; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(127,196,189,0.9)'; ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const mark of game.wrongMarks) {
    if (mark.side !== side) continue;
    const age = t - mark.at;
    if (age > 0.9) continue;
    const a = 1 - age / 0.9, x = px + mark.x, y = PANEL.y + mark.y;
    line(ctx, x - 13, y - 13, x + 13, y + 13, `rgba(230,70,70,${a})`, 5);
    line(ctx, x + 13, y - 13, x - 13, y + 13, `rgba(230,70,70,${a})`, 5);
  }
}

function drawFooter(t) {
  // level progress pips
  for (let i = 0; i < LEVELS.length; i++) {
    const x = 52 + i * 44, y = 736;
    circ(ctx, x, y, 16, i === game.levelIndex ? GOLD : i < game.unlocked ? 'rgba(243,233,207,0.28)' : 'rgba(243,233,207,0.10)');
    text(ctx, i < game.unlocked ? String(i + 1) : '🔒', x, y + 1, 15, i === game.levelIndex ? '#3a2a10' : CREAM);
    if (game.stars[i]) star(ctx, x + 13, y - 13, 8, '#ffd970');
  }
  const message = t < game.messageUntil ? game.message : level().blurb;
  text(ctx, message, 640, 728, 20, '#ffe9b8');
  text(ctx, 'Click either picture · Arrows + Enter to guess by keyboard · Tab switches picture · H hint · P pause · R restart · 1–5 levels · M mute',
    640, 762, 15.5, 'rgba(243,233,207,0.72)');
  if (crosshair.visible && game.screen === 'playing') {
    const p = crosshair.viewPoint();
    ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, Math.PI * 2);
    ctx.strokeStyle = '#7fc4bd'; ctx.lineWidth = 3; ctx.stroke();
    line(ctx, p.x - 28, p.y, p.x - 10, p.y, '#7fc4bd', 3);
    line(ctx, p.x + 10, p.y, p.x + 28, p.y, '#7fc4bd', 3);
    line(ctx, p.x, p.y - 28, p.x, p.y - 10, '#7fc4bd', 3);
    line(ctx, p.x, p.y + 10, p.x, p.y + 28, '#7fc4bd', 3);
    circ(ctx, p.x, p.y, 3, '#7fc4bd');
  }
  // particles
  game.particles = game.particles.filter((p) => t - p.born < p.life);
  for (const p of game.particles) {
    const age = t - p.born;
    sparkle(ctx, p.x + p.vx * age, p.y + p.vy * age + 90 * age * age, p.r * (1 - age / p.life) + 1, p.color);
  }
}

function drawTitle(t) {
  // a slow drifting backdrop of the conservatory, dimmed behind the title
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.drawImage(panelArt(0, 0), 0, -60, VIEW.w, VIEW.w * (SCENE_H / SCENE_W));
  ctx.restore();
  ctx.fillStyle = 'rgba(10,32,24,0.55)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  sparkle(ctx, 196, 120 + Math.sin(t * 1.6) * 6, 13, '#ffd970');
  sparkle(ctx, 1090, 96 + Math.cos(t * 1.3) * 6, 10, '#ffd970');
  sparkle(ctx, 1006, 208 + Math.sin(t * 1.9) * 5, 8, '#fff3c4');
  text(ctx, "THE CLOCKMAKER'S", 640, 104, 30, '#ffd970');
  text(ctx, 'Conservatory', 640, 168, 86, CREAM);
  text(ctx, '—  S P O T   T H E   D I F F E R E N C E  —', 640, 226, 24, '#7fc4bd');
  text(ctx, 'Five illustrated places, seven sneaky changes in each. Click a difference in either picture to ring it in gold.',
    640, 266, 20, 'rgba(243,233,207,0.92)');
  // level cards with real scene previews
  LEVELS.forEach((lv, i) => {
    const x = 52 + i * 242, y = 308, w = 224, h = 252;
    const locked = i >= game.unlocked;
    const hot = hover.x >= x && hover.x <= x + w && hover.y >= y && hover.y <= y + h;
    fillRR(ctx, x, y, w, h, 16, locked ? 'rgba(20,44,36,0.9)' : hot ? 'rgba(38,84,66,0.95)' : 'rgba(24,58,46,0.95)');
    ctx.strokeStyle = hot && !locked ? GOLD : 'rgba(232,182,76,0.45)'; ctx.lineWidth = 2.5;
    rr(ctx, x, y, w, h, 16); ctx.stroke();
    ctx.save();
    rr(ctx, x + 10, y + 10, w - 20, 150, 10); ctx.clip();
    ctx.globalAlpha = locked ? 0.35 : 1;
    ctx.drawImage(panelArt(i, 0), x + 10, y + 10, w - 20, (w - 20) * (SCENE_H / SCENE_W));
    ctx.restore();
    if (locked) text(ctx, '🔒', x + w / 2, y + 84, 40, CREAM);
    text(ctx, `Level ${i + 1}`, x + w / 2, y + 182, 15, '#7fc4bd');
    text(ctx, lv.name, x + w / 2, y + 206, 20, CREAM);
    for (let s = 0; s < 3; s++) star(ctx, x + w / 2 - 26 + s * 26, y + 234, 11, s < game.stars[i] ? '#ffd970' : 'rgba(243,233,207,0.25)');
    buttons.push({ x, y, w, h, label: lv.name, action: `card:${i}`, disabled: locked });
  });
  button(520, 592, 240, 58, '▶  Play', 'play', { size: 26 });
  text(ctx, game.best ? `Best score ${game.best}` : 'No score yet — the cat is waiting.',
    640, 682, 18, 'rgba(243,233,207,0.85)');
  text(ctx, 'Mouse or keyboard: arrows move the crosshair, Enter guesses, Tab switches picture, H hint, P pause.',
    640, 722, 16.5, 'rgba(243,233,207,0.72)');
  text(ctx, 'Runs fully offline — every scene is painted by code, every sound synthesized.',
    640, 750, 15, 'rgba(243,233,207,0.55)');
}

function drawOverlayCard(title, lines) {
  ctx.fillStyle = 'rgba(8,26,20,0.62)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  fillRR(ctx, 390, 196, 500, 408, 24, '#17402f');
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; rr(ctx, 390, 196, 500, 408, 24); ctx.stroke();
  let titleSize = 40;
  ctx.font = `bold ${titleSize}px Georgia, 'Times New Roman', serif`;
  while (ctx.measureText(title).width > 452 && titleSize > 22) {
    titleSize -= 2;
    ctx.font = `bold ${titleSize}px Georgia, 'Times New Roman', serif`;
  }
  text(ctx, title, 640, 258, titleSize, CREAM);
  lines.forEach((ln, i) => text(ctx, ln, 640, 316 + i * 36, 21, 'rgba(243,233,207,0.92)'));
}

function drawLevelComplete() {
  drawPanels(now()); drawHud(); drawFooter(now());
  drawOverlayCard(`${level().name} — complete!`, [
    `Time ${formatTime(game.elapsed)}   ·   Mistakes ${game.mistakes}   ·   Hints used ${RULES.hintsPerLevel - game.hintsLeft}`,
    `Speed bonus +${game.lastBonus}`,
    `Total score ${totalScore()}${game.best === totalScore() ? '  (best!)' : ''}`,
  ]);
  for (let s = 0; s < 3; s++) {
    const x = 640 - 64 + s * 64, y = 452;
    if (s < game.lastStars) { glow(ctx, x, y, 44, 'rgba(255,217,112,0.4)'); star(ctx, x, y, 30, '#ffd970'); }
    else star(ctx, x, y, 30, 'rgba(243,233,207,0.22)');
  }
  button(452, 508, 180, 52, 'Next level ▶', 'next', { size: 20 });
  button(652, 508, 180, 52, 'Menu', 'menu', { size: 20 });
}

function drawGameComplete() {
  drawPanels(now()); drawHud(); drawFooter(now());
  const totalStars = game.stars.reduce((a, b) => a + b, 0);
  drawOverlayCard('The whole tour, solved!', [
    'Conservatory, bakery, harbour, library, festival —',
    'every last difference found. The cat approves.',
    `Final score ${totalScore()}   ·   Stars ${totalStars} / 15`,
    `Best score ${game.best}`,
  ]);
  for (let s = 0; s < 5; s++) star(ctx, 640 - 104 + s * 52, 452, 22, '#ffd970');
  button(452, 508, 180, 52, 'Play again', 'play', { size: 20 });
  button(652, 508, 180, 52, 'Menu', 'menu', { size: 20 });
}

function drawPaused() {
  drawPanels(now()); drawHud(); drawFooter(now());
  drawOverlayCard('Paused', [
    `${level().name} — ${game.found.size} of 7 found, ${7 - game.found.size} still hidden.`,
    'Take a breath. The pictures are not going anywhere.',
  ]);
  button(452, 470, 180, 52, 'Resume', 'pause', { size: 20 });
  button(652, 470, 180, 52, 'Menu', 'menu', { size: 20 });
}

/* ---------------------------------------------------------------- actions */
function doAction(action) {
  if (!action) return;
  if (action.startsWith('card:')) {
    const i = Number(action.slice(5));
    if (i < game.unlocked) { sfx.click(); startLevel(i); }
    return;
  }
  switch (action) {
    case 'play': sfx.click(); startLevel(game.screen === 'gameComplete' ? 0 : Math.min(game.unlocked - 1, LEVELS.length - 1)); break;
    case 'next': sfx.unlock(); startLevel(Math.min(game.levelIndex + 1, LEVELS.length - 1), { keepBanked: true }); break;
    case 'menu': sfx.click(); game.screen = 'title'; break;
    case 'hint': useHint(); break;
    case 'pause':
      if (game.screen === 'playing') game.screen = 'paused';
      else if (game.screen === 'paused') game.screen = 'playing';
      sfx.click(); break;
    case 'restart': if (game.screen !== 'title') { sfx.click(); startLevel(game.levelIndex, { keepBanked: true }); } break;
    case 'mute':
      setMuted(!isMuted()); store.set('muted', isMuted());
      say(isMuted() ? 'Sound off.' : 'Sound on.', 1.6); break;
  }
  syncDataset();
}

attachInput(canvas, {
  onPointer(x, y) {
    const hit = [...buttons].reverse().find(
      (b) => !b.disabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h,
    );
    if (hit) { doAction(hit.action); return; }
    const panel = panelAt(x, y);
    if (panel && game.screen === 'playing') guess(panel.side, panel.x, panel.y);
  },
  onHover(x, y) { hover = { x, y }; },
  onKey(action) {
    if (action.startsWith('move:')) {
      const [dx, dy] = action.slice(5).split(',').map(Number);
      crosshair.move(dx, dy);
    } else if (action === 'switch') crosshair.switchSide();
    else if (action === 'guess') {
      if (game.screen === 'playing') guess(crosshair.side, crosshair.x, crosshair.y);
      else doAction('play');
    } else if (action.startsWith('level:')) {
      const i = Number(action.slice(6)) - 1;
      if (i < game.unlocked) startLevel(i, { keepBanked: game.screen !== 'title' });
    } else doAction(action === 'menu' ? 'menu' : action);
  },
});

/* ------------------------------------------------------------ demo states */
// #shot=… puts the game into a composed, deterministic state so the maker
// can photograph real renders (title, mid-game, hint pulse) for screenshots/.
// #autotest clicks every difference of level 1 through the real guess path
// and leaves the result in document.body.dataset for headless verification.
function applyHashState() {
  const hash = location.hash.replace('#', '');
  if (hash === 'autotest') {
    game.shotMode = true;
    startLevel(0);
    guess(0, 10, 580);                       // one deliberate wrong guess
    for (const d of LEVELS[0].diffs) guess(1, d.x, d.y);
    syncDataset();
    return;
  }
  if (!hash.startsWith('shot=')) return;
  game.shotMode = true;
  const shot = hash.slice(5);
  game.unlocked = 5;
  game.stars = [3, 2, 3, 0, 0];
  game.best = 2450;
  const stage = (index, foundIds, elapsed, score, hintsLeft, message) => {
    startLevel(index);
    game.elapsed = elapsed;
    game.levelScore = score;
    game.hintsLeft = hintsLeft;
    for (const id of foundIds) { game.found.add(id); game.foundAt.set(id, now() - 10); }
    say(message, 600);
    syncDataset();
  };
  if (shot === 'title') game.screen = 'title';
  else if (shot === 'play1') stage(0, ['clock', 'tulips', 'bow'], 84, 275, 3, "Found: the cat's bow is a different colour. 4 to go.");
  else if (shot === 'play3') {
    stage(2, ['stripe', 'sail'], 132, 175, 2, 'Hint: something changed around the pulsing ring. (−50, 2 left)');
    game.hintPulse = { diff: LEVELS[2].diffs.find((d) => d.id === 'gull'), until: now() + 600 };
  } else if (shot === 'play4') stage(3, ['spine', 'owl', 'rug', 'shade'], 171, 375, 3, 'Found: the reading lamp shade changed colour. 3 to go.');
  else if (shot === 'play2') stage(1, ['menu', 'cherry'], 96, 200, 3, 'Found: a cupcake lost its cherry. 5 to go.');
  else if (shot === 'play5') stage(4, ['banner', 'fruit', 'drum'], 143, 275, 2, 'Found: the festival drum changed its pattern. 4 to go.');
  else if (shot === 'win') {
    stage(0, LEVELS[0].diffs.map((d) => d.id), 118, 0, 3, '');
    game.bankedScore = 764; game.lastBonus = 64; game.lastStars = 3;
    game.screen = 'levelComplete';
  }
}

/* -------------------------------------------------------------------- loop */
let lastFrame = now();
function frame() {
  const t = now();
  const dt = Math.min(0.1, t - lastFrame);
  lastFrame = t;
  if (game.screen === 'playing' && !game.shotMode) game.elapsed += dt;
  buttons = [];
  drawBackdrop();
  if (game.screen === 'title') drawTitle(t);
  else if (game.screen === 'paused') drawPaused();
  else if (game.screen === 'levelComplete') drawLevelComplete();
  else if (game.screen === 'gameComplete') drawGameComplete();
  else { drawPanels(t); drawHud(); drawFooter(t); }
  requestAnimationFrame(frame);
}

applyHashState();
syncDataset();
canvas.focus();
requestAnimationFrame(frame);
