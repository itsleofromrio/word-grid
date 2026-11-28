#!/usr/bin/env python3
"""Report what the word filter removes, to validate or adjust the threshold.

Run after tools/build_words.py (reads tools/.cache/scored-<lang>.tsv and fits.json):
    python3 tools/word_report.py > docs/word-filter-report.md

Per language: totals, how each word was judged, the score cutoffs by length
the fitted curves imply, the split by word length, words per generated board
at this and other thresholds, and seeded random samples of removed and
borderline-kept words.
"""
import json, os, random, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools', '.cache')
CONFIG = json.load(open(os.path.join(ROOT, 'tools', 'word_config.json')))
FITS = json.load(open(os.path.join(CACHE, 'fits.json')))
NAMES = {'en': 'English', 'pt': 'Portuguese (Brazil)', 'es': 'Spanish'}
LENGTHS = [(3, 3, '3'), (4, 4, '4'), (5, 5, '5'), (6, 6, '6'), (7, 8, '7–8'), (9, 16, '9+')]
SOURCES = [('study', 'Measured in the vocabulary study'),
           ('base-study', 'Standard form of a base word measured in the study'),
           ('score', 'Predicted from its own commonness score'),
           ('base-score', 'Standard form of a base word, predicted from the base\'s score')]
N = 22


def threshold_for(table, n):
    best = None
    for k, v in sorted((int(k), v) for k, v in table.items()):
        if n >= k or best is None:
            best = v
    return best


def describe(table):
    ks = sorted(int(k) for k in table)
    parts = []
    for i, k in enumerate(ks):
        span = f'{k}+' if i == len(ks) - 1 else (f'{k}' if ks[i + 1] - 1 == k else f'{k}–{ks[i + 1] - 1}')
        parts.append(f'{span} letters: {table[str(k)]:.0%}')
    return ', '.join(parts)


def board_stats(lang, words):
    path = os.path.join(CACHE, f'report-{lang}.txt')
    open(path, 'w').write('\n'.join(words) + '\n')
    out = subprocess.run(['node', os.path.join(ROOT, 'tools', 'board_stats.js'), path, lang],
                         capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def sample(rnd, rows, n=N):
    return ', '.join(sorted(r['sp'] for r in rnd.sample(rows, min(n, len(rows))))) or '(none)'


def main():
    print('# Word filter report\n')
    print('A word stays in the game if an estimated share of native speakers at or above the '
          'threshold for its length know it. The estimate is the share measured in a large '
          'vocabulary study when the word (or its base word) was tested, and otherwise a prediction '
          'from the word\'s commonness score (wordfreq) and length, using curves fitted to those '
          'studies. Everything else is rejected as a non-word. Method and sources: docs/WORDS.md.\n')
    print('Samples show the accented spelling (the game drops accents).\n')
    for lang in ['en', 'pt', 'es']:
        table = CONFIG['known_threshold'][lang]
        tsv = os.path.join(CACHE, f'scored-{lang}.tsv')
        rows = []
        for line in open(tsv, encoding='utf-8'):
            w, z, sp, b, bz, k, src = line.rstrip('\n').split('\t')
            rows.append({'w': w, 'z': float(z), 'sp': sp.split(',')[0], 'k': float(k), 'src': src,
                         't': threshold_for(table, len(w))})
        total = len(rows)
        kept = [r for r in rows if r['k'] >= r['t']]
        removed = [r for r in rows if r['k'] < r['t']]

        print(f"## {NAMES[lang]}\n")
        print(f'Thresholds (known by at least this share of native speakers): **{describe(table)}**.\n')
        print(f'| | Words |\n|---|---:|\n| Before filtering | {total:,} |\n'
              f'| **Kept** | **{len(kept):,}** |\n| **Removed** | **{len(removed):,} ({len(removed) / total:.0%})** |\n')

        print('### How each word was judged\n')
        print('| Evidence | Words | Kept | Removed |\n|---|---:|---:|---:|')
        for key, label in SOURCES:
            g = [r for r in rows if r['src'] == key]
            if g:
                nk = sum(1 for r in g if r['k'] >= r['t'])
                print(f'| {label} | {len(g):,} | {nk:,} | {len(g) - nk:,} |')

        print('\n### By word length\n')
        print('"Score needed" applies to words judged by score: the commonness score at which the '
              'predicted share reaches the threshold. A value under 1.0 means any word wordfreq has '
              'seen passes. Short words need a higher score because short letter strings are also '
              'used as abbreviations, names and foreign words, which inflates their scores.\n')
        print('| Letters | Threshold | Score needed | Curve fitted on | Words | Kept | Removed |')
        print('|---|---:|---:|---:|---:|---:|---:|')
        for (a, b, label), fit in zip(LENGTHS, FITS[lang]['groups']):
            g = [r for r in rows if a <= len(r['w']) <= b]
            nk = sum(1 for r in g if r['k'] >= r['t'])
            print(f"| {label} | {fit['threshold']:.0%} | {fit['cutoff']:.2f} | {fit['n']:,} words | "
                  f"{len(g):,} | {nk:,} | {len(g) - nk:,} ({(len(g) - nk) / len(g):.0%}) |")

        print('\n### Words per generated board\n')
        print('100 boards each; the generator retries up to 40 times to reach 45 words (4×4) or 120 (5×5).\n')
        print('| List | Words | 4×4 avg (min) | 5×5 avg (min) | 5×5 boards under 120 |')
        print('|---|---:|---:|---:|---:|')
        for label, ws in [('No filter', rows), ('70% at every length', [r for r in rows if r['k'] >= 0.7]),
                          ('Current thresholds', kept)]:
            s = board_stats(lang, [r['w'] for r in ws])
            print(f"| {label} | {len(ws):,} | {s['size4']['avg']} ({s['size4']['min']}) | "
                  f"{s['size5']['avg']} ({s['size5']['min']}) | {s['size5']['belowTarget']:.0%} |")

        print('\n### Samples of removed words\n')
        rnd = random.Random(f'{lang}-removed-3')
        for a, b, label in LENGTHS:
            t = threshold_for(table, a)
            for lo, hi, band in [(t - 0.1, t, f'closest calls, estimated {t - 0.1:.0%}–{t:.0%} known'),
                                 (0.2, t - 0.1, f'estimated 20%–{t - 0.1:.0%} known'),
                                 (0.0001, 0.2, 'estimated under 20% known'),
                                 (0, 0.0001, 'no score and no known base word')]:
                g = [r for r in removed if a <= len(r['w']) <= b and lo <= r['k'] < hi]
                if g:
                    print(f'- **{label} letters, {band}** ({len(g):,}): {sample(rnd, g)}')
        print('\n### Samples of kept words closest to the line\n')
        rnd = random.Random(f'{lang}-kept-3')
        for a, b, label in LENGTHS:
            t = threshold_for(table, a)
            g = [r for r in kept if a <= len(r['w']) <= b and r['k'] < t + 0.1]
            print(f'- **{label} letters, estimated {t:.0%}–{t + 0.1:.0%} known** ({len(g):,}): {sample(rnd, g)}')
        print()


if __name__ == '__main__':
    main()
