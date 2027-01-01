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
| Falsche Eingabe | Die betroffene Karte oder Gruppe erhält eine warme, innen gestrichelte Kontur. Ihre Grösse bleibt stabil, der Tastaturfokus aussen sichtbar. Das Kind kann sofort einen weiteren Versuch machen. |
| Richtige Eingabe | Karte, Ziel oder gelöste Gruppe wird sanft grün, Konfetti fliegt. Ein sichtbarer Text erscheint nicht. Nur der Bildschirmleser hört «Das passt!». Die Lösung bleibt 900 ms sichtbar. Bei zwei Rätseln wird sie zuerst gebraucht (`js/screens/puzzle-happens.js`, 2,5 bis 4 Sekunden, bei reduzierter Bewegung nicht): In Zahlen zerlegen trabt der Steinbock mit einem Schritt pro Feld über die Brücke, in Mengen verteilen essen die Freunde ihre Beeren, alle gleichzeitig eine. Nach der fünften Aufgabe folgt die gemeinsame Feier für 2,2 Sekunden. |

## The shared contract

| Rule | Every active puzzle |
| --- | --- |
| Identity | One stable puzzle ID, competence title (no separate decorative title/subtitle), host, explicit difficulty and bounded competence. Every letter friend has a thematically suitable Rätsel. See the [current assignments](../docs/RIDDLE-FRIENDS.md). A puzzle is not a difficulty ladder. |
| Pictures | Drawn woodland illustrations for scored subjects; the common painted cast for character identity. Exact SVG geometry, arrows and handwriting strokes where those are the subject. See the visual-style asset table. No emoji, stock-photo or text substitute for a missing picture. |
| Page | Cream stitched Waldbuch paper, the host's painted habitat, matching wooden answer cards, Andika for scored text, one host portrait and five progress leaves. Child play, gallery rounds, reviews and celebrations share that host's background. [Habitat mapping](artwork/BACKGROUNDS.md) |
| Round | A random sample of five distinct iterations from the finite, inspectable pool. Prefer items not in the last completed round. Keep the selected questions and partial work stable on return/reload. |
| Pool | At least 25 explicit, stable iterations per puzzle. Complete natural sets where a puzzle practises them (for example the full upper/lower alphabet including ÄÖÜ, or all digits 0–9); no active Rätsel currently practises handwriting. Iterations differ in content, configuration or required action, never only answer order or a random seed. |
| Guidance | The prompt and pictures carry the rule. Nothing is read aloud. No hint, demonstration, question-mark help, timed question or next-task button. Children choose when to hide the four memory objects. They then identify the missing object from memory. |
| Answer cards | No position or value gives the answer away: shuffled picture, word and letter cards; number cards ascending, each Aufgabe with its own window so the answer stands left, middle or right about equally often. `tests/answer-positions.test.cjs` enforces it. |
| Input | Finger, stylus and mouse as appropriate; keyboard-operable buttons, visible focus, readable labels and responsive phone/tablet layout. Wrong answers remain editable; no penalty or countdown. |
| Sound | A quiet click for task/answer buttons, then distinct correct/retry feedback. Menus, navigation and adult review controls are silent. Respect Spielklänge mute. There is no speech or read-aloud (removed in 9.4.40). |
| Progress | Correct answers use the shared soft green highlight without a check mark. They stay visible for 900 ms, then advance automatically. After five: the existing 2.2-second friend/leaf/flower celebration. Reduced motion uses a static wreath. In child play the next Aufgabe follows the Waldpost-Stufen (two clean answers: one Stufe up; a wrong answer: one down; see [levels](LEVELS.md)). |
| Access | Children visit the character on their current letter. Only that character can start a puzzle. The complete gallery/review workbench is in the parents' area. Parents choose the number of letters; the last puzzle leads home to sleep and game over. |
| Continuity | Back returns to the actual entry point. Child play, parent previews, reviews and historical saves are separate. Previews must not complete invitations, award progress or alter an unfinished child round. |
| Observations | Child play uses the shared [local gameplay log](../docs/PLAY-LOG.md): exact iteration/revision, selections/configuration, explicit outcomes, active task time and relevant input/reset events. Review previews and developer-mode activity are excluded; no network upload or raw handwriting paths. |

## Content and competence

Each iteration has an ID, readable label, complete question, correct answer/solution and an exact revision. All 17 current riddles are mapped individually in the [catalogue](../docs/PUZZLE-CATALOGUE.md); each has a GitHub-readable page listing every iteration and its competence. These are practice mappings, not certification of curriculum attainment. Memory enrichment has no invented curriculum code.

Numeric bounds and reading prerequisites are explicit. Expanding variety must not silently expand difficulty: use different operand combinations, missing positions, routes, reflections and pictured word targets within the stated boundary. Any intentional difficulty change is a new review revision.

## Adult review and release gate

1. Open the parents' area, then **Rätsel → Rätsel-Galerie** or **Rätsel-Prüfung** directly; moving between the parents' area, the gallery and the review (e.g. the gallery's **Zur Rätsel-Prüfung**) asks no second calculation. Direct review URLs ask the calculation once.
2. Select a puzzle to inspect its competence explanation, curriculum reference and difficulty. The rule is shown in writing under **Spielerklärung**. Saving a general comment marks the puzzle **Offen** for improvement and keeps the individual iteration decisions. The comment field clears after saving. The header back arrow returns to all puzzles, then to Settings.
3. Start **Offene Aufgaben prüfen**. Review all unconfirmed iterations once in the normal puzzle viewport, with no footer. Explicitly selecting an iteration places it first. Correct completion saves its exact-revision approval, uses the same 900 ms feedback and advances automatically. Wrong answers do not approve it. Handwriting requires all strokes.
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

Use `js/screens/puzzle.js` and `css/puzzle-rounds.css`. Writing uses the existing stroke engine in `js/screens/trace.js` inside the same page shell. The inline return arrow, context portrait, five leaves, guidance, feedback and celebration are shared. Active puzzles have no separate title bar; the task prompt is the visible heading. Adult review uses the same sized task region, with a small rejection × at the right end of the context row and no review strip. The counter shows the full review queue; five leaves represent its overall progress. The puzzle overview shows the rule in writing. Nothing is read aloud, neither in review nor in child play.

Exception, approved by the owner on 28 December 2026: Waage and Walduhr are played in the forest itself (`js/screens/board.js`, `js/friends/boards/`). The Waldkauz lets the Walduhr down on his branch; the Waage rises from the pond of the Frosch (29 December 2026) and also holds what was Mengen ergänzen and Mengen vergleichen; right answers turn five tree slices on a cord, and Fuchs dances at the end. Everything else holds there too: five distinct iterations, no hints or timer, one review for each Aufgabe. Aufgaben stay data in `puzzle-catalogue.js`; new ones never touch the forest. Approved in the same way that evening: the pool of the Fisch for plus and minus (`add`), which replaced Mengen addieren and Mengen abziehen, so that old and new never stand side by side.

The drum for syllables (approved the same day) stands at the birch of the Blaumeise. She brings what the word means down on a swing, as a thing made in code and never as a painted picture. The child drums once for each syllable; every beat throws an acorn into a log with six hollows, a tap on the log gives them back, and only the check mark answers. There are no number cards. A right word comes apart into its syllables and is drummed once more.

Two Rätsel at the Igel's (approved on 29 December 2026, with nicer surroundings and with things that belong in a forest). **Mengen gezielt zählen:** chestnuts lie on a stump; she strokes over them and they hop into boards of two rows of five hollows, a full board is ten. The answer cards wake only when all lie in the boards. In the hardest step she lays a number herself and answers with the check mark. **Gegenstände merken:** the Igel's list hangs there as things or written words; the check mark puts it away, a gust frees the mossy bank, and she packs the basket from memory. A wrong basket empties itself and the list comes again. The things are made in code, nothing is taken over from the painted pictures. Since 1 January 2027 they need not come from the forest: the owner himself mixed up nut, acorn and chestnut and the kinds of berries, and knowing those apart is not what is learned here. So mushroom, cone, shell, stone, branch, leaf, feather and daisy lie beside apple, banana, carrot, strawberry, bell, cup, ball and key; each has its own shape and colour, and apple and strawberry never lie there together.

**Lesen und verstehen** at the Dachs's (approved on 30 December 2026, «about right» for her): she reads one to three sentences and puts things (the same as on the Igel's list) where they say: into the basket, onto the stump, onto the bench, under it or beside something. The text stays, nothing is read aloud, and only the check mark answers. After a wrong try everything lies as at the start; after three it is shown, thing by thing. When it is right the text lights up part by part and its things jump. The words must fit the picture exactly: one banana is «die Banane», never a bunch. «Alles andere» may only be said when nothing lies on the ground.

**Wörter aus Buchstaben legen** at the Maus's (approved on 31 December 2026, «about right» for her): a thing stands on a stump, she lays its name from wooden letters. First two letters are missing, then more, then the whole word, then with letters that do not belong to it, last without being told how long the word is. In that case there are no empty places: the owner found places that stay empty misleading, so it is one long hollow in which the letters close up. Only the check mark answers; after a wrong try all letters go back, after three the word is laid for her. When it is right the letters leap syllable by syllable and the sentence names the thing. The picture shows exactly one of what the word says: one berry for «Beere».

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
