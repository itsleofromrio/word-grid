# How the word lists are built

The game accepts a traced word only if it's in `words-<lang>.txt`. This document records where those lists come from, every rule applied to them, why, and how to rebuild them. If a rule changes, update this file and add a line to the decision log at the end.

## Rebuilding

```sh
brew install hunspell                     # provides unmunch and hunspell
~/.local/bin/uv run --python 3.12 --with wordfreq==3.1.1 --with openpyxl==3.1.5 tools/build_words.py
python3 tools/word_report.py > docs/word-filter-report.md
```

`tools/build_words.py` downloads the pinned sources into `tools/.cache/` (git-ignored), rebuilds `words-en.txt`, `words-pt.txt` and `words-es.txt`, and writes `tools/.cache/scored-<lang>.tsv` (every candidate word with its commonness score, accented spellings, base word and its score, knownness estimate, and the evidence the estimate came from) and `tools/.cache/fits.json` (the fitted curves). Run all three languages together, or Spanish before Portuguese: Portuguese is calibrated on Spanish. `tools/word_report.py` turns those files into the validation report. All settings live in `tools/word_config.json`.

After changing the lists, bump `VERSION` in `sw.js` so installed copies download them again.

## Sources (pinned in `tools/word_config.json`)

| Language | Source | Version | License |
|---|---|---|---|
| English | ENABLE word list (`enable1.txt` from github.com/dolph/dictionary) | commit 233d25a | Public domain |
| Portuguese (Brazil) | VERO Hunspell dictionary `pt_BR` (github.com/LibreOffice/dictionaries) | commit 79195b0 | LGPLv3 / MPL |
| Spanish | RLA-ES Hunspell dictionaries `es_*`, all 23 regional variants (same repo) | commit 79195b0 | GPLv3 / LGPLv3 / MPL 1.1 |
| Commonness scores | wordfreq, `large` lists (Wikipedia, subtitles, news, books, web, social media) | 3.1.1 | Code Apache 2.0, data CC BY-SA 4.0 |
| English knownness | Brysbaert, Mandera, McCormick & Keuleers (2019), *Word prevalence norms for 62,000 English lemmas*, Behavior Research Methods 51. Data: osf.io/g4xrt (`English_Word_Prevalences.xlsx`, column `Pknown`) | as downloaded 2026-11-28 | CC BY-NC-SA 4.0 |
| Spanish knownness | Aguasvivas et al. (2018), *SPALEX: A Spanish Lexical Decision Database From a Massive Online Data Collection*, Frontiers in Psychology 9. Data: figshare.com/projects/SPALEX/29722 (`word_info.csv`, column `percent_total`) | file 11826623 | CC BY 4.0 |

The study files are downloaded at build time and never committed; only the filtered word lists are. The English study's license is non-commercial, which this game is.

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

## Step 3: score commonness and find base words

Each word gets a **commonness score**: wordfreq's Zipf scale, log10 of uses per billion words of text. 3 ≈ once per million words, 2 ≈ once per 10 million, 1 ≈ once per 100 million, 0 = never seen. A folded word's score combines all its accented spellings (*esta* + *está*). Only real dictionary spellings are looked up, not the folded form, because unaccented text is sloppy (*coracao* has a score of its own).

Each word also gets a **base word** when it is a *standard form* of another word in the list (*captavam* → *captar*, *oboes* → *oboe*). Hunspell's stemmer proposes the base; the word must then appear in tables of standard forms in `build_words.py`, so derivations the stemmer also links (*arranjadonas* → *arranjar*) don't count:

- **Portuguese verbs:** infinitive; present, preterite, imperfect, future and conditional; present, imperfect and future subjunctive; personal infinitive; gerund; participle (4 forms). Persons eu, tu, ele, nós, eles. **Not included:** *vós* forms (*falásseis*), the simple pluperfect (*faláramos*), attached pronouns.
- **Spanish verbs:** the same tenses, both imperfect subjunctives (*-ra* and *-se*). Persons yo, tú, él, nosotros, ellos. **Not included:** *vosotros* forms, *vos* forms (*embaulás*), attached pronouns (*convidádnoslo*).
- **Spelling changes** are applied from the accented infinitive: c→qu and g→gu before e (*fique*, *pegue*), g→j before a/o (*protejo*), gu→g (*distingo*), and in Spanish z→c before e and consonant+c→z before a/o (*venzo*). Irregular stems (*durmo*, *sigo*) aren't generated; those forms are common enough to pass on their own.
- **Nouns and adjectives (Portuguese, Spanish):** plural and feminine (-s, -es, o→a, -l→-is, -m→-ns, -ão→-ões/-ães/-ãos, -z→-ces, -or→-ora).
- **English:** base found by stripping -s, -es, -ies→y, -ed, -ied→y, -ing (with silent e and doubled consonants restored).

The tables can contain forms that don't exist (*sego* for *seguir*). That's harmless: a form only counts if it's already in the dictionary *and* the stemmer links it to that base. The base must itself be a word in the list (3+ letters).

## Step 4: remove obscure words

Leo, 2026-11-28: obscure words out, rejected as non-words if traced (not accepted as a bonus); cut short words harder than long ones; settings may differ by language; choose them from evidence.

**The rule.** Each word gets an estimate of the **share of native speakers who know it**. A word is kept if the estimate is at or above the threshold for its length, set per language in `known_threshold` in `tools/word_config.json` (each entry is "from this many letters up"). Currently, for all three languages: **70% for 3–4 letters, 60% for 5–6, 50% for 7 or more**.

The bar falls with length on purpose (Leo, 2026-11-28: include more of the longer words). Short words make up most of every board, so obscure ones clutter the missed list constantly; long words are rarely on a board, hard to find, and worth the most points, so rejecting one a player knows costs more than listing one they don't.

**Where the estimate comes from**, in order (the `source` column of the scored file):

1. `study`: the word was tested in a vocabulary study, and the estimate is the measured share. English: 61,858 words, each shown to several hundred people who said whether they knew it. Spanish: 45,389 words tested on about 170,000 native speakers (Spain and Latin America combined).
2. Otherwise the higher of:
   - `base-study` / `base-score`: the estimate for its base word (measured if the base was in the study, predicted if not). Checked against the studies: when a base word is known by ≥ 75% of people, 92–100% of its tested forms are known by ≥ 50%, and the median difference between form and base is 0.
   - `score`: a prediction from the word's own commonness score and length (see below). Words with a score of 0 are predicted 0.

**The prediction curves.** For each language and each length group (3, 4, 5, 6, 7–8, 9+ letters), a logistic curve `known = 1 / (1 + exp(-(a + b × score)))` is fitted to the study's words of that length. Length matters a lot: at the same commonness score, short words are much less known than long ones (English, score 2.0–2.5: 3–4 letters average 53% known, 5–6 letters 70%, 7+ letters 83%). Short letter strings double as abbreviations, names and foreign words, which inflates their scores. So the score a word needs to reach the threshold falls with length; the current values are printed by the build and tabled in the report (about 2.9 for 3-letter English words down to 1.3 for 9+; 3.8 down to 1.3 in Spanish).

**Portuguese has no vocabulary study.** Its curves are fitted on the Spanish study instead, using only words spelled identically in both languages whose commonness scores are within 1.0 of each other (11,663 words), each paired with its *Portuguese* score. Justification: across the 13,529 same-spelling words scored in both languages, Portuguese scores run a median 0.10 below Spanish with correlation 0.75, so the two scales are close. Consequences: Portuguese words are never judged by direct measurement, only by prediction, so the Portuguese list is noisier than the other two (names and foreign words with high scores get through: *otis*, *apex*, *vigo*), and the 3-letter curve rests on only 114 words.

**Why 70% as the starting point.** On 400 simulated 4×4 boards per language, score-only cutoffs were tested at seven strictness levels against the study data. The total number of mistakes per board (words known by < 50% kept, plus words known by ≥ 80% rejected) was lowest at 67% in all three languages and nearly flat from 60% to 75% (English 5.2 per board at 67% vs 5.4 at 60% and 75%; Portuguese 4.5 vs 4.6 and 5.2; Spanish 8.0 vs 8.7 and 8.2). 70% sits in that range. The same analysis showed why measured knownness beats score cutoffs where it exists: even the best score-only cutoff for Spanish wrongly rejected about 4–6 well-known words per board.

**Effect on boards** is tabled in the report ("Words per generated board"): roughly 120 → 90 words on an English 4×4, 340 → 130 in Portuguese, 200 → 130 in Spanish. For English and Spanish, most kept words on a board are judged from study measurements rather than prediction.

## Validating a change

`docs/word-filter-report.md` shows, per language: totals kept and removed, how each word was judged, the score cutoffs the curves imply, the split by word length, words per generated board at this and other thresholds, and seeded random samples of removed words (by length and estimate) and of kept words closest to the line. The samples use fixed seeds, so re-running the report after a change shows comparable words.

The generator needs enough words per board: it retries up to 40 boards to reach 45 words on 4×4 and 120 on 5×5. The report's board columns show whether a cutoff starves it.

## Attempt log: evidence for later changes

Every word a player traces is recorded on that device with what the game did with it: **accepted**, **rejected** (not in the list), **repeated** (already found that round) or **too short** (under the minimum length). Per word and set of languages in play, the log keeps a count of each outcome and the last date. The game is a static page with no server, so **the log never leaves the device by itself**; each player's log lives in their own browser storage (up to 5,000 words, oldest dropped first).

To act on it:

1. In the game: home screen → **Word log** → **Share log**. Save or send the text. The screen can show rejected words, accepted words or all attempts.
2. Save it as a file and run `python3 tools/check_attempts.py log.txt > docs/attempts-review.md` (after a build, so `tools/.cache/` has the scored files). Several exports can be passed at once.
3. The review gives, per language: rejected words **cut by the filter** (in the source dictionary but below the threshold, with estimate, threshold and evidence: the candidates to add back); rejected words **not in the source dictionary** (mostly mis-swipes); words **rejected then, accepted now**; and **accepted** words, least-known first (words players really find near the threshold show the bar isn't too low; one that looks wrong is a candidate to remove).

## Overrides

`tools/word_config.json` → `overrides.<lang>.add` / `.remove` force individual words in or out, whatever their estimate. `add` only works for words in the expanded source dictionary (the build lists any it ignored). Use them for single words; if a whole band of words is wrong, change the threshold instead. Record why in the decision log.

## Decision log

- **2026-11-28** English only, ENABLE list.
- **2026-11-28** Added Brazilian Portuguese (VERO) and Spanish (RLA-ES, all regional variants). Accents and ç folded; ñ folded to n. Portuguese prefix rules and cut-short pronoun stems removed.
- **2026-11-28** Obscure words to be removed and rejected as non-words. First trial: one commonness cutoff (word ≥ 2.5, or standard form of a base ≥ 3.0). Rejected after review: it removed normal words (*alternou*, *libélulas*, *oboes*, *murmuraban*) because scores alone are a noisy guide, worst for short words.
- **2026-11-28** Leo asked for a harder cut on short words, varying by language, chosen from evidence. Replaced the cutoff with the knownness estimate in Step 4 (vocabulary studies for English and Spanish, length-specific curves for the rest, Portuguese calibrated on Spanish). Threshold 70% for all three.
- **2026-11-28** Leo reviewed samples just under the line and asked for more of the longer words. Threshold now depends on length: 70% for 3–4 letters, 60% for 5–6, 50% for 7+, same in all three languages. Adds back about 16,500 English, 27,500 Portuguese and 40,700 Spanish words. 
- **2026-11-28** Leo approved the length-based thresholds; filtered lists went live. Added a log of rejected words (kept on each device, exported from the game) and manual overrides, so later changes can be based on what players actually tried.
- **2026-11-28** Leo asked for every attempt to be logged, not only rejections. The log now counts accepted, rejected, repeated and too-short attempts per word; review tool is `tools/check_attempts.py`.
