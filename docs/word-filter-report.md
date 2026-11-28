# Word filter report

A word stays in the game if an estimated share of native speakers at or above the language's threshold know it. The estimate is the share measured in a large vocabulary study when the word (or its base word) was tested, and otherwise a prediction from the word's commonness score and length, using curves fitted to those studies. Everything else is rejected as a non-word. Method and sources: docs/WORDS.md.

Samples show the accented spelling (the game drops accents).

## English

Threshold: known by at least **70%** of native speakers.

| | Words |
|---|---:|
| Before filtering | 170,369 |
| **Kept** | **89,424** |
| **Removed** | **80,945 (48%)** |

### How each word was judged

| Evidence | Words | Kept | Removed |
|---|---:|---:|---:|
| Measured in the vocabulary study | 55,451 | 41,500 | 13,951 |
| Standard form of a base word measured in the study | 44,366 | 34,905 | 9,461 |
| Predicted from its own commonness score | 62,275 | 9,353 | 52,922 |
| Standard form of a base word, predicted from the base's score | 8,277 | 3,666 | 4,611 |

### Score cutoffs the fitted curves imply

For words judged by score: the commonness score at which the predicted share reaches 70%. Short words need a higher score because short letter strings are also used as abbreviations, names and foreign words, which inflates their scores.

| Letters | 3 | 4 | 5 | 6 | 7-8 | 9+ |
|---|---:|---:|---:|---:|---:|---:|
| Score needed | 2.91 | 2.54 | 2.29 | 2.03 | 1.74 | 1.28 |
| Words the curve was fitted on | 650 | 2,255 | 3,662 | 5,598 | 13,819 | 20,567 |

### By word length

| Letters | Words | Kept | Removed |
|---|---:|---:|---:|
| 3 | 970 | 687 | 283 (29%) |
| 4 | 3,899 | 2,503 | 1,396 (36%) |
| 5 | 8,630 | 4,929 | 3,701 (43%) |
| 6 | 15,222 | 8,057 | 7,165 (47%) |
| 7–8 | 51,522 | 24,368 | 27,154 (53%) |
| 9+ | 90,126 | 48,880 | 41,246 (46%) |

### Words per generated board

100 boards each; the generator retries up to 40 times to reach 45 words (4×4) or 120 (5×5).

| Threshold | Words kept | 4×4 avg (min) | 5×5 avg (min) | 5×5 boards under 120 |
|---|---:|---:|---:|---:|
| no filter | 170,369 | 128 (46) | 252 (126) | 0% |
| 60% | 100,582 | 98 (45) | 207 (120) | 0% |
| 70% (current) | 89,424 | 82 (45) | 181 (120) | 0% |
| 80% | 75,366 | 79 (45) | 177 (120) | 0% |

### Samples of removed words

- **3–4 letters, estimated 50%–70% known (closest calls)** (563): avos, berm, carn, curs, dais, duce, fop, gul, hasp, isms, jehu, lees, lira, lota, oot, phot, pix, rial, rif, roto, sall, seg
- **3–4 letters, estimated 20%–50% known** (726): adze, aery, chid, cine, duit, dups, hunh, impi, joss, kami, kep, moil, mure, nabe, nevi, nolo, pash, paty, rhos, sago, topi, vair
- **3–4 letters, estimated under 20% known** (228): alar, birr, bubo, cark, dele, dup, fuci, gink, gley, inro, jube, knur, neb, oyez, pial, scop, sild, undy, upas, yoni, zoic, zoon
- **3–4 letters, no score and no known base word** (162): cowy, cuif, didy, dirl, duad, eyas, feod, gaen, koph, leku, liny, litu, mawn, orad, quey, rotl, sagy, sizy, snye, twae, unci, vugg
- **5–6 letters, estimated 50%–70% known (closest calls)** (2,513): astir, carnie, chafer, cohost, coteau, dingus, dreck, emirs, floes, gantry, lessee, neems, piscos, rebid, sedge, strafe, tarter, tricot, tubful, vaguer, veena, zester
- **5–6 letters, estimated 20%–50% known** (3,798): aggie, artel, dhaks, elain, frigs, gasts, gherao, gleet, milpa, netter, pollex, salals, skelps, sudds, swimmy, sysops, tibiae, usneas, vrouws, wynds, yamens, zombis
- **5–6 letters, estimated under 20% known** (861): agouti, ambary, arsis, blebby, ceros, cleeks, ephod, exarch, fetors, glozes, hoise, hoised, jalaps, lappet, mulcts, otiose, picric, platy, pleach, proem, stulls, wames
- **5–6 letters, no score and no known base word** (3,694): blimy, creesh, ethyne, evzone, fique, fluter, haets, hoddin, ignify, jotty, lingy, metage, repled, senega, sneap, telium, tondi, torten, toxine, tupiks, wherve, yupons
- **7+ letters, estimated 50%–70% known (closest calls)** (15,251): adverbially, bustline, chaplet, clayish, cosinesses, courantes, geometrizing, holisms, hyperpolarizing, indecorums, inveighing, irefully, loggias, myeloid, phlogopites, physiatrists, pompons, publicnesses, salacities, solidagos, traprock, unpoliced
- **7+ letters, estimated 20%–50% known** (10,387): aldehyde, almandines, bluetick, brattles, brocket, broidery, corundums, edictal, epigones, goatfish, homografts, incautions, ingurgitating, inviolateness, latrias, lightsome, macromere, quirting, saponification, severalty, sortilege, upswelling
- **7+ letters, estimated under 20% known** (2,615): adumbral, alphorn, anabaenas, cascarillas, casuistry, catholicon, charkha, coelenterates, condylar, equipollent, homopterous, hornito, ichneumon, illatively, mannoses, scabland, standpatters, stibnite, taborets, transferrin, usufruct, weltanschauung
- **7+ letters, no score and no known base word** (40,147): antialcoholism, bittiest, caseates, centraler, divergencies, formful, interstation, mammock, megilphs, museologists, nonpsychotic, pizzicati, porcelainizes, preclears, radiancy, rawinsonde, sacrists, sialagogue, solemnest, thigmotropism, uppiles, uptossing

### Samples of kept words closest to the line

- **3–4 letters, estimated 70%–80% known** (338): aha, bah, bani, brin, conk, flub, gnus, kerb, ley, mols, mown, muni, nary, pert, pons, prez, quay, ras, slog, teds, tora, vies
- **5–6 letters, estimated 70%–80% known** (1,356): alders, awols, blowy, bosons, cooter, daimon, fatso, foxily, hipped, karsts, kerbed, meikle, ovules, paling, peaky, phoebe, reamer, ruble, savin, spitz, testa, whitey
- **7+ letters, estimated 70%–80% known** (12,364): anorthosites, bequeathal, bromelains, cirrhosis, cosines, dialecticians, disaccharides, divestment, folates, foremothers, fumarates, gazpachos, heptagonal, homology, homozygote, immaterialist, oblasts, prebendal, rhetorician, smartens, subeditorial, thereto

## Portuguese (Brazil)

Threshold: known by at least **70%** of native speakers.

| | Words |
|---|---:|
| Before filtering | 1,861,141 |
| **Kept** | **179,264** |
| **Removed** | **1,681,877 (90%)** |

### How each word was judged

| Evidence | Words | Kept | Removed |
|---|---:|---:|---:|
| Predicted from its own commonness score | 1,705,009 | 51,054 | 1,653,955 |
| Standard form of a base word, predicted from the base's score | 156,132 | 128,210 | 27,922 |

### Score cutoffs the fitted curves imply

For words judged by score: the commonness score at which the predicted share reaches 70%. Short words need a higher score because short letter strings are also used as abbreviations, names and foreign words, which inflates their scores.

| Letters | 3 | 4 | 5 | 6 | 7-8 | 9+ |
|---|---:|---:|---:|---:|---:|---:|
| Score needed | 3.60 | 2.78 | 2.38 | 1.97 | 1.57 | 1.11 |
| Words the curve was fitted on | 114 | 675 | 1,251 | 1,469 | 3,735 | 4,419 |

### By word length

| Letters | Words | Kept | Removed |
|---|---:|---:|---:|
| 3 | 700 | 278 | 422 (60%) |
| 4 | 4,469 | 1,662 | 2,807 (63%) |
| 5 | 17,198 | 5,131 | 12,067 (70%) |
| 6 | 43,311 | 9,656 | 33,655 (78%) |
| 7–8 | 232,519 | 40,692 | 191,827 (82%) |
| 9+ | 1,562,944 | 121,845 | 1,441,099 (92%) |

### Words per generated board

100 boards each; the generator retries up to 40 times to reach 45 words (4×4) or 120 (5×5).

| Threshold | Words kept | 4×4 avg (min) | 5×5 avg (min) | 5×5 boards under 120 |
|---|---:|---:|---:|---:|
| no filter | 1,861,141 | 341 (98) | 827 (179) | 0% |
| 60% | 198,140 | 133 (45) | 276 (121) | 0% |
| 70% (current) | 179,264 | 121 (45) | 270 (121) | 0% |
| 80% | 143,115 | 105 (45) | 218 (121) | 0% |

### Samples of removed words

- **3–4 letters, estimated 50%–70% known (closest calls)** (776): afas, cati, coso, deca, desa, etas, gap, gave, huno, jaz, jour, jul, miem, nus, ori, pies, pom, ruge, siem, upei, urbe, xale
- **3–4 letters, estimated 20%–50% known** (1,208): amus, asem, cabu, ciba, coam, elei, enta, faio, fel, gebe, gima, ince, jomo, libi, oura, ragu, rane, riel, ruça, sota, zini, zoli
- **3–4 letters, estimated under 20% known** (154): acle, arpe, bagu, biar, cudo, djim, egbé, felo, fus, nhu, nhum, orle, ovil, oxus, peul, sise, sode, soim, suão, tiú, ulos, zava
- **3–4 letters, no score and no known base word** (1,091): adum, aoto, brez, eluo, fobo, hoia, iami, ianô, laxe, muiá, oacá, opsi, soeu, soez, ulca, ulom, usma, vajo, xoca, zopo, ázea, âmis
- **5–6 letters, estimated 50%–70% known (closest calls)** (4,693): adiras, ansar, arica, atóis, bijus, bígamo, calaça, carra, correi, enlata, galar, gramo, linga, livido, ogres, pasmei, pemas, piemos, pugnei, tisica, varava, ágape
- **5–6 letters, estimated 20%–50% known** (4,735): abelas, ambus, asavam, bangas, caruma, cofap, derres, desso, erices, frila, funfou, gazuas, gorra, meiri, ofegas, opavas, sainos, sedei, tosga, troam, troava, ucuuba
- **5–6 letters, estimated under 20% known** (119): aferes, avindo, avirá, butos, cuvas, dumos, eladas, elados, elasse, evaste, jigas, jocos, mejis, numos, sapus, soins, sunes, tizas, toamos, toando, toares, ícios
- **5–6 letters, no score and no known base word** (36,175): arome, barema, calfes, clundo, dolqui, doçam, forcão, funhes, galive, jardos, loadão, maidim, metrem, muentz, nital, olinas, peleco, purais, ruaras, tiloma, zendas, ócreas
- **7+ letters, estimated 50%–70% known (closest calls)** (25,141): abrasileiramento, afunilaríamos, benincasas, carreasse, charoleses, elitizassem, erotizarem, escultarmos, estripavas, franjadas, gingaras, maduraras, murraca, pedivelas, pranchemos, pterígios, refratar, siriris, sufragam, tietasses, totêmicos, transatas
- **7+ letters, estimated 20%–50% known** (4,226): acamaremos, afélios, arruasse, bezoaram, bipamos, bongadas, dicavas, feijoas, filharem, fruiremos, imitirias, iraremos, iterávamos, landais, magiávamos, mixomas, obviemos, poisadas, poisarei, trinaras, trovara, trucasse
- **7+ letters, estimated under 20% known** (32): aviremos, avirias, elariam, elarias, elarmos, elaríamos, elassem, elasses, elássemos, elávamos, evariam, evarias, evaríamos, evasses, evássemos, toaremos, toariam, toarias, toaríamos, toassem, toássemos, toávamos
- **7+ letters, no score and no known base word** (1,603,527): alienadora, amolentantes, anterofinalzões, baluartas, cambradores, cloritizava, embuçaladoronas, espampanes, formigueadões, galactagogo, hapalocerco, imunizadorzão, jereminadíssimo, manducaremos, marouvais, patristicamente, peitadoramente, prosificadinha, rebasse, riachuelenses, sonorizadinha, trofobiótico

### Samples of kept words closest to the line

- **3–4 letters, estimated 70%–80% known** (424): afia, asno, bias, caim, chia, filo, jaca, lega, lese, leso, muna, muni, non, ovei, pito, raja, rias, sila, tuco, vele, xama, zeta
- **5–6 letters, estimated 70%–80% known** (2,497): ancona, antro, arrego, bouche, bulas, catira, cidras, cingir, copel, cracas, faunos, gaudio, goeses, gênico, liarem, oponha, ourem, pecéns, rapava, sernas, sosas, zoaram
- **7+ letters, estimated 70%–80% known** (33,228): apolares, calafetarmos, cassianas, concessionas, debulhavas, diagramei, disgenesia, empacaremos, exaurirão, exclamo, lastimo, medalhariam, miosótis, nefrectomia, prognosticados, refogada, retrograde, rosnada, superdoses, tabelaríamos, tromboplastina, veleidades

## Spanish

Threshold: known by at least **70%** of native speakers.

| | Words |
|---|---:|
| Before filtering | 901,405 |
| **Kept** | **222,710** |
| **Removed** | **678,695 (75%)** |

### How each word was judged

| Evidence | Words | Kept | Removed |
|---|---:|---:|---:|
| Measured in the vocabulary study | 42,107 | 28,072 | 14,035 |
| Standard form of a base word measured in the study | 213,983 | 159,453 | 54,530 |
| Predicted from its own commonness score | 634,723 | 27,720 | 607,003 |
| Standard form of a base word, predicted from the base's score | 10,592 | 7,465 | 3,127 |

### Score cutoffs the fitted curves imply

For words judged by score: the commonness score at which the predicted share reaches 70%. Short words need a higher score because short letter strings are also used as abbreviations, names and foreign words, which inflates their scores.

| Letters | 3 | 4 | 5 | 6 | 7-8 | 9+ |
|---|---:|---:|---:|---:|---:|---:|
| Score needed | 3.78 | 2.88 | 2.51 | 2.12 | 1.75 | 1.32 |
| Words the curve was fitted on | 245 | 1,208 | 2,819 | 4,160 | 10,921 | 13,416 |

### By word length

| Letters | Words | Kept | Removed |
|---|---:|---:|---:|
| 3 | 473 | 218 | 255 (54%) |
| 4 | 2,485 | 1,424 | 1,061 (43%) |
| 5 | 9,114 | 4,662 | 4,452 (49%) |
| 6 | 22,723 | 9,920 | 12,803 (56%) |
| 7–8 | 126,454 | 47,039 | 79,415 (63%) |
| 9+ | 740,156 | 159,447 | 580,709 (78%) |

### Words per generated board

100 boards each; the generator retries up to 40 times to reach 45 words (4×4) or 120 (5×5).

| Threshold | Words kept | 4×4 avg (min) | 5×5 avg (min) | 5×5 boards under 120 |
|---|---:|---:|---:|---:|
| no filter | 901,405 | 204 (48) | 519 (126) | 0% |
| 60% | 249,658 | 135 (45) | 291 (120) | 0% |
| 70% (current) | 222,710 | 113 (47) | 268 (120) | 0% |
| 80% | 192,439 | 101 (45) | 227 (121) | 0% |

### Samples of removed words

- **3–4 letters, estimated 50%–70% known (closest calls)** (358): ajan, amis, eme, fado, fer, gin, gob, laza, lesa, mena, mogo, molo, pdte, rabí, ralo, rase, rin, rula, ruá, tac, veer, zote
- **3–4 letters, estimated 20%–50% known** (579): adro, aojo, arfe, befa, bibl, bise, chis, ciás, crol, cusa, cuy, duma, freí, geom, lota, meló, mies, peno, pilo, rile, ruca, tola
- **3–4 letters, estimated under 20% known** (265): abey, balo, cuse, dey, dux, frey, fuco, hopa, mego, mere, moxa, neis, nito, peal, peía, sula, tui, vaha, yos, zopa, zopo, zuda
- **3–4 letters, no score and no known base word** (114): afma, arfo, befe, cúes, fufe, hiña, hiñe, hiño, hiñí, irga, jedo, jopa, juño, luye, peed, resé, reyo, roño, ruad, sían, tefe, zuñe
- **5–6 letters, estimated 50%–70% known (closest calls)** (3,079): alelo, alhaje, anchar, bogue, calesa, canea, chapeo, coite, cucaña, cueles, curra, cuásar, dedil, enhilo, glauco, hiela, huyas, latera, moved, nomos, rehuyo, vareen
- **5–6 letters, estimated 20%–50% known** (4,529): afilos, alona, amnios, artejo, atendé, azimut, aúlica, bobean, brizo, cerval, copey, hipara, hitita, hostes, jamar, leudas, levosa, moarés, osean, ovaban, tarco, trapas
- **5–6 letters, estimated under 20% known** (1,277): adarme, aljez, alotan, cenia, ciaría, corlo, dotal, etites, frete, huiros, imela, jedan, jeitos, jifero, launa, llecos, maslos, nemeos, prest, reblas, seores, zendo
- **5–6 letters, no score and no known base word** (8,370): abejea, afofa, aluzas, arruás, asure, briol, cávese, empilo, junce, limalo, lotead, majad, meláis, menáis, otead, pautad, pended, pesalo, regaza, sesee, vedame, veléis
- **7+ letters, estimated 50%–70% known (closest calls)** (39,145): abastando, adecentas, ajuntaron, aturullaran, avienten, chamela, cizallan, convencionista, descuero, escanciaran, escorza, guadañamos, incensase, informad, majásemos, ministren, okuparemos, peliculares, pololear, remanecido, renguearía, requinto
- **7+ letters, estimated 20%–50% known** (29,320): cabrilleada, carmeles, chanelases, chirlabas, confutada, decuplicases, desbababas, desimanados, graduanda, grapasen, imbricabas, instilaron, melificaras, portamanteos, reamasen, rebramábamos, robladeros, salmodiar, salmodiaron, sobajásemos, solanar, zancajosos
- **7+ letters, estimated under 20% known** (5,899): abitada, adrizarían, agolaría, aherrojando, amacollabas, amblemos, bastitano, bojeada, brinquiño, cohonestes, enjullo, frumentarios, garramare, haldeara, jalbegaran, jonjabara, licnobias, logreara, logreemos, runflábamos, sitibundos, tarayal
- **7+ letters, no score and no known base word** (585,760): auscultánosla, avenirnos, chonguearais, cumpliménteselas, desactivádnoslos, desapareceréis, descansasteis, embargaríais, encarecelas, engatusarles, excítenlos, extasiándooslos, listasteis, mangonéenselos, mercerizaseis, parándonoslos, propulsádsela, pupabais, reunificándosela, sobrevertiéndose, socialicéis, transgredímelas

### Samples of kept words closest to the line

- **3–4 letters, estimated 70%–80% known** (176): afeo, aron, bufo, cavo, ceba, chic, cole, emos, eros, file, fono, kit, lela, mijo, oree, pon, rape, raps, ria, rían, siso, urde
- **5–6 letters, estimated 70%–80% known** (1,716): agüita, alada, apeas, ciclan, ensaye, gorree, gramas, gálica, levas, mapeen, matojo, mirlo, oteros, parlas, pirado, porfié, repelo, roture, roído, umbría, zulúes, échele
- **7+ letters, estimated 70%–80% known** (28,379): anticatólica, atemperaras, bocinaron, cerciorate, dolosas, embanderas, escondiéndome, espantalobos, floráramos, fumarlo, helenizarías, hincarle, jódanse, lisboetas, luxados, mapearías, meseras, obnubilo, reciprocamos, reniegues, repitiéndome, vacunarme

