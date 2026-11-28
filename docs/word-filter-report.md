# Word filter report

A word stays in the game if an estimated share of native speakers at or above the threshold for its length know it. The estimate is the share measured in a large vocabulary study when the word (or its base word) was tested, and otherwise a prediction from the word's commonness score (wordfreq) and length, using curves fitted to those studies. Everything else is rejected as a non-word. Method and sources: docs/WORDS.md.

Samples show the accented spelling (the game drops accents).

## English

Thresholds (known by at least this share of native speakers): **3–4 letters: 70%, 5–6 letters: 60%, 7+ letters: 50%**.

| | Words |
|---|---:|
| Before filtering | 170,369 |
| **Kept** | **105,973** |
| **Removed** | **64,396 (38%)** |

### How each word was judged

| Evidence | Words | Kept | Removed |
|---|---:|---:|---:|
| Measured in the vocabulary study | 55,451 | 46,860 | 8,591 |
| Standard form of a base word measured in the study | 44,366 | 38,490 | 5,876 |
| Predicted from its own commonness score | 62,275 | 14,481 | 47,794 |
| Standard form of a base word, predicted from the base's score | 8,277 | 6,142 | 2,135 |

### By word length

"Score needed" applies to words judged by score: the commonness score at which the predicted share reaches the threshold. A value under 1.0 means any word wordfreq has seen passes. Short words need a higher score because short letter strings are also used as abbreviations, names and foreign words, which inflates their scores.

| Letters | Threshold | Score needed | Curve fitted on | Words | Kept | Removed |
|---|---:|---:|---:|---:|---:|---:|
| 3 | 70% | 2.91 | 650 words | 970 | 687 | 283 (29%) |
| 4 | 70% | 2.54 | 2,255 words | 3,899 | 2,503 | 1,396 (36%) |
| 5 | 60% | 2.05 | 3,662 words | 8,630 | 5,400 | 3,230 (37%) |
| 6 | 60% | 1.76 | 5,598 words | 15,222 | 8,884 | 6,338 (42%) |
| 7–8 | 50% | 1.16 | 13,819 words | 51,522 | 30,406 | 21,116 (41%) |
| 9+ | 50% | 0.57 | 20,567 words | 90,126 | 58,093 | 32,033 (36%) |

### Words per generated board

100 boards each; the generator retries up to 40 times to reach 45 words (4×4) or 120 (5×5).

| List | Words | 4×4 avg (min) | 5×5 avg (min) | 5×5 boards under 120 |
|---|---:|---:|---:|---:|
| No filter | 170,369 | 122 (47) | 247 (132) | 0% |
| 70% at every length | 89,424 | 85 (45) | 184 (121) | 0% |
| Current thresholds | 105,973 | 89 (46) | 186 (120) | 0% |

### Samples of removed words

- **3 letters, closest calls, estimated 60%–70% known** (76): ait, arf, bub, cur, dit, els, fay, fem, feu, fop, hin, lar, lei, nim, noh, pix, sei, sol, tet, tye, uta, yar
- **3 letters, estimated 20%–60% known** (185): amu, col, efs, fou, guv, gyp, ism, kae, lac, lam, lum, mil, moa, nom, ope, piu, rho, udo, wab, wen, yok, zoa
- **3 letters, estimated under 20% known** (21): bal, dup, eth, fid, fub, kea, kef, kex, kop, lek, mho, neb, oho, pya, pyx, ret, sab, sen, ser, yod, zax
- **3 letters, no score and no known base word** (1): vug
- **4 letters, closest calls, estimated 60%–70% known** (212): aahs, axon, curs, duro, emfs, fens, fino, heme, jell, knap, lier, luxe, muss, neem, nett, rebs, rial, snit, tare, tern, wark, zeds
- **4 letters, estimated 20%–60% known** (816): anga, baff, caca, dhak, erns, fane, gaed, ghat, gyps, harl, hong, hyps, ikat, kirs, ling, mabe, miry, rale, sard, voes, wens, yawl
- **4 letters, estimated under 20% known** (207): airt, anoa, cuke, foin, fuci, gyve, iwis, kier, knur, mina, opah, pelf, rynd, spik, suer, syph, teth, tref, wauk, waur, yeld, zebu
- **4 letters, no score and no known base word** (161): caky, emyd, fozy, gapy, gled, holp, inby, jouk, kyak, leku, liny, meou, naoi, nixe, nixy, oxim, oyes, shmo, stey, sugh, yerk, yodh
- **5 letters, closest calls, estimated 50%–60% known** (443): aider, aland, araks, begot, belie, biffs, bunds, cists, fatly, gyres, hadst, malms, mazer, piker, pukka, quint, retie, spier, terai, thunk, trows, voile
- **5 letters, estimated 20%–50% known** (1,549): cahow, cecal, daven, feria, forby, gimel, harls, hylas, neist, oasts, plage, reata, ruffe, sards, schmo, serac, stope, suber, sulfo, tofts, triol, viler
- **5 letters, estimated under 20% known** (366): adown, ataps, borty, bosky, cirri, dekko, dunch, ephod, eruct, eyrir, fichu, fillo, gowds, guans, ormer, scups, sepoy, tokay, wedel, witan, wodge, zebus
- **5 letters, no score and no known base word** (872): acmic, bawty, coude, feeze, gooky, horah, kyaks, kyars, looie, muton, omber, phpht, sewan, tolyl, umiac, unlet, urase, ureal, vinic, wawls, wisha, yechy
- **6 letters, closest calls, estimated 50%–60% known** (772): avions, avower, bewail, brayer, caners, corers, coteau, dupers, hostas, jambes, lyases, mudras, pantie, papyri, patten, prests, ravins, secant, silage, sivers, therms, ureter
- **6 letters, estimated 20%–50% known** (2,249): agamas, avisos, binocs, burans, buskin, dagoba, dentil, dorsum, dossal, glaive, ipecac, japing, lingam, mongos, opsins, pandit, sawfly, scarts, sondes, tocher, upwell, waffed
- **6 letters, estimated under 20% known** (495): aliped, atlatl, barong, brumal, brumes, buboed, causey, cherty, denary, dhobis, duello, exilic, fylfot, intima, kummel, larums, lexeme, logion, margay, wilily, wriest, yeaned
- **6 letters, no score and no known base word** (2,822): aculei, angary, chaleh, degame, farles, haulmy, hoopoo, keckle, liefer, mahzor, niding, obtest, outact, piaffe, rooser, samlet, seggar, shibah, shnook, trevet, triter, uglify
- **7–8 letters, closest calls, estimated 40%–50% known** (2,438): anaphora, censual, citatory, curacies, enfeoff, ethynyl, familism, fascines, flexures, genoises, gyrases, hollooed, lezzies, mahjongg, nelumbos, petards, strophic, subarea, syndical, thriven, tinamou, trashmen
- **7–8 letters, estimated 20%–40% known** (2,520): agnomens, apatite, autarchy, barbule, burnets, caviled, congees, draggle, flintily, flivver, fullams, gleeked, hypogeal, jacinths, jejunum, pyrolas, quinsies, ribworts, stridor, tenches, triptane, vizored
- **7–8 letters, estimated under 20% known** (1,265): anserine, aoudads, ashlars, charkhas, cleveite, conglobe, conidial, culicids, feoffing, fishgigs, gurnard, impawns, iotacism, karakul, lempira, poniard, pothers, runagate, saxtuba, stemsons, taconite, tomogram
- **7–8 letters, no score and no known base word** (14,893): allseeds, casefies, crocein, crownet, dromond, emptins, fetiales, miscited, moonsail, nylghai, postcava, resmooth, silverer, snuffily, spilings, trapeses, unwisdom, vaunter, victress, whippier, whirried, yodeller
- **9+ letters, closest calls, estimated 40%–50% known** (2,169): acetifying, antiemetic, archdeaconries, basophile, cinctures, excerptor, exodontists, horehounds, ideational, introgression, jocundities, myoclonic, parquetry, pretreating, professoriates, reannexes, scunnered, shibboleth, stonecrop, subluxation, suppuration, travertine
- **9+ letters, estimated 20%–40% known** (3,260): archimandrite, bellbirds, besetments, caryopsis, catechumen, chorionic, colloguing, cosmogony, creatural, curvetting, deliquesce, disfurnished, eremitical, ergotamines, irrefragable, kedgerees, marquisette, neoterics, oleomargarines, palanquin, sporangium, squawfish
- **9+ letters, estimated under 20% known** (1,350): algidities, balneologies, brummagems, crossopterygian, decussate, desquamation, didymiums, febrifuges, finicalnesses, fuliginous, hebetation, hellgrammite, houseleek, lespedezas, liquidambar, myrmecologists, pleaching, prolegomena, sternsons, stringhalts, susurruses, vanadates
- **9+ letters, no score and no known base word** (25,254): acrophobe, animaters, beclowned, butteriest, chaetognath, corecipients, dreamfulnesses, flichtering, honeyguides, monofuels, nidifugous, nonlegumes, nontenured, ostosises, reattaining, rechromatography, reembarks, relandscape, resemblant, saganashes, transfect, unsaturates

### Samples of kept words closest to the line

- **3 letters, estimated 70%–80% known** (97): dah, deb, dey, eau, ers, fer, fez, gan, ged, haw, hoy, ora, orc, ova, pia, pom, psi, ria, sae, syn, vie, yuk
- **4 letters, estimated 70%–80% known** (241): bods, bute, cant, daws, dyer, guff, lacs, mems, phat, prow, puce, quay, raya, reis, roux, rusk, sark, teds, tora, vies, wile, wort
- **5 letters, estimated 60%–70% known** (471): bolas, carex, covey, cyclo, fluor, gouty, hazer, hullo, jowly, julep, litho, minke, mulla, nidal, nodal, peaty, penna, raver, rials, sophy, stoat, sumac
- **6 letters, estimated 60%–70% known** (827): allyls, caroli, chooks, chuffs, comber, docent, fessed, linage, milady, oniony, opioid, parles, rishis, sarges, silvan, slakes, soudan, tubful, umbral, verite, vulvar, whelks
- **7–8 letters, estimated 50%–60% known** (2,996): alewives, amaranth, bucktail, calcitic, dharnas, ferrites, fetlocks, kibitzed, lapidate, linkman, ordines, pedalos, pollinia, provirus, repriced, surcoat, sweatier, terrazzo, tonicity, upshift, veloute, vesuvian
- **9+ letters, estimated 50%–60% known** (2,683): affiancing, aglycones, allowedly, anticathode, backcrossed, biasnesses, declinational, enervations, gladioluses, indwelling, inoculums, muscovite, otosclerosis, overblows, paillards, postmillenarian, psoralens, reuttering, slatternly, tautology, trammeled, twillings

## Portuguese (Brazil)

Thresholds (known by at least this share of native speakers): **3–4 letters: 70%, 5–6 letters: 60%, 7+ letters: 50%**.

| | Words |
|---|---:|
| Before filtering | 1,861,141 |
| **Kept** | **206,793** |
| **Removed** | **1,654,348 (89%)** |

### How each word was judged

| Evidence | Words | Kept | Removed |
|---|---:|---:|---:|
| Predicted from its own commonness score | 1,705,009 | 58,801 | 1,646,208 |
| Standard form of a base word, predicted from the base's score | 156,132 | 147,992 | 8,140 |

### By word length

"Score needed" applies to words judged by score: the commonness score at which the predicted share reaches the threshold. A value under 1.0 means any word wordfreq has seen passes. Short words need a higher score because short letter strings are also used as abbreviations, names and foreign words, which inflates their scores.

| Letters | Threshold | Score needed | Curve fitted on | Words | Kept | Removed |
|---|---:|---:|---:|---:|---:|---:|
| 3 | 70% | 3.60 | 114 words | 700 | 278 | 422 (60%) |
| 4 | 70% | 2.78 | 675 words | 4,469 | 1,662 | 2,807 (63%) |
| 5 | 60% | 2.04 | 1,251 words | 17,198 | 5,979 | 11,219 (65%) |
| 6 | 60% | 1.66 | 1,469 words | 43,311 | 11,196 | 32,115 (74%) |
| 7–8 | 50% | 0.96 | 3,735 words | 232,519 | 52,300 | 180,219 (78%) |
| 9+ | 50% | 0.44 | 4,419 words | 1,562,944 | 135,378 | 1,427,566 (91%) |

### Words per generated board

100 boards each; the generator retries up to 40 times to reach 45 words (4×4) or 120 (5×5).

| List | Words | 4×4 avg (min) | 5×5 avg (min) | 5×5 boards under 120 |
|---|---:|---:|---:|---:|
| No filter | 1,861,141 | 343 (86) | 777 (225) | 0% |
| 70% at every length | 179,264 | 120 (47) | 258 (121) | 0% |
| Current thresholds | 206,793 | 128 (47) | 276 (120) | 0% |

### Samples of removed words

- **3 letters, closest calls, estimated 60%–70% known** (77): ada, chu, dua, duo, epa, eta, fev, fie, giz, hão, iva, lai, lao, psi, quo, rom, rue, rum, tas, ufa, upo, vis
- **3 letters, estimated 20%–60% known** (249): bal, bor, cró, deã, exs, gio, heu, iau, icu, ire, joa, kgf, oja, ono, ota, plá, tis, ura, uri, vus, zie, zum
- **3 letters, estimated under 20% known** (28): ajé, axi, eté, flã, iné, ixa, izé, lur, ofa, oió, oxé, ozo, pkm, smj, tiú, uge, ulo, ulu, uto, utu, uxi, zua
- **3 letters, no score and no known base word** (68): axá, crã, cuê, cói, ejé, eão, iiá, ijé, iuí, mho, muá, ngá, obé, ojó, oló, oïl, tuí, uja, xié, xué, zês, âmi
- **4 letters, closest calls, estimated 60%–70% known** (314): adro, agas, bada, baga, bidu, bidé, fite, geas, góis, leno, miri, piva, rais, remi, sabá, sape, seno, tune, upar, upei, vime, vudu
- **4 letters, estimated 20%–60% known** (1,344): aluo, asem, baje, brca, cati, ciem, coem, crás, faim, hena, hepa, heta, lamé, maju, moho, otão, pial, tabe, tufa, vare, xoxo, zeno
- **4 letters, estimated under 20% known** (126): afer, alfo, bagu, buto, cudo, cuva, elar, elou, fugo, husa, iama, ioda, jolo, moal, nide, nuto, oeta, ogam, ovis, sapu, suro, toam
- **4 letters, no score and no known base word** (1,023): bauá, bicu, diol, duim, edro, eixa, eubá, gebu, gimo, idor, iobe, laré, meai, mogã, nacu, ogar, oïis, pofo, uádi, vodo, xaia, xeré
- **5 letters, closest calls, estimated 50%–60% known** (834): acaia, alano, apeou, arres, barri, demba, douta, díade, eidos, fetus, fidas, filos, fuste, hájis, lusca, menem, munge, nomos, suris, talar, tosas, turve
- **5 letters, estimated 20%–50% known** (2,239): acada, aluas, braia, exões, farde, feris, fonia, forde, garfe, guiza, hamsa, itere, nales, nibus, ornar, peado, polda, rause, resos, sudra, tibar, trila
- **5 letters, estimated under 20% known** (63): bajus, cilos, cofos, coios, cudos, cuvas, douns, dugas, dumos, elada, imbas, ladus, mafes, mejis, numos, oenas, padus, soins, sunes, suros, toado, toava
- **5 letters, no score and no known base word** (8,083): agreu, chufo, cispo, ealmo, engas, feire, finfa, frega, gimos, glino, ipetê, laime, lenca, mapie, messo, munjé, niple, papio, penia, pfuca, tecai, topie
- **6 letters, closest calls, estimated 50%–60% known** (1,471): abassi, butuca, canito, cotara, dormis, durmas, démodé, enfade, engode, frigem, gessos, ladear, meseta, miarei, mucura, pagine, pilcha, pincei, pinçar, sérgia, tietou, umaris
- **6 letters, estimated 20%–50% known** (2,496): amadis, brisar, cambam, certei, ganfei, ignara, jupará, justam, limpai, manzuá, morgam, mungiu, pearia, siamos, sirica, tarjei, tentai, toldei, tulita, tíbios, zainas, ínfera
- **6 letters, estimated under 20% known** (56): avirei, avirão, eladas, elando, elaras, elarei, elares, elarão, elaste, elavam, evados, evaram, evarei, evarem, evares, evasse, toados, toamos, toarem, toares, toaria, toaste
- **6 letters, no score and no known base word** (28,092): abecas, apúnia, banzas, brabes, eduzia, filita, frenar, giolho, gorguz, guaias, humosa, irruas, jagunã, liaças, momeie, quelho, sauins, vaquei, vultai, zanizo, zonzes, álpica
- **7–8 letters, closest calls, estimated 40%–50% known** (2,323): aspavas, bicames, bolanas, bongarem, carumas, doseando, esgarem, esgariam, gripavam, horariam, letraria, magiada, maçasses, obviado, quinavas, ripariam, sovariam, tibassem, toldarei, tronamos, truquem, tunasse
- **7–8 letters, estimated 20%–40% known** (964): arpoando, arpoara, barreste, bisaste, cainhos, certadas, certarão, distavas, dobasses, gavasses, imitiam, imitiram, imitiria, luvitas, mateadas, ugaremos, vidrões, vigarei, xonaste, zenidas, zenindo, zenirei
- **7–8 letters, estimated under 20% known** (25): avirias, avirmos, elariam, elarias, elarmos, elassem, elasses, elávamos, evaremos, evariam, evarias, evarmos, evassem, evasses, evávamos, toaremos, toariam, toarias, toarmos, toassem, toasses, toávamos
- **7–8 letters, no score and no known base word** (176,907): abjunja, baquios, bubático, cactais, ceradona, coajuba, enjaezai, escolmei, exuleis, gomação, gramemas, panzuara, petefes, ptérila, randitas, retonhos, revesais, sobestai, sudaria, tropegam, ubertoso, zularem
- **9+ letters, closest calls, estimated 40%–50% known** (705): alumasses, filhássemos, flipariam, folharias, garoávamos, iterávamos, justariam, lincarias, massávamos, maçaríamos, obrássemos, obviariam, rascassem, rascávamos, remiríamos, roupassem, sortirmos, tascasses, tascássemos, vadearias, vadearmos, vincariam
- **9+ letters, estimated 20%–40% known** (234): asássemos, barreriam, barrêssemos, biparíamos, bipávamos, caiássemos, certaríamos, cofiariam, cofiarias, debávamos, distássemos, faiaremos, gomássemos, guisarmos, imitirmos, imitisses, matearias, meneariam, meneassem, ratávamos, sacharemos, vogaríamos
- **9+ letters, estimated under 20% known** (7): aviríamos, elaríamos, elássemos, evaríamos, evássemos, toaríamos, toássemos
- **9+ letters, no score and no known base word** (1,426,620): abarbetadona, alcaliterrosas, almecegarias, asiarcado, caulificadinhos, chorradorazinhas, ciprestalidades, condrificarias, conficionador, diplanético, enfachocamos, enfracassem, extubadoronas, lourejadorezões, monarquiante, petalidades, provadíssimos, ranforrinco, raspamento, refutadíssimo, restauradinhas, retoricamos

### Samples of kept words closest to the line

- **3 letters, estimated 70%–80% known** (81): asa, bia, bio, bis, bit, blá, box, clã, ego, goa, han, isa, jan, jun, non, opa, ove, pia, ruo, spa, uau, véu
- **4 letters, estimated 70%–80% known** (343): acne, asna, cube, elos, fuce, gogo, gude, jipe, liou, lipo, lora, luau, napa, ogra, rami, riam, ruir, tchê, tola, unte, xara, zoei
- **5 letters, estimated 60%–70% known** (848): autue, bondo, brade, brios, cocal, coira, desai, ficai, fisas, judie, judio, larvo, lasso, ogres, pales, prana, quino, salém, sorvo, tonia, urbes, vedou
- **6 letters, estimated 60%–70% known** (1,540): adenso, biquem, biques, cismem, coiras, coisem, enviai, estofe, fitado, gusano, hitita, insiro, jônico, litiga, macero, mingas, rufava, taigas, tapira, uparam, virgos, zumbem
- **7–8 letters, estimated 50%–60% known** (5,217): aldrabe, amestrem, baldeou, basenjis, beberdes, carlinga, carnitas, casearia, chibaras, enviesar, execram, gorgorão, inervado, noética, palapas, palesta, pessário, placada, primate, rareemos, setados, talarão
- **9+ letters, estimated 50%–60% known** (3,827): adernassem, afigurássemos, aldrabarias, alveariam, apeássemos, asilariam, chavearam, enovelavam, ensaladas, esposadas, esposarias, exitaremos, gracejamos, gracejaram, grilasses, hibridados, lembaremos, lembasses, marretasses, pundonores, tamponaremos, ulcerassem

## Spanish

Thresholds (known by at least this share of native speakers): **3–4 letters: 70%, 5–6 letters: 60%, 7+ letters: 50%**.

| | Words |
|---|---:|
| Before filtering | 901,405 |
| **Kept** | **263,371** |
| **Removed** | **638,034 (71%)** |

### How each word was judged

| Evidence | Words | Kept | Removed |
|---|---:|---:|---:|
| Measured in the vocabulary study | 42,107 | 32,874 | 9,233 |
| Standard form of a base word measured in the study | 213,983 | 183,350 | 30,633 |
| Predicted from its own commonness score | 634,723 | 37,579 | 597,144 |
| Standard form of a base word, predicted from the base's score | 10,592 | 9,568 | 1,024 |

### By word length

"Score needed" applies to words judged by score: the commonness score at which the predicted share reaches the threshold. A value under 1.0 means any word wordfreq has seen passes. Short words need a higher score because short letter strings are also used as abbreviations, names and foreign words, which inflates their scores.

| Letters | Threshold | Score needed | Curve fitted on | Words | Kept | Removed |
|---|---:|---:|---:|---:|---:|---:|
| 3 | 70% | 3.78 | 245 words | 473 | 218 | 255 (54%) |
| 4 | 70% | 2.88 | 1,208 words | 2,485 | 1,424 | 1,061 (43%) |
| 5 | 60% | 2.22 | 2,819 words | 9,114 | 5,103 | 4,011 (44%) |
| 6 | 60% | 1.82 | 4,160 words | 22,723 | 10,995 | 11,728 (52%) |
| 7–8 | 50% | 1.14 | 10,921 words | 126,454 | 57,673 | 68,781 (54%) |
| 9+ | 50% | 0.65 | 13,416 words | 740,156 | 187,958 | 552,198 (75%) |

### Words per generated board

100 boards each; the generator retries up to 40 times to reach 45 words (4×4) or 120 (5×5).

| List | Words | 4×4 avg (min) | 5×5 avg (min) | 5×5 boards under 120 |
|---|---:|---:|---:|---:|
| No filter | 901,405 | 197 (46) | 499 (156) | 0% |
| 70% at every length | 222,710 | 123 (45) | 252 (128) | 0% |
| Current thresholds | 263,371 | 122 (45) | 280 (122) | 0% |

### Samples of removed words

- **3 letters, closest calls, estimated 60%–70% known** (35): aja, ají, bah, dir, fer, her, iza, loe, mir, oyó, pin, pol, pos, puf, qui, rae, reí, ruá, tac, too, uve, yes
- **3 letters, estimated 20%–60% known** (158): apa, aya, caj, dad, eta, evo, fig, fol, fra, gin, huy, kas, loa, mur, mus, nro, ros, sic, sil, upa, ura, íes
- **3 letters, estimated under 20% known** (61): ami, bey, ble, blv, ció, cui, dom, erg, gro, luí, oes, orí, oíl, rob, rus, rvd, sel, sía, tpo, tui, uzo, xto
- **3 letters, no score and no known base word** (1): lúe
- **4 letters, closest calls, estimated 60%–70% known** (142): ajan, ajas, cuno, dalo, dolo, impr, incl, inri, laso, lora, mead, mena, moya, muta, orno, osca, osco, peta, raíl, tura, yaya, zote
- **4 letters, estimated 20%–60% known** (602): abia, befa, daca, erro, fose, fuel, hoya, lega, lesa, mase, mene, moyo, olio, orea, raer, reda, rilo, temu, toas, triá, yute, zeda
- **4 letters, estimated under 20% known** (204): arjé, arlo, azoe, balo, bina, bita, bojo, cefo, dimo, doga, fuño, grao, icho, joyo, juta, lene, maro, mejí, olee, opón, orís, oxee
- **4 letters, no score and no known base word** (113): ajea, avén, gibe, gruí, hiña, hiñe, izad, jedo, jite, juñe, juñí, lúes, moer, ojar, ovad, oxte, rogá, roñe, ruñe, sían, zums, zuña
- **5 letters, closest calls, estimated 50%–60% known** (457): ananá, atoro, brega, deles, fulja, galga, gamos, hatos, hiero, hollé, lises, moved, oidor, punir, raían, ripia, sajar, sajas, serna, serpa, sopeo, sopes
- **5 letters, estimated 20%–50% known** (1,584): airón, alfoz, anona, apere, asnal, ceiba, cread, códec, guarí, hobos, manad, morid, osáis, pansa, parce, pelvi, polas, renco, sarda, sosia, yanta, ázimo
- **5 letters, estimated under 20% known** (473): anuos, aquea, azoes, bitar, cenia, corps, delga, estro, fuñar, holco, huiro, leteo, macis, nemeo, nioto, noray, pravo, samia, taray, tocia, zopas, zulla
- **5 letters, no score and no known base word** (1,497): abuzo, adiás, ampro, hispí, izalo, izáis, jites, latid, líela, miela, mocar, momee, nafra, nejas, oxead, poded, pujad, rajad, topeo, urdid, valed, vezas
- **6 letters, closest calls, estimated 50%–60% known** (1,106): argüía, caraca, cunita, freído, gatazo, hollar, horada, iteren, libado, llagar, macana, malven, mesana, pasote, pitusa, plises, raemos, remedo, remese, sígala, tebeas, toldes
- **6 letters, estimated 20%–50% known** (2,945): arcara, azuelo, cedizo, chineo, cucase, fincho, galleo, garrón, guacal, hendía, irakís, monago, nalgar, nonius, novada, ovasen, payesa, releja, riscan, tolmos, votalo, yertos
- **6 letters, estimated under 20% known** (804): bielgo, bitare, catite, elatos, esteva, habada, hachos, harbar, hiemal, hoques, luirás, lurtes, marces, marcir, marojo, muquía, musivo, pianes, rautas, tegual, vahara, ácigos
- **6 letters, no score and no known base word** (6,873): abitad, abolso, adrece, alonas, apeala, arrobe, atoéis, belesa, cursad, desuco, enlome, ensugo, filelí, fríalo, gamito, herila, jabren, lambeo, ruchen, topame, vahees, vivila
- **7–8 letters, closest calls, estimated 40%–50% known** (4,000): adeheses, aforraba, agostaba, aruñaste, barcina, barraras, dignasen, envinado, espejear, hiparías, ignitas, oliscas, oseares, otorrea, pagales, pistasen, reatabas, remansa, rendaron, sanarle, tendéis, torcerlo
- **7–8 letters, estimated 20%–40% known** (5,977): acibara, aguaites, alomase, aojadas, aovaron, bardaba, baticola, bojedal, báquico, cervunas, conduren, cucabas, desasnar, docenos, hesitara, leudaban, mayares, metalla, muíamos, quelonio, roznado, suberoso
- **7–8 letters, estimated under 20% known** (2,488): abarloar, adrabas, adramos, agnación, amancay, cnidario, dotales, efrateos, enastaba, estaches, facistol, irrogada, irrogare, juncino, lilaila, litemos, mufliré, nepente, oxeados, papalino, ratanias, sármata
- **7–8 letters, no score and no known base word** (56,316): alufrara, bruzando, calotee, cohetera, custres, despernó, deturpad, dilusivo, doméñese, enligase, entuerta, fijante, hebilles, huaquea, jopeada, lenizado, rearaste, reguilen, rocíelos, sacíenle, voseares, yermase
- **9+ letters, closest calls, estimated 40%–50% known** (7,435): amonedemos, arrancharíamos, asesarías, carrozasen, centiloquios, compelemos, corveteábamos, desarrebujando, encintemos, enjaguabas, fritarías, impelerías, impelieses, inelegancia, occitanas, oseábamos, palmitieso, parangonasen, primorearan, testarada, trastejaras, tumultuarían
- **9+ letters, estimated 20%–40% known** (11,908): abatanarías, anchicortas, anublaron, arrostran, borbollare, contingentase, desopilaste, desriscaríamos, discantado, ensoberbecido, erasmianos, escarmenaría, espalmabas, esplenios, esquitarían, gusarapientos, indostano, macadamizar, molenderas, molturaron, reargüiré, topetados
- **9+ letters, estimated under 20% known** (3,411): abarloáramos, accitanos, alotarían, bitáramos, cabrahigó, conreando, encocoraras, enguizgamos, enguizgara, escarpidores, gulusmeaban, gulusmear, hollinientas, laciniado, leptorrinos, muquieses, murciaremos, proejarían, runflados, saltaembarcas, suportada, torviscos
- **9+ letters, no score and no known base word** (529,444): afínenoslos, ahórquese, argamasabais, ascenderlas, comisquease, condimentándome, coordinándooslas, desapoyabais, despatarro, engrasádmelo, envolviéndonoslo, homenajealo, homenajeárnoslo, imbuiéndonoslo, intercaládmelos, jaropearas, metémelas, quimifico, repriéndalos, resguardadlas, teraamplios, unificárnoslo

### Samples of kept words closest to the line

- **3 letters, estimated 70%–80% known** (27): abc, ara, bla, can, che, coz, der, efe, ing, iré, jan, kit, lic, mea, neo, núm, rap, ria, ríe, set, sra, yen
- **4 letters, estimated 70%–80% known** (149): anca, asía, bloc, cale, cavo, coba, dilo, fome, luxa, malí, meno, neas, oreo, rozo, rían, sera, sima, somo, urdí, vado, vede, vedo
- **5 letters, estimated 60%–70% known** (441): alelí, altea, azule, boros, bosón, caneo, cariz, chafa, chalo, corza, fleta, grajo, grifa, mecos, okupa, quina, rulas, trice, votad, váter, yerro, zumbo
- **6 letters, estimated 60%–70% known** (1,075): abalar, abalen, abrevo, bajala, choclo, encino, jarreo, jonios, landes, leyese, loares, machen, maculo, perola, rasara, reculo, rehuye, remoce, rosaba, ruegas, súbeme, viváis
- **7–8 letters, estimated 50%–60% known** (5,095): acudáis, afinarlo, alabadlo, arrancad, chocarlo, desdigo, desvivió, empozado, fulgida, gibelina, hamacada, manicuro, mazaran, ocupéis, pirulas, provecta, pídanles, sajados, trabucas, tuerzas, urogallo, zurrara
- **9+ letters, estimated 50%–60% known** (8,795): argentare, aturullemos, barruntaron, cablegrafiasen, cantareras, corporeizado, descotábamos, empicotases, enceguecí, endurabas, engaitasen, enjaretaba, enseñoreo, esquejadas, intricando, judaizábamos, paranomasia, periostitis, rastrojando, remondaron, tingladillo, triscasen

