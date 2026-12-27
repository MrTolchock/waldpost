# Movement that has weight

The craft of animation in the terms of this game: curves over seconds instead of key frames. Adapted from the skill `animate-characters` and the notes on grip in `rig-characters` ([codepawl/creator-generalist](https://github.com/codepawl/creator-generalist)), and the list of motion faults from [majidmanzarpour/threejs-game-skills](https://github.com/majidmanzarpour/threejs-game-skills); licences in [LICENSES.md](LICENSES.md). What belongs to Blender, 2D drawing and films is left out.

## Order of work

1. Say the action in words: beats, what each pose tells, how many seconds.
2. Set the few main poses and hold them. Judge the poses by their outline alone.
3. Put the times in. Judge at real speed.
4. Add the curves between them, then the arcs, then what trails behind. Ears, tail and blinks come last.

## Times

| What | Seconds |
| --- | --- |
| Going the other way first, before a move | .1 to .25, before a fall or fright up to .5 |
| The head leads a turn or a noticing | .15 to .25 before the body |
| Parts of the body come to rest one after another | .1 to .25 apart, never in the same picture |
| Ears and tail follow the body | .05 to .12 behind, then once over the mark and back |
| Pressed together on landing | .05 to .1 |
| A pause before the first stride after turning by more than 45° | about .35 |
| Getting up from sitting before walking | about .3 |
| A blink | closed for .05 to .1, quickly open |

## Weight

- Slow near the poses, fast between them (`ease`). Not for falls and blows: they are fastest when they hit. An `ease` on a fall makes it float.
- A free thing follows `y = y0 + v·t − 4.7·t²` until it touches. Work out `v` from the height one wants, and the time follows by itself; do not set both.
- Up takes as long as down for a thrown thing. For a hop of Fuchs, down may be a little quicker, never slower.
- Heavy things start late and stop late: the body leans first. Light things obey at once.
- Pressing and stretching keeps the volume: `x` and `z` by `1/√k` when `y` goes by `k`. A few hundredths for animals, nothing for stone, wood and paper.
- The body stands over the foot that carries it.

## Arcs

- Paws, head and thrown things travel on arcs. A paw drawn straight between two points with `lerp` looks like a machine: lift the middle of the way a little.
- What hangs keeps the length of its string or handle.

## Holding

1. Pause for one or two pictures when the paw touches, then take it along.
2. In the picture in which the paw takes over, the thing is exactly where it lay. Keep the distance between paw and thing at that moment and carry it on, then let it glide into the grip within about .15 s.
3. One paw leads the thing, the other follows the thing, not the first paw.
4. When he lets go, the thing keeps its place and its speed and then falls on its own.
5. Something heavy: move the thing, let the paws follow with `reachTo`.

## Walking and stopping

- A foot on the ground does not move over it. The speed of the walk is the stride divided by its time; if one changes, so does the other.
- Order: heel down, lowest, legs passing (highest), other heel. Hips and shoulders turn against each other.
- What repeats ends where it began, without showing that picture twice. Shift head, tail and ears against the step a little, so that it does not beat like a pulse.
- Several animals of a kind begin at different moments and at slightly different speeds.

## Looking at the strip

Look for: a body that freezes, limbs that grow or fold up, sliding feet, movement added twice (the figure and its place both move), snapping from one pose to the next, a repeat that starts anew too soon, and a sound or a splash that comes at another moment than the touch. Then hide everything but the outline in mind: can one tell what he does?
