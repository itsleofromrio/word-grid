// Usage: node tools/board_stats.js <scored-lang.tsv> <lang> <word-cutoff> [boards]
// Prints JSON {size4: {...}, size5: {...}}: words per generated board when the
// list keeps words scoring >= <word-cutoff> plus the standard forms of common
// base words (4th column of the .tsv), using the game's own generator and solver.
const fs = require('fs');
const path = require('path');
const [tsv, lang, cutoff, nArg] = process.argv.slice(2);
const N = +(nArg || 100);
const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
eval(src.split('// ---------- Persistence')[0] + `
const words = fs.readFileSync(tsv, 'utf8').split('\\n').filter(Boolean)
  .map(l => l.split('\\t')).filter(p => +p[1] >= +cutoff || p[3]).map(p => p[0]);
dicts[lang] = new Dict(Buffer.from(words.join('\\n') + '\\n'));
const out = {};
for (const size of [4, 5]) {
  const counts = [];
  for (let i = 0; i < N; i++) counts.push(generateBoard(size, 3, [lang]).words.size);
  counts.sort((a, b) => a - b);
  const target = size === 4 ? 45 : 120;
  out['size' + size] = {
    avg: Math.round(counts.reduce((a, b) => a + b, 0) / N),
    median: counts[N >> 1], min: counts[0],
    belowTarget: counts.filter(c => c < target).length / N,
  };
}
console.log(JSON.stringify(out));
`);
