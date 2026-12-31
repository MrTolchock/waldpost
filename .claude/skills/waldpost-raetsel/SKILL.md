---
name: waldpost-raetsel
description: How a new Rätsel of Waldpost is made, from the first playable page to the finished game - what Andreas likes, how it plays, what must be connected, checked and told. Use when proposing, building, moving, replacing or changing a Rätsel or its Aufgaben, and when working through his notes from the Rätsel-Prüfung.
---

# A new Rätsel

Order: page he can play, his yes, build on a branch, `dev`, his Rätsel-Prüfung, `main` on his go. Movement follows the skill `waldpost-scenes`, releases follow [channels](../../../docs/CHANNELS.md).

## Before the page

- What does she learn here that no other Rätsel teaches? He asked twice "isn't that the same?". Say the difference in one plain sentence.
- **A new form replaces the old one, for both children.** Never two versions side by side ("confusing for me").
- It plays at the home of its friend, with things one finds in a Swiss forest. Things from the painted pictures look strange there ("think fresh here").
- Balance: each friend gets equal letters and splits them among its Rätsel. Work out the shares per friend and skill, and tell him the effect.
- Doing beats choosing: laying, drumming, turning, sharing. The scene must show why an answer is right; an object that only decorates is out.

## How it plays

- As calm as today: the scene, one text, plain cards or a check mark, five slices on a cord. No frame, no number on a cookie. Coded 3D only, never mixed with painted pictures. Writing in the forest goes through `pen.js`, because text painted into the picture is blurred.
- **One clear question, and it asks exactly what the answer answers.** Not two slightly different questions in one Rätsel.
- Words and picture agree to the letter: a thing that shows three berries is not «die Beere», and what she counts must be one each. Look at every thing from close by before writing about it.
- Every Aufgabe has one right end. Things that look the same are interchangeable. Beware «alles andere», «dort», «daneben».
- What she makes herself ends with the check mark, never by itself. It is asleep until she has done something, and nothing tells her on the way.
- Wrong: she sees what she did for a moment, then the picture fits the question again. What she laid she can take back. After three wrong tries it is shown and goes on, without praise and without an approval in the review.
- Right: the answer is told once more, part by part, and something happens. No animal calls as feedback.
- Nothing repeats within a round: a line in `MATERIAL` (`puzzle-rounds.js`). No hints, no timer, no reading aloud unless he asks.
- Text and answers keep one height, so that nothing jumps or is covered. A tap works as well as drawing with the finger.

## The page

Build it from the game's own modules: the scene file is written once and moves into the game. Two rounds of five, the second harder, both shapes (iPad and phone), the game's sounds. Ask him two things: does it go into the game, and how hard is it for her. Keep the sources in the project files with a README.

## Connecting it

| Where | What |
| --- | --- |
| `js/friends/boards/<scene>.js` | on `createPlace` (`place.js`); call `open()` after `size` and before `start`; never `floor(undefined)`, it spoils the ground for all |
| `js/friends/boards/stage.js` | `PLACES`, who looks where, sounds, what goes on by itself |
| `js/screens/board.js`, `css/boards.css` | `PLACE`, `renderers`, `state`, the finger, what a screen reader says |
| `js/friends/library.js` | `"screen": "board"`; `JOINED` when it takes in another Rätsel |
| `puzzle-catalogue.js` | `meta` and the Aufgaben. IDs stay when the Aufgabe stays; new Aufgaben get new speaking IDs. Take the old pool out |
| `puzzle-levels.js`, `lernweg.js` | the written rule for the Stufen, a Kann-Satz for each |
| `puzzle-rounds.js` | rule text and `MATERIAL` |
| `child-stats.js` | taps and words. **Old kinds stay:** the log keeps Aufgaben as they were played, and without this the Lernstand of both children stopped in 14. Add old questions to `tests/child-stats.test.cjs` |
| `kindergarten.js` | the younger child: only what needs no reading, and he switches it on |
| `js/screens/puzzle-review.js` | what the child does, for adults |
| `sw.js`, `tools/puzzle-review-build.cjs` | new file in the list; `OWN`: only add, old lines must reproduce old releases |

## Approvals

1. Commit nothing yet. After changing `puzzle-review-build.cjs` run `tools/raetsel/rerecord.sh` (3 minutes): the old records must come out the same.
2. `node tools/puzzle-bridge.cjs "<reason>" <full hash of dev>`; `--reopen` for what changed. When you run it again, first take back `puzzle-layout-compatibility.json` and the release it added to `puzzle-review-baselines.json`.
3. Only what he has to look at again may be open. Say how many. Never write approvals yourself.
4. A test in `tests/puzzle-layout-compatibility.test.cjs` holds what stayed. Tests that played the old form move to another painted Rätsel (`friends-bird`, `friends-ibex`).

## Before he sees it

- A model test for every Aufgabe (things exist, places suffice, text and answer fit, Stufen) and a browser test of one round. Enter it in `AREAS` of `tools/check.cjs`.
- Play **every** Aufgabe in the game with real taps at 1180×820 and 390×720, with wrong answers and with three wrong tries: `tools/scenes/tidy.cjs` is the pattern. Then look at the ends on one sheet; that is where the wrong words were found.
- Say what was not checked: speed on the iPad A16 and iPhone 13, sounds by ear.
- Documents: `design/LEVELS.md`, `design/PUZZLE-BLUEPRINT.md`, `docs/FOREST-FRIENDS.md`, `docs/RIDDLE-FRIENDS.md`, one entry in `design/STYLE-AUDIT.md`.

## His notes from the review

- They are in `reviews.json` on the branch `puzzle-review-data` (read only): status `improve` with a `note`. **Read `history` too:** only the newest note of a Rätsel stands on top, and three were missed that way.
- Answer every note, one by one. A note on one Rätsel often holds for all with the same form; look there as well.
- A change of looks goes to him first as Heute/Vorschlag.
- Count approvals with `setup()` of `tools/puzzle-catalogue.cjs`; `puzzle-environment.cjs` alone shows 0.
- Never show him numbers of Stufen; the Kann-Sätze say it.
