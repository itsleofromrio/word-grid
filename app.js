'use strict';

// ---------- Languages ----------
// Word lists are plain a–z (accents, ç and ñ folded to plain letters), one word per
// line, sorted bytewise. A Q tile always reads "Qu", so lists drop q-without-u words.
const LANGS = {
  en: {
    name: 'English', flag: 'EN', file: 'words-en.txt',
    define: w => `https://www.merriam-webster.com/dictionary/${w}`,
    weights: {
      E: 12, A: 9, I: 8, O: 8, N: 6, R: 6, T: 6, S: 5, L: 4, U: 4, D: 4,
      G: 3, C: 3, M: 2, P: 2, B: 2, H: 2, F: 2, Y: 2, W: 2, V: 1.5, K: 1,
      J: 0.5, X: 0.5, Q: 0.5, Z: 0.5,
    },
  },
  pt: {
    name: 'Português', flag: 'PT', file: 'words-pt.txt',
    define: w => `https://www.dicio.com.br/${w}/`,
    weights: {
      E: 13, A: 13, O: 10.5, S: 7.5, R: 7, I: 7, N: 5, T: 5, M: 4.5, C: 4.5,
      D: 4, U: 3.5, L: 3.5, P: 2.8, V: 1.8, G: 1.4, H: 1.3, B: 1.3, F: 1.2,
      Q: 0.7, Z: 0.5, J: 0.4, X: 0.4,
    },
  },
  es: {
    name: 'Español', flag: 'ES', file: 'words-es.txt',
    define: w => `https://dle.rae.es/${w}`,
    weights: {
      E: 13, A: 12.5, O: 9.5, S: 7.5, R: 7, I: 7, N: 6.5, T: 5, L: 4.7, C: 4.5,
      D: 4.2, U: 3.5, M: 3.2, P: 2.7, B: 1.5, G: 1.3, V: 1.1, H: 1, Y: 0.8,
      F: 0.8, Q: 0.7, J: 0.6, Z: 0.6, X: 0.2,
    },
  },
};
const LANG_ORDER = ['en', 'pt', 'es'];

// ---------- Dictionary ----------
// A whole word list kept as raw bytes plus line offsets: compact enough for
// millions of words on a phone. Lookups binary-search a range of words that
// share the current prefix, narrowing it one letter at a time.
class Dict {
  constructor(buf) {
    let bytes = new Uint8Array(buf);
    if (bytes.length && bytes[bytes.length - 1] !== 10) {
      const b = new Uint8Array(bytes.length + 1); b.set(bytes); b[bytes.length] = 10; bytes = b;
    }
    let n = 0;
    for (let i = 0; i < bytes.length; i++) if (bytes[i] === 10) n++;
    const off = new Uint32Array(n + 1);
    let k = 1;
    for (let i = 0; i < bytes.length; i++) if (bytes[i] === 10) off[k++] = i + 1;
    this.bytes = bytes; this.off = off; this.size = n;
  }
  len(i) { return this.off[i + 1] - this.off[i] - 1; }
  // Char code at position k of word i, or -1 if the word is shorter.
  at(i, k) { return k < this.len(i) ? this.bytes[this.off[i] + k] : -1; }
  // Words in [lo, hi) all share a k-letter prefix and are sorted, so the ones
  // whose next letter is c form one contiguous block.
  narrow(lo, hi, k, c) {
    let a = lo, b = hi;
    while (a < b) { const m = (a + b) >> 1; if (this.at(m, k) < c) a = m + 1; else b = m; }
    const start = a; b = hi;
    while (a < b) { const m = (a + b) >> 1; if (this.at(m, k) <= c) a = m + 1; else b = m; }
    return [start, a];
  }
  has(word) {
    let lo = 0, hi = this.size;
    for (let k = 0; k < word.length && lo < hi; k++) [lo, hi] = this.narrow(lo, hi, k, word.charCodeAt(k));
    return lo < hi && this.len(lo) === word.length;
  }
}

const dicts = {};    // lang -> Dict
const loading = {};  // lang -> Promise<Dict>

function loadLang(l) {
  if (!loading[l]) {
    loading[l] = fetch(LANGS[l].file)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(buf => (dicts[l] = new Dict(buf)))
      .catch(e => { delete loading[l]; throw e; });
  }
  return loading[l];
}

// ---------- Board generation ----------
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
const RARE = new Set(['J', 'X', 'Q', 'Z', 'K', 'V', 'W', 'Y']);

// Mixed-language boards average each language's letter mix.
function letterBag(langs) {
  const mix = {};
  for (const l of langs) {
    const w = LANGS[l].weights, tot = Object.values(w).reduce((a, b) => a + b, 0);
    for (const [ch, v] of Object.entries(w)) mix[ch] = (mix[ch] || 0) + v / tot / langs.length;
  }
  const bag = Object.entries(mix);
  return { bag, total: bag.reduce((s, [, v]) => s + v, 0) };
}

function drawLetter({ bag, total }) {
  let r = Math.random() * total;
  for (const [l, w] of bag) { r -= w; if (r <= 0) return l; }
  return 'E';
}

function randomGrid(size, bag) {
  const n = size * size;
  for (;;) {
    const cells = [], counts = {};
    let vowels = 0, rare = 0, ok = true;
    for (let i = 0; i < n; i++) {
      const l = drawLetter(bag);
      counts[l] = (counts[l] || 0) + 1;
      if (VOWELS.has(l)) vowels++;
      if (RARE.has(l)) rare++;
      cells.push(l);
    }
    for (const [l, c] of Object.entries(counts)) {
      if (c > (RARE.has(l) ? 1 : size === 4 ? 3 : 4)) ok = false;
    }
    if (vowels < n * 0.28 || vowels > n * 0.55) ok = false;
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

// Every traceable word, as word -> array of languages it's valid in.
// Exhaustive: it only abandons a path once no word in any chosen language
// starts with those letters.
function solve(cells, size, minLen, langs) {
  const ds = langs.map(l => dicts[l]);
  const found = new Map();
  const used = new Array(cells.length).fill(false);
  const nb = cells.map((_, i) => neighbors(i, size));
  function dfs(i, ranges, word) {
    const s = tileStr(cells[i]);
    let next = ranges;
    for (const ch of s) {
      const k = word.length + (ch === s[0] ? 0 : 1);
      const code = ch.charCodeAt(0);
      next = next.map((r, j) => (r && r[0] < r[1] ? ds[j].narrow(r[0], r[1], k, code) : null));
    }
    if (!next.some(r => r && r[0] < r[1])) return;
    word += s;
    if (word.length >= minLen) {
      const ok = langs.filter((_, j) => next[j] && next[j][0] < next[j][1] && ds[j].len(next[j][0]) === word.length);
      if (ok.length) found.set(word, ok);
    }
    used[i] = true;
    for (const j of nb[i]) if (!used[j]) dfs(j, next, word);
    used[i] = false;
  }
  const start = ds.map(d => [0, d.size]);
  for (let i = 0; i < cells.length; i++) dfs(i, start, '');
  return found;
}

function generateBoard(size, minLen, langs) {
  const minWords = size === 4 ? 45 : 120;
  const bag = letterBag(langs);
  let best = null;
  for (let tries = 0; tries < 40; tries++) {
    const cells = randomGrid(size, bag);
    const words = solve(cells, size, minLen, langs);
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
function saveData(d) { try { localStorage.setItem(STORE, JSON.stringify(d)); } catch {} }
const data = Object.assign({ games: [], attempts: {} }, loadData());
data.settings = Object.assign({ size: 4, time: 180, min: 3, langs: ['en'] }, data.settings);
const langKey = ls => (ls && ls.length ? ls : ['en']).join('+');

// ---------- Attempt log ----------
// Every word traced on this device and what the game did with it, so the word
// lists can be reviewed later (tools/check_attempts.py reads the export).
// Keyed by "word|languages in play":
//   { ok: accepted, bad: refused (not in the list), dup: already found this
//     round, short: under the minimum length, t: last time }.
const ATTEMPT_LIMIT = 5000;
const OUTCOMES = ['ok', 'bad', 'dup', 'short'];
if (data.rejects) { // logs from before accepted words were recorded
  for (const [k, r] of Object.entries(data.rejects)) data.attempts[k] = { bad: r.n, t: r.t };
  delete data.rejects;
}
function logAttempt(word, langs, outcome) {
  const key = `${word}|${langKey(langs)}`;
  const r = data.attempts[key] || (data.attempts[key] = {});
  r[outcome] = (r[outcome] || 0) + 1; r.t = Date.now();
  const keys = Object.keys(data.attempts);
  if (keys.length > ATTEMPT_LIMIT) { // drop the oldest fifth
    keys.sort((a, b) => data.attempts[a].t - data.attempts[b].t)
      .slice(0, ATTEMPT_LIMIT / 5).forEach(k => delete data.attempts[k]);
  }
  saveData(data);
}
function attemptRows() {
  return Object.entries(data.attempts).map(([key, r]) => {
    const [word, langs] = key.split('|');
    return { word, langs, ok: r.ok || 0, bad: r.bad || 0, dup: r.dup || 0, short: r.short || 0, t: r.t };
  });
}
function attemptExport() {
  const day = t => new Date(t).toISOString().slice(0, 10);
  const rows = attemptRows().sort((a, b) => b.bad - a.bad || b.ok - a.ok || a.word.localeCompare(b.word));
  return [`Word Grid attempts, exported ${day(Date.now())}`, 'word\tlanguages\taccepted\trejected\trepeated\ttoo_short\tlast']
    .concat(rows.map(r => `${r.word}\t${r.langs}\t${r.ok}\t${r.bad}\t${r.dup}\t${r.short}\t${day(r.t)}`)).join('\n');
}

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
const tags = ls => (G && G.langs.length > 1 ? ls.map(l => `<i class="tag">${LANGS[l].flag}</i>`).join('') : '');

// ---------- Game state ----------
let G = null; // current game

function startGame() {
  const s = data.settings;
  const langs = LANG_ORDER.filter(l => s.langs.includes(l));
  const { cells, words } = generateBoard(s.size, s.min, langs);
  G = {
    size: s.size, min: s.min, time: s.time, langs,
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
  if (w.length < G.min) { logAttempt(w, G.langs, 'short'); return setCurrent(w, 'bad'); }
  if (G.found.includes(w)) { logAttempt(w, G.langs, 'dup'); return setCurrent(w, 'dup'); }
  // Every traceable word is already in G.all, so membership there is the check.
  const ls = G.all.get(w);
  if (!ls) { logAttempt(w, G.langs, 'bad'); return setCurrent(w, 'bad'); }
  logAttempt(w, G.langs, 'ok');
  G.found.push(w);
  const p = points(w);
  G.score += p;
  setCurrent(`${w} +${p}`, 'good');
  $('#score').textContent = G.score;
  $('#count').textContent = G.found.length;
  const chip = document.createElement('span');
  chip.className = 'chip new';
  chip.innerHTML = w + tags(ls);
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
  const all = [...G.all.keys()].sort((a, b) => b.length - a.length || a.localeCompare(b));
  const maxScore = all.reduce((s, w) => s + points(w), 0);
  const pct = all.length ? Math.round((G.found.length / all.length) * 100) : 0;

  const key = langKey(G.langs);
  const prevBest = Math.max(0, ...data.games
    .filter(g => g.size === G.size && g.time === G.time && langKey(g.langs) === key).map(g => g.score));
  data.games.push({
    date: Date.now(), size: G.size, time: G.time, min: G.min, langs: G.langs,
    score: G.score, found: G.found.length, total: all.length, maxScore,
    longest: G.found.reduce((a, w) => (w.length > a.length ? w : a), ''),
  });
  saveData(data);

  $('#summary').innerHTML = `
    <div><b class="${G.score > prevBest ? 'best' : ''}">${G.score}</b><small>${G.score > prevBest && prevBest > 0 ? 'New best!' : `of ${maxScore} pts`}</small></div>
    <div><b>${G.found.length}</b><small>of ${all.length} words</small></div>
    <div><b>${pct}%</b><small>found</small></div>`;
  G.allSorted = all;

  const filter = $('#res-lang');
  filter.hidden = G.langs.length < 2;
  filter.innerHTML = '<option value="">All languages</option>' +
    G.langs.map(l => `<option value="${l}">${LANGS[l].name}</option>`).join('');
  showTab('mine');
  show('results');
}

let curTab = 'mine';
function showTab(tab) {
  curTab = tab;
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  const mine = new Set(G.found);
  const lf = $('#res-lang').value;
  let list = tab === 'mine'
    ? [...G.found].sort((a, b) => b.length - a.length || a.localeCompare(b))
    : G.allSorted.filter(w => !mine.has(w));
  if (lf) list = list.filter(w => G.all.get(w).includes(lf));
  $('#result-list').innerHTML = list.length
    ? list.map(w => {
        const ls = G.all.get(w);
        const href = LANGS[lf || ls[0]].define(w);
        return `<div class="row"><a href="${href}" target="_blank" rel="noopener">${w}${tags(ls)}</a><small>+${points(w)}</small></div>`;
      }).join('')
    : `<div class="row"><small>${tab === 'mine' ? 'No words found' : 'You found everything!'}</small></div>`;
}
$('#res-lang').addEventListener('change', () => showTab(curTab));

// ---------- Home / stats ----------
function renderStats() {
  const gs = data.games;
  if (!gs.length) { $('#stats').innerHTML = ''; return; }
  const s = data.settings;
  const key = langKey(s.langs);
  const same = gs.filter(g => g.size === s.size && g.time === s.time && langKey(g.langs) === key);
  const best = same.length ? Math.max(...same.map(g => g.score)) : 0;
  const recent = gs.slice(-10);
  const avgPct = Math.round(recent.reduce((a, g) => a + (g.total ? g.found / g.total : 0), 0) / recent.length * 100);
  $('#stats').innerHTML = `
    <div><b>${gs.length}</b><small>games</small></div>
    <div><b>${best}</b><small>best (${s.size}×${s.size}, ${s.langs.map(l => LANGS[l].flag).join('+')})</small></div>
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

// Language toggles: at least one must stay on.
const langBox = $('#opt-langs');
langBox.innerHTML = LANG_ORDER.map(l =>
  `<button type="button" class="lang" data-l="${l}">${LANGS[l].flag}</button>`).join('');
function renderLangs() {
  $$('#opt-langs .lang').forEach(b => b.classList.toggle('on', data.settings.langs.includes(b.dataset.l)));
}
langBox.addEventListener('click', e => {
  const b = e.target.closest('.lang'); if (!b) return;
  const l = b.dataset.l, ls = data.settings.langs;
  if (ls.includes(l)) { if (ls.length > 1) ls.splice(ls.indexOf(l), 1); }
  else ls.push(l);
  saveData(data); renderLangs(); renderStats(); prepare();
});
renderLangs();

// Load the chosen dictionaries; Play is enabled once they're all in.
let prepToken = 0;
function prepare() {
  const token = ++prepToken;
  const langs = data.settings.langs;
  const btn = $('#btn-play');
  const missing = langs.filter(l => !dicts[l]);
  if (!missing.length) { btn.disabled = false; btn.textContent = 'Play'; return Promise.resolve(); }
  btn.disabled = true;
  btn.textContent = `Loading ${missing.map(l => LANGS[l].name).join(' + ')}…`;
  return Promise.all(langs.map(loadLang)).then(() => {
    if (token === prepToken) { btn.disabled = false; btn.textContent = 'Play'; }
  }, () => {
    if (token === prepToken) { btn.disabled = false; btn.textContent = 'Retry loading'; }
  });
}

$('#btn-play').addEventListener('click', () => {
  if (data.settings.langs.every(l => dicts[l])) startGame(); else prepare();
});
$('#btn-again').addEventListener('click', startGame);
$('#btn-home').addEventListener('click', () => { renderStats(); renderLog(); show('home'); });
$('#btn-end').addEventListener('click', endGame);
$('#btn-quit').addEventListener('click', () => { G.over = true; G = null; renderStats(); renderLog(); show('home'); });
$('#btn-rotate').addEventListener('click', rotateBoard);
$$('.tab').forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));

// Word-log screen
function renderLog() {
  const all = attemptRows();
  $('#btn-log').textContent = `Word log (${all.length})`;
  const view = $('#log-filter').value;
  const rows = all.filter(r => view === 'all' || r[view] > 0)
    .sort((a, b) => (view === 'all' ? (b.bad + b.ok) - (a.bad + a.ok) : b[view] - a[view]) || b.t - a.t);
  const counts = r => [['ok', '✓'], ['bad', '✗'], ['dup', '↺'], ['short', '·']]
    .filter(([k]) => r[k]).map(([k, sym]) => `<span class="c-${k}">${sym}${r[k]}</span>`).join(' ');
  $('#log-list').innerHTML = rows.length
    ? rows.map(r => `<div class="row"><span>${r.word} <i class="tag">${r.langs.toUpperCase()}</i></span><small>${counts(r)}</small></div>`).join('')
    : '<div class="row"><small>Nothing here yet. Every word you trace is recorded with what the game did with it.</small></div>';
}
$('#log-filter').addEventListener('change', renderLog);
$('#btn-log').addEventListener('click', () => { renderLog(); $('#log-note').textContent = ''; show('log'); });
$('#btn-log-back').addEventListener('click', () => { renderLog(); show('home'); });
$('#btn-log-share').addEventListener('click', async () => {
  const text = attemptExport(), note = $('#log-note');
  try {
    if (navigator.share) { await navigator.share({ text }); note.textContent = ''; }
    else { await navigator.clipboard.writeText(text); note.textContent = 'Copied.'; }
  } catch (e) {
    if (e && e.name === 'AbortError') return; // share sheet dismissed
    try { await navigator.clipboard.writeText(text); note.textContent = 'Copied.'; }
    catch { note.textContent = 'Could not share or copy on this device.'; }
  }
});
$('#btn-log-clear').addEventListener('click', () => {
  if (!confirm('Clear the word log on this device?')) return;
  data.attempts = {}; saveData(data); renderLog();
});
renderLog();
renderStats();
prepare();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
