# Waldpost-Stufen — difficulty levels and Rätsel that grow with the child

Status: concept adopted by the owner on 5 Dec 2026. Phases 1 and 2 are built (Entwicklung 1.0.5); later phases are planned below. Child-facing labels say **Rätsel** and **Aufgaben**.

## Why

The first real play log (22 Nov – 5 Dec 2026, 31 runs, 155 Aufgaben) showed:

- 95 % of the choice Aufgaben were right at the first try. Mengen vergleichen took 2.3 s per Aufgabe, Muster fortsetzen 7 s, Mengen addieren 6 s. Most of the collection is already easy.
- Reading is where the effort is: reading questions take 60–150 s and are never wrong.
- The child got faster within days (Mengen gezielt zählen 13 s → 9 s, Lesen und verstehen 76 s → 37 s). Rätsel are outgrown in weeks.
- The younger sibling will play later, so outgrown content must stay ready.

Good practice keeps a child at roughly **75–85 % first-try success**. Mastery is judged across days, never in one evening. Mastered content comes back now and then (spaced repetition).

## The scale

Every Aufgabe has one fixed **Waldpost-Stufe**: school year, then quarter of the Zürich school year.

| | Aug–Oct | Nov–Jan | Feb–Apr | May–Jul |
| --- | --- | --- | --- | --- |
| 1. Klasse | 1.1 | 1.2 | 1.3 | 1.4 |
| 2. Klasse | 2.1 | 2.2 | 2.3 | 2.4 |
| 3. Klasse | 3.1 | 3.2 | 3.3 | 3.4 |

Memory has no school grade. **Gegenstände merken** uses its own **Merkstufen**: M1 (three or four things), M2 (five, or four with a change of mind), M3 (six, five with a change, or three kinds with amounts). The kindergarten levels from 0.1 are only for the younger child ([Kindergarten](#kindergarten-entwicklung-10215)).

Orientation for the content, to be checked against the Zürich Lehrplan 21 and with a teacher:

- 1st grade: numbers to 20, adding and subtracting to 20 including crossing ten, sounds, syllables, short words and sentences.
- 2nd grade: numbers to 100, first times tables (2, 5, 10), fluent reading of short texts.
- 3rd grade: numbers to 1000, all times tables, division, longer texts and inference.

## Subjects (Lernpfade)

Children are uneven, so the level is held per subject, not as one number.

| Lernpfad | Rätsel today |
| --- | --- |
| Zahlen und Rechnen | Mengen gezielt zählen, Addieren und abziehen, Zahlennachbarn bestimmen, Beide Seiten ausgleichen, Mengen verteilen |
| Formen, Muster und Raum | Muster fortsetzen, Muster spiegeln, Schritte im Raum planen |
| Laute und Silben | Reime erkennen, Wörter in Silben zerlegen, Wörter aus Buchstaben legen |
| Lesen und Verstehen | Silben zu Wörtern verbinden, Lesen und verstehen |
| Denken und Merken | Gegenstände merken (Merkstufen) |

Since 23 Dec 2026 (owner) **Laute und Silben** and **Lesen und Verstehen** are one skill, **Lesen und Laute**, wherever adults see it (Lernstand, Rätsel-Prüfung) and in the shuffle of the letters (`FK.puzzleLevels.subject`, `SUBJECTS`). They stay two Lernpfade for the rating system (`path`, `PATHS`), because a child who hears rhymes cannot read yet: being good at sounds must not raise the start of a reading Rätsel, nor be a reason to recommend one. Saved ratings are unchanged.

Each friend keeps its subject. Its Rätsel become the stages of that path, so the story world stays the same while the content moves on. For example, Fisch could go: adding to 10 → crossing ten → adding to 100 → times tables.

## How a level is set

1. **Curriculum anchor:** each Rätsel's Lehrplan reference and the usual grade for it.
2. **Written rule from the Aufgabe's features:** for example number range, crossing ten, syllables, word length, things per row, rocks on the route. The rule is code in [`js/friends/puzzle-levels.js`](../js/friends/puzzle-levels.js) and is shown to the reviewer word for word.
3. **Calibration from play logs:** [`tools/level-report.cjs`](../tools/level-report.cjs) produces suggestions only.
4. **Claude sets the level by the rule** (since 6 Dec 2026, no separate confirmation). Play-log suggestions are applied by changing the rule, never automatically in the game.

First estimates (all current content lies in 1.1–1.4):

| Rätsel | Stufe | Rule |
| --- | --- | --- |
| Reime erkennen | 1.1 | hearing rhymes |
| Mengen gezielt zählen | 1.1–1.4 | to 10 / 11–20 / 21–50 counted in tens / a number laid by herself |
| Addieren und abziehen | 1.1–2.1 | plus: sum to 5 / 6–10 / to 20 without / with crossing ten (1.1 / 1.2 / 1.3 / 1.4); minus: from up to 5 / 6–10 / 11–19 fish without / with crossing ten (1.2 / 1.3 / 1.4 / 2.1); one Rätsel since version 14 |
| Zahlennachbarn bestimmen | 1.1–2.1 | to 10 / to 20 / to 100: the number after (1.3), both or the number after across a ten (1.4), both across a ten (2.1) |
| Muster fortsetzen | 1.1–1.4 | completing three rows with the same things (1.1; Reihen ergänzen until version 14, the owner finds it easier than the patterns); unit of three / four; building the pattern on with a unit of three / four / five (1.2 / 1.3 / 1.4, since 10.2.2) |
| Wörter in Silben zerlegen | 1.1–1.3 | 1–2 / 3 / 4–5 syllables |
| Mengen verteilen | 1.2–2.2 | to 10 / 11–20 berries shared fairly / read «mehr, weniger als» / «doppelt, halb so viele» / three friends |
| Muster spiegeln | 1.2–2.1 | three / four–five leaves on 3 × 3 / five–six (1.4), seven–eight (2.1) on 4 × 4 |
| Schritte im Raum planen | 1.2–1.4 | plan up to 5 / 6–7 / 8+ steps or fetch an acorn first (plan-then-Los!, Entwicklung 10.2.2) |
| Zahlen zerlegen (Brücke bauen) | 1.2–1.4 | two logs, gap to 10 / gap 11–15 / three logs (new, 10.2.2) |
| Beide Seiten ausgleichen (Waage) | 1.2–2.1 | little frogs, how many more there are on one side: up to 7 on a side (1.2) / 8–10 (1.3); numbers: a missing number to 10, or to 20 without crossing ten (1.3) / crossing ten, or a sum on both sides to 10 (1.4) / a sum on both sides to 20 (2.1); plain sums belong to the fish (new, version 14) |
| Uhrzeiten einstellen (Walduhr) | 1.2–2.3 | full hours / half hours / quarter hours / to five minutes (1.2 / 1.4 / 2.1 / 2.3) (new, version 14) |
| Silben zu Wörtern verbinden | 1.2–1.3 | two / three syllables |
| Wörter aus Buchstaben legen | 1.2–2.2 | two letters missing / more missing, or a short whole word / a longer whole word / with letters that do not belong / length not given, or seven and more letters |
| Lesen und verstehen | 1.2–2.2 | read and do: one thing / two things / three, or things that already lie somewhere / one thing to find out / two (described, or with a condition) |
| Gegenstände merken | M1–M3 | three or four / five / six things, written words, amounts, a change of mind |
| Verstecke wiederfinden | M1–M3 | three / four acorns in 9 holes / five in 12 (new, 10.2.2) |

## Rating system (Entwicklung 10.2.3)

The owner calls the difficulty system **the rating system**. Goal: challenge the child without frustrating her. It replaces «rounds that grow» (10.2.2).

- **Ratings.** Every Aufgabe has a rating (difficulty); the child has a rating per Rätsel and per Lernpfad (skill), on one scale where one Waldpost-Stufe is one step. An Aufgabe starts at the rank of its written Stufe (1.1 = 0, 1.2 = 1 …; Merkstufe 1 = 0). Chance of a first-try success: P = 1 / (1 + e^(Aufgabe − child)).
- **Updates.** Only the first answer counts. Both ratings move by the surprise (result − P), Elo/Math Garden style. One child's answers move an Aufgabe at most one Stufe from its written rule. A wrong answer under 2.5 s is a guess: the Aufgabe keeps its rating, the child's moves half as much. Speed never earns points; no timer.
- **Pace.** The older child's rating never moves by less than half of the surprise per Aufgabe (0.5; 0.25 until 29 Dec 2026), because each Rätsel comes only once or twice a week and she got 94 % right on 29 Dec. The younger child keeps 0.25.
- **Rounds.** Positions aim at P ≈ 0.9 (warm-up), 0.75, 0.75, 0.75, 0.6 (stretch); after two misses in a row the next one aims at 0.95 (sure success). The open Aufgabe closest to the target is chosen; once chosen it stays. Within a round no Aufgabe repeats the material of another one with only the asked part changed (the same word with another gap, the same four things with another one missing, the same three numbers): `MATERIAL` in `js/friends/puzzle-rounds.js` says per kind what counts, and a new kind adds its line there. For the younger child staying easy comes first: where her step has too few different ones, the least similar is chosen. A guessed Aufgabe still returns early in the next round and keeps its place. No hints.
- **Start.** A new Rätsel starts from the child's Lernpfad rating, otherwise so that its easiest Aufgabe is a 75 % chance. On first start the exported play log is replayed once (first answers of child play only).
- **Ausgeschöpft.** When even the hardest Aufgabe is a 90 % chance (after five answers), the Rätsel is used up and needs harder Aufgaben.
- **Where it shows.** The parents' [Lernstand](../docs/LERNSTAND.md) (per skill and Rätsel) and the Rätsel-Prüfung (rating on this device, per Aufgabe once played). Ratings are per player and stored on the device (`farbtupf.ratings.*v1`). Reviews and the gallery never read or change them.

Code: `js/friends/puzzle-rating.js`, `pickAt`/`grow`/`begin` in `js/friends/puzzle-rounds.js`. Written Stufen stay the starting values; changing them needs no re-approval.

## Kindergarten (Entwicklung 10.2.15)

The younger child (kindergarten, 4 years old) is the second player on «Wer spielt?», [from version 12](../docs/CHANNELS.md#the-kindergarten-child-comes-with-version-12). She cannot read, and nothing is read aloud, so an adult says what to do the first time. Her selection is written in [`js/friends/kindergarten.js`](../js/friends/kindergarten.js):

- **The owner picks whole Rätsel, never levels (23 Dec 2026).** From the start: Mengen verteilen, Muster fortsetzen (with the rows of Reihen ergänzen since version 14), Verstecke wiederfinden, Schritte im Raum planen and Zahlennachbarn bestimmen. Since 31 Dec 2026 also Beide Seiten ausgleichen (the Waage, which took in Mengen vergleichen and Mengen ergänzen), Mengen gezielt zählen and Gegenstände merken, in their new forms. These three are on for her on every device: a switch saved there before that day does not count for them, one set later does (`ADDED` in the code). All their Aufgaben are open to her, without an upper limit; only those that need reading (the sentences in Mengen verteilen) stay out.
- **Her own Stufen** order the Aufgaben more finely than the written ones. They begin at 0.1 (rank −4), are close together, and the easiest step holds at least nine Aufgaben (Gegenstände merken: eight; Mengen gezielt zählen: three, so its first round already goes to 10). Memory keeps its Merkstufen.
- **Gentle rating.** Every Rätsel starts at its easiest Aufgaben, also when she does well in other Rätsel of the same Lernpfad. Her rounds aim at P ≈ 0.9, 0.8, 0.8, 0.8, 0.7, and an Aufgabe below 0.6 waits until she is ready. A guessed Aufgabe returns only while it is above that limit.
- **Repeats.** Her Aufgaben of the last four rounds of a Rätsel are avoided, the latest ones most.
- **Recommendations and switches (owner, 23 Dec 2026).** **Eltern → Rätsel** recommends a further Rätsel once she manages what it builds on (`NEEDS` in the code): each step three times in four, over at least ten Aufgaben. The parent accepts with one tap or is asked again after ten letters. A list switches every Rätsel without reading on or off; at least three friends keep one. The older child has such a list too (`js/friends/choices.js`, `farbtupf.raetsel.v1`), with everything on at the start. Reime and Silben are never recommended, because nothing she plays shows whether she is ready. The choices stay on the device (`farbtupf.kindergarten.child2.v1`), and her ratings are kept.
- Five Aufgaben per letter and the Lernstand work as for the older child.
- No Aufgabe changes, so reviews and the release list stay as they are.

The [puzzle catalogue](../docs/PUZZLE-CATALOGUE.md) shows each Rätsel's range, and every Rätsel page lists the level of each Aufgabe.

## Review of levels (owner decision 2, changed on 6 Dec 2026)

**Since 6 Dec 2026 levels are set without a separate confirmation.** The owner asked that Claude set the Waldpost-Stufe itself from now on. New and changed Rätsel get their level from the written rule in `js/friends/puzzle-levels.js`; the Rätsel-Prüfung shows the range, rule and counts for information only. The play-log report can still suggest corrections, which are made in the rule.

Until then (5 Dec 2026) the owner confirmed every Rätsel's levels once; those 16 decisions stay in the ledger as history. The original arrangement was:

- Each Rätsel has **one level decision**, key `stufe:<id>`, in the same review ledger on GitHub. Its revision covers the scale version, the subject, the written rule and the level of every Aufgabe.
- Any change to a rule or to one Aufgabe's level reopens that decision.
- The decision is **separate from the Aufgaben approvals**. A level change does not reopen approvals of Aufgaben, does not change the Rätsel revision and does not affect the children's release list.
- In the Rätsel-Prüfung, every Rätsel card shows its range and «Stufe offen / bestätigt». The Rätsel page has a **Waldpost-Stufe** section with the rule, the count per Stufe and «Stufe bestätigen» / «Stufe passt nicht» (with a note). Each Aufgabe in the list shows its Stufe.
- Levels do not change play until phase 3. From then on, the levels as set by the rules steer letters.

## Per child: active, resting, library

Mastery belongs to a child, not to the content. Each Rätsel stage has one of these states per child:

| State | Meaning |
| --- | --- |
| Aktiv | within the child's level window for that subject: appears in letters |
| Zu leicht? | suggested when, over ≥ 10 Aufgaben on ≥ 2 days, success is ≥ 90 % and the median time is fluent |
| Ruhend | the adult confirmed it. It no longer comes in letters, stays in the library and returns for review |
| Zu schwer? | suggested when success is under 60 % or ≥ 30 % of Aufgaben are left unfinished |

Success means right at the first try for choice Aufgaben, and solved without a wrong check for construction Aufgaben. Blocked route steps don't count as wrong checks.

Fluent median per Aufgabe: Zahlen 8 s, Formen 12 s, Laute 8 s, Lesen 25 s, Merken 15 s. These values are adjustable in the tool.

**Content is never removed.** Because the state is per child, everything the older child rests is still active for the younger child.

**Child profiles (owner decision 4; built in Entwicklung 10.2.15).** The first child keeps the existing save and storage keys. The second child has her own save, ratings and play log.

## Review of resting Rätsel (owner decision 3: delegated)

A resting stage returns on an expanding schedule: one round **2 weeks** after it was rested, then after **4 weeks**, then every **8 weeks**. A review round is one ordinary letter from that friend.

- If the round has **≥ 4 of 5 right at the first try**, the stage stays resting and the interval grows.
- If it has fewer, the stage becomes active again and the adult is told.

This keeps mastered skills alive (spacing and retrieval) without filling letters with old content.

## The five Aufgaben of a letter (owner decision 5: best learning progress)

Each letter keeps five distinct Aufgaben from the host friend's Rätsel, chosen by the child's level in that subject:

- **3 at the current Stufe:** consolidation.
- **1 one Stufe above:** a stretch, so the next step is never a cliff.
- **1 one Stufe below, or from a resting stage:** retrieval practice and an early success.

If a Stufe has no Aufgaben, the next nearer Stufe fills in. Order inside the letter: the easier Aufgabe first, then two at the current Stufe, the stretch fourth, and one more at the current Stufe last, so the letter ends on something the child can do. The target over a week is 75–85 % first-try success.

## Library (owner question 6: open)

The question was whether the **child** should see their outgrown Rätsel. For example, the bookshelf already painted in the den could hold «meine geschafften Rätsel», and the child could replay them freely, without letters and without changing their levels. That makes progress visible and keeps old favourites available.

The adult library already exists (Settings → Rätsel-Galerie). A child-facing shelf is an appearance change and needs a Heute/Vorschlag comparison first.

## Phases

| Phase | Content | Status |
| --- | --- | --- |
| 1 | Better logging: blocked route steps are not wrong answers, construction tasks get a clean-solve rate, route failures record the tap, the nearest wonder and the cave | built, Entwicklung 1.0.5 |
| 2 | Level module, catalogue column and per-Aufgabe levels, level decision in the Rätsel-Prüfung, level report tool | built, Entwicklung 1.0.5 |
| 3 | Per-child level state; adult settings show the report's suggestions to confirm (resting / active); letter selection by level (mix above); review rounds of resting stages | planned |
| 4 | Child profiles | built, Entwicklung 10.2.15 |
| 5 | New Rätsel stages for 1.3 → 3.4, maths first: subtraction to 10 and 20, crossing ten, numbers to 100; then reading of two-sentence texts | started: Mengen abziehen to 10 (Entwicklung 10.1.1, in review); the rest planned, each through the normal review |

## Using the report

```sh
node tools/level-report.cjs waldpost-spielstand-YYYY-MM-DD.json --from 2026-11-25
```

The report prints a table per Rätsel and Stufe, with Aufgaben, days, success, median time, mistakes and a suggestion, plus a suggested level per subject. `--json` prints the same as data. `--from` leaves out earlier days, for example adult test sessions.

## Lernweg and Lernpfade (owner, 21 Dec 2026)

**Lernweg (option C).** Adults no longer read «Stufe 1.3» in the Lernstand: every Stufe of a Rätsel has a short Kann-Satz (`js/friends/lernweg.js`), for example Plus bis 10 → Plus bis 20 ohne Zehnerübergang → Plus bis 20 mit Zehnerübergang. The Lernstand shows per Rätsel what she can do (three in four), what comes next, the usual school time and the Rätsel's Lehrplan 21 reference. The Stufen stay the rating system's starting values; a new Stufe needs a new Kann-Satz (tested).

**Lernpfade.** The five stay in the rating system; adults see four skills since 23 Dec 2026 (Zahlen und Rechnen ≈ MA.1, Formen, Muster und Raum ≈ MA.2, Laute und Silben ≈ D.1/D.5/D.4, Lesen und Verstehen ≈ D.2, Denken und Merken as a cross-subject extra). A sixth, **Grössen** (MA.3: clock, money, measuring), is planned as new Rätsel after a separate brainstorm.

**Harder maths (10.2.4, owner picks M1–M6).** Plus and minus to 20 without and with crossing ten, Ergänzen to 20, Zahlennachbarn to 100 (half of them «danach» only), Mengen vergleichen with 11–20 fish. The new Aufgaben start unreviewed; every earlier Aufgabe keeps its decision.
