# Current character source

`plush.js` is the maintained sculpt source for the current cast (the twelve letter friends including the Steinbock, Fuchs and the mailman), promoted from the retired visual-overhaul prototype. `tools/bake/` imports it to create `assets/characters/*.glb`. `tools/portraits/` renders development identity references from those models; current UI portraits use the shared canonical painted atlas.

Follow [Visual style](../../design/VISUAL-STYLE.md). Historical sculpt experiments remain archived; do not point the production tooling back at them.

`coats.cjs` makes `assets/characters/coats.bin`: thinned triangle lists for the layers of the coats (`js/friends/fur.js`). Its head says how to run it. Run it again after baking a character that wears a coat.
