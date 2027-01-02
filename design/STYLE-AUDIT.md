# Current visual consistency audit

Current release is **Waldpost 10.2** (Entwicklung 10.2.1: the den toolbar has no map button for any player; the map stays in the forest; released 6 Dec 2026 from Entwicklung 10.1.5: all 17 Rätsel approved, including «Mengen abziehen»; the children's version starts with «Wer spielt?», has no review function; development continues as 10.2.x; earlier 10.0.0 had 16 released Rätsel; Entwicklung 10.1.5: the three player cards are one set from the woodland-finds sheet, Ahornblatt (child), Tannenzapfen (Gast) and Eichel (Entwicklung), owner's choice from three sets; 10.1.4: the child's card shows a painted Pilz instead of the Fuchs, and the review GitHub connection stays on the device until disconnected; 10.1.3: every app start shows «Wer spielt?» on the den painting, a paper card with three picture-and-name cards, a painted object for each player (since 10.1.5 Ahornblatt, Tannenzapfen, Eichel), and the installed/published versions of both copies with one update button, measured without scrolling at 1080 × 810, 390 × 844 and 320 × 640; Settings starts with «Spieler» and its log section is «Spielprotokoll»; Entwicklung opens the separate development version at …/dev/ with review and its own save; 9.4.49: the play log keeps about six weeks of Rätsel data and summarizes old forest walks first; Fuchs, the mailman and the friends stand beside each other instead of inside each other; 9.4.48: Zahlennachbarn: once a field is filled, earlier retry rings disappear, because that number can be right for the next field; 9.4.47, release review of 9.4.46: Mengen zählen is retired, so Eichhörnchen hosts only Gegenstände merken; Zahlennachbarn fill their fields in order, davor first; a round of «Lesen und verstehen» never shows a picture twice and its rule no longer mentions single words; without any released Rätsel the den has no letter and Settings explains why; 9.4.46: three rhyme cards corrected after review; 9.4.45: fish stand in rows of five, 56 px on tablets, compared groups one above the other on phones; three rhyme cards; 9.4.44, release review of 25 November: Zahlennachbarn are tapped instead of dragged, and a tapped number jumps to its place; a solved pattern, row or memory row shows the chosen picture green in its gap; on 320 px phones the fish and berry Rätsel use 38/34 px pictures so their answers stay on screen; the den painting on phones is framed by a blurred, darkened copy instead of a sharp second one; friend and courier pins stay clear of the letter counter, map and settings; «Lesen und verstehen» has 113 Aufgaben with plausible wrong pictures; 9.4.43: six reading Rätsel are one Rätsel of Dachs, «Lesen und verstehen», with harmonised prompts; patterns stay on one line; no paper halo or host hop on success; plain meadow; accessible names for compare, memory, pattern and picnic; a stranded letter moves to a friend who can play; 9.4.42: one success look: every solved part turns green like a correct answer tile, never a band, so Zahlennachbarn and Mengen vergleichen show green again; neighbour row cards share the answer tile shape; cell grids shrink with the paper so nothing leaves the frame on 320–390 px phones, release review B-1; 9.4.41: one Rätsel layout for all 22 Rätsel, [RAETSEL-LAYOUT](RAETSEL-LAYOUT.md): smaller paper, two type sizes, one frame, cell and empty-field style, one picture size, one success look without «Das passt!», a flat mirror, centred small quantities and shorter titles and questions; measured on all 797 Aufgaben at 1080 × 810 and 390 × 844 with no overflow or sideways scrolling; 9.4.40: no read-aloud anywhere; Zahlennachbarn success like the other Rätsel; one acorn size in Mengen zählen; Biber's felled wood no longer walls off his place; 9.4.39: the adult review ends with the same celebration as child play; 9.4.38: correct-answer confetti is always leaves, flowers and acorns, for every host; 9.4.37: celebration heading «Juhuii, geschafft!»; 9.4.36: German picture names for screen readers and the picture library; 9.4.35: local animals instead of zoo animals; 9.4.34: answer cards without position pattern; 9.4.33: owner-supplied habitat paintings and the fixes from the 9.4.32 release review; 9.4.32: given neighbour numbers are no longer offered as choices; 9.4.31: no letter on the den pin when Fuchs goes home to sleep; 9.4.30: placed neighbour cards leave the choices; 9.4.29: postman waits 28–34 m away, no long fox shadow at dusk; 9.4.28: dialog buttons fit their labels, letter slider fill follows the knob, no stray «null» in Rätsel-Prüfung; 9.4.27: 22 November Rätsel review: sequence retired, clearer animal questions, stable neighbour and memory layouts; no artwork changes), with the habitat art from 9.4.25. The canonical medium remains **`waldpost-watercolour-pencil-v1`**, with frozen animal and object reference pixels and **99** complete forward image-generation prompts.

## Gelieferte Lebensräume und Release-Prüfung · 9.4.33

Die zwölf Gastgeber-Hintergründe sind jetzt die vom Eigentümer gelieferten Bilder. Bildaufbau und Gastgeberzuordnung bleiben, die Malweise ist die weiche Bilderbuchwelt von Bau und Wald. Dadurch fällt der Stilbruch zwischen Welt und Rätselseiten weg. Lernbilder, Porträts, Steuerelemente und Briefe bleiben im kanonischen Aquarell-/Buntstiftstil. Die bisherigen Aquarellszenen sind mit Quellen und Aufträgen [archiviert](../legacy/design-history/2026-11-23-watercolour-habitats/README.md).

Alle Leserätsel haben dasselbe kompakte Lesefeld mit Bildantworten bis 184 px auf dem Tablet, die Zahlenkarten stehen aufsteigend und die gezählten Fische sind grösser. Die Seiten passen weiterhin ohne Scrollen auf das iPad (7956 Aufgaben- und Zustandslayouts geprüft). [Alle Änderungen und die Auswirkungen auf die Freigaben](../legacy/before-10.0.0/docs/RAETSEL-FEEDBACK-2026-11-23.md)

## Lebensräume hinter den Rätseln · 9.4.25

Jeder der zwölf Gastgeber hat eine eigene gemalte Landschaft: Blumenwiese, Berg, Sumpf mit Steg, Nadelwald, Birkenhain, alter Buchenwald, Biberteich, Baumstrunk, Unterholz, Wasserfallbecken, Bach oder Dachsbau. Alle 23 Rätsel verwenden beim Spielen, in Galerie- und Prüfrunden sowie bei der Feier denselben Gastgeberort. Die Aufgaben, Antwortbilder und Papiermasse bleiben gleich; die Menüs behalten die vorhandene Waldlichtung.

Die zwölf neuen Bilder folgen der kanonischen Aquarell-/Buntstifttechnik. Die Original-PNGs, vollständigen Anfragen, Referenzhashes und WebP-Exportmanifeste sind aufbewahrt. App und Offline-Cache steigen auf 9.4.25; alle Landschaften gehören zum vollständigen Download. Der Revisionsgenerator berücksichtigt jeweils die tatsächlich verwendete Szene. Auf Wunsch des Eigentümers übernimmt 9.4.26 bestehende Freigaben über diesen reinen Hintergrundwechsel hinweg. Die exakt gebundene Kompatibilitätskante von `61ef045` erhält alle 23 Rätsel und 794 unveränderten Aufgaben samt früheren kompatiblen Freigaben. Offene Aufgaben, spätere Ablehnungen und Kommentare bleiben wirksam. Es werden keine Entscheidungen erzeugt oder Review-Daten geschrieben. [Bildvergleich und echte Handy-/Tabletseiten](../legacy/before-10.0.0/design-evidence/2026-11-22-habitats/README.md)

## Navigation · 9.4.22

Game and menu navigation share a cream circular frame and parchment border. The den toolbar shows an envelope for the first invitation and switches to the map after opening it.

## Rätselprüfung vom 20. November · 9.4.21

Die beurteilten Seiten verwenden die vorhandenen gemalten Motive für Fliegen, Baumgruppen und nachvollziehbare Arbeitsschritte. Die 25 Bildfolgen tragen kurze Bildlegenden. Falsche Bild- und Zahlenkarten wackeln am Ziel und kehren an den Ausgangspunkt zurück. Bei reduzierter Bewegung bleibt die gestrichelte Rückmeldung sichtbar. Der aktuelle Vergleich umfasst 23 Rätsel mit 794 Aufgaben. [Aufnahmen](../legacy/before-10.0.0/design-evidence/raetselvergleich/README.md) · [Originalprüfung](https://github.com/MrTolchock/waldpost/blob/00a96aea8d4ad7044d2cb1ad26bf439418df6d74/reviews.json)

## Rätselseiten im direkten Vergleich · 9.4.20

Der Vergleichsbogen stellt alle 24 Rätsel bei identischer Tabletgrösse nebeneinander. Gleichartige Auswahlkarten teilen die verfügbare Breite, Bildunterschriften beim Mengenvergleich verwenden die gemeinsame Kontextgrösse. Die gestrichelte Fehlermarkierung liegt innerhalb der Karte oder Gruppe. Sie verschiebt weder das Motiv noch die benachbarten Antworten. Die Additionsaufgabe dokumentiert beide Antwortzustände. [Vergleichsbogen und Einzelaufnahmen](../legacy/before-10.0.0/design-evidence/raetselvergleich/README.md)

## Quiet answer feedback and uniform puzzle tiles — 9.4.19

Correct answers no longer display a green check badge. The shared soft highlight, accessible «Das passt!» announcement, sound, 900 ms advance and celebration remain. Distribution and neighbouring-number tasks retain their text confirmation without the small check icon. The memory task's deliberate «Ich habe sie mir gemerkt» control keeps its existing utility icon.

The Settings buttons read «Rätsel-Galerie» and «Rätsel-Prüfung». Both overviews use the same full-width grid tiles, a shared 300 px minimum height and equal-height rows. Explicit stretch overrides the general menu-button alignment; empty grid columns remain reserved when filtering, so a single result keeps the same width. Long titles and review details wrap inside the tiles.

All 849 task definitions and picture pixels are unchanged. An exact presentation migration from `1e48d04` preserves existing review decisions across the feedback-only change, retaining previous restrictions on changed or reassigned tasks. No editorial approvals or review-data writes are included. Runtime and offline cache versions advance together. [Real-renderer evidence](../legacy/before-10.0.0/design-evidence/2026-11-21-puzzle-feedback/README.md) covers phone/tablet overviews and solved tasks.

## A sett worth visiting — 9.4.18

Dachs' sett was a smooth dome with stone-grey horseshoe arches for entrances, roots lying on it like painted stripes, a ribbed dome of bedding that read as a beehive and ferns poking through its sides. The bank is now part of the ground, so the wood's moss, grass and flowers grow on it, with a face of warm dug earth and a fan of trodden soil in front. Its two ways in are dark D-shaped tunnels that one really looks into, under a thick lip of soil; a root of the old oak arches over the main one, rootlets hang into it, and the oak's roots grip the bank. Lumpy heaps of thrown-out soil, a heap of drying hay with loose stalks, stones, a fallen branch, oak leaves, ferns, bluebells, wood anemones, primroses, campions, moss and mushrooms complete it; Dachs stands beside the entrance instead of in front of it. Character art, painted UI, map, learning pictures and all puzzle definitions and presentation revisions are unchanged; no puzzle needs new review.

## Balanced puzzle page on the 9th-generation iPad — 9.4.17

The task panel now grows into the available tablet height and centres its contents, with answers below it and comfortable bottom padding. Single-picture tasks use a larger, uniformly scaled illustration. Grid and group layouts retain their complete widths and original artwork proportions. Phone layouts retain vertical scrolling when necessary. Child and gallery rounds show only the five progress leaves; adult review keeps its exact position in the complete task pool.

The shared back button has a 48 px cream circle, a thin parchment border, no shadow and a smaller 28 px illustrated arrow. There is no rule-speaker button any more (9.4.40). Puzzle text uses bundled Andika with three primary roles: context/captions 14/16 px, instructions/text controls 22/26 px and scored words/numerals/answers 29/34 px on phone/tablet. Dragged cards retain their source typography.

All 849 task definitions and their original picture pixels remain unchanged. An exact presentation migration from `301e506` preserves existing decisions for these 24 puzzles, including decisions for the two recently introduced activities. Earlier restrictions on reassigned or changed tasks still apply. The catalogue is regenerated without creating approvals or writing the review-data branch. Runtime and offline cache versions advance together.

The expanded layout suite checks every task and saved interaction state at eight tablet viewports and one phone viewport. It additionally checks that artwork remains visible, controls stay within the page, simple tasks occupy the middle and lower screen, the back frame matches, and scored word/answer sizes agree. [Real-renderer evidence](../legacy/before-10.0.0/design-evidence/2026-11-20-puzzle-balance/README.md) includes the reported Nest task, portrait layout and the dense four-friend distribution task. Browser emulation does not replace a physical Safari check.

Validation passed for 8,874 task/state layouts (7,888 tablet and 986 phone), all 24 puzzles in child/review visual checks, native mouse/touch/keyboard input and saved partial work, shared back navigation, adult review numbering, model and exact-revision compatibility checks, and the canonical-style/map/library/handoff/design/offline checks.

## Zwei Rätsel bei jedem Brief-Freund — 9.4.16

Alle zwölf Brief-Freunde erhalten je zwei thematisch passende Rätsel. Die [Zuordnung](../docs/RIDDLE-FRIENDS.md) verteilt die bestehende Sammlung und ergänzt Farbwörter beim Eisvogel sowie Formen in verschiedenen Lagen beim Steinbock. Damit umfasst die Sammlung 24 Rätsel und 849 Aufgaben. Die Blaumeise behält Reime und Silben, der Dachs ordnet Naturveränderungen und Bildgeschichten, das Eichhörnchen zählt und merkt sich Waldschätze. Fisch erhält wieder Briefe, sobald eines seiner aktuellen Rätsel freigegeben ist.

Beim Reh führt das Weg-Rätsel zum Wald und um Felsen herum. Beim Fisch zeigen Addition und Mengenvergleich Fischgruppen. Die beiden neuen Aktivitäten verwenden vorhandene Blumenbilder und die gemeinsamen geometrischen Formen. Die Sprachaufnahmen für diese fünf Aktivitäten passen zum aktuellen Text und verwenden dieselbe mitgelieferte Sprecherin. Gedrehte Formen erhalten genügend Platz für ihre Ecken. Die Originalproportionen aller Bilder und die bestehenden iPad-Abmessungen bleiben geprüft.

Zwölf unveränderte Rätsel mit 485 Aufgaben behalten ihre bisherigen Freigaben. Die zehn neu zugeordneten Rätsel mit anderem Gastgeber sowie die beiden neuen benötigen eine aktuelle Prüfung. Ihre früheren Entscheidungen und Aufgaben-IDs bleiben nachvollziehbar; die geprüfte Ausgangsversion ist Git-Commit `9bd41c8`. Der Code erzeugt keine redaktionellen Freigaben.

Der Zuordnungstest prüft zwei vollständige Briefbeutel mit allen zwölf Freunden und beiden Rätseln je Freund. Der Browsertest öffnet die Galerie bei jedem Freund und prüft Gastgeber, neue Bilder, neue Aktivitäten sowie richtige und falsche Touch-Antworten auf Tablet und Telefon. Die Layout-Prüfung umfasst 5.916 Aufgabenansichten, davon 4.930 iPad-Ansichten ohne Scrollen. Die [Bildbelege](../legacy/before-10.0.0/design-evidence/2026-11-20-friend-assignments/README.md) stammen aus dem echten gemeinsamen Renderer mit wegwerfbarem Speicher und abgefangenen Review-APIs.

## Steinbock-Aufstieg und Wasserübergänge auf der Karte — 9.4.15

Die Bildkarte zeigt den neuen Aufstieg vom Höhlenweg mit einer Kehre bis zum Steinbock-Felsen. Am Bach neben dem Fuchsbau liegt jetzt eine erkennbare Holzbrücke. Am Auslauf des Biberteichs ersetzt ein unregelmässiger Damm aus Ästen das bisherige rechteckige Brückensymbol. Der Bach bleibt zwischen Teich, Damm und Brücke durchgehend erkennbar.

Die Kartenkalibrierung enthält nun 30 Bezugspunkte mit 54 Dreiecken. Neue Bezugspunkte binden Einstieg, Kehre, oberen Wegabschnitt, Wegende und beide Dammenden an die tatsächlichen Weltkoordinaten. Brücke und Steinbock-Markierung sind auf die neue Zeichnung abgestimmt. Die ursprüngliche Malerei sowie beide Generierungsanfragen mit kanonischen Referenzen sind dokumentiert. Die [Kartenbelege](../legacy/before-10.0.0/design-evidence/2026-11-20-map/README.md) stammen aus dem echten Dialog auf Tablet und Telefon.

## Unverzerrte Rätselbilder auf dem iPad — 9.4.13

Die verkürzten Biber-Reihen hatten Bildfelder von 56 × 48 px auf kleinen iPad-Ansichten und 56 × 40 px auf Telefonen. Die Bilder übernehmen jetzt die verfügbare Höhe und passen ihre Breite proportional an. Doppelbilder im Rätsel «Zeitliche Abfolgen ordnen» bleiben ebenfalls quadratisch und stehen vollständig nebeneinander, auch nach dem Platzieren einer Karte. Die Original-Bilddateien bleiben unverändert.

Der erweiterte Browsertest prüft alle 794 Aufgaben mit gespeicherten/gefüllten Zuständen: **4.655 iPad-Ansichten** bei fünf Bildschirmgrössen passen ohne Scrollen, weitere **931 Telefonansichten** behalten ihre Bildproportionen. Er prüft jetzt die tatsächlichen Bildabmessungen und die Grenzen von Doppelbildern; vor der Korrektur schlug diese Prüfung fehl. Der gemeinsame Design-Test prüft zusätzlich alle 22 Rätsel auf Tablet und Telefon. Die [Vorher-/Nachher-Belege](../legacy/before-10.0.0/design-evidence/2026-11-20-picture-proportions/README.md) stammen aus dem echten Renderer.

Die reine CSS-Korrektur verändert keine Frage, Antwort, Regel, Schwierigkeit, Interaktion oder Bildpixel. Eine exakt an die vorherigen und neuen Darstellungs-Hashes gebundene Kompatibilitätskante erhält bestehende Aufgabenfreigaben; die Baseline ist gegen Git-Release `02b7c53` geprüft. Es werden keine Freigaben erzeugt und keine Review-Daten geschrieben.

## Rätsel alphabetisch von A bis Z — 9.4.12

Galerie und Rätsel-Prüfung sortieren ihre Rätselkarten aufsteigend nach dem sichtbaren Namen mit Schweizer deutscher Sortierung (`de-CH`). Die Reihenfolge bleibt auch nach dem Filtern nach Freund alphabetisch. Die Sortierung betrifft nur die beiden Erwachsenenansichten; Aufgaben, Freigaben, interne Kennungen und die Auswahl der Rätsel in der Briefreise bleiben unverändert.

## Schliessen-Symbol, Briefstatus und kurze Rätselnamen — 9.4.11

Fenster verwenden ein neues gezeichnetes X in der Symbolfamilie von Karte, Einstellungen und Zurück-Pfeil. Der gemeinsame Schliessen-Knopf behält seine zugängliche Beschriftung, mindestens 48 px und die bestehende Bedienung. Der Briefstatus ist nun rund und nutzt denselben Rahmen, dieselbe Grösse und denselben Schatten wie Karte/Einstellungen; er steht unmittelbar links von der Karte und bleibt eine reine Statusanzeige.

Die sieben Namen lauten Mengen vergleichen (Biber), Muster fortsetzen, Mengen addieren, Mengen verteilen, Schritte im Raum planen, Gegenstände merken und Muster spiegeln. Die Aufgaben, Regeln und Bilder der Rätsel bleiben unverändert. Alle 794 Aufgabenrevisionen und alle 22 Rätselrevisionen sind vor/nach dieser Änderung identisch; Freigaben werden weder zurückgesetzt noch erzeugt.

Die [Bildbelege](../legacy/before-10.0.0/design-evidence/2026-11-20-navigation/README.md) zeigen den echten Renderer. Die bestehende Bild-/Navigation-Prüfung vergleicht Rahmen und Reihenfolge auf Tablet, Telefon und im Querformat sowie die echte Schliessen-Aktion. Modell-, Stil-, Katalog- und Bildquellenprüfungen verwenden keine echten Review-Schreibvorgänge.

## The way up to the Steinbock can be walked — 9.4.10

On the iPad Fuchs could not go up the new way: a tap up there sent him nowhere or the long way round. The 1 m path grid saw the ledge as broken (too narrow at the hairpin and the top turn, with a step where two parts met), so routes went round by the summit trail (about 100 m). The way now runs along the foot of the face, round a rounded hairpin, back across the face and up onto the rim beside the crag; it is level across, eases into level landings at its turns, and its core counts as walkable like the crossings. The route from the cave's path to the Steinbock is now about 33 m, and taps on the ledge or the rim bring Fuchs up. One small boulder beside the crag moved 1.3 m so that the way along the rim passes it. The look of the zigzag is kept; the drawn map still does not show it.

## Rätsel, Aufgaben und aktuelle Reviews — 9.4.9

Die neun neuen [Review-Hinweise vom 19. November](../legacy/before-10.0.0/docs/RAETSEL-FEEDBACK-2026-11-19.md) sind umgesetzt. Die Sammlung enthält 22 Rätsel mit 794 Aufgaben: 18 zusätzliche Mengenreihen mit drei Gegenständen, zusammengeführte Wald- und Bergmuster beim Steinbock sowie die Naturhinweise als Fragen im Tierrätsel. Der vierte Picknickgast ist ein Reh. Besetzte Zahlenfelder haben durchgezogene Ränder; die Gedächtnisübung verwendet Häkchen und Auge samt passender deutscher Offline-Erklärung. Die Silben zum Zusammensetzen werden gross dargestellt. Der neue gelbe Schweizer Briefkasten hat echte Transparenz und einen vollständigen, kanonischen Generierungsnachweis.

Alle Systembeschriftungen verwenden «Rätsel» und «Aufgaben». Die Prüfnummer zeigt die Position in der vollständigen Sammlung des gewählten Rätsels, unabhängig von der kürzeren offenen Warteschlange. Technische IDs und Original-Review-Daten bleiben bestehen. Eine weitere exakt gebundene Kompatibilitätskante übernimmt 559 unveränderte Aufgaben über die reine Begriffs- und Prüfnummeränderung hinweg. Neue oder tatsächlich geänderte Aufgaben werden nicht freigegeben.

Modellprüfungen und Browsertests decken Zusammenlegungen, Freigabe-Erhalt, alle 4.255 iPad-Aufgabenansichten und Zustände sowie die tatsächliche Bedienung der neuen Elemente auf Tablet und Telefon ab. Die [Bildbelege](../legacy/before-10.0.0/design-evidence/2026-11-19-raetsel-reviews/README.md) stammen aus dem gemeinsamen Renderer mit wegwerfbarem Speicher und abgefangenen Review-APIs.

## Detail where the camera looks, a still sun, a way up to the Steinbock — 9.4.8

Feedback from the iPad (19 Nov): the land in the background looked unfinished, shadows crawled after a puzzle, the mailman stood too close, the Steinbock could only be reached the long way round, Fuchs left paw prints while sliding down the snow and lay across his bed.

- **Background.** The full-detail ring was a 40 m circle round Fuchs, so a quarter of its tiles lay behind the camera, unseen, while ahead the ground near the top of the picture (zoomed out, 35–45 m away) was the plain far version, and new detail dissolved in right there. The near ring now follows the picture: everything within 22 m, and ahead of Fuchs the ground in the camera's view out to 50 m (tile centres), built in the order the camera sees it. It holds about as many tiles as before. The far ring's ground takes on the colour of what grows in the near ring (sunny grass, the meadow's warm tall grass and its drifts of poppies, cornflowers, bellflowers and daisies), so the land beyond no longer reads as bare green.
- **Time of day.** It used to ease over half a minute after a puzzle, redrawing the shadow map every half second, so shadows crept across the ground in jerks. Time now passes while the puzzle is open: when the forest shows again it is already the new hour, with one shadow redraw.
- **Mailman.** He waits 28–34 m away (a routed approach 26–38 m where the way bends), usually ahead in view.
- **Steinbock.** A new ledge path with one hairpin climbs the Rock's face from the cave's path, a few steps before the cave mouth, to the rim in front of his crag (`ibex-cave` trail, graded by `RAMPS`). The drawn map does not show this short path yet; its painting is unchanged.
- **Slide marks.** Sliding down the snowy peak leaves one smooth furrow (pressed rims, soft middle, fine fur drag lines) instead of paw prints.
- **Asleep in bed.** Fuchs lies along the bed on the blanket, head toward the pillow and tail toward the foot, sized to the mattress instead of lying across it with his paws over the edge.

Character art, painted UI, map painting, learning pictures and all puzzle definitions and presentation revisions are unchanged; no puzzle needs new review.

## iPad puzzle space and simpler world controls — 9.4.7

The return arrow now sits directly left of the small host portrait inside the puzzle paper. The separate title bar is removed. Competence subtitles become the sole catalogue/gallery titles (for example, «Mengen zählen»); stable IDs, task prompts, questions, answers, rule explanations, difficulty, artwork and partial-work fields stay unchanged. iPad layouts compact margins and boards while keeping scored text sizes and touch targets. The map keeps just the position pulse; completed letters appear as a non-interactive `completed/limit` status in place of the toolbar letter button. Invitation letters have no speech control.

The owner explicitly requested keeping puzzle releases. `tools/puzzle-layout-compatibility.json` records the exact before/after definition and review-presentation hashes for this migration, with the prior code commit as a verified baseline. Compatibility applies only to those exact pairs with identical definitions. It grants no decisions, writes no review ledger and cannot accept subsequent question, rule, interaction, picture or layout changes. Existing rejection/comment/deletion precedence remains in force.

Validation covers all 776 finite tasks at iPad landscape and portrait sizes, memory phases and distributed berries, phone width, keyboard return, existing navigation/letter flows and historical review recovery. The [real-renderer evidence](../legacy/before-10.0.0/design-evidence/2026-11-19-ipad-layout/README.md) uses disposable storage and intercepted review APIs. Physical Safari testing remains an owner check.

## Lighter haze, distant land and no loading pops — 9.4.3

The forest's haze is lighter and less yellow: it begins about 36 m from the camera in the wood (24 m before) and covers the ground only towards the top of the view, where the land beyond the tiles is now a sunlit mesh of woods, meadows, rock and snow fading into the same haze instead of a flat cream band. The haze that stands close for a moment when Fuchs walks into an open area lifts from much less. Tiles, detail changes and landmarks dissolve instead of popping, and tree shadows arrive with their trees and fade out with distance instead of ending at a moving edge. The mailman now waits 10–13 m away, usually ahead where the camera sees him, so reaching him is a short walk. Character art, painted UI, map, learning pictures and all puzzle definitions and presentation revisions are unchanged; no puzzle needs new review.

Measured on a fixed 188 s walk (headless, 60 fps steps): tiles that appeared or changed on screen at once went from 148 to 0, frames with trees on screen missing their shadow from 93 % to about 1.4 %, and late shadow pops from 118 to 5. Draw calls rise by up to about 20 (cheap far tiles reach further, but only where the camera looks); triangles by at most 2.5 %.

## Birdsong, audio credits and puzzle feedback — 9.4.0

The audio credits open inside adult Settings with the shared illustrated back arrow. Bird phrases have been filtered to reduce flutter, with quieter leaf and footstep layers. Five updated spoken puzzle rules are bundled offline.

The review ledger at `192c28881b433fad0fab1113f23e1ff4be88b3b8` informed this pass. Beaver rows use painted nuts, leaves and feathers. The hare follows the four arrow controls. Children drag numbers into the spaces around a neighbour, choose from three syllable counts and arrange picture-only stories. Nature clues use one sentence. Seven redundant puzzles left the active catalogue, and the mouse now offers the distinct words from all three former reading pools.

## Stay on the Steg in Frosch's swamp — 9.3.87

The soft bog is no longer walkable merely because it sits above the water. The wooden boardwalk starts further north on firm ground and its five connected sections remain the way into the swamp. Fuchs stops on the centre of its final section beside Frosch. The grid route planner permits diagonal movement along the same crossing or crossings sharing a real endpoint, preserving the connected narrow deck without permitting ordinary blocked corners to be cut. Routes can also begin and end inside one plank.

World-navigation checks sample routes to Frosch and back from every named destination, plus the whole bog and every boardwalk joint. The real-game browser check covers both travel directions, manual steering against the edge and blocked ground destinations at phone/tablet sizes. The adopted map painting, character locations/pins, learning artwork and all puzzle definitions and presentation revisions are unchanged; this world change requires no new puzzle approvals.

## Feedback survives changed graphics — 9.3.86

The [15 November follow-up](../legacy/before-10.0.0/docs/PUZZLE-FEEDBACK-2026-11-15.md) accounts for all 26 original improvement notes, including those attached to older artwork. Existing fixes for animal-only answers, natural wording, centred apples, drag/drop, control sizing, memory-picture size, matching mirror leaves and the three removed puzzles are retained and rechecked against the current game.

The remaining syllable prompt no longer asks for clapping. All hedgehog questions now use at most six words and describe a feature visible in the two current pictures, removing lifecycle/behaviour recall and the ear-tuft metaphor. The existing canonical pictures, animal identities and stable task IDs stay in place.

Fresh browsers restore older GitHub notes into read-only history. Puzzle details expose their original dates, distinguish earlier versions and link to the current task. Notes cannot grant approval or become an upload through restoration; the remote review ledger is untouched. Only the two changed puzzle definitions require new review; unrelated puzzle presentation and sign-offs are retained.

Validation: all 126 model tests pass. The feedback browser suite passes native mouse/touch gestures and keyboard alternatives at 390 px and 1080 px. The GitHub sync suite passes fresh-device historical notes, history-only refresh, filters and links to current tasks, alongside its existing save/conflict/offline checks. Design-system and historical-approval compatibility browser checks pass. Canonical style, image library/handoff, calibrated map, generated catalogue and offline/legacy/link checks pass. Evidence is under `/tmp/waldpost-feedback-sync`, `/tmp/puzzle-feedback` and `/tmp/design-system`.

## Smooth stones and matching water — 9.3.85

The 3D world's big stones no longer look cut from polygons: boulders, scree, the cave-mouth and waterfall boulders, the stepping stones, the bridging stone and the stone circle are welded, softly shaded spheres, and the large ones use a finer sphere with the same shape. The stepping stones are rounded stones instead of nine-sided posts. Standing water (pond, plunge pool, swamp) again looks like the flowing brook. Two things set it apart although the water shader itself was unchanged since before 9.3.71: the morning mist added in 9.3.45 lay only over still water, and the first letter of every journey is in the morning, so the pond and plunge pool read almost grey beside the blue brook; and from the camera's further-back view of open water the pools took so much sky that they read as pale turquoise. The morning mist over the pond and plunge pool is removed (the swamp keeps its own mist), and still water shares the brook's ripple size/strength and takes less sky. Measured on the same morning frame, the pond moved from rgb(159,178,172) (saturation 0.11) to rgb(81,132,130) (0.39), beside the brook's rgb(80,129,118) (0.39); in the afternoon from rgb(100,137,131) to rgb(82,129,124). Painted UI assets, puzzle art and puzzle presentation are unchanged, so no review revision changes.

## Steinbock as a letter friend

The Steinbock writes letters and has his own puzzle, **Bergmuster** (`friends-ibex`, 30 iterations): repeating groups of the drawn stone, fir and flower (AAB, ABB, ABC, ABAC, AABC in all six orders), the empty place at the end or inside the second group; every task has exactly one fitting picture. It uses the shared pattern renderer and existing library pictures, so no other puzzle's revision changed. He keeps his painted portrait and his pin on the drawn map, now as a real destination; the map has no visit-only places left. In the world a flat bridging stone crosses the spring on the Rock and a trail leads round his crag. Letters pass over any friend whose puzzles are not yet signed off, so no child is sent to him before **Bergmuster** is approved in Puzzle-Prüfung.

## Compact map and dismissal

The adopted top-down map is unchanged as a painting. Its panel is capped at 940 px / 92 vw and 82 dvh, with less padding and no map/back header icons. There is visible backdrop around it. A primary tap that starts and ends on the backdrop closes either the map or an invitation letter; a drag, pan, cancelled pointer or gesture started inside the content does not dismiss it. Escape remains available, focus returns to the launcher, and map keyboard focus wraps across its destination buttons.

The board now stays at least 880 px wide, with the same thirteen picture-only 64 px pins and real world routes, including Steinbock. Calibration/spacing checks still reject overlapping hit areas. Animal identity, painting pixels, landmark calibration and route destinations are unchanged.

## Den and exit roles

The den destination has a new [painted tree-home marker](artwork/den-marker.json), using the same watercolour/pencil finish as the animal portraits. Its compact silhouette avoids miniature leaves, realistic wood, hardware and scenery. The complete request, ordered canonical references, source and packing hashes are retained.

The leaving-den sign now uses a matching [illustrated pictogram](artwork/exit-symbol.json), replacing the rigid geometric SVG: softly irregular sepia outlines, nearly flat cream/ochre door and blue exit arrow, with the same outline proportions and edge softness as settings/map/letter. Its complete actual generator request includes the two canonical style references followed by the approved navigation-symbol sheet. Source, hashes and packing are retained for Claude and future changes. The old SVG is retired provenance and has no runtime/offline dependency. The old detailed six-icon sheet is retained as provenance, but no runtime/offline dependency uses it. Current Claude/design instructions distinguish the painted map landmark from flat navigation controls.

All other UI animals keep the shared fourteen-friend cast plus sleeping Fuchs; the live world and den fox keep their 3D models. This exit-icon change leaves the 235 learning pictures and all 983 current task definitions, answers, competence and difficulty unchanged.

## Review and validation

The 9.3.83 exit-icon update kept all **32** puzzle presentation revisions byte-identical to 9.3.82; the review return-route changes in 9.3.84 refresh the affected presentation revisions. The visual-review requirements from the earlier painted-portrait adoption still apply. Editorial decisions, their history and real-device saved data are not edited or auto-approved.

Validation includes the actual den-exit touch target, matching artwork and invitation action at phone/tablet/landscape sizes, installed-app updates and the unchanged model/style/calibration contracts. Existing map checks cover real map/letter backdrop taps, gesture safety, Escape/focus, compact dimensions and all thirteen real touch/keyboard routes at tablet, phone and landscape sizes. Existing artwork, navigation and installed-app update checks cover their normal flows. See [Development](../docs/DEVELOPMENT.md) for commands.

All **775** protected archived originals retain their bytes. Historical requests are provenance only, while the canonical contract and registered forward prompts define future requests.

## Menu and review navigation — 9.3.84

The map keeps its existing portrait/home pins and accessible destination names, with no friend-name tooltips or visible courier text. Settings uses the standard automatic narration voice and no longer repeats the GitHub connection panel. Puzzle-Prüfung opens with all 32 puzzles; its entry page owns the GitHub panel. The shared drawn header arrow returns from selected puzzle details to that overview and then to Settings. Iteration previews (including handwriting) return to their selected puzzle details.

Each selected puzzle explains its bounded competence in words alongside its curriculum reference and offers an optional general comment. Comments use the existing exact-revision puzzle record and GitHub synchronization, preserve decision status/revision and survive queue/bulk approval. Drafts survive filtering and navigation within the visit. The normal child puzzle page and artwork stay the same. Updated implementation fingerprints reflect the explicit review return routes; no editorial approvals are generated.

Feature-branch validation before the merge: all 119 model tests passed, including general-comment persistence, unchanged release status and stale-approval protection. Navigation checks passed for picture-only map pins, the review hierarchy, shared drawn backs, phone sizing and keyboard use. GitHub sync checks passed for saved comments in independent browsers and unsaved drafts across filters/Back. The visual suite passed for the then-current 31 puzzles at two viewport sizes. The targeted review suite solved all 124 addition/letter/digit iterations and checked native touch/mouse input for the then-current 31 puzzles, queue/rejection/celebration behaviour and offline persistence. The full letter-session browser suite passed, including adult review exits, child-save isolation, invitations, home/sleep, offline lock and parent restart. Design, canonical-style, image-library and generated-catalogue checks passed. Browser evidence is captured by the existing suites under `/tmp/waldpost-navigation`, `/tmp/review-sync`, `/tmp/design-system` and `/tmp/puzzle-review`.

The merge preserves the newer painted cast, compact calibrated map and Steinbock letter friend from main. Visible friend-name labels are removed from the adopted map; accessible destination names, routes, calibrated positions, 64 px hit areas and backdrop/Escape dismissal remain. Bergmuster has the same competence explanation and general-comment controls as the other puzzles.

Merged-release validation: all **122** model tests passed. The navigation and GitHub sync browser suites passed against the combined 32-puzzle app; the visual suite checked every puzzle at phone/tablet sizes. Canonical style, design/offline inventory, generated puzzle catalogue, drawn-image library and calibrated map checks passed.

The map browser suite passed all 13 picture-only destinations using real touch/keyboard routing at tablet, phone and landscape sizes, including compact layout, backdrop/Escape dismissal, focus restoration and safe panning.

## Current-game repository cleanup — 17 November 2026

The single `legacy/` root now contains the former archive, retired drawing engine/templates/palettes/stamps/word bank, obsolete colouring/landing/navigation assets, unused recipes and map/portrait preparation attempts. Exact original bytes and paths are recorded in `legacy/manifest.json`; the earlier 775-file protected manifest remains unchanged. Current scripts/styles are traced from `index.html`, and CI rejects unused live source files or legacy runtime/offline dependencies.

Current artwork pixels, puzzle content, the map/Steg collision fixes, current authoring tools and the complete generator handoff remain available. The intermediate base-cast atlas moved from runtime assets to current design preparation inputs. Shared control/handwriting CSS remains; retired screen/paint rules were removed. Puzzle presentation fingerprints were regenerated because the old global paint stylesheet was removed; no editorial approvals are created. Historical feedback stays available across revisions, and local/IndexedDB save keys and stored drawings remain compatible.

## Puzzle feedback and comment deletion — 17 November 2026, 9.3.89

All three [today's review notes](../legacy/before-10.0.0/docs/PUZZLE-FEEDBACK-2026-11-17.md) are addressed. The Eichhörnchen identity (visible even at zero nuts), hazelnut counting picture and cottage are redrawn with the fixed canonical animal/object references first. Actual requests, raw transparent outputs, source hashes and editable packed composite PNGs are retained. All other subject/portrait cells keep their visible RGBA pixels; the new lossless export mode avoids tiny unrelated alpha-edge changes. The shared UI cast remains consistent across letters, map pins, menus, puzzles and celebrations.

Biber now requires comparing the two complete rows to infer the repeated quantity of each shape before completing the third. All 25 stable IDs remain distinct, using every ordered pair of shapes with a two-plus-one distribution. The spoken explanation, competence text, difficulty and finite catalogue follow the same rule. No rectangle/square distinction is introduced.

Each prior comment has a 52 px shared SVG ×, an accessible action name and room to wrap on a phone. Removal synchronizes separately from decisions, retains unsaved drafts and does not change approval or inspection evidence. Older duplicate revisions stay removed across browser refresh and GitHub restoration. Earlier decision history remains an audit of status/date rather than displaying deleted notes again. Tests use disposable local/browser storage and intercepted GitHub, never production review writes.

Validation: 134 model tests; comment deletion/sync UI; all 75 iterations in the affected pools plus native input for every puzzle; all 32 puzzle layouts at both widths; 38 transparent PNG exports; canonical-style, map, catalogue, handoff, design/offline and whitespace checks passed. [Current screenshots](../legacy/before-10.0.0/design-evidence/2026-11-17-puzzle-feedback/README.md) show the actual phone/tablet result. The additional artwork suite hits a pre-existing phone den-exit target assertion, reproduced against unchanged `main` (`44130c3`); it does not complete the remainder of that suite.

## Settings text and typography — 17 November 2026, 9.3.90

The settings introduction now says «Danach geht der Fuchs in seinen Bau schlafen.» Every settings section uses the same semantic heading component and the standard Baloo 2 section font at 22 px. All explanatory, privacy, status and version text uses Andika at 16 px in the same brown ink; toggle labels and action buttons consistently use 17 px bold Andika. Button labels wrap within a shared 52 px minimum control. These rules are scoped to the settings body.

«Spielprotokoll» (until 10.1.2 «Spielprotokoll und Entwicklermodus»; the development copy now opens from «Wer spielt?») is one section: local-storage explanation, paused/current log status, export and deletion controls. Logging, export, deletion confirmation, saved preferences, adult gate and session behaviour remain the existing implementations. The docs use this common entry path. Puzzle content, review storage and editorial decisions are not edited.

[Actual phone/tablet screenshots](../legacy/before-10.0.0/design-evidence/2026-11-17-settings/README.md) document the corrected sentence and combined section. Computed-style checks confirm identical heading/prose/button typography and text colours across sections, horizontal fit and complete touch targets. The existing local-log suite passed developer-mode on/off and reload, JSON export and isolated deletion; the navigation suite passed settings/review/gallery exits plus phone and keyboard use. Regenerating the catalogue leaves every puzzle implementation fingerprint byte-identical.

All 134 model tests and the design/offline, canonical-style, generator-handoff, generated-catalogue and whitespace checks passed before publication.

## New puzzle review follow-up — 17 November 2026, 9.3.91

The [second feedback pass](../legacy/before-10.0.0/docs/PUZZLE-FEEDBACK-2026-11-17-FOLLOWUP.md) respects the user's preferred original counting nuts by restoring their exact original atlas bytes. The reported zero-task basket was a separate geometric SVG: both copies are replaced with one canonical painted empty-basket subject, also used in zero numeral quantities. The new 2 × 2 transparent atlas includes a recognizable pond for swimming habitats and a learning squirrel unmistakably holding one nut. Actual generation request, canonical reference pixels, raw source/hash and preparation are retained. Other existing picture cells and the shared UI cast are preserved.

The Dachs replacement asks «Was wächst aus einer Eichel?» with a unique pictured tree answer. The redundant Fische zählen pool is removed: 31 active puzzles and 958 iterations remain. Future invitations omit Fisch and unfinished old Fisch invitations are retargeted without losing letter index, phase, session progress or world position. Historical saves and editorial records remain readable. Biber's already implemented two-plus-one matrices are retained after checking the repeated note.

[Phone/tablet evidence](../legacy/before-10.0.0/design-evidence/2026-11-17-review-followup/README.md) confirms the real rendering. Browser checks passed for all 130 affected iterations, native input for every active puzzle, the complete letter/home/sleep/offline flow, all 31 puzzle layouts at both widths and 41 PNG exports. The unchanged Biber definitions retain their existing two-plus-one tests; regenerated shared presentation fingerprints follow the normal review requirement.

All 137 model tests and the final style, image-library, generator-handoff, catalogue, design/offline and whitespace checks passed. The restored counting-nut atlas is byte-identical to `44130c3`.

## Historical puzzle approvals — 17 November 2026, 9.3.93

The shared basket branch was included too broadly in 9.3.91's fingerprints and reopened unrelated games. [The recovery record](../legacy/before-10.0.0/docs/PUZZLE-REVIEW-RECOVERY-2026-11-17.md) documents the corrected finite-pool comparison, full historical implementation tokens, exact owner-requested nut restoration and preserved later restrictions. Twenty-six games match the previous release under that restoration; the five actually changed games remain subject to review. The inspected GitHub snapshot restores nine complete puzzle releases without writing or fabricating editorial decisions. Original dates, later notes, rejection status and comment deletion markers survive fresh-device and offline recovery. No puzzle rendering or artwork changes in this repair.

## Natural water edges — 17 November 2026, 9.3.92

Two places drew a toothed edge on the half-metre water grid because water ended at a boundary in the code, not at a shore. Where the upper brook leaves Fisch's plunge pool, the pool's still water ran down the brook's channel, lay over the brook as a second, paler layer and stopped in a sawtooth across it. Now the still water thins out across the pool's mouth while the brook's flowing water comes in, and the pool's bed colour gives way to the brook's bed in the same way; the brook's inflow into Biber's pond uses the same crossfade instead of lying over the open pond. To the west and south of Frosch's swamp the land falls away below the bog's water, which therefore ran on to the bog's outline and stopped there in a staircase. A low bank (up to 0.2 m) now rises out of the water towards the bog's edge, so the shore is where the ground comes out of the water; its shore tint and the change from pond-like shore to bog mud fade gradually.

The swamp keeps about 96 % of its open water; the Steg's firm start moves by less than a centimetre and stays below its deck. [Before/after screenshots](../legacy/before-10.0.0/design-evidence/2026-11-17-water-edges/README.md) show the plunge-pool outlet, the pond inlet and the swamp's south and west shore. All 140 model tests, including the new `tests/water-edges.test.cjs` (which fails on 9.3.91), the Steg journeys, all 13 map routes, navigation and the style, map, catalogue, image-library, handoff, design/offline and whitespace checks passed. The adopted map painting, characters, learning artwork and every puzzle definition and fingerprint are unchanged; no new puzzle approvals are needed.

## Consistent adult menus and individual review revisions — 18 November 2026, 9.3.94

Gallery and review use the Settings paper frame and typography. Gallery cards contain only portrait/name; review overview cards omit curriculum codes and use general competence headings. Details retain curriculum references. Saved general comments clear the entry field while remaining in history; unsaved drafts remain available. The developer controls have a distinct inset subsection. Fisch has a visible character filter and remains available for future puzzle assignment. [The change record](../legacy/before-10.0.0/docs/PUZZLE-REVIEW-ITERATIONS-2026-11-18.md) describes the per-iteration historical compatibility proof and thirty-day analysis logs. No new artwork is introduced.

[Phone/tablet evidence](../legacy/before-10.0.0/design-evidence/2026-11-18-adult-menus/README.md) and computed-style checks compare the three menu frames directly. Real review checks pass all 130 previously adjusted iterations, native mouse/touch for all 31 games, retries, rejection, celebration, partial queues and offline restoration. The gameplay-log browser check passes real answers, placements, handwriting, timing, export and developer-mode isolation.

## Consistent edges, scale and placement in the image library — 18 November 2026, 9.3.95

The audit compared all 238 library images with the canonical animal and object paintings. Twenty subjects were redrawn, including the lynx, marten and four rhyme pictures with prominent cutout artifacts. The remaining 69 corrected subjects use the original painted strokes, with faint background haze removed and missing edges recovered where the original sheet still contains them. Both seated cat IDs use the same tabby drawing. Corrected subjects are centred at 80% of the cell on their longest side, with their original proportions and soft edges.

Pixel comparisons against 9.3.94 confirm that 149 images are identical. Fine edges and the original atlas grid are preserved in lossless downloads. Gallery previews and PNG downloads use the same sheet version. The 796 iterations with identical presentation retain their revisions. The 162 revised iterations display corrected art. A read-only check of the GitHub review ledger verified current approvals, later comments and restrictions, and recovery on a fresh device.

All 151 model tests and the phone and tablet rendering checks for all 31 puzzles passed. The gallery check verified the pixels and transparency of 129 PNG exports, including five full browser downloads. The side-by-side crops, dark-background checks and real puzzle screenshots are available in the [image library evidence](../legacy/before-10.0.0/design-evidence/2026-11-18-image-library/README.md).

## Illustration guidance, puzzle type and review feedback — 18 November 2026, 9.3.96

All current prompts include the shared centring, visible size and clean-alpha checks. The forest rose now uses the existing layered red rose painting. The two new garden pictures have retained generator inputs and transparent crops. The puzzle blueprint specifies Andika sizes for prompts, answers, controls, context and captions. [Puzzle and illustration checks](../legacy/before-10.0.0/design-evidence/2026-11-18-review-feedback/README.md)

The 16 current feedback notes are accounted for in the [review follow-up](../legacy/before-10.0.0/docs/PUZZLE-FEEDBACK-2026-11-18.md). General comments reopen a puzzle with its iteration decisions intact. Waldmuster restores the two original approvals from verified GitHub evidence. Review queues complete automatically. The live review branch is the authoritative record.

The phone and tablet design check passed for all 31 puzzles. Gallery checks verified 131 transparent PNG exports, including eight browser downloads. The read-only GitHub snapshot test restored the three eligible puzzles on fresh devices, including Waldmuster. It also confirmed later restrictions and comment deletions.

Version 9.3.97 installs the reviewed puzzle update and the woodland audio update together in a fresh offline cache. Both updates were merged with the same initial version number.

## Preserve approvals after typography corrections — 18 November 2026, 9.3.98

The 9.3.96 comparison treated the requested text-size corrections as fresh review requirements. Of the 727 revised iterations, 350 have matching tasks, interaction and pictures once typography is excluded. The compatibility comparison now excludes font declarations, line height, letter and word spacing, and text wrapping. Exact display revisions still include them. Questions, answers, difficulty, rules, interaction, picture pixels and the remaining layout properties continue to control review compatibility.

Against the GitHub snapshot at data commit `dc9d88d6dcf203ca4f44a95ae061922b3da874dc`, the corrected comparison restores 199 recorded approvals. Seven puzzles are eligible, including Lies und zeig, Wer wohnt wo?, Tierwörter lesen and Äpfel rechnen. The review source contains 1,498 entries, 16 history records and 40 deletion markers. Recovery keeps the original dates, notes and later restrictions, with zero uploads. All 962 exact current iteration revisions are preserved.

## Read-aloud controls — 18 November 2026, 9.3.99

The letter has a separate speaker button on the paper. Opening the letter, listening to the sender and setting off for the forest remain distinct actions. The speaker uses the existing utility symbol and has a 48 px or larger touch target on phone, tablet and landscape layouts. The puzzle overview reports when narration plays, stops or fails. The catalogue check preserves existing puzzle revisions.

## Future puzzle image expansion — 19 November 2026, 9.4.2

The central library adds [150 canonical watercolour/pencil drawings](illustrations/EXPANSION-2026-11-19.md) across ten thematic sheets: plants, woodland finds, meadow/pond wildlife, harvest, equipment, picnic/home, weather/clothing, animal actions, life cycles and habitats. All have stable IDs, German search labels, transparent PNG exports and retained actual generator inputs, source hashes and packing manifests. The offline cache includes the new sheets.

The original 240 picture files/cells and existing puzzle uses are unchanged, and regenerating the catalogue leaves all current implementation revisions identical. No puzzle content or editorial decisions are added. Validation covers 161 model tests, all 150 new browser PNG exports, cell framing and responsive library layouts, canonical references/prompts, generator handoff and design/offline inventory.

## Second future-puzzle image expansion — 19 November 2026, 9.4.4

A [second set of 150 drawings](illustrations/EXPANSION-TWO-2026-11-19.md) expands the central library from 390 to 540 pictures in 39 atlases. The ten new sets cover birds, woodland/alpine mammals, undergrowth and fungi, flowers, produce, crafts, music/play, kitchen tools, household objects and animal behaviours. Every generator call supplies the fixed canonical reference pair; actual requests, editable sources, source/reference hashes and follow-up repairs are retained. Each new picture has a stable ID, German search label and transparent PNG export.

Optional source crop rectangles in three new manifests keep complete stems, handles and tails when the generator places them across an imaginary grid line. The packer validates those source-pixel bounds, preserves all previous default-grid behaviour and normalizes to the same 320 px cells / 256 px subject extent. Original 390 atlas files, cell locations and puzzle uses remain unchanged; existing puzzle implementation revisions and editorial decisions are preserved.

Validation: 163 model tests, including source-crop validation, and 431 browser PNG exports covering all 150 new pictures; phone/tablet layout, alpha edges and source/atlas pixel matches; canonical style, generated catalogue/handoff and offline/design checks. [Preview and browser evidence](illustrations/EXPANSION-TWO-2026-11-19.md#verification) are retained.

## Third future-puzzle image expansion — 19 November 2026, 9.4.5

The [third collection of 150 illustrations](illustrations/EXPANSION-THREE-2026-11-19.md) expands the central library from 540 to 690 pictures in 49 atlases. It adds spatial relations, object-state opposites, making sequences, material specimens, workshop tools, outdoor equipment, animal signs, plant parts, exact quantity groups, visual patterns, seasonal trees and habitats. The subject plan records intended puzzle uses, counter families/quantities and construction details for future authors. All requests use the fixed canonical watercolour/pencil pair; raw outputs, actual requests, reference/source hashes, refinements and source crops are retained. Current forward briefs describe the selected artwork separately from immutable actual-generation records.

The counted groups contain exactly 2–6 separate buttons, acorns and leaves, checked in both source analysis and the exported atlas. A model test guards the actual rendered counts. Explicit source rectangles preserve complete material specimens, plant parts and outdoor props without repainting or changing any previous picture. Existing 540 image hashes, labels, cell coordinates and puzzle uses are unchanged; no existing task revision or editorial decision is altered.

Validation: all 164 model tests and 581 browser PNG exports, including every new picture, plus source edge, phone/tablet, canonical-style, catalogue, generator-handoff and offline/design checks. [Preview and evidence](illustrations/EXPANSION-THREE-2026-11-19.md#verification) document the exported result.

## Waldpost-Stufen in the Rätsel-Prüfung (Entwicklung 1.0.5, 5 Dec 2026)

The adult Rätsel-Prüfung gains a **Waldpost-Stufe** box on each Rätsel page, using the same cream bordered panel as «Spielerklärung», the shared review buttons and Andika text. Each Rätsel card has one more small line («Stufe 1.1–1.2 · Stufe offen»), and each Aufgabe row has a small «Stufe …» tag. Child screens, puzzle pages and every puzzle presentation fingerprint are unchanged; no Aufgabe or Rätsel revision changed. The owner asked for the level review directly ([concept](LEVELS.md)), so there is no separate Heute/Vorschlag comparison for this adult-only addition.

## Mengen abziehen (Entwicklung 10.1.1, 5 Dec 2026)

Fisch gets a third Rätsel, **Mengen abziehen** («Wie viele Fische bleiben?»), 45 Aufgaben from 2 − 1 to 10 − 9. The owner chose variant B of the Heute/Vorschlag comparison (tablet, phone, 320 px phone; first, most, fewest, wrong and right states): one group of fish in the frame of «Mengen addieren», in rows of five; fish that swim away are crossed out with a sepia diagonal stroke and slightly faded; the equation stands below; three ascending number cards. It uses the shared renderer pieces, feedback and celebration, the Fisch habitat and the canonical fish picture. Its CSS rules are separate (`[data-game=subtract]`, `.puzzle-subtraction`), so every existing Aufgabe and Rätsel revision is identical before and after (checked across all 627 Aufgaben and 16 Rätsel). The new Rätsel starts unreviewed, with Waldpost-Stufen 1.2 (from up to 5 fish) and 1.3 (from 6–10), and is not in the children's version until it is reviewed and released.

## Waldpost-Stufe without confirmation (Entwicklung 10.1.2, 6 Dec 2026)

On the owner's request the Waldpost-Stufe box in the Rätsel-Prüfung keeps the range, subject, rule and counts but loses its status line, note field and the buttons «Stufe bestätigen» / «Stufe passt nicht»; the Rätsel cards show only the range («Stufe 1.2–1.3»). Adult-only change; child screens and every puzzle fingerprint are unchanged.

## Second child on «Wer spielt?» (Entwicklung 10.2.15, 22 Dec 2026)

A fourth card for the kindergarten child: Birkenblatt (owner: a leaf, not a berry) from the same woodland-finds sheet, with the first child's green frame. Four cards stand in one row from 901 px, two by two from 601 px, and in one column on phones. The paper is 940 px wide (was 860) and names are 22–28 px, so «Entwicklung» stays on one line. Settings → Spieler has a second name field in the existing style. Rätsel screens are unchanged.

## Three cards until version 12 (Entwicklung 10.2.25, 23 Dec 2026)

The kindergarten child's card and name field wait for version 12, so «Wer spielt?» has three cards again, with the same paper width, columns and name size as in 10.2. The four-card layout above is kept (`.is-four`) and returns with version 12. Settings → Spieler gets one more button and one note in the existing style: «Als Kindergartenkind ausprobieren» in the children's version, and «Kindergarten-Test neu starten» in her test game in the development copy. Adult-only; Rätsel screens are unchanged.

## Settings: most used first — 23 December 2026, Entwicklung 12.0.1

Owner: restart and number of letters are used most, the names only once. «Briefe pro Spielrunde» is now the first card, with **Neue Briefreise starten** directly below the slider and the explanation after it as a note. «Spieler» follows with its buttons; the name fields sit below them in a quiet fold, «Namen der Kinder», open only while a name is missing. Colours, type and frames are unchanged.

## Start screen, parents' code and parents' area — 23 December 2026, Entwicklung 12.0.8

Owner's sign-off on the tappable proposal («Build it as shown»). Rätsel screens and every puzzle fingerprint are unchanged; no new pictures.

- **«Wer spielt?»**: one large card per child (painted leaf, name in Andika, «Ein Brief wartet» or «Der Fuchs schläft»), a small one for the guest, a quiet lock at the edge. Entwicklung, versions and updates moved behind the code. On a phone held sideways picture and name stand side by side, so all of it fits.
- **Forest toolbar**: the child's leaf with the name, the letter count, the map in the forest, and the lock in place of the settings symbol, in the shared cream frame.
- **End of a round**: «Wer spielt?» and «Neue Runde» with words.
- **Keypad**: the shared window with its drawn X; keys at least 44 px high, on a phone held sideways beside the question.
- **Parents' area**: flat and denser than the child's screens, because adults read it: a rail with four pages (a bottom row on phones), Baloo 2 only for headings, Andika for the rest. Green marks the chosen child, page and number, rust only «schwer». Dots show ten first tries, filled or open, so they do not depend on colour. No Stufen numbers.
- Checked at 1080 × 810, 810 × 1080, 844 × 390, 390 × 844 and 320 px: no sideways scrolling, nothing cut off.

## The rock in front of the mountain — 24 December 2026, Entwicklung 12.0.13

Owner's wish: the snowless rock «in the same way», «make it stunning and be ambitious». Shown as part 16 of the forest proposal; the owner picked all five parts. Rätsel screens and every puzzle fingerprint are unchanged; no new pictures.

- **Cliffs**: layered beds that lean out over each other, buttresses, gullies, grass in the joints; dark, wet and mossy beside the waterfall. Before: smooth streaked walls with round mossy boulders.
- **On top**: alpine turf with beds of alpine roses and gentians and single edelweiss in place of grey-green ground with evenly spread heather. The Steinbock stands on slabs of rock.
- **Way up**: flat stone steps and the red and white posts. **Cave**: a bastion of rock with a round arch; the hill over it is rock and turf.
- **Life on the rock**: ivy, ferns, grass and small pines on the ledges.
- **The owner's two remarks**: the ivy hung in the view out of the cave behind the waterfall (it is hidden while Fuchs is in there), and the rock flickered as the camera moved. The relief of all bare rock, on the snowy mountain too, now comes from its picture (`T.crag`) instead of differences between neighbouring pixels: calm in motion, and its beds and cracks are clearer.
- Drawing time on a test computer between 6 % less and 3 % more than 12.0.12; not measured on the iPad.

## The snowy mountain — 24 December 2026, Entwicklung 12.0.12

Owner's picks from the forest proposal, part 15 (all five): «build this, it looks great». Rätsel screens and every puzzle fingerprint are unchanged; no new pictures.

- **Rock and snow**: two rock horns with ribs and gullies stand over the snowfield. Snow lies wherever it is flat enough, ends in a crisp rim, is blue in the shade and combed by the wind. Before, it was a smooth white dome with mossy stones on it. The way up, the slope Fuchs slides down, the cross and the snowman stay as they were.
- **View from the top**: a drifting sea of fog, wooded hills and the Alps, glowing in the evening and grey in falling snow, in place of the flat green valley.
- **Camera**: on the mountain it comes down behind Fuchs and looks up.
- **Life**: stone pines under snow, red and white way posts, snow blown off the horns, jackdaws. No butterflies or mossy stones on the snow.
- Drawing time on a test computer 1 to 24 % below 12.0.10, depending on the place; not measured on the iPad.
- **Swamp** (owner, the same day: «a bit more foggy that it feels a bit mysterious»): grey-green fog closes in behind the boardwalk, the sun is weaker, and broader veils drift over the pools. The haze over all areas now really takes the area's own colour; it had stayed cream everywhere.

## Simple calculation instead of the code — 24 December 2026, Entwicklung 12.0.14

Owner: the four-digit code goes, the small calculation comes back. The keypad window keeps its look; dots, «Code vergessen?», «Neuer Code» and the App row «Code für Eltern» are gone. One answer counts for one minute, as the owner chose on 23 December.

## The cave and the friends' homes — 24 December 2026, Entwicklung 12.0.16

Owner's picks from the forest proposal, part 17 in its second round (all six) and part 18 (all seven). Rätsel screens and every puzzle fingerprint are unchanged; no new pictures.

- **Natural colours, one believable light.** The first cave was «too colourful and thus unrealistic». Now daylight falls through the roof of the great hall and everything else only gives it back. The crystals, the water and the moss no longer shine by themselves; the paintings stand still. The lamp Fuchs carries is a plain iron lantern with a candle, not a Räbeliechtli.
- **Cave**: great hall with columns and stalactites, a lake with stepping stones and an olm, glow-worms, moss that wakes under his feet, old paintings beside which he can leave a paw print, and a chamber lined with amethyst behind a crack in the wall.
- **Homes** («state of the art beautiful, but keep it realistic and dont overdo it»): the dam and Biber's lodge of weathered sticks and mud, Dachs' sett of dug earth, roots and hay, the Eule's tree of old bark, each outside and inside. Before, they were smooth shapes in plain colours. Everything stays where it was, and so do the ways in.
- **Drawing time on a test computer**: 7 to 52 % more in the cave; 3 % less to 6 % more in front of the dam, the lodge and the sett; the rooms up to twice today's, still less than the forest outside. Not measured on the iPad.

## Little secrets — 24 December 2026, Entwicklung 12.0.16

Owner's picks from the proposal, part 19: all eight (dandelion clock, pile of leaves, bark boat, flat stone, puddles after rain, snowball, skipping stones, spider's web). No Rätsel screen, picture or fingerprint changes.

- **Nothing points to them.** No sign, counter or reward: they answer when a child looks closely and taps. What was used up is back when Fuchs returns.
- **Made of the forest's own things** in its own light; what moves gets a soft shade instead of a shadow of the sun.
- **The bark boat floats** («animation of swimming boat is not good yet»): the brook's picture ran twice as fast as the boat. Now the current carries it, it turns, rocks and knocks against stones, sends out ripples and is reflected in the water.
- **Drawing time on a test computer**: 1 to 6 % more beside one of them, measured before the boat was reworked. Not measured on the iPad.

## Living nature and a calmer cave — 24 December 2026, Entwicklung 12.0.21

Owner's picks from the proposal, part 20: anthill, tracks of the snow hare, touch-me-not, fire salamander, peacock butterfly, night flower, mole; not the woodpecker. No Rätsel screen, picture or fingerprint changes.

- **Only what lives here.** The evening primrose of the proposal comes from North America. The Nottingham catchfly, which grows in Swiss meadows and light woods and also opens at dusk, stands in its place.
- **Snow hare** («looks a bit shitty and does not move, fix it»): a new animal in one piece with fur, which nibbles, hops, washes, sits up and bounds away.
- **Mole** («build mole nicer looks a bit too simple»): velvet fur, a pink snout that sniffs, whiskers, broad digging hands, and a hill of real clods.
- **Cave** («a bit too much»): the sunlit island with its tree and the stepping stones are gone, the daylight is a faint shaft, and the terraces are two low ledges of plain rock. Lake, reflections and olm stay.
- **Camera beside a little secret**: on a wide screen (iPad held sideways) it aims lower, so that what Fuchs bends over no longer lies on the edge of the picture.
- **Door to the crystal chamber** («door really not look like real entry»): instead of a dark crack an arch as high as Fuchs, with a passage, crystals round it, light from behind and a trodden way to it. The way out looks the same from inside.

## At the well — 25 December 2026, Entwicklung 12.1.4

The owner's wish («pulls up basket and drinks from it or something like that»), all four parts picked on a playable page.

- **The well**: a dark, deep shaft of stone instead of bright blue water near the rim, an oak bucket with iron hoops, and a crank that really turns the rope.
- **Fuchs draws water**: from a mossy boulder he lets the bucket down, winds it up, takes it in both paws, drinks facing the child, pours the rest on the forget-me-nots and hangs it back. With reduced motion he only stands there and drinks.
- **Sounds**: real recordings (crank, splash in a well, lapping, water), credited under Tonaufnahmen und Lizenzen.
- Drawing time beside the well on a test computer about 6 % more, with much scatter between runs; not measured on the iPad.

## The cave behind the waterfall — 25 December 2026, Entwicklung 12.1.9

The owner's wish («also polish the cave behind the waterfall but dont overdo that one»), taken as shown on a playable page beside today's cave. No Rätsel screen, picture or fingerprint changes.

- **Same place**: the room, its opening, the view, the paw in the water and the sound stay as they were.
- **Rock** in beds with cracks, wet shine and patches of moss, with the relief of the cliff outside, instead of blurred walls with bright lines. The only light comes in through the water.
- **Dipper** with feathers, a short tail and feet, standing on a ledge; a shaggy nest of moss with the three young ones inside its door.
- **Ferns** with full fronds that stir a little; a puddle that mirrors the falling water.
- Drawing time on a test computer about 15 % less, because the rock is drawn first and the wood behind it is not painted; not measured on the iPad.

## The dwarfs' lantern works · 12.1.10

The little room behind the toadstool house's window is a working lantern factory (owner, 25 Dec 2026: «eye watering state of the art dwarf factory»; after the first look «make sure that machine is physically correct»; then «It is great put to dev»).

- **Natural colours, one believable light.** Wood, stone, iron, copper and brass in their own colours. Only flames, glowing metal, lit lanterns and the daylight from above give light; it is worked out beforehand (`node tools/factory/build.mjs 256`).
- **A machine that could run.** Water wheel, gears, belts, cams, hammers, bucket lift, ladle and ore cart move as real ones would, and nothing passes through anything else. `node tools/factory/check.mjs 210` measures it; run it after every change.
- **Recorded sounds**, placed where they happen.
- Fuchs still only looks in from outside. Not measured on the iPad.

## One kind of puddle — 25 December 2026, Entwicklung 12.1.11

The owner's wish («there are two types of puddles, the nice ones where you can jump into the less nice looking ones that show up when it is raining. unify them but make them run on the ipad»). No Rätsel screen, picture or fingerprint changes.

- **The flat grey puddles are gone.** Every puddle now mirrors sky and trees, catches drops in rings, splashes when Fuchs runs through and can be hopped into.
- **64 smaller ones** lie in dips of the paths between the twelve larger ones, always in the same places; none under the tall grass of the meadows.
- **The splash is louder** (3.4 for a hop, 1.1 for running through), because the rain covered it.
- **Kept light**: beside the den in the rain 8 draw calls and 3,700 triangles for puddles instead of 13 and 13,500. They are made one at a time as Fuchs comes near, and the shader is ready before the first rain. Not measured on the iPad.

## The spring on the snowy mountain · 12.1.13

The brook on the mountain no longer begins as a broad, straight ditch in the snow. It slides out of a low, dark vault in a mossy boulder, runs down as a thread of water in long, calm bends and is about a metre wide at the waterfall. The boulder uses the cliffs' own material; wet gravel, pebbles and marsh marigolds replace the cattails up there. The waterfall, the bridging stone and the way to the Steinbock are unchanged. No Rätsel picture is affected.

## Quieter fireflies on the way · 12.2.1

The owner's wish: the lights that show Fuchs the way a bit more subtle, then a shorter string as long as the direction stays clear. Seven instead of thirteen, about a fifth smaller, 1 m apart, reaching about 7.5 m ahead instead of 10.7 m; the running wave of light is only a gentle shimmer. Compared at the den, the bridge and the forks towards Waldkauz and Blaumeise, by day and at dusk. At about half of the old size they disappeared in the bright grass, so do not go much smaller.

## The hill in the south-east — 25 December 2026, Entwicklung 12.2.3

The first of six corners of the forest that had no way and nothing to find. No Rätsel screen, picture or fingerprint changes.

- **A loop** leaves the way at the Igel, climbs the hill and comes back below; the painted map shows it with the swing, the hurdles and the hazel (`tools/map/retouch.py`, a drawn retouch, no generated picture).
- **The painted map also follows 12.2**: the brook on the snowy hill starts at its stone as a thread, and the summit is white.
- **A swing** on the old oak, **a fitness trail** of three stops (balance log, hurdles, rings) and **a hazel dormouse** with her woven nest in the hazel. Natural sounds only.
- **Nothing passes through anything**: `tools/secrets/contact.cjs` measures a whole movement. Hurdles clean, grip and paws up to 3 cm, the dormouse grazes the nest's rim by about 1 cm.
- **Declined by the owner**: a lookout tower («too big and intrusive to landscape»). Nothing that dominates the landscape is to be added.
- **Drawing cost** beside them on a test computer: 1 to 3 %, beside the dormouse 17 %. Not measured on the iPad.

## The green woodpecker and the wood behind the owl — 26 December 2026, Entwicklung 12.2.4

The second of the six corners, approved by the owner on a page first. No Rätsel screen, picture or fingerprint changes.

- **A green woodpecker** at the ant hill on the hilltop: one skin over a skeleton, tongue, hop and waving flight; it clings to the beech. Its laugh is a recording.
- **A loop** from the owl's way through the wood: **a bank with six fossils** that Fuchs brushes free with his tail, **a dry-stone wall** to balance on with a wall lizard, **a stag beetle** on the oak, 1.6 times life size on a patch of bare wood so that it can be seen.
- **The painted map** shows the ways only. The owner, 26 December: what there is to find is a hidden secret and stays off the map; the swing, hurdles and hazel drawn with 12.2.3 are gone again.
- **The stag beetle's hum** is as quiet as the bee and swells only as it passes Fuchs; the first one sounded like a helicopter to the owner.
- **Nothing passes through anything**: `tools/secrets/contact.cjs`; paws on the wall up to 2 cm, his tail's fur on the slab about 4 cm.
- **Drawing cost** beside them on a test computer: 5 to 15 %, in total like the old orchard. Not measured on the iPad.

## The dark spruce wood — 26 December 2026

The third of the six corners. No Rätsel screen, picture or fingerprint changes.

- **A way** from Eichhörnchen through the spruces to the mountain; the painted map shows the way only.
- **Wild boar in the mud**: a sow and three striped piglets, one of which comes to sniff Fuchs behind his trunk. **A fallen spruce** with its roots standing up, to crawl under from either side. **A stag** that steps out, calls and turns his head; by day only his prints and a rubbed young spruce are there, at dusk he comes by himself.
- **Hoofed animals** are one skin over a skeleton (`secrets/beast.js`), and no hoof slides while they walk. Where the stag goes grow no ferns and no brambles.
- **Sounds** are recordings of real wild boar and red deer without noise removal; the stag's mouth, neck and chest and the sow's head follow the loudness of the recording.
- **Nothing passes through anything**: `tools/secrets/contact.cjs`; under the fallen spruce he lies flat on his belly, and only the needles on the ground touch him (under 2 cm). The first round had missed that he went 30 cm through the trunk, because its surface was inside out; the tool now measures both ways round.
- **Fuchs' shadow** stays below him while he lies on his belly.
- **Drawing cost** on a test computer: beside the wallow 433,000 triangles in all (230,000 without it), still a third less than at the old orchard; the spruce and the stag cost much less. Not measured on the iPad.

## The boulders in the north-west — 26 December 2026

The fourth of the six corners. No Rätsel screen, picture or fingerprint changes.

- **A way** from Dachs past the boulders round to the deer meadow; the painted map shows the way only (one painted tree stands a little further up for it).
- **A giant boulder** left by the glacier, 2.55 m high so that it does not rule the landscape: Fuchs hops up over three ledges, looks out, sits down and slides down the mossy side into the leaves. **Stone towers**: each visit lays one more flat stone, three towers of seven; one stone too many and the last one tumbles.
- **Kept**: the towers stay as they are after the game is closed (`waldpost.stone-towers`, a key of its own beside the saved games; without it three, one and no stones lie there).
- **Nothing passes through anything**: `tools/secrets/contact.cjs`; the deepest is his seat in the thick moss, 3.3 cm.
- **Drawing cost** on a test computer: 345,000 to 389,000 triangles in all at the two places (272,000 to 361,000 without them), a third less than at the old orchard. Not measured on the iPad.

## Behind the meadow — 26 December 2026

The fifth of the six corners. No Rätsel screen, picture or fingerprint changes.

- **A way** from the boulders' way along the wood's edge behind the meadow to the Blaumeise's way; the painted map shows the way only, its last stretch passing below the painted stone circle.
- **A hollow tree** with a knot-hole and a painted flap: Fuchs reaches through it, takes out a rolled-up drawing, turns round and pulls it open with both paws. Six crayon drawings (fox, lodge, apple tree, night wood, snail, boat), every fourth time a hazelnut. **A field cricket**, native and glossy black with golden veined wings and red thighs, that he tickles out of its burrow with a blade of grass; it sings turned towards the child. A postman's house was tried and taken out: too much.
- **Real movement**: `reachTo` in `secrets/tricks.js` brings a paw to a place in the world. The sheet runs from palm to palm and what is left over stays rolled up; the flap lies on whatever goes through under it and swings out as a pendulum.
- **Surfaces**: bark, moss and turf are three computed pictures (`tools/meadow/textures.py`, 510 KB together), no image generator.
- **Sound**: a recording of a real field cricket, whose wings lift and rub with each chirp of it.
- **Nothing passes through anything**: `tools/secrets/contact.cjs`; at most 1.4 cm. It counts his paw inside the open knot-hole as inside the tree; there it keeps 2.5 cm from the edge all round.
- **Drawing cost** on a test computer: 385,000 and 402,000 triangles in all beside the two (348,000 and 358,000 without them), below the old orchard. Not measured on the iPad.

## South-west wood — 27 December 2026

The last of the six corners. No Rätsel screen, picture or fingerprint changes.

- **A way** from the Blaumeise's birches round to the near end of the boardwalk, with a free view from the south; the painted map shows the way and the small pool only. The painted swamp reaches further west than the real one, so the painted way turns back before it.
- **A hut of branches** round a beech: more than half of the ring stands, Fuchs leans the other four branches against the trunk one by one, then sits inside. Under it no rain falls (`roof` in `secrets/index.js`, read by `rain.js`). What he has built stays when he leaves.
- **A pool with alpine newts**, clear and calm, not coloured like the swamp; one newt swims up for air and shows its orange belly. **An old hollow birch**: he drums with both paws, a great spotted woodpecker answers.
- **Real movement**: each branch falls as a pole of its length falls, with a small rebound; the woodpecker strikes with the beats of the recording.
- **Surfaces**: birch bark is two more computed pictures (`tools/meadow/textures.py`, 92 KB together), no image generator.
- **Sound**: recordings already in the game, put to the length of what happens.
- **Nothing passes through anything**: `tools/secrets/contact.cjs`. Branches touch his fur by up to 6 cm where he holds them. Beside the birch the tool counts his paws inside the open hollow; measured by hand they stay within the thickness of the bark.
- **Drawing cost** on a test computer: 482,000 to 613,000 triangles in all at the three places (389,000 to 518,000 without them). The pool is the heaviest, about like the old orchard. Not measured on the iPad.

## Review before 12.3 — 27 December 2026

Movement only; how the scenes look and what happens in them stays.

- **Wild boar**: while she rolls the sow stays in the mud (she used to hang up to 11 cm above it). The bold piglet gallops the whole way home instead of appearing halfway, turns with small steps, and trots back by itself when Fuchs leaves in the middle.
- **Red deer, stag beetle, fossil, green woodpecker**: Fuchs goes from one pose into the next without a jump. He really waves to the stag now: the gesture `wave` was named in the scene but did not exist.

## Phone held sideways and patterns — 27 December 2026

For version 12.4. The look of the Rätsel on the iPad and on an upright phone does not change, except for the longer pattern rows.

- **Phone held sideways** (601 px or wider, 500 px or lower): friend, leaves, question and answers stand on the left, the frame on the right over the full height. Before, every Aufgabe was cut off at 844 × 390 and the back arrow could lie above the screen. The celebration puts the wreath beside the words; in the Rätsel-Prüfung the task number takes the place of the friend's name.
- **Measured** at 844 × 390, 740 × 340 and 667 × 375 for every Aufgabe in `tests/ipad-puzzle-layout-browser.cjs`: nothing is cut off, nothing overlaps. Not tried on a real iPhone.
- **Muster fortsetzen**: the repeating part is always shown twice in full, so rows have up to 13 fields. On an upright phone these fields are small (about 21 px); the «?» shrinks with them.
- No new pictures, colours or fonts.

## Movement in the little secrets, 27 December 2026

Poses of the plush friends flow into each other over .24 s, both paws hold the stone at the towers, and boat, pebble, worm, spider, hare, cricket, reeds, stag beetle and the flowers at the well no longer leap from one picture to the next. Models, colours, light and the course of the scenes are unchanged. Before and after of eight scenes shown to the owner, all eight marked good.

## Solid branches and Eichhörnchen's acorn, 27 December 2026

- **Branches, sticks and roots** made with `limb` in `world/big/craft.js` had their triangles the wrong way round, so one looked at the hollow inside of the far half. They are solid now: Biber's dam and lodge, Dachs' bank, the old trees, the rope ladder. Moved with them: Waldkauz and his branch, the root over Dachs' main entrance and the thin roots beside it, whose ends now lie in the earth. The rooms inside look the same; what stands on branches and stumps there still does. Checked before and after from close by.
- **Eichhörnchen's acorn** is no longer painted onto the belly but held: by both paws while they are together, by one when they part. Looked at in all greetings, idle gestures, duets, running, digging and sleep.
- No new pictures, colours or models. The owner approved both repairs from pictures of Waldkauz, the dam and the acorn; Dachs' bank was shown to him afterwards.

## Mengen verteilen: friends stay still (28 Dec 2026, owner approved the look)

- A taken berry keeps its place in the supply, so nothing below it moves.
- Upright phone: the supply lies below the friends and the paper starts at the top.
- Side by side (wider screens): every card has room for one row of berries from the start.
- Measured on all 55 Aufgaben: the first berry moves no friend.

## 28 December 2026: the friends' thank-yous (version 13, development)

- After the fifth Aufgabe eleven friends say thank you at their own place; the owner marked each of them good on the plan page (sixth and seventh draft). The Blaumeise follows when hers is approved.
- Over the forest lie only a small warm light on what may be touched, a thin ring where the finger was, a pale fade between two places and a round paper button with the familiar arrow. No text, no hand, no counter.
- Same cast, same forest; new are only small things and animals: skis, Marroni and fire, reed and Kaulquappen, Siebenschläfer, three kinds of small birds, a dream of flying. Filmed from beginning to end in the game on a phone, single moments at iPad size.
- For the Eichhörnchen's scene the tall plants between camera and friends lie flat; on a phone they covered the lower third. The raspberry at the ant hill is no longer free: it is the Eisvogel's present. Dachs' bank has three ways in, all wide enough for Fuchs.

## 2026-12-28: The forest behind the thank-yous (13)

Andreas: "the background often looks shit because the forest is badly modelled from that perspective"; the comparison "Forest behind the thank-yous" approved the same day ("the forest background proposal is great"). Seen from a scene's low camera: the wood is now built where that camera looks, a painted wood closes the distance instead of flat grey hills, no green strips in the sky. Everywhere: birches have bark, grass follows the slope and frays at its foot, tufts, clover and pebbles grow on the brook's banks, and within 11 m of the camera the floor has a fine picture. Looked at in the game: all eleven scenes; on the proposal also in rain, at night and on an upright phone. Not checked: real iPad and iPhone.

## 28 December 2026: the Blaumeise's thank-you (development)

- The twelfth thank-you, approved by the owner on the plan page (eighth draft): three young ones are fed, two fly for the first time, the third hops back and is hugged. New pictures: none; new in the forest only during the scene: the broken birch, the young birds, three caterpillars. The calls of the young ones are a field recording.

- **The Blaumeise's thank-you, movement (28 December 2026):** measured picture by picture at 30 and 60 pictures per second with several orders of feeding. Repaired: after its flight a young bird whirled once round itself while standing (58 rad/s), because its angle had grown by a whole turn; caterpillars jumped into the paw and into the beak within one picture and now travel there in about .2 s; the bird on the paw hung 3.5 cm above it; the first wingbeats and the smallest one's hop began with a jump; the mother braked with a jerk; a bird in flight turned faster than 16 rad/s, now at most 7; the one that flies to the paw no longer turns its back.

## 28 December 2026: review of version 13 (development)

- All twelve thank-yous were measured picture by picture and looked at as film strips, on the iPad's and an upright phone's screen. Repaired: the crumbs of the hazelnut, the grains, the clods and crumbs of earth fell with the calm tempo of their scene (about 3.8 instead of 9.4 m/s²) and now fall at natural speed; Fuchs' pose changed from one picture to the next when he began or stopped walking (his head jumped 22 cm in Biber's scene, 15 cm in Eisvogel's) and now flows. No picture, camera or length changed. Ordinary walks at twelve places compared with 12.4: same look, birches with bark, 0 to 4 % more triangles. Not checked: real iPad and iPhone, sound by ear.


## 28 December 2026, Waage and Walduhr in the game (version 14, on a branch)

- Two Rätsel of the Waldkauz are played in the forest itself (`js/screens/board.js`, `js/friends/boards/`), as the owner approved them on the page: no paper, no frame, question and cards free at the bottom, five tree slices as progress, Fuchs dances at the end. Looked at as film strips at 410 × 590, 590 × 410, 844 × 390 and 1180 × 820, by day and at night. Repaired: the meadow ended in streaks below while the picture moved closer on an upright screen; a tap on a card in that moment was lost. The fingerprints of the 1100 painted Aufgaben are unchanged. Not checked: speed on the real iPad and iPhone, sound by ear.

## 28 December 2026, the pool of the Fisch (version 14, on a branch)

- Mengen addieren and Mengen abziehen became one Rätsel, Addieren und abziehen, played at the edge of the lake as the owner approved it on the page, for all 252 Aufgaben under their old IDs. All 252 were swum and measured: no trout touches another (41 minus Aufgaben did at first: the outermost trout of the ten swam over its neighbour), the fastest swims 2.6 m/s, the longest wait is 6.6 s. Whole rounds with taps at 1180 × 820, 844 × 390 and 390 × 720.
- Repaired for all three forest Rätsel: the text for screen readers «0 von 5 Aufgaben geschafft» was drawn at the top right. Waage and Walduhr compared picture by picture with Entwicklung 13.1.1 at six moments each: apart from that text only the few milliseconds between two runs differ, so their reviews stay. Not checked: speed on the real iPad and iPhone, sound by ear.

## Die Silbentrommel (28. Dezember 2026)

*Wörter in Silben zerlegen* spielt im Wald bei der Birke der Blaumeise statt auf der gemalten Seite. Geprüft im Spiel bei 1180×820, 390×720 und 844×390: Wort, Häkchen, Trommel, Baumstamm, Schaukel und die fünf Baumscheiben sind überall ganz zu sehen, nichts verdeckt etwas anderes. Alle 47 Wörter einzeln auf der Schaukel angesehen: 41 Dinge aus Code, fünf Freunde (Igel, Eichhörnchen, Biber, Maus, Fisch; Biber, Maus, Fisch und Eichhörnchen etwas kleiner als sonst, damit sie neben die Blaumeise passen) und die Blaumeise selbst für «Vogel». Schrift, Karten und Farben wie bei Waage und Walduhr.

## Reihen ergänzen in Muster fortsetzen (29. Dezember 2026)

Die 43 Aufgaben mit drei Reihen stehen jetzt am Anfang von *Muster fortsetzen* beim Steinbock. Frage, Bilder, Antworten und Masse sind unverändert; neu sind nur das Porträt des Steinbocks und sein Berghintergrund statt Biber und Biberteich.

## 29 December 2026, the Waage in the pond of the Frosch (version 14, on a branch)

- *Beide Seiten ausgleichen* moved from the Waldkauz to the Frosch and took in *Mengen ergänzen* and *Mengen vergleichen*: 72 Aufgaben, 44 with frogs and one question («Wie viele Frösche mehr hat die schwere Seite?», the owner found two similar questions confusing), 28 with number cards as before. A tap on the laid card lets it fly back to the others; the Frosch does not croak after a right answer. The balance stands on two posts in the water; little frogs sit in rows of five on two shelves a side. IDs, saved progress and play log of the two old Rätsel go on in the Waage. Their pictures, layout rules and code are gone.
- All 44 Aufgaben with frogs were played and measured at 1180 × 820 and 390 × 664 with every answer card (`tools/scenes/scales.cjs`): the right number sits on each side, the scale is level only for the right answer, no frog comes nearer than 15 cm to another or goes through a shelf; the way in takes at most 3.2 s, an answer 2.5 s. «0» is no answer card, because something must leap; the right card stands first, second and third in 16, 15 and 13 Aufgaben.
- Walduhr, pool and drum keep their pictures and reviews; the painted Rätsel keep theirs. Not checked: speed on the real iPad and iPhone, sounds by ear.
## Gast im Brunnen (29. Dezember 2026)

Beim Brunnen kommt eins von sechs Malen, rein zufällig, ein Grasfrosch oder ein Apfel mit dem Eimer herauf; sonst bleibt die Szene, wie sie war. Andreas hat das auf der Seite *Tiny answers of the forest* gesehen und freigegeben. Beide Enden sind gemessen und als Bildstreifen angesehen. Schon vorher da und unverändert: Fuchs' Fuss steht rund 12 cm im Stein neben dem Brunnen, und ein Fuss rutscht, wenn er heruntersteigt.

## 29 December 2026: Muster spiegeln on 4 × 4 fields

24 harder Aufgaben use the same cells, leaves, mirror line and frame with four columns and rows (`.puzzle-mirror.is-wide`). iPad: 78 px per field, phone held sideways 47 px. On an upright phone the frame uses the paper's whole width, so a field is about 38 px. The 3 × 3 Aufgaben are unchanged. Zahlennachbarn gained 18 Aufgaben without a new look.

## Frösche kommen zurück, nur der lange Zeiger (29. Dezember 2026)

Zwei Bemerkungen von Andreas aus der Rätsel-Prüfung. *Beide Seiten ausgleichen*: Nach einer falschen Zahl bleibt die Waage kurz schief, dann springen die Frösche zurück, damit beide Seiten wieder gezählt werden können; alle 44 Aufgaben mit jeder falschen Karte und dem Weg zurück gemessen (`tools/scenes/scales.cjs`). *Walduhr*: Nur der lange Zeiger lässt sich halten, der kurze läuft mit. Die 44 Aufgaben mit Fröschen und die 33 der Walduhr sind wieder offen, die Zahlenkarten der Waage bleiben, wie sie waren.

## 29 December 2026: the Igel's stump and mossy bank

*Mengen gezielt zählen* and *Gegenstände merken* left the painted page for the forest. Both places share one background (`place.js`): soft light from the left, grass and ferns in front, trunks fading into the haze. The list shows fourteen forest things made in code. Looked at in the game at 1180×820, 844×390, 390×844 and 390×664: text, cards and boards stand on the screen, nothing covers what has to be tapped. Not checked: speed on iPad A16 and iPhone 13.

## Silben trommeln: neue Bilder (29. Dezember 2026)

Andreas in der Rätsel-Prüfung: «Improve graphics of the scene and the objects.» Heute/Vorschlag auf der Seite *Silben trommeln: new graphics* gezeigt und freigegeben. Die Wiese ist wieder zu erkennen statt nur Unschärfe, der Stamm ist eine Birke, die Trommel ist bemalt, Hase und Murmeltier sehen aus wie die Freunde, Metall glänzt. Alle 47 Dinge angesehen, dazu Bilder auf 1180×820, 390×844 und 844×390. Die beiden Hintergrundbilder aller Rätsel im Wald haben jetzt je ihre eigene Grösse; vorher konnte das ferne schwarz werden, wenn sich die Auflösung änderte. Die 47 Aufgaben sind wieder offen, alle anderen behalten ihre Prüfung. Nicht gemessen: Tempo und Speicher auf dem iPad.

## Scharfe Schrift im Wald, Walduhr (29. Dezember 2026)

Bemerkungen von Andreas aus der Rätsel-Prüfung. *Liste des Igels, Zahlen der Waage*: Die Schrift steht nicht mehr im 3D-Bild, sondern liegt mit allen Bildpunkten des Geräts darüber und folgt ihrem Ding (`pen.js`); Schrift, Grösse und Ort sind gleich geblieben. *Walduhr*: Der Waldkauz schwingt mit dem Ast mit. Fuchs steht neben der Uhr statt halb dahinter, auf dem Telefon hängt sie dafür weiter links; gemessen über alle fünf Gesten bei 390×664 und 1180×820, der kleinste Abstand ist 5 cm auf dem Telefon und knapp 1 cm beim Tanz auf dem Tablet. Nach drei verschiedenen falschen Zeiten gehen die Zeiger selbst auf die richtige, dann folgt die nächste Aufgabe; ebenso bei Silben trommeln, der Liste des Igels und dem Legen von Kastanien, wo sich die richtige Antwort nach drei falschen Versuchen selbst zeigt. Die Knoten der Seile am Ast waren weiss und sind jetzt aus Schnur. Ein einzelner fehlerhafter Bildpunkt des Waldes wird in der Unschärfe nicht mehr zu einer hellen Scheibe.


## 30 December 2026: in front of the Dachs's home

*Lesen und verstehen* left the painted page for the forest. Stump and basket are those of the Igel's Rätsel, the bench is half a trunk on two pieces of wood. One mushroom and one chestnut stand alone here, because the text names one. The text is left-aligned and keeps one size and height (128 px, on a phone 150 px). Every Aufgabe was played in the game at 1180×820 and 390×720: text, check mark and things stand on the screen, nothing is covered. Not checked: speed on iPad A16 and iPhone 13, sounds by ear.


## 31 December 2026: at the edge of the Maus's meadow

*Wörter aus Buchstaben legen* replaces *Einen Vokal ergänzen* and plays in the forest. Stump and twigs are those of the other Rätsel in the forest, the things are those of the drum; only the raspberries became a single one, because the word says «Beere». Where the length of the word is not given, the log has one long hollow instead of places. Every Aufgabe was played in the game at 1180×820 and 390×720 with drawing, tapping and wrong tries: text, check mark and letters stand on the screen, nothing is covered. Not checked: speed on iPad A16 and iPhone 13, sounds by ear.

## 1 January 2027: things nobody mixes up

The owner's note from the Rätsel-Prüfung: nut, acorn and chestnut, and the kinds of berries, were too easily taken for each other, and knowing them apart is not what is learned. They are gone from *Lesen und verstehen* and *Gegenstände merken*. New in `finds.js`: bell, enamel cup with dots, ball and key; from the drum come apple, one banana, carrot and strawberry. The mushroom stands alone. A thin golden key was lost on the moss, so it is thick and dark. Apple and strawberry never lie together on the Igel's list. All 95 Aufgaben were played at 1180×820 and 390×720 and looked at from sheets.

## 1 January 2027: Zahlen zerlegen shows how many logs

The text named the number of logs, and reading it was a hurdle in a Rätsel that is not about reading. It now only says «Baue die Brücke.» Over the gap the measure became a sum with one dashed, log-shaped place for each log and the whole number. A laid log fills a place in the colour of the logs. When all places are full, another log is refused and the sum gets the usual dashed ring; the same ring shows when the gap is closed with a place still empty. Compared as Heute/Vorschlag and signed off by the owner. Not checked: the real iPad A16 and iPhone 13.

## 2 January 2027: Fuchs jumps from the waterfall

At the top of the waterfall lies a springing plank, half a hewn larch trunk held down by a mossy boulder, in the colours of the fitness trail and the rock. Fuchs runs to its tip, looks down, is thrown up once and jumps about ten metres into the pool, in turn with a somersault and head first. The splash (a crown of water, drops on thrown paths, foam) is drawn in the whites and greens of the waterfall. No lily pads grow where he lands. Filmed and measured with the scene tools, looked at on 1180×820 and 390×844; the before and after pictures differ only round the plank and at that spot in the pool. Not checked: the real iPad A16 and iPhone 13.
