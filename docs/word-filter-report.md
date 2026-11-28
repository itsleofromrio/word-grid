# Word filter report

A word stays in the game if **(1)** its own commonness score is at or above the word cutoff, or **(2)** it is a standard form (conjugation, plural, feminine) of a base word scoring at or above the base cutoff. Everything else is rejected as a non-word. Rules and reasoning: docs/WORDS.md.

Commonness is wordfreq's Zipf score: 3 ≈ once per million words of text, 2 ≈ once per 10 million, 1 ≈ once per 100 million; 0 means wordfreq has never seen the word. Samples show the accented spelling (the game drops accents).

## English

Cutoffs: word ≥ 2.5, base word ≥ 3.0.

| | Words |
|---|---:|
| Before filtering | 170,369 |
| Kept on their own score | 36,321 |
| Kept as forms of common base words | 8,809 |
| **Kept in total** | **45,130** |
| **Removed** | **125,239 (74%)** |

### By commonness level

| Zipf level | Words | Removed | Kept (own score) | Kept (base-word form) |
|---|---:|---:|---:|---:|
| not in wordfreq | 79,702 | 77,127 | 0 | 2,575 |
| 1.0–1.5 | 19,654 | 18,204 | 0 | 1,450 |
| 1.5–2.0 | 18,531 | 16,485 | 0 | 2,046 |
| 2.0–2.5 | 16,161 | 13,423 | 0 | 2,738 |
| 2.5–3.0 | 13,676 | 0 | 13,676 | 0 |
| 3.0–3.5 | 9,936 | 0 | 9,936 | 0 |
| 3.5–4.0 | 6,341 | 0 | 6,341 | 0 |
| 4.0 and up | 6,368 | 0 | 6,368 | 0 |

### Other word cutoffs (same base-word rule)

Board columns: findable words on generated boards, 100 boards each; the generator retries up to 40 times to reach 45 words (4×4) or 120 (5×5).

| Word cutoff | Words kept | Removed | 4×4 avg (min) | 5×5 avg (min) | 5×5 boards under 120 |
|---|---:|---:|---:|---:|---:|
| 2.0 | 58,553 | 111,816 | 99 (45) | 195 (120) | 0% |
| 2.5 (current) | 45,130 | 125,239 | 87 (47) | 179 (120) | 0% |
| 3.0 | 35,186 | 135,183 | 76 (45) | 169 (120) | 0% |

### Samples of removed words, by level

- **not in wordfreq** (77,127 removed): antisleep, balmacaans, beclothed, catachrestic, clagged, couldest, dicyclies, dormins, headlessness, homopterans, interjectionally, intradoses, ladanum, literalizations, melanists, outcaught, outmodes, privateness, quadruplicity, studhorses, stymy, updrying, valuational, werwolves, wireway
- **1.0–1.5** (18,204 removed): ambulate, brickfields, derogated, desexed, ferryboats, hummable, inelegance, inhalational, kinematically, metopes, officiously, papillose, perceivably, plodders, postulations, prims, reemerges, releasers, semes, storewide, subrogate, subvocal, trashier, unfix, waterbuck
- **1.5–2.0** (16,485 removed): acclimatised, altruists, armorers, assemblymen, bezoar, biotopes, decentralizing, dishonoring, divots, dunghill, flopper, infrasonic, landholdings, milkmaids, mycelial, oboes, petard, recapitulating, seismograph, sepulchral, seraphic, slavering, snowsuit, suspensory, yellowy
- **2.0–2.5** (13,423 removed): assizes, bookable, briquettes, capitalised, cheesecloth, decalogue, displeasing, epigrams, fastness, fencer, hamzah, harlots, hepatocytes, iguanas, inchoate, languidly, nondisclosure, plowman, pyroclastic, redeye, ribose, seely, swarthy, unfreeze, wellies

### Samples of words kept only as forms of common base words

bamming (bam), beaching (beach), becking (beck), braveries (bravery), brunches (brunch), calfs (calf), detoured (detour), epiloguing (epilogue), fastballs (fastball), fays (fay), flexibilities (flexibility), frankfurts (frankfurt), funned (fun), gimmes (gimme), hoardings (hoarding), invoicing (invoice), lagered (lager), lynches (lynch), mashes (mash), merchandises (merchandise), odored (odor), pipers (piper), preciouses (precious), riped (rip), saviours (saviour), smoothes (smooth), sumos (sumo), vatting (vat), versatilities (versatility), wrongdoings (wrongdoing)

## Portuguese (Brazil)

Cutoffs: word ≥ 2.5, base word ≥ 3.0.

| | Words |
|---|---:|
| Before filtering | 1,861,141 |
| Kept on their own score | 38,960 |
| Kept as forms of common base words | 37,762 |
| **Kept in total** | **76,722** |
| **Removed** | **1,784,419 (96%)** |

### By commonness level

| Zipf level | Words | Removed | Kept (own score) | Kept (base-word form) |
|---|---:|---:|---:|---:|
| not in wordfreq | 1,747,228 | 1,726,780 | 0 | 20,448 |
| 1.0–1.5 | 30,354 | 24,889 | 0 | 5,465 |
| 1.5–2.0 | 25,517 | 19,477 | 0 | 6,040 |
| 2.0–2.5 | 19,082 | 13,273 | 0 | 5,809 |
| 2.5–3.0 | 14,382 | 0 | 14,382 | 0 |
| 3.0–3.5 | 11,137 | 0 | 11,137 | 0 |
| 3.5–4.0 | 7,026 | 0 | 7,026 | 0 |
| 4.0 and up | 6,415 | 0 | 6,415 | 0 |

### Other word cutoffs (same base-word rule)

Board columns: findable words on generated boards, 100 boards each; the generator retries up to 40 times to reach 45 words (4×4) or 120 (5×5).

| Word cutoff | Words kept | Removed | 4×4 avg (min) | 5×5 avg (min) | 5×5 boards under 120 |
|---|---:|---:|---:|---:|---:|
| 2.0 | 89,995 | 1,771,146 | 138 (49) | 281 (138) | 0% |
| 2.5 (current) | 76,722 | 1,784,419 | 111 (45) | 272 (121) | 0% |
| 3.0 | 67,931 | 1,793,210 | 103 (45) | 205 (120) | 0% |

### Samples of removed words, by level

- **not in wordfreq** (1,726,780 removed): abalçadinhos, acatingadas, acevadadonas, apozemadoronas, aquaplanou, atuiríamos, camopienses, ciganadões, corrasões, debangavam, descogoteavas, domoticismo, engarrássemos, esmoicáramos, malhetamentos, maturrangueares, meconínico, olvidabilíssima, oprimissem, pubiococcígeos, quercosismo, salsonas, telodendria, trecoriano, ventilatividades
- **1.0–1.5** (24,889 removed): agárico, amalgamada, areolar, ascéticas, biotérios, canonicidade, clembuterol, delimite, diagnoses, empuxadores, engatei, ferramentes, fuzo, hortifrúti, ilhazinha, insertas, legações, lenira, linguadas, mumificar, omissivo, pneumocistose, rutas, sextavada, vacatio
- **1.5–2.0** (19,477 removed): ariri, caganeira, carvoeira, cassadas, colecistectomia, corpaço, definha, densitometria, diona, efetivadas, esfarelar, esplênico, estamparam, faraônica, fiqueis, frigido, grupa, linchada, mondes, opulenta, ovações, perenidade, pintarroxo, tamborins, tirai
- **2.0–2.5** (13,273 removed): adulterar, alternou, atravessadores, bolou, bravata, centrifugação, coalhado, coutada, deficitária, enferrujada, engomar, evasivo, fétida, godos, individualizados, libélulas, ordinariamente, peidando, pomes, probatório, pérfida, regal, ruandês, tajiques, vitivinícola

### Samples of words kept only as forms of common base words

abrangeram (abranger), ampliaremos (ampliar), assistires (assistir), coibimos (coibir), contactamos (contactar), cortávamos (cortar), deparada (deparar), detectora (detector), distancies (distanciar), encostaríamos (encostar), exercemos (exercer), extinguíamos (extinguir), ferrasse (ferrar), formatássemos (formatar), garantíssemos (garantir), gozasse (gozar), habituamos (habituar), hesitávamos (hesitar), humilhasse (humilhar), impressionamos (impressionar), interrompamos (interromper), ois (oi), prendermos (prender), produziste (produzir), requisitasses (requisitar), resolverias (resolver), sangrarão (sangrar), sininhos (sininho), socado (socar), socorresse (socorrer)

## Spanish

Cutoffs: word ≥ 2.5, base word ≥ 3.0.

| | Words |
|---|---:|
| Before filtering | 901,405 |
| Kept on their own score | 48,639 |
| Kept as forms of common base words | 34,755 |
| **Kept in total** | **83,394** |
| **Removed** | **818,011 (91%)** |

### By commonness level

| Zipf level | Words | Removed | Kept (own score) | Kept (base-word form) |
|---|---:|---:|---:|---:|
| not in wordfreq | 762,695 | 745,796 | 0 | 16,899 |
| 1.0–1.5 | 33,975 | 28,852 | 0 | 5,123 |
| 1.5–2.0 | 29,950 | 24,186 | 0 | 5,764 |
| 2.0–2.5 | 26,146 | 19,177 | 0 | 6,969 |
| 2.5–3.0 | 20,491 | 0 | 20,491 | 0 |
| 3.0–3.5 | 13,741 | 0 | 13,741 | 0 |
| 3.5–4.0 | 7,809 | 0 | 7,809 | 0 |
| 4.0 and up | 6,598 | 0 | 6,598 | 0 |

### Other word cutoffs (same base-word rule)

Board columns: findable words on generated boards, 100 boards each; the generator retries up to 40 times to reach 45 words (4×4) or 120 (5×5).

| Word cutoff | Words kept | Removed | 4×4 avg (min) | 5×5 avg (min) | 5×5 boards under 120 |
|---|---:|---:|---:|---:|---:|
| 2.0 | 102,571 | 798,834 | 116 (47) | 258 (120) | 0% |
| 2.5 (current) | 83,394 | 818,011 | 102 (45) | 229 (124) | 0% |
| 3.0 | 70,827 | 830,578 | 99 (47) | 206 (120) | 0% |

### Samples of removed words, by level

- **not in wordfreq** (745,796 removed): anchoaríais, apitonan, capuzasteis, chalaseis, cobijadora, copule, descantonas, efluye, enflores, enhatijaras, esculleren, esquilaran, estremezla, fastidiaríamos, fraccionártela, ilegitimasen, individualizala, picovolts, refugiádmelo, rustieses, sopesártelo, tusase, untáis, usurpánoslo, vulnerasen
- **1.0–1.5** (28,852 removed): afrocolombiano, apoderaría, apropiadora, claror, colocale, crestones, defraudaros, descascarado, diluiría, divertirle, erigirle, escondiéndonos, genitor, juntaos, lincharme, mulle, nanoestructuras, neuroendocrino, neutralizadora, octogésima, quedárselos, subsanables, tatuás, truenen, ultramontanismo
- **1.5–2.0** (24,186 removed): anafilaxis, artigo, artigues, atunero, cansadora, colmaba, comprándome, destinarla, duermevela, epicúrea, festivalera, jugarías, mirtos, morad, murmuraban, radicándose, refugiarnos, retenerse, rozaron, seráfica, sillero, subvierten, troja, ucranio, vístase
- **2.0–2.5** (19,177 removed): acompañarlas, alarmismo, amenidad, barrica, bilirrubina, calcárea, catador, confesionales, decisoria, dentarias, desoladas, ecua, emocionando, febles, formarnos, gametos, inductivo, jovenzuelos, lucense, oprobio, pilosos, recuperador, repugnan, voraces, ínclito

### Samples of words kept only as forms of common base words

accederían (acceder), aislarías (aislar), alertada (alertar), armaría (armar), ayunos (ayuno), baleen (balear), calentaran (calentar), cancelase (cancelar), comentábamos (comentar), concentrarían (concentrar), constate (constatar), deportaras (deportar), enderezaran (enderezar), equipas (equipar), escupirás (escupir), evolucionases (evolucionar), exigiera (exigir), faltase (faltar), finalicemos (finalizar), gustaras (gustar), interrogan (interrogar), invadieses (invadir), llovieses (llover), masajistas (masajista), melguemos (melgar), recaudaran (recaudar), recopilase (recopilar), refrescaras (refrescar), saludaras (saludar), visibilizarías (visibilizar)

