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

Memory has no school grade. **Gegenstände merken** uses its own **Merkstufen**: M1 (4 things), M2 (5), M3 (6). Kindergarten pre-levels (0.x) are reserved for the younger child and not defined yet.

Orientation for the content, to be checked against the Zürich Lehrplan 21 and with a teacher:

- 1st grade: numbers to 20, adding and subtracting to 20 including crossing ten, sounds, syllables, short words and sentences.
- 2nd grade: numbers to 100, first times tables (2, 5, 10), fluent reading of short texts.
- 3rd grade: numbers to 1000, all times tables, division, longer texts and inference.

## Subjects (Lernpfade)

Children are uneven, so the level is held per subject, not as one number.

| Lernpfad | Rätsel today |
| --- | --- |
| Zahlen und Rechnen | Mengen vergleichen, Mengen gezielt zählen, Mengen addieren, Mengen abziehen, Zahlennachbarn bestimmen, Mengen ergänzen, Mengen verteilen |
| Formen, Muster und Raum | Muster fortsetzen, Reihen ergänzen, Muster spiegeln, Schritte im Raum planen |
| Laute und Silben | Reime erkennen, Wörter in Silben zerlegen, Einen Vokal ergänzen |
| Lesen und Verstehen | Silben zu Wörtern verbinden, Lesen und verstehen |
| Denken und Merken | Gegenstände merken (Merkstufen) |

Each friend keeps its subject. Its Rätsel become the stages of that path, so the story world stays the same while the content moves on. For example, Fisch could go: adding to 10 → crossing ten → adding to 100 → times tables.

## How a level is set

1. **Curriculum anchor:** each Rätsel's Lehrplan reference and the usual grade for it.
2. **Written rule from the Aufgabe's features:** for example number range, crossing ten, syllables, word length, things per row, rocks on the route. The rule is code in [`js/friends/puzzle-levels.js`](../js/friends/puzzle-levels.js) and is shown to the reviewer word for word.
3. **Calibration from play logs:** [`tools/level-report.cjs`](../tools/level-report.cjs) produces suggestions only.
4. **Claude sets the level by the rule** (since 6 Dec 2026, no separate confirmation). Play-log suggestions are applied by changing the rule, never automatically in the game.

First estimates (all current content lies in 1.1–1.4):

| Rätsel | Stufe | Rule |
| --- | --- | --- |
| Mengen vergleichen | 1.1 | quantities to 10 |
| Reime erkennen | 1.1 | hearing rhymes |
| Mengen gezielt zählen | 1.1–1.2 | to 10 / 11–15 |
| Mengen addieren | 1.1–1.2 | sum to 5 / 6–10 |
| Zahlennachbarn bestimmen | 1.1–1.2 | to 10 / to 20 |
| Muster fortsetzen | 1.1–1.2 | unit of three / four |
| Reihen ergänzen | 1.1–1.2 | two / three different things |
| Wörter in Silben zerlegen | 1.1–1.3 | 1–2 / 3 / 4–5 syllables |
| Mengen abziehen | 1.2–1.3 | from up to 5 / from 6–10 fish (new, Entwicklung 10.1.1) |
| Mengen ergänzen | 1.2–1.3 | to 7 / to 8–10 |
| Mengen verteilen | 1.2–1.3 | to 10 / 11–20 berries |
| Muster spiegeln | 1.2–1.3 | three / four–five leaves |
| Schritte im Raum planen | 1.2–1.4 | plan up to 5 / 6–7 / 8+ steps or fetch an acorn first (plan-then-Los!, Entwicklung 10.2.2) |
| Zahlen zerlegen (Brücke bauen) | 1.2–1.4 | two logs, gap to 10 / gap 11–15 / three logs (new, 10.2.2) |
| Muster weiterbauen (Biber-Damm) | 1.2–1.4 | unit of three / four / five things (new, 10.2.2) |
| Lesen und tun | 1.2–1.4 | one thing / several with a number word / two tasks in one sentence (new, 10.2.2) |
| Silben zu Wörtern verbinden | 1.2–1.3 | two / three syllables |
| Einen Vokal ergänzen | 1.2–1.4 | up to 4 / 5–6 / more letters |
| Lesen und verstehen | 1.2–1.4 | colour sentences / up to 5 words / longer questions |
| Gegenstände merken | M1 | four things |
| Verstecke wiederfinden | M1–M3 | three / four acorns in 9 holes / five in 12 (new, 10.2.2) |

**Rounds that grow (Entwicklung 10.2.2).** In child play the Stufen also steer the next Aufgabe of a round: two Aufgaben in a row without a wrong answer bring the next one from one Stufe higher, a wrong answer from one Stufe lower, and the Stufe is remembered per Rätsel for the next round. Only Aufgaben not yet shown are chosen. Reviews and the gallery are unchanged. Code: `grow` and `begin` in `js/friends/puzzle-rounds.js`.

The [puzzle catalogue](../docs/PUZZLE-CATALOGUE.md) shows each Rätsel's range, and every Rätsel page lists the level of each Aufgabe.

## Review of levels (owner decision 2, changed on 6 Dec 2026)

**Since 6 Dec 2026 levels are set without a separate confirmation.** The owner asked that Claude set the Waldpost-Stufe itself from now on. New and changed Rätsel get their level from the written rule in `js/friends/puzzle-levels.js`; the Rätsel-Prüfung shows the range, rule and counts for information only. The play-log report can still suggest corrections, which are made in the rule.

Until then (5 Dec 2026) the owner confirmed every Rätsel's levels once; those 16 decisions stay in the ledger as history. The original arrangement was:

- Each Rätsel has **one level decision**, key `stufe:<id>`, in the same review ledger on GitHub. Its revision covers the scale version, the subject, the written rule and the level of every Aufgabe.
- Any change to a rule or to one Aufgabe's level reopens that decision.
- The decision is **separate from the Aufgaben approvals**. A level change does not reopen the 627 Aufgaben approvals, does not change the Rätsel revision and does not affect the children's release list.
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

**Child profiles (owner decision 4: later).** The current save becomes child 1 without changing any storage key. A second child gets their own save, level state and play log. Until then there is one child.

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
| 4 | Child profiles | when the younger child starts |
| 5 | New Rätsel stages for 1.3 → 3.4, maths first: subtraction to 10 and 20, crossing ten, numbers to 100; then reading of two-sentence texts | started: Mengen abziehen to 10 (Entwicklung 10.1.1, in review); the rest planned, each through the normal review |

## Using the report

```sh
node tools/level-report.cjs waldpost-spielprotokoll-YYYY-MM-DD.json --from 2026-11-25
```

The report prints a table per Rätsel and Stufe, with Aufgaben, days, success, median time, mistakes and a suggestion, plus a suggested level per subject. `--json` prints the same as data. `--from` leaves out earlier days, for example adult test sessions.
