# Word Grid

An ad-free word-grid game for iPhone, installable from Safari (Share → Add to Home Screen).
Play: https://itsleofromrio.github.io/word-grid/

## Word lists

All lists are plain a–z, one word per line, sorted bytewise. Accents, ç and ñ are folded to plain letters.
Words with a Q not followed by U are dropped, because the Q tile reads "Qu".

| File | Source | License |
|---|---|---|
| `words-en.txt` | ENABLE word list | Public domain |
| `words-pt.txt` | VERO Brazilian Portuguese Hunspell dictionary (LibreOffice), expanded with suffix rules only (prefix rules and pronoun-attached forms left out) | LGPLv3 / MPL |
| `words-es.txt` | RLA-ES Spanish Hunspell dictionaries (LibreOffice), all 23 regional variants merged | GPLv3 / LGPLv3 / MPL 1.1 |

Bump `VERSION` in `sw.js` whenever any file changes so installed copies update.

How the lists are built, filtered and rebuilt: [docs/WORDS.md](docs/WORDS.md). Latest filter report: [docs/word-filter-report.md](docs/word-filter-report.md).
