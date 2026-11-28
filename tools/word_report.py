#!/usr/bin/env python3
"""Report what the word filter removes, to validate or adjust the cutoffs.

Run after tools/build_words.py (it reads tools/.cache/scored-<lang>.tsv):
    python3 tools/word_report.py > docs/word-filter-report.md

Per language: totals, words removed and kept at each commonness level,
what other word cutoffs would keep (with words per generated board), and
seeded random samples of removed words at each level and of rescued forms.
"""
import json, os, random, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools', '.cache')
CONFIG = json.load(open(os.path.join(ROOT, 'tools', 'word_config.json')))
NAMES = {'en': 'English', 'pt': 'Portuguese (Brazil)', 'es': 'Spanish'}
BANDS = [(0, 0.01, 'not in wordfreq'), (1.0, 1.5, '1.0–1.5'), (1.5, 2.0, '1.5–2.0'),
         (2.0, 2.5, '2.0–2.5'), (2.5, 3.0, '2.5–3.0'), (3.0, 3.5, '3.0–3.5'),
         (3.5, 4.0, '3.5–4.0'), (4.0, 99, '4.0 and up')]
ALT_CUTOFFS = [2.0, 2.5, 3.0]
SAMPLE = 25


def board_stats(tsv, lang, c):
    out = subprocess.run(['node', os.path.join(ROOT, 'tools', 'board_stats.js'), tsv, lang, str(c)],
                         capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def main():
    print('# Word filter report\n')
    print('A word stays in the game if **(1)** its own commonness score is at or above the word '
          'cutoff, or **(2)** it is a standard form (conjugation, plural, feminine) of a base word '
          'scoring at or above the base cutoff. Everything else is rejected as a non-word. '
          'Rules and reasoning: docs/WORDS.md.\n')
    print('Commonness is wordfreq\'s Zipf score: 3 ≈ once per million words of text, '
          '2 ≈ once per 10 million, 1 ≈ once per 100 million; 0 means wordfreq has never seen '
          'the word. Samples show the accented spelling (the game drops accents).\n')
    for lang in ['en', 'pt', 'es']:
        cut = CONFIG['cutoffs'][lang]
        tsv = os.path.join(CACHE, f'scored-{lang}.tsv')
        rows = []
        for line in open(tsv, encoding='utf-8'):
            w, z, sp, via = line.rstrip('\n').split('\t')
            rows.append((w, float(z), sp.split(',')[0], via))
        total = len(rows)
        own = [r for r in rows if r[1] >= cut['word']]
        rescued = [r for r in rows if r[1] < cut['word'] and r[3]]
        removed = [r for r in rows if r[1] < cut['word'] and not r[3]]

        print(f"## {NAMES[lang]}\n")
        print(f"Cutoffs: word ≥ {cut['word']}, base word ≥ {cut['base']}.\n")
        print(f'| | Words |\n|---|---:|\n| Before filtering | {total:,} |\n'
              f'| Kept on their own score | {len(own):,} |\n'
              f'| Kept as forms of common base words | {len(rescued):,} |\n'
              f'| **Kept in total** | **{len(own) + len(rescued):,}** |\n'
              f'| **Removed** | **{len(removed):,} ({len(removed) / total:.0%})** |\n')

        print('### By commonness level\n')
        print('| Zipf level | Words | Removed | Kept (own score) | Kept (base-word form) |\n|---|---:|---:|---:|---:|')
        for lo, hi, label in BANDS:
            b = [r for r in rows if lo <= r[1] < hi]
            n_rm = sum(1 for r in b if r[1] < cut['word'] and not r[3])
            n_own = sum(1 for r in b if r[1] >= cut['word'])
            print(f'| {label} | {len(b):,} | {n_rm:,} | {n_own:,} | {len(b) - n_rm - n_own:,} |')

        print('\n### Other word cutoffs (same base-word rule)\n')
        print('Board columns: findable words on generated boards, 100 boards each; the generator '
              'retries up to 40 times to reach 45 words (4×4) or 120 (5×5).\n')
        print('| Word cutoff | Words kept | Removed | 4×4 avg (min) | 5×5 avg (min) | 5×5 boards under 120 |')
        print('|---|---:|---:|---:|---:|---:|')
        for c in sorted(set(ALT_CUTOFFS + [cut['word']])):
            kept = sum(1 for r in rows if r[1] >= c or r[3])
            s = board_stats(tsv, lang, c)
            mark = ' (current)' if c == cut['word'] else ''
            print(f"| {c}{mark} | {kept:,} | {total - kept:,} | {s['size4']['avg']} ({s['size4']['min']}) | "
                  f"{s['size5']['avg']} ({s['size5']['min']}) | {s['size5']['belowTarget']:.0%} |")

        print('\n### Samples of removed words, by level\n')
        rnd = random.Random(f'{lang}-removed')
        for lo, hi, label in BANDS:
            band = [r[2] for r in removed if lo <= r[1] < hi]
            if band:
                print(f'- **{label}** ({len(band):,} removed): ' +
                      ', '.join(sorted(rnd.sample(band, min(SAMPLE, len(band))))))
        print('\n### Samples of words kept only as forms of common base words\n')
        rnd = random.Random(f'{lang}-rescued')
        pick = sorted(rnd.sample(rescued, min(30, len(rescued))))
        print(', '.join(f'{r[2]} ({r[3]})' for r in pick) + '\n')


if __name__ == '__main__':
    main()
