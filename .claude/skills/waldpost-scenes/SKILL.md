---
name: waldpost-scenes
description: How a moving scene of Waldpost is made and checked before Andreas sees it - little secrets, thank-yous of the friends, animals, anything Fuchs holds, throws, jumps or taps. Use when building, changing, reviewing or fixing any movement, animation, physics or touch in the forest, also on proposal pages.
---

# Scenes that move

Andreas should never be the first to see that something floats, slides, jumps or passes through something. Measure the scene, look at its film strip from close by, repair it, and only then show it.

## Before he sees it

Serve the repository (`python3 -m http.server 8765`), then for each scene, all three:

```
node tools/secrets/motion.cjs  <kind> [place] [seconds]     what hangs in the air, falls too slowly, jumps, slides, changes its size, comes out of nothing, and when nothing happens
node tools/secrets/contact.cjs <kind> <place> <seconds>     what Fuchs, or who=<animal>, passes through
node tools/secrets/film.cjs    <kind> [place] [seconds]     a film strip: the child's view above, from close by below
```

1. Repair everything under "Wrong", or be able to say why it is right (an animal that flies: `fly=name`; a leaf: `light=name`; a snowball that grows: `grow=name`). Enter lasting exceptions in `KNOWN` in `motion.cjs`.
2. Look at the film strip yourself, the whole scene first. Then every moment that matters again with `every=.05 begin=… end=…`: the grip, the take-off, the landing, letting go, and the first and last half second. Look at the paws from another side too (`side=-60`).
3. Go through the list below. Then change something and measure again; a repaired grip often breaks the moment after it.
4. Say in the message to him what was measured and what is still not right. Do not say "physics fixed" without a run that shows it.

A proposal page works with the same tools when it sets `window.preview` as `tests/forest-preview.html` does (`page=`, `url=`). `tests/scene-motion.test.cjs` tests the measuring itself.

The tools do not see: what only a shader moves, whether an elbow or a jaw bends the wrong way, whether it looks alive, is too slow, or can be understood. That is what the film strip and the list are for.

## The list

**Weight**
- Everything in view stands, lies, hangs or is held. A gap of a finger between paw and thing is seen.
- What is let go falls at once and as fast as it would (the game uses 9.4 m/s²). Only leaves, seeds and feathers sink. What rolls slows down, what lands settles: once, small.
- Nothing changes its size, fades in, or is suddenly there. A thing comes from somewhere: a pocket, a nest, behind a leaf.
- Nothing goes through anything: tail, backpack and ears count too.

**Bodies**
- Feet stay where they stand. When he turns, he steps; when he walks, the stride fits the way.
- One pose flows into the next. The frequent fault is the first and last picture of a trick: the pose is there, or gone, from one picture to the next. Start every weight at 0 and bring it back to 0 before `update` returns null.
- He goes down before he jumps, looks before he reaches, and lands in his knees. Ears and tail arrive last. See [movement](references/movement.md).
- Paws hold with `reachTo` (`js/friends/world/secrets/tricks.js`), and the thing follows the paw, not the paw the thing. Something heavy leads and the paws follow it.
- Animals move as their kind does. Look for a film or a description of the real one first. `beast.js` has legs of several parts whose hooves stay put; use it for anything with hooves.

**Touch**
- A child who cannot read sees at once what to tap: it moves a little, stands free, is big enough for a small finger, and nothing else looks the same.
- A tap answers in the next picture, even when the deed takes longer.
- It is clear whether one watches or does something. Never both at once.
- Every scene ends by itself without a touch and can be left with the round arrow.

**Time**
- Short. Something happens within a second, nothing stands still for longer than about a second, and nothing is shown twice.
- Too slow was his most frequent mark. When in doubt, a quarter shorter.

**Sound**
- Real recordings of the real animal or thing, never made-up voices. The movement follows the recording (`loud` in `common.js`). A proposal page plays the game's own sound (`createAudio` with all recordings).

**Look**
- The [visual style](../../../design/VISUAL-STYLE.md) and the painted surfaces (`tools/meadow/textures.py`), not only coloured corners. Look at it in rain, at dusk and at the lowest sharpness.
- Plants and animals that live in Switzerland.

## His words

- Letter tree, first version: "Good but make sure physics is right, not good now. Also draw it much nicer improve a lot". The sheet grew from half its size in his paw and hung before his chest. `motion.cjs` finds this today.
- Fallen spruce: "Physics not correct fix it". Red deer: "Terrible animation and the sound is shit". Wild boar: "Use reak recordings for audio, improve animation a lot".
- Thank-yous: "Make the thank yous generally a bit faster. Also make physics and animation better. Also usually not really sure if video just goes or if i should tab something or what it makes, that is not very intuitive."
- Fuchs with the Fisch: "legs look strange of fox during jump, check and fix".
- Down feather and acorn top: "not sure what i should tap", "it is a boring one". What he liked moves Fuchs or races (sticks, skis, leaps), or brings a real animal close.

## Already decided against

Do not propose again: other faces or bodies for the friends, new fur, thinner plants, a hopping Blaumeise, pictures drawn in CSS, the charcoal pile, the postman's house, bridges in the rock, a bright or colourful cave. No points, coins, counters, streaks or rewards. The painted map shows ways, water and land, never what there is to find.

## Technique

- three.js stays at r187 with WebGL. Leave out advice for WebGPU, TSL or "NodeMaterial", also when it stands on threejs.org: the game's materials are GLSL. See the skill `waldpost-shaders`.
- Movement is formulas over the time of the scene, no physics engine and no animation library. The friends' elbows and knees bend by themselves (`js/friends/joints.js`): a pose sets `arms[i]` and `legs[i]` as before and says where paw and foot are; the joint follows, and what is held stays in the paw. Hang a thing on `arms[i]`, or on `joints.arms[i].tip` where it should also go along with the forearm when he walks or waves.
- Same start, same result: `rng(seed)`, never `Math.random`. Everything depends on `t`, so that a slow device sees the same scene. Respect `reduced`.
- House rules for reviews, saves and publishing are in `CLAUDE.md`.
