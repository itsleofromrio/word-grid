#!/usr/bin/env python3
"""Review every word players traced: what was refused and what was accepted.

In the game: home screen → "Word log" → "Share log", and save the text to a
file. Then, after tools/build_words.py has run (it needs the scored files in
tools/.cache/):

    python3 tools/check_attempts.py log.txt [more.txt ...] > docs/attempts-review.md

Several exports (different phones, different dates) can be passed together;
counts are added up. Old "rejected words" exports are read too. In a
mixed-language game a word is checked against every language that was in play.
Per language the report gives:

- REJECTED, CUT BY THE FILTER: in the source dictionary but below the knownness
  threshold, with the estimate, threshold and evidence. Candidates to add back
  (tools/word_config.json → overrides.add, or lower the threshold).
- REJECTED, NOT IN THE SOURCE DICTIONARY: mostly mis-swipes; a real word here
  means the source dictionary lacks it.
- REJECTED THEN, ACCEPTED NOW: added since the attempt.
- ACCEPTED: words players found, least-known first. Words players really find
  near the threshold are evidence the bar isn't too low; an accepted word that
  looks wrong is a candidate for overrides.remove.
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


def read(paths):
    """(word, lang) -> {'ok', 'bad', 'dup', 'short'} counts."""
    tries = defaultdict(lambda: defaultdict(int))
    for path in paths:
        for line in open(path, encoding='utf-8'):
            p = line.rstrip('\n').split('\t')
            if len(p) == 7 and p[2].isdigit():      # word, langs, accepted, rejected, repeated, too_short, last
                counts = dict(zip(('ok', 'bad', 'dup', 'short'), map(int, p[2:6])))
            elif len(p) == 4 and p[2].isdigit():    # old export: word, langs, times rejected, last
                counts = {'bad': int(p[2])}
            else:
                continue
            for lang in p[1].split('+'):
                for k, v in counts.items():
                    tries[(p[0], lang)][k] += v
    return tries


def main():
    tries = read(sys.argv[1:])
    if not tries:
        sys.exit('No attempts found. Pass the text shared from the game\'s "Word log" screen.')
    tot = defaultdict(int)
    seen = {}
    for (w, _), c in tries.items():
        seen[w] = c     # a word in a mixed game appears once per language; count it once
    for c in seen.values():
        for k, v in c.items():
            tot[k] += v
    print('# Attempts review\n')
    print(f"{len(seen)} different words from {len(sys.argv) - 1} export(s): "
          f"{tot['ok']} accepted, {tot['bad']} rejected, {tot['dup']} repeated, {tot['short']} too short.\n")
    for lang in ['en', 'pt', 'es']:
        want = {w: c for (w, l), c in tries.items() if l == lang}
        if not want:
            continue
        info = {}
        for line in open(os.path.join(CACHE, f'scored-{lang}.tsv'), encoding='utf-8'):
            w = line.split('\t', 1)[0]
            if w in want:
                info[w] = line.rstrip('\n').split('\t')
        current = set(open(os.path.join(ROOT, f'words-{lang}.txt'), encoding='utf-8').read().split())
        table = CONFIG['known_threshold'][lang]

        def row(w, n):
            _, z, sp, base, bz, k, src = info[w]
            basis = SOURCE[src] + (f' ({base})' if base and src.startswith('base') else '')
            return (n, float(k), f"| {sp.split(',')[0]} | {n} | {float(k):.0%} | "
                                 f"{threshold_for(table, len(w)):.0%} | {float(z):.2f} | {basis} |")

        cut, unknown, now_ok, accepted = [], [], [], []
        for w, c in want.items():
            if c.get('bad'):
                if w in current:
                    now_ok.append(w)
                elif w in info:
                    cut.append(row(w, c['bad']))
                else:
                    unknown.append((w, c['bad']))
            # In a mixed game a word accepted for another language isn't in this one's list.
            if c.get('ok') and w in current and w in info:
                accepted.append(row(w, c['ok']))
        head = '| Word | Times | Estimated known | Threshold | Score | Based on |\n|---|---:|---:|---:|---:|---|'
        print(f'## {NAMES[lang]}\n')
        print(f'### Rejected, cut by the filter ({len(cut)}): candidates to add back\n')
        print('\n'.join([head] + [r[2] for r in sorted(cut, key=lambda r: (-r[0], -r[1]))]) if cut else 'None.')
        print(f'\n### Rejected, not in the source dictionary ({len(unknown)})\n')
        print(', '.join(f'{w} ×{n}' for w, n in sorted(unknown, key=lambda x: (-x[1], x[0]))) or 'None.')
        if now_ok:
            print(f'\n### Rejected then, accepted now ({len(now_ok)})\n')
            print(', '.join(sorted(now_ok)))
        print(f'\n### Accepted ({len(accepted)}), least-known first\n')
        print('\n'.join([head] + [r[2] for r in sorted(accepted, key=lambda r: (r[1], -r[0]))]) if accepted else 'None.')
        print()


if __name__ == '__main__':
    main()
