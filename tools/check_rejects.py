#!/usr/bin/env python3
"""Review words players traced that the game refused.

In the game: home screen → "Rejected words" → "Share list", and save the text
to a file. Then, after tools/build_words.py has run (it needs the scored files
in tools/.cache/):

    python3 tools/check_rejects.py rejects.txt [more.txt ...] > docs/rejects-review.md

Several exports (different phones, different dates) can be passed together;
counts are added up. For each rejected word and each language that was in play,
the report says whether it is:

- CUT: in the source dictionary but removed by the knownness filter, with its
  estimate, the threshold for its length and what the estimate was based on.
  These are the candidates to add back (tools/word_config.json → overrides.add,
  or lower the threshold).
- NOW ACCEPTED: the current list has it (it was added since the attempt).
- NOT A WORD: not in the source dictionary at all. Mostly mis-swipes; a real
  word here means the source dictionary lacks it.
"""
import json, os, sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools', '.cache')
CONFIG = json.load(open(os.path.join(ROOT, 'tools', 'word_config.json')))
NAMES = {'en': 'English', 'pt': 'Portuguese', 'es': 'Spanish'}
SOURCE = {'study': 'measured in study', 'base-study': 'base word measured in study',
          'score': 'predicted from score', 'base-score': 'predicted from base word\'s score'}


def threshold_for(table, n):
    best = None
    for k, v in sorted((int(k), v) for k, v in table.items()):
        if n >= k or best is None:
            best = v
    return best


def main():
    tries = defaultdict(int)   # (word, lang) -> times
    for path in sys.argv[1:]:
        for line in open(path, encoding='utf-8'):
            p = line.rstrip('\n').split('\t')
            if len(p) == 4 and p[2].isdigit():
                for lang in p[1].split('+'):
                    tries[(p[0], lang)] += int(p[2])
    if not tries:
        sys.exit('No rejected words found. Pass the text shared from the game\'s "Rejected words" screen.')

    print('# Rejected words review\n')
    print(f'{len({w for w, _ in tries})} different words from {len(sys.argv) - 1} export(s). '
          'In a mixed-language game a word is checked against every language that was in play.\n')
    for lang in ['en', 'pt', 'es']:
        want = {w: n for (w, l), n in tries.items() if l == lang}
        if not want:
            continue
        info = {}
        for line in open(os.path.join(CACHE, f'scored-{lang}.tsv'), encoding='utf-8'):
            w = line.split('\t', 1)[0]
            if w in want:
                info[w] = line.rstrip('\n').split('\t')
        current = set(open(os.path.join(ROOT, f'words-{lang}.txt'), encoding='utf-8').read().split())
        table = CONFIG['known_threshold'][lang]
        cut, accepted, unknown = [], [], []
        for w, n in want.items():
            if w in current:
                accepted.append((w, n))
            elif w in info:
                _, z, sp, base, bz, k, src = info[w]
                cut.append((n, float(k), sp.split(',')[0], threshold_for(table, len(w)), float(z), src, base))
            else:
                unknown.append((w, n))
        print(f'## {NAMES[lang]}\n')
        print(f'### Cut by the filter ({len(cut)}): candidates to add back\n')
        if cut:
            print('| Word | Times tried | Estimated known | Threshold | Score | Based on |\n|---|---:|---:|---:|---:|---|')
            for n, k, sp, t, z, src, base in sorted(cut, key=lambda c: (-c[0], -c[1])):
                basis = SOURCE[src] + (f' ({base})' if base and src.startswith('base') else '')
                print(f'| {sp} | {n} | {k:.0%} | {t:.0%} | {z:.2f} | {basis} |')
        else:
            print('None.')
        print(f'\n### Not in the source dictionary ({len(unknown)})\n')
        print(', '.join(f'{w} ×{n}' for w, n in sorted(unknown, key=lambda x: (-x[1], x[0]))) or 'None.')
        if accepted:
            print(f'\n### Now accepted ({len(accepted)})\n')
            print(', '.join(w for w, _ in sorted(accepted)))
        print()


if __name__ == '__main__':
    main()
