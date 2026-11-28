// Usage: node tools/board_stats.js <word-list.txt> <lang> [boards]
// Prints JSON {size4: {...}, size5: {...}}: words per generated board for the
// given list (one word per line, sorted), using the game's own generator and solver.
const fs = require('fs');
const path = require('path');
const [file, lang, nArg] = process.argv.slice(2);
const N = +(nArg || 100);
const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
eval(src.split('// ---------- Persistence')[0] + `
const b = fs.readFileSync(file);
dicts[lang] = new Dict(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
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
