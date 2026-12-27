# Working agreement

Open the document for the kind of work at hand: [documentation overview](docs/README.md) to find where something is described, [game implementation](docs/FOREST-FRIENDS.md) for the code modules, the forest and sound, [visual style](design/VISUAL-STYLE.md) for anything visible, [puzzle blueprint](design/PUZZLE-BLUEPRINT.md) and [Rätsel layout](design/RAETSEL-LAYOUT.md) for Rätsel, [channels](docs/CHANNELS.md) for publishing.

## House rules for the game

- In every user-facing label, call the games **Rätsel** and their individual tasks **Aufgaben**. Keep internal IDs, routes, save keys and historical review records stable.
- Propose appearance changes first as a Heute/Vorschlag comparison of every distinct screen ([tools/raetsel-ansichten](tools/raetsel-ansichten/README.md)) and implement them after the owner's sign-off.
- Every Rätsel uses the shared renderers, five distinct iterations, no hints or timer, the common feedback and celebration, and individual adult review. Only the owner approves Aufgaben: do not generate or ship approvals.
- Learning pictures and all character portraits in the interface use the one painted style and cast (`FK.friendsArt.portrait`); only the freely explorable world uses 3D models. The visual style lists the treatment for every icon, the map and the fonts.
- Measure and film every scene that moves with the tools of the skill [waldpost-scenes](.claude/skills/waldpost-scenes/SKILL.md) before the owner sees it.
- After map changes, keep pins and geography on their calibrated positions and run `node tools/map/layout.cjs --check`.
- Set the Waldpost-Stufe of new or changed Rätsel yourself through the written rule in `js/friends/puzzle-levels.js` ([levels](design/LEVELS.md)); it needs no separate confirmation by the owner.

## Pictures

- Reuse the [central image library](assets/waldatelier/README.md) before making a new picture.
- For every image-generator request, follow the [canonical style](design/illustrations/STYLE.md): run `node tools/illustrations/style.cjs --request <id>` and pass its complete prompt, the actual reference images (the two canonical ones first) and the transparency flag. Style never comes from archived prompts or superseded images, because they show retired looks.
- Edit briefs, not generated prompts, then regenerate and run `node tools/illustrations/style.cjs --check`. Keep the request, references, source and preparation record ([workflow](design/illustrations/README.md), [artwork handoff](design/artwork/README.md)).

## Saves and reviews

- Preserve save keys, drawing template IDs, offline/update behaviour and archived originals: the children's saved games depend on them. `legacy/` is reference only, never loaded by the game.
- Preserve existing reviews across releases. Reopen only iterations whose question, difficulty, rule, interaction or rendered pictures changed. A changed Waldpost-Stufe alone, typography corrections, menu text, competence summaries and unrelated iterations keep their approvals.
- Derive a puzzle's release from all its iterations. Compare historical content and per-iteration presentation before restoring original GitHub decisions read-only, and retain later restrictions, comments, dates and deletion markers.
- Never rewrite the `puzzle-review-data` branch as part of a code deployment.

## Checking and publishing

- Run the relevant checks in [Development](docs/DEVELOPMENT.md); the quick ones are `node tools/check-design.cjs` and `node --test tests/*.test.cjs`. After runtime or picture changes regenerate the catalogue with `node tools/puzzle-catalogue.cjs`; after visual changes update the consistency audit.
- Work on a branch. Changes go to `dev`, the development version with Rätsel review. Every push to `dev` bumps the build number: `node tools/dev-version.cjs patch`.
- `main` is the children's version. Release `dev` to `main` only when the owner authorizes it and every Rätsel is approved, following the steps in [channels](docs/CHANNELS.md).
