# How the word lists are built

The game accepts a traced word only if it's in `words-<lang>.txt`. This document records where those lists come from, every rule applied to them, why, and how to rebuild them. If a rule changes, update this file and add a line to the decision log at the end.

## Rebuilding

```sh
brew install hunspell                     # provides unmunch and hunspell
~/.local/bin/uv run --python 3.12 --with wordfreq==3.1.1 tools/build_words.py
python3 tools/word_report.py > docs/word-filter-report.md
```

`tools/build_words.py` downloads the pinned sources into `tools/.cache/` (git-ignored), rebuilds `words-en.txt`, `words-pt.txt` and `words-es.txt`, and writes `tools/.cache/scored-<lang>.tsv` (every candidate word with its score, accented spellings, and the base word that rescued it, if any). `tools/word_report.py` turns those files into the validation report. All settings live in `tools/word_config.json`.

After changing the lists, bump `VERSION` in `sw.js` so installed copies download them again.

## Sources (pinned in `tools/word_config.json`)

| Language | Source | Version | License |
|---|---|---|---|
| English | ENABLE word list (`enable1.txt` from github.com/dolph/dictionary) | commit 233d25a | Public domain |
| Portuguese (Brazil) | VERO Hunspell dictionary `pt_BR` (github.com/LibreOffice/dictionaries) | commit 79195b0 | LGPLv3 / MPL |
| Spanish | RLA-ES Hunspell dictionaries `es_*`, all 23 regional variants (same repo) | commit 79195b0 | GPLv3 / LGPLv3 / MPL 1.1 |
| Commonness scores | wordfreq, `large` lists (Wikipedia, subtitles, news, books, web, social media) | 3.1.1 | Code Apache 2.0, data CC BY-SA 4.0 |

Expansion and stemming use Hunspell 1.7.6 (`unmunch`, `hunspell -s`).

## Step 1: expand the dictionaries

Hunspell dictionaries store a base word plus affix rules (`falar/ajkLM…`). `unmunch` applies the rules to list every form.

- **English** needs no expansion; ENABLE already lists every form.
- **Spanish**: each of the 23 regional dictionaries is expanded and the results merged. Forms with attached pronouns (*dámelo*) are ordinary Spanish spelling and are kept at this step.
- **Portuguese** needed two fixes to the rule file before expanding (done in `clean_pt_aff`):
  - **All prefix rules removed.** VERO lets prefixes like *semi-, hipo-, infra-, neo-, aero-* attach to nearly every word. Expanded, that gave 83 million forms, almost all invented (*hipoemborrávamos*, *semialimentaríamos-lhes*). Real prefixed words (*refazer*) are base words in the dictionary already, so they survive.
  - **Cut-short verb stems removed.** Some rules exist only to shorten a verb before an attached pronoun: *falamo-* in *falamo-nos*, *falá-* in *falá-lo*. Since hyphenated forms are dropped (step 2), these stems would have stood alone as non-words (*falamo*, *partamo*, *falemo*). Removed: suffix rules under flag `a` producing *-emo, -mo, -cemo, -quemo, -çamo, -jamo, -gamo, -amo*, and the rules turning *-ar/-er/-or* into *-á/-ê/-ô*. Genuine forms ending in *-mo* (*durmo*, *-ismo*, *-íssimo*) are untouched.

## Step 2: normalize

Applied to every language:

1. **Lowercase only.** Entries with a capital letter (names, places, acronyms) are dropped.
2. **Accents folded.** á, ã, â, é, ç, ñ and the rest become plain letters (Leo, 2026-11-28: accents plain, ñ = n). *coração* → *coracao*, *niño* → *nino*.
3. **Letters a–z only, 3 to 16 letters.** Hyphenated forms (*fala-se*) and anything with other characters are dropped. 3 is the shortest allowed word; 16 is enough for any board.
4. **No q without u.** The Q tile always reads "Qu", so a word with a q not followed by u could never be traced.

Sizes after this step: English 170,369, Portuguese 1,861,141, Spanish 901,405.

## Step 3: remove obscure words

Leo, 2026-11-28: obscure words out, and rejected as non-words if traced (not accepted as a bonus).

Each word gets a **commonness score**: wordfreq's Zipf scale, log10 of uses per billion words of text. 3 ≈ once per million words, 2 ≈ once per 10 million, 1 ≈ once per 100 million, 0 = never seen. A folded word's score combines all its accented spellings (*esta* + *está*). Only real dictionary spellings are looked up, not the folded form, because unaccented text is sloppy (*coracao* has a score of its own).

A word is kept if it passes either rule:

**Rule 1, own score:** its score is at or above the **word cutoff**.

**Rule 2, standard form of a common base word:** its base word (from Hunspell's stemmer) scores at or above the **base cutoff**, *and* the word is one of that base word's standard forms. wordfreq only scores about 270,000–340,000 words per language, so many ordinary conjugations of common verbs (*captavam*, *batizem*, *assumiremos*) have no score of their own. Without this rule they'd be rejected even though *captar* is a common verb.

"Standard forms" are generated from explicit tables in `build_words.py`, so derivations that the stemmer also links to the base (*arranjadonas* → *arranjar*) don't get through:

- **Portuguese verbs:** infinitive; present, preterite, imperfect, future and conditional; present, imperfect and future subjunctive; personal infinitive; gerund; participle (4 forms). Persons eu, tu, ele, nós, eles. **Not included:** *vós* forms (*falásseis*), the simple pluperfect (*faláramos*), attached pronouns.
- **Spanish verbs:** the same tenses, both imperfect subjunctives (*-ra* and *-se*). Persons yo, tú, él, nosotros, ellos. **Not included:** *vosotros* forms, *vos* forms (*embaulás*), attached pronouns (*convidádnoslo*).
- **Spelling changes** are applied from the accented infinitive: c→qu and g→gu before e (*fique*, *pegue*), g→j before a/o (*protejo*), gu→g (*distingo*), and in Spanish z→c before e and consonant+c→z before a/o (*venzo*). Irregular stems (*durmo*, *sigo*) aren't generated; those forms are common enough to pass Rule 1.
- **Nouns and adjectives (Portuguese, Spanish):** plural and feminine (-s, -es, o→a, -l→-is, -m→-ns, -ão→-ões/-ães/-ãos, -z→-ces, -or→-ora).
- **English:** base found by stripping -s, -es, -ies→y, -ed, -ied→y, -ing (with silent e and doubled consonants restored).

The generated tables can contain forms that don't exist (*sego* for *seguir*). That's harmless: a word is only rescued if it's already in the dictionary *and* the stemmer links it to that base.

Cutoffs per language are in `tools/word_config.json` under `cutoffs.<lang>.word` and `.base`.

## Validating a change

`docs/word-filter-report.md` shows, per language: totals kept and removed, the split at each commonness level, what other word cutoffs would keep (with words per generated board), and seeded random samples of removed words at each level and of rescued forms. The samples use fixed seeds, so re-running the report after a change shows comparable words.

The generator needs enough words per board: it retries up to 40 boards to reach 45 words on 4×4 and 120 on 5×5. The report's board columns show whether a cutoff starves it.

## Decision log

- **2026-11-28** English only, ENABLE list.
- **2026-11-28** Added Brazilian Portuguese (VERO) and Spanish (RLA-ES, all regional variants). Accents and ç folded; ñ folded to n. Portuguese prefix rules and cut-short pronoun stems removed.
- **2026-11-28** Obscure words to be removed and rejected as non-words. Method: wordfreq score (Rule 1) plus standard forms of common base words (Rule 2). Trial cutoffs word ≥ 2.5, base ≥ 3.0 for all languages, **pending Leo's review of docs/word-filter-report.md**. Not yet live.
