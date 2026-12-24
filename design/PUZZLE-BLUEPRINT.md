# One puzzle, five iterations

User-facing terminology is **Rätsel** for a game and **Aufgaben** for its individual tasks; internal IDs and historical records stay stable.

This is the required contract for every active and future puzzle. It builds on the existing Waldbuch page and Silben-Puzzle interaction. Every Rätsel's appearance — paper, frame, cells, empty fields, picture size, type and success — follows the [einheitliches Rätsel-Layout](RAETSEL-LAYOUT.md). Visual decisions are defined once in [Visual style](VISUAL-STYLE.md); the [runtime inventory](../docs/PUZZLE-CATALOGUE.md) maps every puzzle to this contract.

All generated learning pictures follow the [canonical watercolour/pencil style](illustrations/STYLE.md), with its fixed reference images and style-complete prompts. Historical generation records do not define new artwork.

## Illustration and typography

Use the actual animal and object reference images in every generation request. Compare answer pictures as a group on cream and on a dark background at the size used in the game. Pack isolated drawings with the longest visible side about 80% of the square cell and the silhouette centred on both axes. Keep proportions and soft pencil edges. Check for clipped features, pale matte and neighbour fragments, and reuse the same drawing when the subject and pose recur. A repair to one cell preserves the positions and visible pixels of the other cells. [Illustration workflow](illustrations/STYLE.md)

Use bundled Andika for puzzle text in child play, gallery rounds and review previews. Keep the same role size across puzzles at a given viewport. Preserve the authored handwriting paths and the structure of exact diagrams.

| Role | Font and size |
| --- | --- |
| Task prompt and celebration heading | Andika 700, 22 px at widths up to 600 px and 26 px above |
| Scored words, sentences, syllables and numerals | Andika 700, 29 px at widths up to 600 px and 34 px above |
| Text controls | Same size and weight as the task prompt; memory actions use the shared icons |
| Picture captions and small labels | Same size and weight as the task prompt (never a third size); no visible group success text |
| Host context | Andika 400, 14/16 px on phone/tablet; numeric pool position appears only in adult review |
| Tracing quantities and labels | Andika 400, 16 px |

Give longer words and captions room to wrap. Keep the same touch area for equivalent controls. At most two type sizes and one weight per Rätsel, excluding the host row ([layout](RAETSEL-LAYOUT.md)).

The paper is as tall as its task and centred on the host's habitat; the frame centres its content and answers follow 16 px below it ([layout](RAETSEL-LAYOUT.md)). Keep every task/state visible without scrolling on a 9th-generation iPad, including Safari's shorter viewport; phones retain vertical scrolling when needed. The back control has a quiet 48 px circular frame and a 28 px icon; there is no rule speaker. Child/gallery rounds use only the five leaves for progress.

## Vergleichsmuster für eine Rätselseite

Der [Vergleichsbogen vom 20. November](../legacy/before-10.0.0/design-evidence/raetselvergleich/README.md) (damals 23 Rätsel, vor den Hintergründen der Gastgeber) zeigt die vollständigen Spielseiten im gleichen Massstab. Für einen neuen Vergleich die zweite Katalogaufgabe als erste Aufgabe einer isolierten Galerierunde bei 1080 × 810 CSS-Pixeln aufnehmen. Kopfzeile, Fortschritt und Seitenränder im Bild lassen.

| Bereich | Gestaltungsregel |
| --- | --- |
| Rahmen | Papier 760 px breit und so hoch wie der Inhalt, senkrecht mittig vor dem Lebensraum. Zurück und Gastgeber bilden die Kopfzeile. Darunter stehen fünf Blätter, die zentrierte Frage und ein einheitlicher Rahmen ([Layout](RAETSEL-LAYOUT.md)). |
| Antwortkarten | Auf dem Tablet teilen sich gleichartige Auswahlkarten den Platz. Kurze Zahlen bekommen kompakte Karten. Längere Wörter erhalten Platz für ihre natürliche Breite. Auf dem Telefon dürfen die Karten umbrechen. |
| Spielfeld | Bildzellen bleiben quadratisch. Anzahlen, Raster, Spiegelachsen und Wege behalten ihre fachlich notwendige Anordnung. Bei Zuordnungsaufgaben liegen die bedienbaren Teile direkt am Ziel. |
| Falsche Eingabe | Zuerst geschieht im Bild, was das Kind gewählt hat ([The answer happens](#the-answer-happens)). Dann erhält die betroffene Karte oder Gruppe eine warme, innen gestrichelte Kontur. Ihre Grösse bleibt stabil, der Tastaturfokus aussen sichtbar. Das Kind kann jederzeit einen weiteren Versuch machen, auch während die Szene noch läuft. |
| Richtige Eingabe | Zuerst geschieht die Antwort im Bild ([The answer happens](#the-answer-happens)). Dann wird die Karte, das Ziel oder die gelöste Gruppe sanft grün, Konfetti fliegt. Ein sichtbarer Text erscheint nicht. Nur der Bildschirmleser hört «Das passt!». Die Lösung bleibt 900 ms sichtbar. Nach der fünften Aufgabe folgt die gemeinsame Feier für 2,2 Sekunden. |

## The shared contract

| Rule | Every active puzzle |
| --- | --- |
| Identity | One stable puzzle ID, competence title (no separate decorative title/subtitle), host, explicit difficulty and bounded competence. Every letter friend has a thematically suitable Rätsel. See the [current assignments](../docs/RIDDLE-FRIENDS.md). A puzzle is not a difficulty ladder. |
| Pictures | Drawn woodland illustrations for scored subjects; the common painted cast for character identity. Exact SVG geometry, arrows and handwriting strokes where those are the subject. See the visual-style asset table. No emoji, stock-photo or text substitute for a missing picture. |
| Page | Cream stitched Waldbuch paper, the host's painted habitat, matching wooden answer cards, Andika for scored text, one host portrait and five progress leaves. Child play, gallery rounds, reviews and celebrations share that host's background. [Habitat mapping](artwork/BACKGROUNDS.md) |
| Round | A random sample of five distinct iterations from the finite, inspectable pool. Prefer items not in the last completed round. Keep the selected questions and partial work stable on return/reload. |
| Pool | At least 25 explicit, stable iterations per puzzle. Complete natural sets where a puzzle practises them (for example the full upper/lower alphabet including ÄÖÜ, or all digits 0–9); no active Rätsel currently practises handwriting. Iterations differ in content, configuration or required action, never only answer order or a random seed. |
| Guidance | The prompt and pictures carry the rule. Nothing is read aloud. No hint, demonstration, question-mark help, timed question or next-task button. Children choose when to hide the four memory objects. They then identify the missing object from memory. What the child touches may become a tool, never a hint ([Everything can be touched](#everything-can-be-touched)). |
| Answer cards | No position or value gives the answer away: shuffled picture, word and letter cards; number cards ascending, each Aufgabe with its own window so the answer stands left, middle or right about equally often. `tests/answer-positions.test.cjs` enforces it. |
| Input | Finger, stylus and mouse as appropriate; keyboard-operable buttons, visible focus, readable labels and responsive phone/tablet layout. Wrong answers remain editable; no penalty or countdown. |
| Sound | A quiet click for task/answer buttons, then distinct correct/retry feedback. Menus, navigation and adult review controls are silent. Respect Spielklänge mute. There is no speech or read-aloud (removed in 9.4.40). |
| Progress | The answer first plays out in the picture ([The answer happens](#the-answer-happens)). Then correct answers use the shared soft green highlight without a check mark. They stay visible for 900 ms and advance automatically. After five: the existing 2.2-second friend/leaf/flower celebration. Reduced motion uses a static wreath. In child play the next Aufgabe follows the Waldpost-Stufen (two clean answers: one Stufe up; a wrong answer: one down; see [levels](LEVELS.md)). |
| Access | Children visit the character on their current letter. Only that character can start a puzzle. The complete gallery/review workbench is in the parents' area. Parents choose the number of letters; the last puzzle leads home to sleep and game over. |
| Continuity | Back returns to the actual entry point. Child play, parent previews, reviews and historical saves are separate. Previews must not complete invitations, award progress or alter an unfinished child round. |
| Observations | Child play uses the shared [local gameplay log](../docs/PLAY-LOG.md): exact iteration/revision, selections/configuration, explicit outcomes, active task time and relevant input/reset events. Review previews and developer-mode activity are excluded; no network upload or raw handwriting paths. |

## The answer happens

Since version 13 (owner's pick, 23 Dec 2026) an answer first plays out in the picture, right or wrong, and then the common feedback follows. The child sees what her answer means: her number becomes that many places, the missing thing rolls into its gap, the animal does what the sentence says. Ten Rätsel have scenes: Mengen ergänzen, Mengen gezielt zählen, Mengen addieren, Mengen abziehen, Mengen vergleichen, Muster fortsetzen, Reihen ergänzen, Gegenstände merken, Einen Vokal ergänzen and Lesen und verstehen. The other nine keep the common feedback at once; in most of them the child's own moves already show the result (berries, tracks, logs, the mirror).

- **She sees what she did and is never paid for it.** No points, coins, collections or streaks.
- **The right answer is always the nicest one to watch.** A wrong one shows what does not fit and nothing else, so that nobody taps wrong answers for the show. Afterwards everything is back in its place.
- **Short.** A right answer plays for about one to two seconds, a wrong one for two to three and a half, because it stays for a moment to be looked at. Only the Igel counting a second time takes up to nine (`FARBTUPF_TIMES=1 node tests/answer-scenes-browser.cjs` lists them).
- **It never holds her up.** The answer counts and is saved at the tap. A wrong scene ends at once when she taps something else. A scene that fails, a turned screen and pictures that do not arrive in time end in the common feedback.
- **Painted pictures only.** Copies of the library pictures move on a layer over the paper; the Aufgabe below stays as it is. No new animation style, no 3D.
- **Sound.** Counting climbs from note to note; the quiet retry sound goes with what does not fit.
- **Reduced motion** shows the end state at once and only keeps the time to look at it.

A new kind of Aufgabe gets its scene in `FK.puzzleScenes.plays` (`js/screens/puzzle-scenes.js`; words and sentences in `puzzle-scenes-words.js`) on the stage of `js/screens/puzzle-stage.js`. Without one it simply has the common feedback.

## Now she asks

In 25 Aufgaben (version 13) the friend does the task, sometimes he errs, and the child checks him.

- **Igel, Mengen gezielt zählen:** she sets out ladybirds, he walks from one to the next and counts up to 20. «Stimmt» or «Stimmt nicht»; after a no she shows the ladybird where he went wrong, and he counts on correctly from there. In three of the twelve Aufgaben he is right.
- **Dachs, Lesen und verstehen:** he reads a sentence with one wrong word («Der Fisch schwimmt im Baum.»), and the picture shows what is true. She taps the wrong word and chooses the right one; every word on the cards fits the sentence.

The friend errs in one single step that the child can find: one left out, counted twice, a number skipped, one word that makes the sentence silly. No spelling mistakes. He thanks her and nobody laughs at him. What he says stands beside his portrait, where «… spielt mit dir» stands otherwise. The older child reads it; the younger one can play the Igel without reading.

## Everything can be touched

Nothing moves by itself and no hint appears. What the child touches becomes a tool for this Aufgabe, in the warm sand colour of the answer being tried:

| Touched | What it does |
| --- | --- |
| A counted or hidden thing | It keeps a ring; every further one sounds a little higher |
| A picture in a row or pattern | All equal pictures light up together |
| The mirror | The row that belongs together lights up on both sides |
| A word | It shows its syllables with small arcs and soft beats (`js/friends/word-syllables.js`) |
| The picture of the word to be divided | Every tap is a clap and leaves an arc |
| A free field on the way of the Reh | It gets a track, to try out a way |

A touch never answers and never tells whether something is right. It is no attempt, changes neither rating nor play log, and is gone with the next answer. Scrolling never counts as a touch.

## Content and competence

Each iteration has an ID, readable label, complete question, correct answer/solution and an exact revision. All 20 current riddles are mapped individually in the [catalogue](../docs/PUZZLE-CATALOGUE.md); each has a GitHub-readable page listing every iteration and its competence. These are practice mappings, not certification of curriculum attainment. Memory enrichment has no invented curriculum code.

Numeric bounds and reading prerequisites are explicit. Expanding variety must not silently expand difficulty: use different operand combinations, missing positions, routes, reflections and pictured word targets within the stated boundary. Any intentional difficulty change is a new review revision.

## Adult review and release gate

1. Open the parents' area with the code, then **Rätsel → Rätsel-Galerie** or **Rätsel-Prüfung** directly; moving between the parents' area, the gallery and the review (e.g. the gallery's **Zur Rätsel-Prüfung**) asks no second code. Direct review URLs ask for the code once.
2. Select a puzzle to inspect its competence explanation, curriculum reference and difficulty. The rule is shown in writing under **Spielerklärung**. Saving a general comment marks the puzzle **Offen** for improvement and keeps the individual iteration decisions. The comment field clears after saving. The header back arrow returns to all puzzles, then to Settings.
3. Start **Offene Aufgaben prüfen**. Review all unconfirmed iterations once in the normal puzzle viewport, with no footer. Explicitly selecting an iteration places it first. Correct completion saves its exact-revision approval at the tap, plays the same scene and 900 ms feedback as in child play and advances automatically. Wrong answers do not approve it. Handwriting requires all strokes.
4. A small **×** in the preview header opens **Ablehnen und weiter** and its optional comment. Cancelling keeps the existing decision. Rejected items return in the next queue. A completed queue plays the normal 2.2-second celebration automatically. **Alle bestätigen** lets the adult explicitly approve every current iteration and the puzzle after a confirmation. Review preserves child saves and letters.
5. Every current iteration requires GitHub-confirmed approval for release. A flag on an iteration or a general comment blocks release immediately. Completing the open queue can clear an earlier puzzle flag. When all iterations are already approved, **Alle bestätigen** clears a general flag explicitly. A comment saved during an older review queue keeps the puzzle open.
6. Additions and changes to questions, answers, difficulty, rules, interaction or pictures reopen the affected iterations. Typography corrections retain existing approvals when those aspects match. Full display revisions still identify the exact version for saved rounds and gameplay logs. Earlier GitHub decisions keep their original dates and comments, and later restrictions continue to apply.
7. GitHub’s `puzzle-review-data` branch is the shared source of truth, keyed by stable ID and exact revision. Devices restore published decisions automatically and keep an offline cache/outbox. Only confirmed GitHub approvals release puzzles. Authenticate once per editing session on the Rätsel-Prüfung entry page; readers need no token. Conflicting edits require a choice. There is no file export/import or search in Rätsel-Prüfung; the page and each puzzle open at the top. A deployment does not approve anything. See [review storage](../docs/REVIEW-STORAGE.md).

## Maintaining the contract

The runtime catalogue is the source of truth. Regenerate the GitHub catalogue and implementation revision after editing runtime files with `node tools/puzzle-catalogue.cjs`. Run model tests and the relevant browser suites before pushing. Catalogue checks reject missing competence, missing/duplicate IDs, fewer than 25 items, duplicate content and stale generated documentation. Review tests cover blocked unapproved play, isolated previews, persistence, import/export and automatic invalidation. New puzzle types must implement this same contract before being added.

Physical iPad/Safari, sound comfort and child suitability still need the owner's review; automated checks do not sign off content.

## Required anatomy

```text
┌ Back · Host portrait · context ────────────┐
│                 five progress leaves        │
│                   prompt                    │
│          drawn subject / exact board        │
│              answer controls                │
│          feedback on the chosen answer      │
└─────────────────────────────────────────────┘
```

Use `js/screens/puzzle.js` and `css/puzzle-rounds.css`; scenes and touches add `js/screens/puzzle-stage.js`, `puzzle-scenes.js`, `puzzle-scenes-words.js`, `puzzle-touch.js` and `css/puzzle-scenes.css`. Writing uses the existing stroke engine in `js/screens/trace.js` inside the same page shell. The inline return arrow, context portrait, five leaves, guidance, feedback and celebration are shared. Active puzzles have no separate title bar; the task prompt is the visible heading. Adult review uses the same sized task region, with a small rejection × at the right end of the context row and no review strip. The counter shows the full review queue; five leaves represent its overall progress. The puzzle overview shows the rule in writing. Nothing is read aloud, neither in review nor in child play.

- Cream stitched paper and quiet woodland background; one main task per page. Cards use the shared wood/cream treatment, soft brown borders and sage selected states. Feedback adds a visible mark and accessible status, never colour alone.
- Use the typography roles above in the shared puzzle and tracing layouts.
- Touch controls are at least 48 × 48 CSS px. On a narrow screen wrap answers or scroll the task region; do not shrink letters or targets until they become hard to use. Keep the inline back button reachable. On iPad, all task variants and answers fit without scrolling; compact surrounding spacing and boards rather than scored text or touch targets. Honour safe areas, visible keyboard focus and reduced motion.
- Keep illustration proportions intact at every size and in saved/filled task states. Scale square atlas cells uniformly inside compact rows and picture pairs; never force their width and height to follow different container dimensions.
- Nouns/verbs use drawn artwork through `FK.visual`; companions and voters use the same painted identity API `FK.friendsArt.portrait`. An identity portrait must never substitute for a pictured vocabulary answer. Task utility controls use `FK.icons`; the inline back uses the shared `FK.ui.topbar` navigation arrow, matching menus and the map.

## Adding or revising a puzzle

1. Choose a stable ID, host, competence, prerequisites and explicit fixed difficulty. Add its inventory entry to `js/friends/library.js` and finite definitions to `js/friends/puzzle-catalogue.js`.
2. Supply at least 25 substantively different, inspectable iterations; include each expected answer/solution. Use complete natural sets where appropriate (alphabet, digits). Do not create a second page shell or duplicate a retired engine.
3. Implement the interaction in the shared renderer, including saved partial work, editable retries, mute, keyboard/touch input and the common finish sequence. Retain shared play-log hooks; log relevant actions for any new interaction and classify construction/tracing separately from choice questions in its summaries.
4. Run `node tools/puzzle-catalogue.cjs`, `node tools/check-design.cjs`, model checks and the relevant browser suites. Review the real phone/tablet layout against [Visual style](VISUAL-STYLE.md) and the [Rätsel layout](RAETSEL-LAYOUT.md). Capture and measure every distinct screen and state with [tools/raetsel-ansichten](../tools/raetsel-ansichten/README.md) and show the owner a Heute/Vorschlag comparison before changing the shared appearance.
5. Open Settings → Rätsel-Prüfung and play through **every unconfirmed iteration**. Solve to approve or use × to request improvement. The final iteration ends the queue automatically. New assets, interaction or difficulty change the affected revisions and require review again.
