#!/usr/bin/env python3
"""Build the game's word lists (words-en.txt, words-pt.txt, words-es.txt).

Run from the repo root:
    ~/.local/bin/uv run --python 3.12 --with wordfreq==3.1.1 --with openpyxl==3.1.5 tools/build_words.py

Needs Hunspell's `unmunch` and `hunspell` (brew install hunspell). The steps and
the reasoning behind each one are documented in docs/WORDS.md; settings live in
tools/word_config.json.

1. Download the pinned sources into tools/.cache/.
2. Expand the Hunspell dictionaries into every word form (unmunch).
3. Normalize: lowercase-only words, accents/ç/ñ folded, a–z, 3–16 letters,
   no q without u.
4. Score each word's commonness with wordfreq (Zipf scale) and find its base word.
5. Estimate the share of native speakers who know each word: measured in a
   vocabulary study where available, otherwise predicted from commonness and
   word length with curves fitted to those studies.
6. Keep words whose estimate is >= the language's known_threshold for the
   word's length.
"""
import csv, json, math, os, re, shutil, subprocess, sys, unicodedata, urllib.request
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools', '.cache')
CONFIG = json.load(open(os.path.join(ROOT, 'tools', 'word_config.json')))

LO = f"https://raw.githubusercontent.com/LibreOffice/dictionaries/{CONFIG['sources']['libreoffice_commit']}"
ENABLE = f"https://raw.githubusercontent.com/dolph/dictionary/{CONFIG['sources']['enable_commit']}/enable1.txt"
ES_VARIANTS = CONFIG['sources']['es_variants']

WORD_RE = re.compile(r'[a-z]{3,16}')
Q_NO_U = re.compile(r'q(?!u)')


def fetch(url, name):
    path = os.path.join(CACHE, name)
    if not os.path.exists(path):
        print('  download', url)
        with urllib.request.urlopen(url) as r, open(path, 'wb') as f:
            f.write(r.read())
    return path


def unmunch(dic, aff):
    exe = shutil.which('unmunch') or '/Users/leo/homebrew/opt/hunspell/bin/unmunch'
    out = subprocess.run([exe, dic, aff], capture_output=True, check=True).stdout
    return out.decode('utf-8', 'ignore').splitlines()


def strip_bom(path):
    data = open(path, 'rb').read()
    if data.startswith(b'\xef\xbb\xbf'):
        data = data[3:]
    out = path + '.nobom'
    open(out, 'wb').write(data)
    return out


# Portuguese .aff clean-up (see docs/WORDS.md, "Portuguese expansion"):
# - drop all prefix rules: they stack semi-/hipo-/infra-... onto every word and
#   produce ~80M invented forms;
# - drop the rules that only exist to cut a verb short before an attached
#   pronoun (falamo- in falamo-nos, falá- in falá-lo), which would otherwise
#   surface as stand-alone non-words.
PT_TRUNC = re.compile(r'^(emo|mo|cemo|quemo|çamo|jamo|gamo|amo)(/|$)')


def clean_pt_aff(src, dst):
    def drop(p):
        if p[0] == 'PFX':
            return True
        if p[0] != 'SFX' or len(p) < 5:
            return False
        if p[1] == 'a' and PT_TRUNC.match(p[3]):
            return True
        return (p[2], p[3]) in {('ar', 'á'), ('er', 'ê'), ('or', 'ô')}

    lines = open(src, encoding='utf-8').read().split('\n')
    out = []
    for l in lines:
        p = l.split()
        if p and p[0] in ('PFX', 'SFX') and len(p) == 4 and p[3].isdigit():
            out.append(p)  # header; count fixed below
        elif p and p[0] in ('PFX', 'SFX') and drop(p):
            continue
        else:
            out.append(l)
    counts = defaultdict(int)
    for o in out:
        if isinstance(o, str):
            p = o.split()
            if p and p[0] in ('PFX', 'SFX') and len(p) >= 5:
                counts[(p[0], p[1])] += 1
    res = []
    for o in out:
        if isinstance(o, list):
            n = counts[(o[0], o[1])]
            if not n:
                continue
            o = ' '.join(o[:3] + [str(n)])
        res.append(o)
    open(dst, 'w', encoding='utf-8').write('\n'.join(res))


def fold(w):
    return ''.join(c for c in unicodedata.normalize('NFD', w) if unicodedata.category(c) != 'Mn')


def normalize(forms):
    """folded word -> set of original spellings."""
    out = defaultdict(set)
    for w in forms:
        w = unicodedata.normalize('NFC', w.strip().split('/')[0])
        if not w or w != w.lower():   # drop names and acronyms
            continue
        f = fold(w)
        if WORD_RE.fullmatch(f) and not Q_NO_U.search(f):
            out[f].add(w)
    return out


def expand(lang):
    if lang == 'en':
        return open(fetch(ENABLE, 'enable1.txt'), encoding='utf-8').read().split()
    if lang == 'pt':
        dic = strip_bom(fetch(f'{LO}/pt_BR/pt_BR.dic', 'pt_BR.dic'))
        aff = strip_bom(fetch(f'{LO}/pt_BR/pt_BR.aff', 'pt_BR.aff'))
        clean = os.path.join(CACHE, 'pt_BR.clean.aff')
        clean_pt_aff(aff, clean)
        return unmunch(dic, clean)
    if lang == 'es':
        forms = []
        for v in ES_VARIANTS:
            dic = fetch(f'{LO}/es/es_{v}.dic', f'es_{v}.dic')
            aff = fetch(f'{LO}/es/es_{v}.aff', f'es_{v}.aff')
            forms += unmunch(dic, aff)
        return forms
    raise ValueError(lang)


def zipf_of(freqs, spellings):
    total = sum(freqs.get(s, 0.0) for s in spellings)
    return round(math.log10(total) + 9, 2) if total > 0 else 0.0


# ---------- Base words (see docs/WORDS.md, "Step 3") ----------
# wordfreq only scores ~270-340k words per language, and the vocabulary studies
# test base words, so ordinary conjugations of common verbs often have no
# evidence of their own. A word can borrow its base word's knownness estimate
# when Hunspell's stemmer links the two AND the word is a standard inflection of
# the base, generated from the tables below. Anything not in the tables
# (vós/vosotros forms, literary tenses, attached pronouns, diminutives,
# augmentatives, superlatives, ...) is judged on its own score.

# Folded endings appended to the verb root (infinitive minus -ar/-er/-ir).
PT_VERB = {
    'ar': 'ar o as a amos am ei aste ou aram ava avas avamos avam arei aras ara aremos arao '
          'aria arias ariamos ariam e es emos em asse asses assemos assem ares armos arem ando '
          'ado ada ados adas',
    'er': 'er o es e emos em i este eu eram ia ias iamos iam erei eras era eremos erao eria '
          'erias eriamos eriam a as amos am esse esses essemos essem eres ermos erem endo '
          'ido ida idos idas',
    'ir': 'ir o es e imos em i iste iu iram ia ias iamos iam irei iras ira iremos irao iria '
          'irias iriamos iriam a as amos am isse isses issemos issem ires irmos irem indo '
          'ido ida idos idas',
}
ES_VERB = {
    'ar': 'ar o as a amos an e aste o aron aba abas abamos aban are aras ara aremos aran '
          'aria arias ariamos arian es emos en ara aras aramos aran ase ases asemos asen '
          'ando ado ada ados adas',
    'er': 'er o es e emos en i iste io imos ieron ia ias iamos ian ere eras era eremos eran '
          'eria erias eriamos erian a as amos an iera ieras ieramos ieran iese ieses iesemos '
          'iesen iendo ido ida idos idas',
    'ir': 'ir o es e imos en i iste io ieron ia ias iamos ian ire iras ira iremos iran iria '
          'irias iriamos irian a as amos an iera ieras ieramos ieran iese ieses iesemos iesen '
          'iendo ido ida idos idas',
}


def respell(lang, inf, root, sfx):
    """Spelling changes on the accented infinitive: c->qu, g->gu (and Spanish z->c)
    before e; g->j, gu->g (and Spanish consonant+c->z) before a/o."""
    e, ao = sfx.startswith('e'), sfx[:1] in ('a', 'o')
    if e and inf.endswith('car'): return root[:-1] + 'qu' + sfx
    if e and inf.endswith('gar'): return root + 'u' + sfx
    if e and lang == 'es' and inf.endswith('zar'): return root[:-1] + 'c' + sfx
    if ao and inf[-3:] in ('ger', 'gir'): return root[:-1] + 'j' + sfx
    if ao and inf.endswith('guir'): return root[:-1] + sfx
    if ao and lang == 'es' and inf[-3:] in ('cer', 'cir') and inf[-4:-3] not in 'aeiouáéíóú':
        return root[:-1] + 'z' + sfx
    return root + sfx


def inflections(lang, accented):
    """Folded standard inflections of an accented base word."""
    out = set()
    table = PT_VERB if lang == 'pt' else ES_VERB
    end = accented[-2:]
    if end in table and len(accented) > 3:
        root = accented[:-2]
        for sfx in table[end].split():
            out.add(fold(respell(lang, accented, root, sfx)))
    # nouns / adjectives: plural and feminine
    b = base = fold(accented)
    out.add(base)
    out |= {b + 's', b + 'es'}
    if b.endswith('o'): out |= {b[:-1] + 'a', b[:-1] + 'as', b[:-1] + 'os'}
    if lang == 'pt':
        if b.endswith('l'): out.add(b[:-1] + 'is')
        if b.endswith('m'): out.add(b[:-1] + 'ns')
        if b.endswith('ao'): out |= {b[:-2] + 'oes', b[:-2] + 'aes', b[:-2] + 'aos', b[:-2] + 'a', b[:-2] + 'as'}
        if b.endswith('or') or b.endswith('es'): out |= {b + 'a', b + 'as'}
    if lang == 'es':
        if b.endswith('z'): out.add(b[:-1] + 'ces')
        if b.endswith('or') or b.endswith('on') or b.endswith('in'): out |= {b + 'a', b + 'as'}
    return out


def en_bases(w):
    """Candidate base words for an English -s/-es/-ed/-ing form."""
    c = []
    if w.endswith('ies'): c.append(w[:-3] + 'y')
    if w.endswith('es'): c.append(w[:-2])
    if w.endswith('s') and not w.endswith('ss'): c.append(w[:-1])
    if w.endswith('ied'): c.append(w[:-3] + 'y')
    for suf in ('ed', 'ing'):
        if w.endswith(suf):
            r = w[:-len(suf)]
            c += [r, r + 'e']
            if len(r) > 2 and r[-1] == r[-2]: c.append(r[:-1])
    if w.endswith('d') and w.endswith('ed'): c.append(w[:-1])
    return [x for x in c if len(x) >= 3]


def stems(lang, spellings):
    """Hunspell stems for each spelling: {spelling: [stems]}."""
    exe = shutil.which('hunspell') or '/Users/leo/homebrew/opt/hunspell/bin/hunspell'
    if lang == 'pt':
        for ext in ('dic', 'aff'):
            shutil.copy(os.path.join(CACHE, f'pt_BR.{ext}.nobom'), os.path.join(CACHE, f'pt_stem.{ext}'))
        dicts = os.path.join(CACHE, 'pt_stem')
    else:
        dicts = ','.join(os.path.join(CACHE, f'es_{v}') for v in ('ES', 'MX'))
    out = subprocess.run([exe, '-d', dicts, '-s'], input='\n'.join(spellings).encode(),
                         capture_output=True, check=True).stdout.decode('utf-8', 'ignore')
    res = defaultdict(list)
    for line in out.splitlines():
        p = line.split()
        if len(p) == 2 and p[1] != p[0]:
            res[p[0]].append(unicodedata.normalize('NFC', p[1]))
    return res


# ---------- Knownness (see docs/WORDS.md, "Step 4") ----------
LENGTH_GROUPS = [(3, 3), (4, 4), (5, 5), (6, 6), (7, 8), (9, 16)]


def group(n):
    return 0 if n < 3 else 5 if n > 16 else next(i for i, (a, b) in enumerate(LENGTH_GROUPS) if a <= n <= b)


def threshold_for(table, n):
    """Knownness threshold for a word of n letters. `table` maps a minimum
    length to the threshold used from that length up to the next entry."""
    best = None
    for k, v in sorted((int(k), v) for k, v in table.items()):
        if n >= k or best is None:
            best = v
    return best


def load_study(lang):
    """Measured share of people who know each word: {folded word: 0..1}."""
    out = {}
    if lang == 'en':
        import openpyxl
        path = fetch(CONFIG['sources']['prevalence_en'], 'prevalence-en.xlsx')
        rows = openpyxl.load_workbook(path, read_only=True)['Prevalence'].iter_rows(values_only=True)
        for i, r in enumerate(rows):
            if i and isinstance(r[0], str) and r[1] is not None:
                f = fold(r[0].lower())
                out[f] = max(out.get(f, 0), float(r[1]))
    elif lang == 'es':
        path = fetch(CONFIG['sources']['prevalence_es'], 'prevalence-es.csv')
        for r in csv.DictReader(open(path, encoding='utf-8')):
            f = fold(r['spelling'].lower())
            out[f] = max(out.get(f, 0), float(r['percent_total']) / 100)
    return out


def fit_logit(points):
    """Fit known = 1 / (1 + exp(-(a + b * zipf))) by Newton's method."""
    a = b = 0.0
    for _ in range(40):
        g0 = g1 = h00 = h01 = h11 = 0.0
        for x, y in points:
            p = 1 / (1 + math.exp(-(a + b * x)))
            w = p * (1 - p) + 1e-9
            g0 += y - p; g1 += (y - p) * x
            h00 += w; h01 += w * x; h11 += w * x * x
        det = h00 * h11 - h01 * h01
        a += (h11 * g0 - h01 * g1) / det
        b += (h00 * g1 - h01 * g0) / det
    return a, b


def load_scores(lang):
    """Zipf scores from a previous run's cache: {folded word: zipf}."""
    out = {}
    with open(os.path.join(CACHE, f'scored-{lang}.tsv'), encoding='utf-8') as fh:
        for line in fh:
            p = line.split('\t')
            out[p[0]] = float(p[1])
    return out


def calibration(lang, score, study):
    """(zipf, known) pairs per length group used to fit the curves.

    English and Spanish use their own study. Portuguese has no such study, so
    it borrows the Spanish one for words spelled the same in both languages
    whose scores are within 1.0 of each other (i.e. the word plays a similar
    role in both), paired with the word's Portuguese score.
    """
    if lang == 'pt':
        es_score, es_study = load_scores('es'), load_study('es')
        pairs = [(w, score[w], k) for w, k in es_study.items()
                 if w in score and score[w] >= 1 and es_score.get(w, 0) >= 1
                 and abs(score[w] - es_score[w]) <= 1.0]
    else:
        pairs = [(w, score[w], k) for w, k in study.items() if w in score and score[w] >= 1]
    groups = defaultdict(list)
    for w, z, k in pairs:
        groups[group(len(w))].append((z, k))
    return groups


def main():
    import wordfreq
    os.makedirs(CACHE, exist_ok=True)
    langs = sys.argv[1:] or ['en', 'es', 'pt']   # es before pt: pt calibrates on es
    fits_path = os.path.join(CACHE, 'fits.json')
    all_fits = json.load(open(fits_path)) if os.path.exists(fits_path) else {}
    for lang in langs:
        print(f'[{lang}] expanding')
        words = normalize(expand(lang))
        freqs = wordfreq.get_frequency_dict(lang, wordlist='large')
        table = CONFIG['known_threshold'][lang]
        print(f'[{lang}] {len(words)} words after normalizing; scoring')
        score = {f: zipf_of(freqs, sp) for f, sp in words.items()}

        # Base word: the best-scoring list word of which this word is a
        # standard inflection.
        via = {}
        if lang == 'en':
            for f in words:
                c = [(score[b], b) for b in en_bases(f) if b in score and b != f]
                if c: via[f] = max(c)
        else:
            st = stems(lang, [s for f in words for s in words[f]])
            for f in words:
                c = []
                for s in words[f]:
                    for b in st.get(s, []):
                        bf = fold(b)
                        if bf != f and bf in score and f in inflections(lang, b):
                            c.append((score[bf], bf))
                if c: via[f] = max(c)

        # Fit knownness curves per word length.
        study = load_study(lang)
        calib = calibration(lang, score, study)
        fits = {g: fit_logit(pts) for g, pts in calib.items()}
        def cutoff(g, a):
            t = threshold_for(table, a)
            return round((math.log(t / (1 - t)) - fits[g][0]) / fits[g][1], 2)

        all_fits[lang] = {
            'groups': [{'length': f'{a}' if a == b else f'{a}-{b}' if b < 16 else f'{a}+',
                        'a': fits[g][0], 'b': fits[g][1], 'n': len(calib[g]),
                        'threshold': threshold_for(table, a), 'cutoff': cutoff(g, a)}
                       for g, (a, b) in enumerate(LENGTH_GROUPS)],
        }
        json.dump(all_fits, open(fits_path, 'w'), indent=1)

        def predicted(f):
            if score[f] <= 0:
                return 0.0
            a, b = fits[group(len(f))]
            return 1 / (1 + math.exp(-(a + b * score[f])))

        def known(f):
            """(estimate, source) for one word."""
            if f in study:
                return study[f], 'study'
            best = (predicted(f), 'score')
            if f in via:
                b = via[f][1]
                cand = (study[b], 'base-study') if b in study else (predicted(b), 'base-score')
                best = max(best, cand)
            return best

        kept = []
        with open(os.path.join(CACHE, f'scored-{lang}.tsv'), 'w', encoding='utf-8') as fh:
            for f in sorted(words):
                bz, b = via.get(f, ('', ''))
                k, src = known(f)
                k = round(k, 6)   # study shares carry float noise (0.5999999 for 60%)
                if k >= threshold_for(table, len(f)):
                    kept.append(f)
                fh.write(f"{f}\t{score[f]}\t{','.join(sorted(words[f]))}\t{b}\t{bz}\t{k:.6f}\t{src}\n")
        # Manual overrides (docs/WORDS.md, "Overrides"): folded words to force in
        # (only if they're in the expanded dictionary) or out.
        ov = CONFIG.get('overrides', {}).get(lang, {})
        add = {fold(w.lower()) for w in ov.get('add', [])}
        missing = sorted(add - set(words))
        if missing:
            print(f'[{lang}] overrides not in the dictionary, ignored: {", ".join(missing)}')
        remove = {fold(w.lower()) for w in ov.get('remove', [])}
        kept = sorted((set(kept) | (add & set(words))) - remove)
        with open(os.path.join(ROOT, f'words-{lang}.txt'), 'w', encoding='utf-8') as fh:
            fh.write('\n'.join(kept) + '\n')
        cuts = ', '.join(f"{g['length']}: {g['cutoff']}" for g in all_fits[lang]['groups'])
        print(f'[{lang}] kept {len(kept)} of {len(words)}; '
              f'score cutoffs by length: {cuts}')


if __name__ == '__main__':
    main()
