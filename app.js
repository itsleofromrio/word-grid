'use strict';

// ---------- Dictionary ----------
let trie = null;      // { c: {letter: node}, w: true }
let dictReady = false;

function buildTrie(text) {
  const root = { c: {} };
  for (const word of text.split('\n')) {
    if (!word) continue;
    let n = root;
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      n = n.c[ch] || (n.c[ch] = { c: {} });
    }
    n.w = true;
  }
  return root;
}

function isWord(w) {
  let n = trie;
  for (const ch of w) { n = n.c[ch]; if (!n) return false; }
  return !!n.w;
}

fetch('words.txt').then(r => r.text()).then(t => {
  trie = buildTrie(t);
  dictReady = true;
  const b = $('#btn-play');
  b.disabled = false; b.textContent = 'Play';
});

// ---------- Board generation ----------
// Letter weights tuned for English word density. "Q" always renders as "Qu".
const WEIGHTS = {
  E: 12, A: 9, I: 8, O: 8, N: 6, R: 6, T: 6, S: 5, L: 4, U: 4, D: 4,
  G: 3, C: 3, M: 2, P: 2, B: 2, H: 2, F: 2, Y: 2, W: 2, V: 1.5, K: 1,
  J: 0.5, X: 0.5, Q: 0.5, Z: 0.5,
};
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
const RARE = new Set(['J', 'X', 'Q', 'Z', 'K', 'V']);
const BAG = Object.entries(WEIGHTS);
const BAG_TOTAL = BAG.reduce((s, [, w]) => s + w, 0);

function drawLetter() {
  let r = Math.random() * BAG_TOTAL;
  for (const [l, w] of BAG) { r -= w; if (r <= 0) return l; }
  return 'E';
}

function randomGrid(size) {
  const n = size * size;
  for (;;) {
    const cells = [], counts = {};
    let vowels = 0, rare = 0, ok = true;
    for (let i = 0; i < n; i++) {
      const l = drawLetter();
      counts[l] = (counts[l] || 0) + 1;
      if (VOWELS.has(l)) vowels++;
      if (RARE.has(l)) rare++;
      cells.push(l);
    }
    for (const [l, c] of Object.entries(counts)) {
      if (c > (RARE.has(l) ? 1 : size === 4 ? 3 : 4)) ok = false;
    }
    if (vowels < n * 0.28 || vowels > n * 0.5) ok = false;
    if (rare > (size === 4 ? 2 : 3)) ok = false;
    if (ok) return cells;
  }
}

// Map a cell's letter to the string it contributes to a word.
const tileStr = l => (l === 'Q' ? 'qu' : l.toLowerCase());

function neighbors(i, size) {
  const r = Math.floor(i / size), c = i % size, out = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const rr = r + dr, cc = c + dc;
    if (rr >= 0 && cc >= 0 && rr < size && cc < size) out.push(rr * size + cc);
  }
  return out;
}

function solve(cells, size, minLen) {
  const found = new Set();
  const used = new Array(cells.length).fill(false);
  const nb = cells.map((_, i) => neighbors(i, size));
  function dfs(i, node, word) {
    const s = tileStr(cells[i]);
    for (const ch of s) { node = node.c[ch]; if (!node) return; }
    word += s;
    if (node.w && word.length >= minLen) found.add(word);
    used[i] = true;
    for (const j of nb[i]) if (!used[j]) dfs(j, node, word);
    used[i] = false;
  }
  for (let i = 0; i < cells.length; i++) dfs(i, trie, '');
  return found;
}

function generateBoard(size, minLen) {
  const minWords = size === 4 ? 45 : 120;
  let best = null;
  for (let tries = 0; tries < 40; tries++) {
    const cells = randomGrid(size);
    const words = solve(cells, size, minLen);
    if (!best || words.size > best.words.size) best = { cells, words };
    if (words.size >= minWords) break;
  }
  return best;
}

// ---------- Scoring ----------
function points(word) {
  const n = word.length;
  if (n <= 4) return 1;
  if (n === 5) return 2;
  if (n === 6) return 3;
  if (n === 7) return 5;
  return 11;
}

// ---------- Persistence ----------
const STORE = 'wordgrid.v1';
function loadData() {
  try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; }
}
function saveData(d) { localStorage.setItem(STORE, JSON.stringify(d)); }
const data = Object.assign({ settings: { size: 4, time: 180, min: 3 }, games: [] }, loadData());

// ---------- UI helpers ----------
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
function show(id) {
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

// ---------- Game state ----------
let G = null; // current game

function startGame() {
  const s = data.settings;
  const { cells, words } = generateBoard(s.size, s.min);
  G = {
    size: s.size, min: s.min, time: s.time,
    cells, all: words, found: [], score: 0,
    remaining: s.time, lastTick: performance.now(), over: false,
  };
  renderBoard();
  $('#found').innerHTML = '';
  $('#score').textContent = '0';
  $('#count').textContent = '0';
  $('#total').textContent = words.size;
  $('#timer').textContent = s.time ? fmtTime(s.time) : '∞';
  $('#timer').classList.remove('low');
  setCurrent('', '');
  show('game');
  requestAnimationFrame(tick);
}

function tick(now) {
  if (!G || G.over) return;
  if (G.time) {
    if (!document.hidden) G.remaining -= (now - G.lastTick) / 1000;
    G.lastTick = now;
    $('#timer').textContent = fmtTime(G.remaining);
    $('#timer').classList.toggle('low', G.remaining <= 15);
    if (G.remaining <= 0) return endGame();
  }
  requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange', () => { if (G) G.lastTick = performance.now(); });

function renderBoard() {
  const board = $('#board');
  board.style.gridTemplateColumns = `repeat(${G.size}, 1fr)`;
  board.innerHTML = '';
  const fontSize = G.size === 4 ? 'min(13vw, 64px)' : 'min(10vw, 50px)';
  G.cells.forEach((l, i) => {
    const t = document.createElement('div');
    t.className = 'tile' + ('MWNZ'.includes(l) ? ' u' : '');
    t.dataset.i = i;
    t.style.fontSize = fontSize;
    t.innerHTML = `<span>${l === 'Q' ? 'Qu' : l}</span>`;
    board.appendChild(t);
  });
}

function rotateBoard() {
  const n = G.size, out = new Array(n * n);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    out[c * n + (n - 1 - r)] = G.cells[r * n + c];
  }
  G.cells = out;
  renderBoard();
}

// ---------- Input (drag to trace) ----------
let path = [];
let dragging = false;

function cellAt(x, y) {
  const rect = $('#board').getBoundingClientRect();
  const n = G.size;
  const cw = rect.width / n, ch = rect.height / n;
  const c = Math.floor((x - rect.left) / cw), r = Math.floor((y - rect.top) / ch);
  if (c < 0 || r < 0 || c >= n || r >= n) return -1;
  // Only register when near the tile center so diagonal swipes don't clip corners.
  const cx = rect.left + (c + 0.5) * cw, cy = rect.top + (r + 0.5) * ch;
  const d = Math.hypot(x - cx, y - cy);
  return d <= cw * 0.42 ? r * n + c : -1;
}

function wordFromPath() { return path.map(i => tileStr(G.cells[i])).join(''); }

function updateSelection() {
  $$('#board .tile').forEach(t => t.classList.toggle('sel', path.includes(+t.dataset.i)));
  const rect = $('#board-wrap').getBoundingClientRect();
  const n = G.size;
  const pts = path.map(i => {
    const r = Math.floor(i / n), c = i % n;
    return `${((c + 0.5) / n) * rect.width},${((r + 0.5) / n) * rect.height}`;
  }).join(' ');
  $('#trail').innerHTML = path.length > 1 ? `<polyline points="${pts}"/>` : '';
  setCurrent(wordFromPath(), '');
}

function extend(i) {
  if (i < 0) return;
  const last = path[path.length - 1];
  if (path.length >= 2 && i === path[path.length - 2]) { // backtrack
    path.pop(); updateSelection(); return;
  }
  if (path.includes(i)) return;
  if (path.length && !neighbors(last, G.size).includes(i)) return;
  path.push(i);
  updateSelection();
}

let flashTimer = null;
function setCurrent(text, cls) {
  const el = $('#current');
  clearTimeout(flashTimer);
  el.className = 'current ' + cls;
  el.innerHTML = text || '&nbsp;';
  if (cls) flashTimer = setTimeout(() => { el.className = 'current'; el.innerHTML = '&nbsp;'; }, 700);
}

function submit() {
  const w = wordFromPath();
  path = [];
  updateSelection();
  if (w.length < 2) return setCurrent('', '');
  if (w.length < G.min) return setCurrent(w, 'bad');
  if (G.found.includes(w)) return setCurrent(w, 'dup');
  if (!isWord(w)) return setCurrent(w, 'bad');
  G.found.push(w);
  const p = points(w);
  G.score += p;
  setCurrent(`${w} +${p}`, 'good');
  $('#score').textContent = G.score;
  $('#count').textContent = G.found.length;
  const chip = document.createElement('span');
  chip.className = 'chip new';
  chip.textContent = w;
  $('#found').prepend(chip);
}

const wrap = $('#board-wrap');
wrap.addEventListener('pointerdown', e => {
  if (!G || G.over) return;
  dragging = true; path = [];
  wrap.setPointerCapture(e.pointerId);
  extend(cellAt(e.clientX, e.clientY));
});
wrap.addEventListener('pointermove', e => {
  if (!dragging) return;
  // Sample coalesced events so fast swipes don't skip tiles.
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const ev of (evs.length ? evs : [e])) extend(cellAt(ev.clientX, ev.clientY));
});
const finish = () => { if (dragging) { dragging = false; submit(); } };
wrap.addEventListener('pointerup', finish);
wrap.addEventListener('pointercancel', finish);
document.addEventListener('touchmove', e => { if (dragging) e.preventDefault(); }, { passive: false });

// ---------- End of round ----------
function endGame() {
  if (!G || G.over) return;
  G.over = true;
  dragging = false; path = [];
  const all = [...G.all].sort((a, b) => b.length - a.length || a.localeCompare(b));
  const maxScore = all.reduce((s, w) => s + points(w), 0);
  const pct = all.length ? Math.round((G.found.length / all.length) * 100) : 0;

  const prevBest = Math.max(0, ...data.games.filter(g => g.size === G.size && g.time === G.time).map(g => g.score));
  data.games.push({
    date: Date.now(), size: G.size, time: G.time, min: G.min,
    score: G.score, found: G.found.length, total: all.length, maxScore,
    longest: G.found.reduce((a, w) => (w.length > a.length ? w : a), ''),
  });
  saveData(data);

  $('#summary').innerHTML = `
    <div><b class="${G.score > prevBest ? 'best' : ''}">${G.score}</b><small>${G.score > prevBest && prevBest > 0 ? 'New best!' : `of ${maxScore} pts`}</small></div>
    <div><b>${G.found.length}</b><small>of ${all.length} words</small></div>
    <div><b>${pct}%</b><small>found</small></div>`;
  G.allSorted = all;
  showTab('mine');
  show('results');
}

function showTab(tab) {
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  const mine = new Set(G.found);
  const list = tab === 'mine'
    ? [...G.found].sort((a, b) => b.length - a.length || a.localeCompare(b))
    : G.allSorted.filter(w => !mine.has(w));
  $('#result-list').innerHTML = list.length
    ? list.map(w => `<div class="row"><a href="https://www.merriam-webster.com/dictionary/${w}" target="_blank" rel="noopener">${w}</a><small>+${points(w)}</small></div>`).join('')
    : `<div class="row"><small>${tab === 'mine' ? 'No words found' : 'You found everything!'}</small></div>`;
}

// ---------- Home / stats ----------
function renderStats() {
  const gs = data.games;
  if (!gs.length) { $('#stats').innerHTML = ''; return; }
  const s = data.settings;
  const same = gs.filter(g => g.size === s.size && g.time === s.time);
  const best = same.length ? Math.max(...same.map(g => g.score)) : 0;
  const recent = gs.slice(-10);
  const avgPct = Math.round(recent.reduce((a, g) => a + (g.total ? g.found / g.total : 0), 0) / recent.length * 100);
  $('#stats').innerHTML = `
    <div><b>${gs.length}</b><small>games</small></div>
    <div><b>${best}</b><small>best (${s.size}×${s.size})</small></div>
    <div><b>${avgPct}%</b><small>avg found (last 10)</small></div>`;
}

function bindSetting(sel, key) {
  const el = $(sel);
  el.value = data.settings[key];
  el.addEventListener('change', () => { data.settings[key] = +el.value; saveData(data); renderStats(); });
}
bindSetting('#opt-size', 'size');
bindSetting('#opt-time', 'time');
bindSetting('#opt-min', 'min');

$('#btn-play').addEventListener('click', () => dictReady && startGame());
$('#btn-again').addEventListener('click', startGame);
$('#btn-home').addEventListener('click', () => { renderStats(); show('home'); });
$('#btn-end').addEventListener('click', endGame);
$('#btn-quit').addEventListener('click', () => { G.over = true; G = null; renderStats(); show('home'); });
$('#btn-rotate').addEventListener('click', rotateBoard);
$$('.tab').forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));
renderStats();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
