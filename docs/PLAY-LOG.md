# Local gameplay log for AI analysis

Open the [parents' area](CHANNELS.md#the-parents-area), then **App → Sicherung → Datei speichern**. That one file holds the play logs of both children and their whole progress; [Sicherung](BACKUP.md) describes the file and how it is loaded again. What the log says about a child is shown in the [Lernstand](LERNSTAND.md). The game does not send gameplay records to GitHub or an AI service. The separate [editorial review ledger](REVIEW-STORAGE.md) still uses GitHub.

The small automatic journey state retains the current letter, remaining parent allowance, shuffled order, unfinished questions and settings. It prevents a refresh from granting extra letters or discarding an interrupted task. Historical storage keys/data remain intact. This operational state is separate from the analysis log.

## What the log records

- Real child play: puzzle/run/visit IDs, exact iteration IDs and revisions, actual selected answers, explicit correct/retry outcomes and foreground task times.
- Berry/story placements also record origin, destination and resulting counts/order, for dragging and keyboard placement. Pointer paths are not recorded. Adult review and gallery previews remain excluded.
- Rules requested, resets, reinspection and task-button actions, including input method and button size. Cancelled touch gestures are recorded separately from wrong answers.
- Handwriting: authored target strokes, stroke starts/completions, missed starts, off-path pauses and early releases. No child's finger/stylus path, drawing, image or audio is recorded.
- Flow: letters, friend visits, unavailable/wrong friends, map use, virtual-forest movement destinations (older walks summarized), route failures, courier distance, home/sleep, app pauses and interrupted/resumed tasks.
- App/content versions, current journey and coarse viewport/text-case context help separate content changes and input/layout problems.

Owner review previews never produce child puzzle observations. Developer mode adds no usage events or task definitions. Old log records remain readable but records without an attributable run/task do not enter new puzzle statistics; historical development records remain excluded from summaries. No child name, age, account, physical location, image or sound recording is collected.

## Players

Both children record, each in their own log (the kindergarten child from [version 12](CHANNELS.md#the-kindergarten-child-comes-with-version-12); the kindergarten child's key is `farbtupf.friends.child2.v1.log`, up to version 14.1 her export was named `waldpost-spielprotokoll-kindergarten-YYYY-MM-DD.json`). The file covers both, whoever is playing. On **«Wer spielt?»** ([children's and development version](CHANNELS.md)) **Gast** plays the children's version with its own save and no play log, and the development version has its own saves and records nothing. The children's play log and journey stay exactly as they were. The choice is never remembered: every fresh app start asks again. A setting `developerMode` left by an earlier version is cleared.

The older `?dev=1` route still uses its isolated save/review namespaces and records no new events. Switching its checkbox off removes the URL flag and reloads the normal profile. No saved journey or editorial decision is deleted by changing modes.

## Export format

In the file the log is stored compactly (about 1 MB instead of 15). `node tools/play-log-file.cjs <file> --child child --out log.json` writes the readable form described here, the same as the exports up to version 14.1 (`waldpost-spielprotokoll-YYYY-MM-DD.json`), which all tools still read. It identifies `appName: "Waldpost"`. Its existing `format: "farbtupf-play-log"`, `schema: 2` identifier stays compatible with older exports. It contains:

| Field | Purpose |
| --- | --- |
| `events` | Ordered observations with timestamps, sequence IDs and page/journey/run/visit correlation |
| `definitions` | Exact observed question definitions keyed by iteration ID and revision; includes competence, difficulty, rule and expected answer/configuration |
| `summary.puzzles` | Runs, visits, completed runs, explicit wrong-answer checks, rule requests, resets and input/trace issues, separated by puzzle revision; for calibration also observed/completed Aufgaben, first-try rate over eligible choice Aufgaben, median and quartile active times |
| `summary.iterations` | Observed/completed runs, explicit wrong checks, median active time and eligible choice-question first-try rates |
| `summary.flow` | Journey/letter, map, wrong-friend, route and storage counts |
| `retention` / `storage` | Data coverage, what was summarized, dropped or expired by tier, and whether observations reached local storage |
| `recording.enabled` | Whether new observations are currently enabled; false in developer mode |
| `analysisGuide` | Scope, timing definitions, questions and interpretation limits for an AI reader |

The canonical question is stored once. An `iteration_presented` event includes its actual shuffled choices/order and any restored partial work. `puzzle_attempt.selected` is the selected value for choice tasks, or the current configuration/control for a multi-action task. World coordinates describe the fictional forest, not a real location.

Active milliseconds use the monotonic foreground clock within a visit, excluding hidden-tab time, open dialogs, the 900 ms correct-feedback interval and celebration. Thinking or unattended time while the task remains visibly open is included. Partial visits are combined for an observed completed run/iteration; background wall-clock gaps are not response times. A paused visit is not proof that a child abandoned the game.

First-try rates are offered only for choice questions whose beginning was observed. Construction/tracing completion does not imply a flawless first attempt; examine its actions and stroke issues. Use sample counts, exact revisions and input context before recommending changes. Logs support improvements to flow/content and fixed difficulty; they do not diagnose a child. Since Entwicklung 10.2.2 child rounds adapt only by the written Waldpost-Stufen (two clean answers: next Aufgabe one Stufe up; a wrong answer: one down; a wrong Aufgabe returns early in the next round), never by time ([levels](../design/LEVELS.md)). Any proposed puzzle/content/difficulty changes still follow the [adult review process](PUZZLE-REVIEW.md).

## Using the export

Attach the downloaded JSON to an AI conversation. For example:

> Analyze this Waldpost play log. First calibrate difficulty: which Rätsel and iterations look too easy or too hard? Then look for unclear iterations, input problems and friction in the journey. Cite puzzle/iteration IDs and revisions for each finding, with sample counts and event evidence. Separate observed facts from hypotheses, account for truncated or unfinished visits, and prioritize concrete changes for adult review. Do not infer a child's ability from one run or automatically approve content.

The export includes the question definitions and interpretation guide, so the AI can read it without access to this browser's storage. Sharing the file is a manual action under the parent's control.

### Level suggestions

`node tools/level-report.cjs <file> [--child child|child2] [--from YYYY-MM-DD] [--json]` reads the new file and the older exports, lists the game's own ratings where the file has them, and assigns each observed Aufgabe its current [Waldpost-Stufe](../design/LEVELS.md). It reports, per Rätsel and Stufe, the success rate (first try for choice Aufgaben, no wrong check for construction), median time, days and a suggestion: zu leicht?, passend, zu schwer? or zu wenig Daten. Nothing in the game or the reviews changes. Older exports are read too: a step into a rock that older versions logged as a wrong answer counts as a blocked step.

Since Entwicklung 1.0.5:

- **Blocked steps:** a step into a rock or off the board in «Schritte im Raum planen» is logged as `puzzle_action` `blocked_step`, not as a wrong answer, and the rating system does not hear of it. A whole plan that ends at a rock (since 10.2.2) is a wrong answer.
- **Clean-solve rate:** construction and tracing Aufgaben get a `cleanSolveRate`.
- **Route failures:** each `route_failure` records the tap (`x`, `z`), Fuchs' position, `nearWonder` and `cave`. Its `reason` is `blocked` (unreachable tap) or `stuck` (a walk that got wedged), and `summary.flow.routeFailureKinds` counts them.

## Persistence and limits

The existing device-local key `farbtupf.friends.v1.log` is upgraded compatibly. Development/alternate-world namespaces remain separate. The log survives refresh/offline use in that browser. A different browser or deleting site data starts with a different local log; only an exported file remains after deleting local data.

The log is sized for **about six weeks of five letters a day without losing any Rätsel observation**. Its main purpose is calibrating fixed Rätsel difficulty; world/flow detail is secondary and is given up first.

- **Window and budget.** Records are kept for **45 days** (inclusive, also after refresh or idle export) within **1,400,000 stored characters** (at most about 2.8 MB in UTF-16 localStorage) and 200,000 events.
- **Compact storage (version 3).** The stored envelope writes the repeated page/journey/visit context (session, versions, letter, screen, viewport, puzzle, run, visit, iteration, input method, area) only when it changes, uses a short key table, relative timestamps and derivable sequence/event IDs, and stores Rätsel-level definition fields (title, competence, reference, difficulty, instruction) once per Rätsel revision. Forest coordinates are rounded to 0.1. The export restores the complete schema-2 events, so readers see the same fields as before. An existing version 2 log is converted losslessly on its next save; the real exports from 25 Nov 2026 shrink to 15–17 %.
- **Priority when space runs out.** (1) The oldest raw `movement_destination`/`movement_sample` events are collapsed into one `movement_summary` per uninterrupted walk (counts, duration, sampled path distance, start/end, regions); recent walks stay in full detail. (2) The oldest other world events (place taps, area changes, map use, courier, unavailable friends, settings and drawing actions) are removed. (3) Only then are the oldest Rätsel observations removed. Rätsel observations are all events with a run/task ID plus the letter/session flow needed to read task times in context (session start/end, pause/resume, letters, friend visits, letter limits, storage errors).
- **Quota failures** shrink the budget for that page and apply the same priority, so a full device also sheds world detail first.
- **Reporting.** `retention` reports `droppedPuzzleEvents`, `droppedWorldEvents`, `expiredEvents`, `summarizedMovementEvents`, `storedCharacters`, `quotaLimited` and `puzzleDataComplete`; the export also gives `puzzleDataFrom`. Settings says whether old forest walks were summarized or Rätsel data was shortened.

A simulated 45 days × 5 letters (one berry-sharing Rätsel with 24 actions per Aufgabe in every five letters, 600 distinct questions, 200 movement events per letter) stores all 1,125 Aufgaben with no Rätsel event lost in about 1.38 M characters; a save after an answer then costs about 8 ms in Node because stored rows are cached and only new rows are encoded. Key puzzle outcomes persist immediately; routine actions are batched briefly and flushed on page hide/export. Storage failures never roll back gameplay; memory observations remain exportable and Settings reports the storage issue.

Each observed task retains its original question and exact iteration revision, so later puzzle edits cannot relabel historical answers. Iteration revisions follow the actual question/rendering rather than changes elsewhere in the puzzle. Current text-case context uses the active text mode, not a dormant historical setting. Retiring or reassigning a puzzle does not rewrite existing log definitions or outcomes.

**Löschen** (children's version only) clears only observations, after confirmation. It does not restart the journey, alter parent limits, clear unfinished questions or change GitHub puzzle approvals.

## Validation

`tests/play-log.test.cjs` covers durable exports, version/definition fidelity, active-time exclusions, interrupted visits, retention/size, exact compact-storage round trips (also after trimming), version 2 upgrade, movement summaries before any removal, world-before-puzzle removal on budget and quota limits, a six-week five-letters-a-day fixture, legacy migration, meaningful summary rates, disabled recording and storage failure isolation. Browser checks cover real answers, writing, review exclusion, local refresh/offline retention, the actual Settings download and developer mode's durable on/off, zero test events/definitions, separate resumed runs and legacy URL exit.

## Room in the browser's storage

Safari gives one web address 5 MB of `localStorage`, shared by the children's version, the development copy and the Rätsel-Prüfung (over 1 MB of decisions). It counts two bytes per character as soon as a text holds one character outside Latin-1. `js/core/small-text.js` therefore writes the logs and the decisions as plain ASCII, one byte per character; each log stays below 1.4 million characters. A log also checks that 100 000 characters stay free after it was written and otherwise drops its oldest forest events, so the letter journey and the ratings can always be saved.
