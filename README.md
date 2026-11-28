# Word Grid

An ad-free word-grid game for iPhone, installable from Safari (Share → Add to Home Screen).
Play: https://itsleofromrio.github.io/word-grid/

## Word lists

Plain a–z, one word per line, sorted bytewise; accents, ç and ñ folded to plain letters. Obscure words are filtered out: a word stays only if enough native speakers are estimated to know it (70% for 3–4 letters, 60% for 5–6, 50% for 7+).

| File | Source dictionary | License |
|---|---|---|
| `words-en.txt` | ENABLE word list | Public domain |
| `words-pt.txt` | VERO Brazilian Portuguese Hunspell dictionary (LibreOffice) | LGPLv3 / MPL |
| `words-es.txt` | RLA-ES Spanish Hunspell dictionaries (LibreOffice), all 23 regional variants | GPLv3 / LGPLv3 / MPL 1.1 |

Filtering uses wordfreq (CC BY-SA 4.0 data) and two vocabulary studies: Brysbaert et al. 2019, *Word prevalence norms for 62,000 English lemmas* (CC BY-NC-SA 4.0), and Aguasvivas et al. 2018, *SPALEX* (CC BY 4.0).

The game logs every traced word and its outcome on the player's device (home screen → Word log) so the lists can be reviewed later.

Bump `VERSION` in `sw.js` whenever any file changes so installed copies update.

How the lists are built, filtered and rebuilt: [docs/WORDS.md](docs/WORDS.md). Latest filter report: [docs/word-filter-report.md](docs/word-filter-report.md).
