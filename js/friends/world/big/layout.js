/* The big world's layout as plain data (metres; x east, z south, so north is −z and the camera
   looks north). Everything a child can find is listed here: water, trails, crossings, places,
   friends and landmark sites. `terrain.js` turns it into ground and water, `sites.js` into objects.
   See tools/map/README.md for the current picture-map calibration. */

import {CHRISTMAS_TREE, christmasTime} from './season.js';

export const EXTENT = {x0: -128, x1: 128, z0: -112, z1: 112};
export const DEN = {x: 0, z: -8};

/* The Rock: an elliptical massif with a plateau. `fall` is the direction (from its centre) in
   which the waterfall drops. */
export const ROCK = {x: 84, z: -80, rx: 36, rz: 30, top: 9, fall: 2.135};
/* The peak that rises out of the Rock's plateau north of the summit trail: its top, how high it stands above the
   plateau and how wide its foot is. Snow lies on it from about two metres up. Gentle enough to walk to the top. */
export const PEAK = {x: 80, z: -95, top: 10.5, r: 27};

/* The rock that stands out of the snow: two horns behind and beside the top, seen from below as the mountain's real
   summits and from the top as the frame of the view, and ribs that run down its flanks between the snowfields.
   [x, z, half-length, half-width, turn of its long side, height, sharpness (1 a cone, more a spire)]. Nobody climbs
   them (terrain.js `crag`); the way to the top and the slope Fuchs slides down stay free. */
export const CRAGS = [
  [61, -109, 19, 15, .5, 25, 1.55], [70, -112, 12, 8, .15, 13, 1.3], [104, -110, 17, 13, -.4, 19, 1.5], [95, -113, 11, 7, 0, 9, 1.2],
  [66.5, -97, 7.5, 3.4, 1.15, 6.2, 1.1], [61.5, -91.5, 4.2, 2.6, .9, 4.4, 1], [95, -99.5, 6.5, 3.2, -1, 5.6, 1.1], [101, -95.5, 4.6, 2.6, -.8, 4, 1],
  [88.9, -86.3, 3.1, 2.1, .25, 3.1, .9],   // the stone the spring comes out of (spring.js)
];

/* A cave in the Rock's south flank, east of the waterfall. The ground is cut flat along `spine`, given as [across,
   in, half-width] from the foot at (x, z) with `in` running north into the hill: a passage that bends east, past a wall
   with old paintings, and opens into a great hall with a lake. After `open` metres a rock roof covers it (the mouth); by
   the hall the floor has sunk by `sink`. In the hall a little daylight falls through a cleft in the roof (`light` [u, v, r])
   onto the lake. Inside, as [across, in, …]:
   crystal clusters [u, v, size, hue, lean across, lean in], pale mushrooms [u, v], stalagmites [u, v, height], columns
   from floor to ceiling [u, v, r], great stalactites [u, v, r, length], the lake [u, v, half width, half depth, how deep
   its surface lies below the floor], the low ledges behind it (`steps`: where they begin, where they run to,
   height), the door in the back wall that leads to the crystal chamber (`crack` [u, v, where it faces]) and where the bats hang [u, v, r]. */
export const CAVE = {x: 88, z: -54, open: 4.8, sink: 1.1,
  spine: [[0, -1.5, 2.5], [0, 6, 2.3], [.5, 11, 2.1], [2.9, 15.3, 2.6], [7.2, 18.2, 2.2], [11.2, 20.2, 3.6], [15.4, 23.2, 7.2], [18.4, 25.6, 7.4]],
  crystals: [[1.86, 7.6, .42, 0], [-1.5, 11.6, .46, 1], [6.1, 20, .4, 2], [9.0, 22.4, .5, 1], [10.2, 27.7, .62, 1, .5, -.2], [21.9, 30.9, 1.5, 1, -.55, -.35], [24.6, 27.2, 1.15, 0, -.5, -.1], [24.4, 20.6, .6, 2], [16.9, 31.9, .85, 0, .1, -.4], [25.3, 25.7, .5, 0]],
  mushrooms: [[-1.95, 6.63], [1.9, 10.6], [.1, 14.4], [4.5, 18.6], [8.1, 20.4], [9.3, 25.2], [11.1, 28.9], [24.9, 23.6], [22.4, 19.2]],
  mites: [[-1.62, 8.9, .7], [3.1, 11.9, .55], [9.2, 23.3, 1.1], [8.9, 26.3, .8], [23.9, 24.6, 1.5], [22.9, 28.7, 1.1], [18.9, 32, 1.3], [24.9, 21.9, .8]],
  columns: [[8.2, 24.2, .36], [23.7, 22.7, .46], [19.9, 31.2, .4]],
  tites: [[12.7, 24.6, .5, 3.4], [15.2, 28.4, .55, 3.9], [21.9, 27.6, .5, 3.1], [16.9, 29.8, .3, 1.7], [24, 26.2, .34, 2.2], [11.4, 26.6, .26, 1.5]],
  pool: [18.5, 25.1, 4.5, 3.7, .12], light: [18.6, 26.6, .75],
  steps: {from: [15.9, 31.9], to: [16.6, 29.5], high: .7}, crack: [12.6, 30.5, .36], wall: {from: [1.5, 17.9], to: [6.3, 20.6], up: [.55, 2.5]}, roost: [13.4, 20.6, 2.4]};

/* Still water. `plunge` and `pond` are carved bowls; the swamp is a basin whose hollows fill. */
export const POOLS = [
  {id: 'plunge', x: 61.6, z: -50.2, rx: 5.6, rz: 4.6, rot: .6, level: 1.5, depth: 1.2},
  {id: 'pond', x: 35.5, z: -17.5, rx: 10.5, rz: 7.4, rot: -Math.PI / 4, level: .9, depth: 1.3},
  {id: 'newts', x: -62, z: 86.2, rx: 2.5, rz: 1.75, rot: .15, level: -1.6, depth: .62, small: true},   // the newts' pool in the south-west: too small to swim in
];
export const SWAMP = {x: -18, z: 80, rx: 31, rz: 25, level: -1.2};

/* Running water, upstream first. `from`/`to` name the pool a stream leaves or enters; `drop` is
   the fall below the source pool (the beaver dam). */
export const STREAMS = [
  {id: 'spring', pts: [[88.7, -84.5], [88.6, -82.3], [88, -80.1], [86.6, -78.1], [84.6, -76.7], [82.9, -74.8], [81.7, -72.4], [80, -70.2], [77.8, -68.7], [75.8, -66.9], [74, -65], [68.6, -59.6]], grow: [.13, 1.02]},   // it comes out of a stone in the snow as a thread of water and grows down to the waterfall (spring.js)
  {id: 'upper', from: 'plunge', to: 'pond', pts: [[58.2, -46.6], [53.5, -41], [48, -35.5], [44, -29], [41.5, -24.5], [39.5, -21.5]], width: [1.25, .3, .15], meander: .6},
  {id: 'brook', from: 'pond', drop: 1.0, to: 'swamp', pts: [[26.6, -8.6], [21.5, -10.2], [16.8, -9.2], [13.8, -6.4], [13, -3], [13.4, 4], [14.6, 12], [15, 22], [13, 32], [9, 42], [4, 52], [-2, 61], [-8, 68.5], [-12, 73]], width: [1.15, .38, .2], meander: .9, pin: [13, -3]},
];
/* The beaver's dam closes the pond where the brook leaves it. */
export const DAM = {a: [24.9, -13.3], b: [31.3, -6.9], width: 1.7};

/* Hills as soft bumps [x, z, radius, height]. */
export const HILLS = [[-10, -90, 30, 5], [-62, -82, 34, 6.5], [30, -94, 24, 4], [90, 62, 36, 5.5], [104, 4, 22, 3.2], [40, 96, 26, 3.6], [-104, 70, 30, 4.5], [-108, -52, 26, 4]];

/* Clearings without trees [x, z, radius]. */
/* Clearings without trees: [x, z, radius]. Those of the small things to discover are centred a little to the south
   of them, the side the camera looks from, so tree crowns do not hang in front of them. */
export const GLADES = [[1, -3, 15], [52, 44, 11], [-30, -61, 6.5], [86, -6, 7], [-57, 53, 7], [-32, 10, 6], [61, -50, 10], [33, -15, 15], [13, 22, 4], [-51, -54.5, 6], [-49.5, -47, 8], [-10.5, -30.5, 5.5], [52, 14, 5], [-17, 12, 4.5], [-70, 23.5, 6.5], [27, 19.5, 5.5], [-12.5, -32, 4], [2.5, 32.5, 4.5], [41, 24, 4.5], [-6.5, 43.5, 6.5], [-83, 16.5, 4],
  [72, 50, 6], [83, 79.5, 5], [76.5, 84.5, 5], [69.5, 88, 4.5], [58, 89.6, 4.2], [92.2, 62.6, 4.4]];   // the hill in the south-east: swing, the three stops of the fitness trail, the dormouse's hazel, the woodpecker's ant mound
GLADES.push([101.2, 4.4, 4.6], [109, 22.6, 5], [84.2, 35.6, 4.6]);   // the wood behind Waldkauz: dry-stone wall, fossil bank, the stag beetle's oak

GLADES.push([-12, -76.5, 4.8], [8.4, -86.6, 5], [28.6, -84.4, 5.2]);   // the dark spruce wood: the fallen spruce, the wallow of the wild boar, where the stag steps out
GLADES.push([-86.8, -76.4, 6.4], [-101.2, -49.6, 4.6]);   // the boulders in the north-west: the giant boulder, the stone towers

GLADES.push([-102.5, -9, 4.4], [-86.3, 32, 4.6]);   // behind the meadow: the letter tree, the field cricket
GLADES.push([-79.5, 58.4, 4.4], [-99.2, 73, 5.2], [-62, 86.4, 5.4]);   // the wood in the south-west: the old birch, the hut of branches, the newts' pool

/* Views without trees [x, z, radius]: the ground stays wood, but no tree stands between the camera (some 14 m south of
   Fuchs and 9 m up) and what he looks at. The first one: the waterfall and its pool. */
export const VIEWS = [[62.5, -29.5, 7.5], [-11.5, -68, 3.5], [28.5, -75, 3.5], [-87, -66.5, 4], [-68.5, -61.5, 3.5], [-101, -41.5, 3.5], [-62, -53.5, 3], [-69.5, -57.5, 3], [-81.5, -64, 3.5], [-73.5, -63, 2.5],
  [-101.5, .5, 3.4], [-105, 20, 3.6], [-101.4, 23.5, 4], [-97.5, 30.5, 3.4], [-92, 38.5, 3.2], [-79, 41.5, 3.2], [-72.5, 41, 3.4], [-86, 41, 5], [-82, 38.5, 2.6],
  [-66, 65.5, 3], [-74, 65.8, 3], [-95.5, 83, 3], [-86, 92.5, 3.5], [-77, 92.8, 3.5], [-69.5, 90, 3], [-93, 76.8, 2.5], [-88.7, 88.1, 3], [-69.4, 63.4, 2.5], [-79.2, 64.4, 2.5], [-73.2, 94.3, 2.5], [-52.4, 84.4, 3.6]];

/* Trails: polylines through the points, drawn as wandering earth paths. */
export const TRAILS = [
  {id: 'east', pts: [[1.5, -2.6], [6, -2.8], [10.9, -3]], w: .9},
  {id: 'beaver', pts: [[15.1, -3], [18.6, -5], [21.5, -8.2], [22.6, -12], [23.2, -15.5]], w: .85},
  {id: 'falls', pts: [[23.2, -15.5], [24.5, -22], [29.5, -29], [37, -34.5], [44.5, -41], [51, -46.5], [55, -50]], w: .8},
  {id: 'peak', pts: [[75, -77], [78.6, -79.6], [80.2, -83.6], [81.6, -87.6], [80.9, -91.4], [80.2, -94.2]], w: .6},
  {id: 'summit', pts: [[51, -46.5], [47, -56], [43.5, -67], [42.5, -77], [47, -82.5], [56, -83], [66, -81], [75, -77], [75.2, -70.5], [73.4, -66.6], [71.45, -63.75]], w: .75},   // it ends at the bridging stone
  {id: 'north', pts: [[-1.2, -4.4], [-5, -8], [-9, -14], [-12, -25], [-18, -38], [-25, -50], [-29.5, -59]], w: .9},
  {id: 'west', pts: [[-.6, -1.6], [-8, .8], [-18, 4.6], [-28, 8.6], [-31.5, 9.6]], w: .9},
  {id: 'meadow', pts: [[-31.5, 9.6], [-46, 6], [-60, 0], [-72, -6], [-79, -10.5], [-92, -20]], w: .8},
  {id: 'south', pts: [[1.4, -.6], [2, 8], [4, 18], [7, 27], [3, 38], [-3.5, 48], [-8.5, 57], [-11.5, 63], [-13, 65.5]], w: .85},
  {id: 'kingfisher', pts: [[4, 18], [8, 20.6], [11.6, 21.8]], w: .7},
  {id: 'glade', pts: [[15.1, -3], [22, 4], [30, 14], [40, 26], [48, 38], [51, 42.5]], w: .85},
  {id: 'owl', pts: [[30, 14], [44, 10], [60, 6], [76, 0], [84.5, -4.5]], w: .8},
  {id: 'birch', pts: [[2, 8], [-6, 16], [-20, 28], [-36, 40], [-50, 49.5], [-55.5, 52.2]], w: .8},
  {id: 'meadow-birch', pts: [[-60, 0], [-64.5, 20], [-62.5, 40], [-57, 51.5]], w: .75},
  {id: 'squirrel-meadow', pts: [[-29.5, -59], [-46, -46], [-58, -32], [-66, -18], [-72, -6]], w: .75},
  {id: 'glade-south', pts: [[51, 42.5], [44, 58], [30, 68], [14, 72], [3, 67], [.2, 64.4]], w: .75},
  {id: 'swamp-east', pts: [[-5.6, 60.6], [-9.5, 61], [-11.5, 63]], w: .7},
  {id: 'badger', pts: [[-46, -46], [-48.4, -49.4], [-50, -52.6]], w: .7},
  {id: 'owl-falls', pts: [[84.5, -4.5], [80, -22], [71, -35], [62.5, -41], [58.6, -42.6]], w: .75},
  {id: 'cave', pts: [[80, -22], [83.5, -33], [87, -44], [88, -53.5]], w: .7},
  {id: 'ibex', pts: [[73.6, -61.65], [72.9, -59.4], [71.5, -57], [71.6, -54.8], [73, -53.9], [74.4, -53.8]], w: .7},   // from the bridging stone round the Steinbock's crag to the rim in front of it
  // up from the cave's path, a few steps before its mouth: along the foot of the Rock's face, one hairpin, then across the
  // face to the rim and along it to the Steinbock's crag (the first `ramp` points are graded into the slope, see RAMPS;
  // a third number is the way's height there)
  {id: 'ibex-cave', pts: [[86.6, -46.2], [72.6, -47.4, 4.4], [70.9, -49.2, 5.2], [72.8, -50.8, 6], [80.6, -52.4, 10.4], [80.2, -55, 11.3], [77.2, -55.1], [75.6, -54.6], [74.4, -53.8]], w: .7, ramp: 7},
  {id: 'swamp-birch', pts: [[-42.8, 63.6], [-46.5, 60], [-51, 56.6], [-55.5, 52.2]], w: .75},   // from the far end of the Steg to Blaumeise
  {id: 'hill', pts: [[51, 42.5], [60, 45], [72, 49.6], [82, 56], [89.5, 62.5], [90, 72], [84, 82], [72, 88], [58, 90], [46, 82], [38, 74], [30, 68]], w: .75},   // over the hill in the south-east: past the swing, along the fitness trail and home by the hazels
  {id: 'owl-wood', pts: [[84.5, -4.5], [92, -.4], [99, 5.4], [105, 13.6], [106.4, 23.4], [101, 31], [93, 35.4], [85, 36.4], [75, 31.6], [66, 26], [56, 20.6], [48.6, 16.8], [44, 10]], w: .75},   // through the wood behind Waldkauz: past the dry-stone wall, the fossil bank and the oak of the stag beetle
  {id: 'spruce-wood', pts: [[-29.5, -59], [-24, -66.5], [-14.5, -72], [-4, -77.4], [8, -82], [19, -81.4], [28, -78.2], [36, -76], [42.5, -77]], w: .7},   // through the dark spruce wood in the north, from Eichhörnchen to the mountain: past the fallen spruce, the wallow and the stag's glade
  {id: 'boulders', pts: [[-48.4, -49.4], [-56, -52], [-62, -59.4], [-68, -66], [-77, -71.4], [-86, -72.4], [-93, -67], [-97, -57.6], [-98, -47], [-97, -35.6], [-94, -27], [-92, -20]], w: .7},   // among the boulders in the north-west, from Dachs round to the deer meadow: past the giant boulder and the stone towers
  {id: 'meadow-round', pts: [[-92, -20], [-97, -14.5], [-100, -6], [-101.8, 3], [-102.4, 12], [-101, 20], [-96.5, 27.4], [-90, 32.6], [-82, 35], [-73, 35.2], [-63.2, 33]], w: .7},   // behind the deer meadow, round to the way to Blaumeise: past the letter tree and the field cricket
  {id: 'south-west', pts: [[-55.5, 52.2], [-58.5, 57.4], [-65, 59.6], [-73, 59.6], [-81, 60.4], [-88, 65], [-92.4, 70.6], [-94.6, 76.8], [-91.4, 82.4], [-85, 86.6], [-75, 86.8], [-68, 83.8], [-62, 82.4], [-55.6, 81], [-51, 76], [-49.6, 68.4], [-46.5, 60]], w: .7},   // through the wood in the south-west, from Blaumeise round to the Steg: past the old birch, the hut of branches and the newts' pool
];
/* Trails graded into steep ground so that Fuchs can climb it: along the first `ramp` points of the trail the ground
   rises evenly (by the way walked) between the heights given at its points (the hillside's own height at the first and
   last point unless given), `w` metres wide and level across. Below the way it is built up and meets the hillside over
   `bank` metres; above it the way is cut into the rock, which stands steeply over it (`cut` metres), so the rim above
   stays as it was. Where the way turns, the turn is a level landing `w` wide. Two parts of a way that pass each other
   (a hairpin) must stay at least `w` + 1 m apart, or Fuchs cannot walk between their banks. */
export const RAMPS = [{trail: 'ibex-cave', w: 2.8, bank: 1.8, cut: .9}];

/* Ways across water. `at` is snapped to the named stream; boardwalk planks are given end to end. */
export const CROSSINGS = [
  {kind: 'bridge', stream: 'brook', at: [13, -3]},
  {kind: 'log', stream: 'brook', at: [-2.8, 62.4]},
  {kind: 'stones', stream: 'upper', at: [54.6, -42.2]},
  {kind: 'slab', stream: 'spring', at: [72.4, -62.9]},   // the bridging stone on the Rock, on the way to the Steinbock
  {kind: 'dam'},
  {kind: 'planks', a: [-9.5, 59], b: [-13, 65.5]},   // start on firm ground, before the soft bog
  {kind: 'planks', a: [-13, 65.5], b: [-17.5, 70.5]},
  {kind: 'planks', a: [-17.5, 70.5], b: [-17, 77]},
  {kind: 'planks', a: [-17, 77], b: [-22, 82.5]},
  {kind: 'planks', a: [-22, 82.5], b: [-28.5, 84]},
  // on past Frosch and out on the other side, towards Blaumeise
  {kind: 'planks', a: [-28.5, 84], b: [-34.5, 81]},
  {kind: 'planks', a: [-34.5, 81], b: [-35.5, 74]},
  {kind: 'planks', a: [-35.5, 74], b: [-38.5, 68]},
  {kind: 'planks', a: [-38.5, 68], b: [-42.8, 63.6]},
];

const pin = (x, y) => ({pu: x / 1024, pv: y / 768});
/* Places Fuchs can be sent to (the five puzzle friends, home and the mailman). The map pins stay
   where the painted picture map shows them until the map is redrawn. */
// `map` moves a place's pin on the picture map where two pins would overlap.
export const PLACES = {
  home: {x: 0, z: -3.3, picture: 'den', name: 'Nach Hause', ...pin(392, 262)},
  mailman: {x: 3.2, z: -.8, picture: 'mailman', name: 'Zum Briefträger', ...pin(570, 390)},
  squirrel: {x: -29.5, z: -59, picture: 'squirrel', name: 'Zu Eichhörnchen', ...pin(86, 134)},
  bird: {x: -55.5, z: 52.2, picture: 'bird', name: 'Zu Blaumeise', ...pin(98, 390)},
  owl: {x: 84.5, z: -4.5, picture: 'owl', name: 'Zu Waldkauz', ...pin(262, 300)},
  beaver: {x: 23.2, z: -15.5, picture: 'beaver', name: 'Zu Biber', ...pin(792, 352)},
  mouse: {x: -31.5, z: 9.6, picture: 'mouse', name: 'Zu Maus', ...pin(852, 532)},
  hedgehog: {x: 51.6, z: 43.8, picture: 'friend-hedgehog', name: 'Zu Igel'},
  fish: {x: 57.6, z: -42.8, picture: 'friend-fish', name: 'Zu Fisch'},
  deer: {x: -78.6, z: -11, picture: 'friend-deer', name: 'Zu Reh'},
  kingfisher: {x: 11.2, z: 21.5, picture: 'friend-kingfisher', name: 'Zu Eisvogel'},
  frog: {x: -27.2, z: 83.7, picture: 'friend-frog', name: 'Zu Frosch'},   // on the middle of the Steg
  badger: {x: -50, z: -52.6, picture: 'friend-badger', name: 'Zu Dachs', map: [-56, -50]},
  ibex: {x: 74.4, z: -53.8, picture: 'friend-ibex', name: 'Zu Steinbock'},   // in front of his crag at the Rock's rim, over the bridging stone
};
/** The picture map (assets/forest-friends/world-map.webp, tools/map/) shows this part of the world. */
export const MAP = {x0: -168, x1: 168, z0: -112, z1: 112};
/* Where every character stands: `y` above the ground (branch, rock, stump), `h` body height. */
export const FRIENDS = {
  squirrel: {at: [-31.2, -61.2], y: 0, yaw: .6, h: 1.15},
  bird: {at: [-57.6, 54.45], y: 2.38, yaw: .9, h: .6},
  owl: {at: [86.5, -7.33], y: 2.12, yaw: -.5, h: 1.25},
  mouse: {at: [-33.4, 11.2], y: .62, yaw: .7, h: 1.1},
  beaver: {at: [24.6, -17.2], y: 0, yaw: -.5, h: 1.2},
};
/* The neighbours of the big world (they write letters and have puzzles like the first five). */
export const NEIGHBOURS = {
  deer: {at: [-80.5, -12.5], y: 0, yaw: 1.0, h: 1.75},
  frog: {at: [-23.4, 80.2], y: .06, yaw: .9, h: .8, onWater: true},
  hedgehog: {at: [53.6, 45.4], y: 0, yaw: -.7, h: .85},
  fish: {at: [57.6, -47.4], y: .02, yaw: .4, h: .8, onWater: true, swim: [1.3, 1]},   // the west side of the plunge pool, clear of the trees; swims a ring there
  kingfisher: {at: [12.9, 22.85], y: 1.6, yaw: -1.2, h: .6},
  badger: {at: [-51.2, -55.2], y: 0, yaw: .2, h: 1.2},   // on the dug earth in front of his sett, beside its main way in
  ibex: {at: [74.2, -56.3], y: .86, yaw: .25, h: 1.95},   // the Steinbock on his crag at the Rock's rim, above the waterfall (the drawn map's `ibex` landmark)
};
/* Characters without a letter box, should there be any (they show a trick and point the way when Fuchs stops beside them; none at present). */
export const EXTRAS = {};
/* Authored trees [x, z, size, options]: the friends' trees and a few giants. */
/* Where the red deer go [x, z]: along these lines grow no ferns and no brambles (secrets/stag.js: his way in, his way out). */
export const DEER_PATHS = [[[31.4, -98.2], [33.9, -96.2], [34.3, -93.2], [33.4, -90.2], [31.9, -88.65], [30.6, -88.2], [29.3, -87.75]], [[29.3, -87.75], [28, -87.3], [26.8, -87.6], [25.6, -89.6], [25.3, -92.8], [26.6, -96.4], [29.6, -98.6]]];
export const TREES = [
  [-99.6, 70.4, .9],   // the beech the hut of branches leans on
  [-59.3, 54.2, .62, {kind: 'birch', branch: [1.7, 2.42, .45]}],
  [88.2, -7.4, 3.4, {kind: 'hollow', branch: [-2.15, 1.8, .6]}],   // the owl's old tree: 1.15 m thick, with a hollow
  [-83, -15, 1.35, {kind: 'oak'}],
  [-33.6, -62.8, 1.3, {kind: 'oak'}],
  [11.4, 22.6, .7, {kind: 'willow', branch: [1.5, 1.52, .45]}],
  [-54.6, -60.4, 1.45, {kind: 'oak'}],   // the old oak above the badger's sett
  [98.8, 55, 1],   // the beech that the green woodpecker flies to (secrets/woodpecker.js)
  [72, 45.2, 1.45, {kind: 'oak'}],   // the old oak with the swing (secrets/swing.js)
  [84, 33, 1.5, {kind: 'oak', bare: true}],   // the old oak of the stag beetle (secrets/stag-beetle.js)
  [28.9, -94.9, 1.12, {kind: 'spruce'}], [36.9, -96.2, 1.1, {kind: 'spruce'}], [22.6, -96.8, 1.05, {kind: 'spruce'}], [33.2, -100.2, 1, {kind: 'spruce'}],   // the thicket the stag steps out of (secrets/stag.js)
  [78.5, -36.5, 1, {}], [78, -20, 1, {}],   // two of the beeches that used to hide the waterfall (VIEWS), moved aside
];
/* Big rocks [x, z, size, height] (colliders). */
export const ROCKS = [[74.2, -56.3, 1.45, 1.05], [76.7, -56.7, .8, .9], [72.6, -55.6, .7, .8], [-5.2, -4.2, 1.05, 1.6], [-2, 9, .65, .9], [9.6, 1.2, .6, .8], [57.6, -54.4, 1.5, 1.7], [66.4, -47.6, 1.2, 1.3], [-70, 8, .9, 1], [50.5, 48.4, .8, .9]];
/* Further colliders [x, z, radius]: the den tree, the stump, the lodge, the beaver's stack of poles, the badger's sett. */
export const SOLIDS = [[0, -8, 3.05], [-33.4, 11.2, .95], [37.5, -18.6, 2.3], [20.8, -16.9, .6], [-53.4, -58.3, 2.6], [50.75, 13.18, 0.82], [51.58, 12.73, 0.82], [52.42, 12.27, 0.82], [53.25, 11.82, 0.82], [-67.61, 22.74, 0.5], [-69.45, 24.44, 0.5], [-71.83, 23.7, 0.5], [-72.39, 21.26, 0.5], [-70.55, 19.56, 0.5], [-68.17, 20.3, 0.5], [-17, 10, 0.42], [-22, 31.5, 0.75], [-34, 36, 0.75], [38, 29, 0.75], [6.2, 9.5, 1], [5, -1.4, .15], [-5, 1.8, .15], [3.6, 6, .15], [27, 17.5, 1], [-8.6, 41.3, .95], [-7.4, 41.7, .95], [-4.6, 42.3, .85], [-2.9, 41.2, .45], [31.4, 12, .16], [-30.5, 12.3, .16], [-12.5, -33.5, .85], [2.5, 30.5, .42], [41, 22, .42], [80.6, -95.6, .3], [84.6, -91.6, .5], [-82.4, 4.6, .55], [-85.3, 3.7, .16], [-85.3, 5.5, .16], [-83.15, 5.55, .16],
  [80.4, 77.2, 0.35], [81.5, 77.2, 0.35], [82.6, 77.2, 0.35], [83.7, 77.2, 0.35], [84.8, 77.2, 0.35], [73.9, 81.65, 0.2], [73.9, 82.4, 0.2], [73.9, 83.15, 0.2], [76.6, 81.65, 0.2], [76.6, 82.4, 0.2], [76.6, 83.15, 0.2], [79.3, 81.65, 0.2], [79.3, 82.4, 0.2], [79.3, 83.15, 0.2], [67.95, 85.8, .25], [70.85, 85.8, .25], [79.3, 76, .15], [73, 81.35, .15], [67.2, 85.5, .15], [58, 87.4, .8]];

if (christmasTime()) SOLIDS.push([CHRISTMAS_TREE.x, CHRISTMAS_TREE.z, CHRISTMAS_TREE.r]);   // the Tannenbaum beside the den stands only at Christmas time
/* The cave's crystals, stalagmites, columns and lake are in the way too. */
SOLIDS.push([CAVE.x - 2.95, CAVE.z - CAVE.open + .25, .75], [CAVE.x + 2.95, CAVE.z - CAVE.open + .25, .75]);   // the feet of the rock arch at its mouth
SOLIDS.push(...CAVE.crystals.map(([u, v, r]) => [CAVE.x + u, CAVE.z - v, r * .8]), ...CAVE.mites.map(([u, v, h]) => [CAVE.x + u, CAVE.z - v, .22 + h * .16]), ...CAVE.columns.map(([u, v, r]) => [CAVE.x + u, CAVE.z - v, r + .2]));
{ // its lake: round stones of water; and the ledges behind it
  const [pu, pv, ru, rv] = CAVE.pool;
  for (let u = pu - ru; u <= pu + ru; u += .8) for (let v = pv - rv; v <= pv + rv; v += .8) { if (((u - pu) / ru) ** 2 + ((v - pv) / rv) ** 2 < .92) SOLIDS.push([CAVE.x + u, CAVE.z - v, .6]); }
  const {from: [su, sv], to: [tu, tv]} = CAVE.steps; for (let k = 0; k < 3; k++) SOLIDS.push([CAVE.x + su + (tu - su) * k / 3, CAVE.z - sv - (tv - sv) * k / 3, 1.2]);
}

SOLIDS.push([92.7, 61.2, .5], [94.1, 61.35, .75]);   // on the hilltop: the mound of the yellow ants, and beside it the place of the green woodpecker

SOLIDS.push([107.4, 20.9, .9], [108.4, 20.9, .9], [109.4, 20.9, .9], [110.4, 20.95, .85], [111.4, 21.2, .5], [109.2, 22.6, .42]);   // the fossil bank and its loose slab
SOLIDS.push(...[98.75, 99.45, 100.15, 100.85, 101.55, 102.25, 102.95, 103.5].map(x => [x, 2.9, .4]), [101.0, 3.82, .3], [101.4, 3.82, .3]);   // the dry-stone wall and the lizard's stone

SOLIDS.push([7.3, -88, 1.35], [8.2, -88, 1.35], [9.1, -88, 1.35], [10.3, -87.6, .7], [6.5, -89.5, 1], [9.9, -89.35, 1], ...[6.45, 6.95, 7.45, 7.95, 8.4].map(x => [x, -85.3, .22]));   // the wallow of the wild boar and the trunk in front of it

SOLIDS.push([-10.91, -74.49, 0.42], [-10.57, -75.04, 0.42], [-10.2, -75.64, 0.42], [-9.83, -76.23, 0.42], [-9.48, -76.78, 0.42], [-10.81, -76.02, 0.36], [-11.28, -76.31, 0.36], [-11.7, -76.57, 0.36], [-12.12, -76.84, 0.36], [-12.59, -77.13, 0.36], [-13.06, -77.42, 0.36], [-13.52, -77.71, 0.36], [-13.99, -78.01, 0.36], [-14.46, -78.3, 0.36], [-14.92, -78.59, 0.36], [-15.39, -78.88, 0.36], [-15.85, -79.17, 0.36], [-16.28, -79.44, 0.36]);   // the roots and the trunk of the fallen spruce (secrets/windfall.js)
SOLIDS.push([25.7, -84.9, .2]);   // the young spruce the stag has rubbed bare (secrets/stag.js)
SOLIDS.push([-86.6, -79.3, 1.8], [-85.3, -79.2, 1.6], [-84.9, -78.5, 1.1], [-87.5, -79.7, 1.1], [-86.4, -77.8, 1.45], [-87.65, -77.3, 0.7], [-88.15, -76.7, 0.6], [-88.6, -76.15, 0.5], [-83.45, -78.05, 0.55], [-89.8, -79.7, 0.42], [-83.8, -77.05, 0.28], [-82.9, -79.6, 0.36]);   // the giant boulder (secrets/boulder.js)
SOLIDS.push([-101, -51.2, .32], [-102.62, -51.1, .24], [-99.26, -51.1, .24], [-101.75, -52.65, .24], [-102.95, -53.05, .3], [-99.65, -52.9, .26], [-103.35, -52.25, .2], [-98.7, -52.3, .6]);   // the stone towers and the heap between them (secrets/towers.js)
SOLIDS.push([-103.7, -10.8, .66], [-86.6, 30.2, .42]);   // the letter tree, the hole of the field cricket
SOLIDS.push([-79.5, 56.5, .42]);   // the old birch (secrets/birch.js)
/* The springing plank at the top of the waterfall and the boulder on its end (secrets/springboard.js). */
export const PLANK = [[67.76, -55.73, 0.62], [67.31, -55.13, 0.3], [66.98, -54.69, 0.3], [66.65, -54.25, 0.3], [66.31, -53.82, 0.34]];
SOLIDS.push(...PLANK);
/* Where Fuchs comes down in the pool [x, z, radius without lily pads]: clear of the falling water and of the Fisch's round. */
export const SPLASH = [60.87, -47.47, .95];
SOLIDS.push(...Array.from({length: 13}, (_, i) => { const a = .2 + .92 + i / 12 * (Math.PI * 2 - 1.84); return [-99.6 + Math.sin(a) * 1.65, 70.4 + Math.cos(a) * 1.65, .42]; }));   // round the hut of branches, open to the south (secrets/hut.js)
/* What Biber felled for his dam: gnawed stumps [x, z, radius] and trunks lying beside some of them
   [x, z, radius, yaw, length] (colliders; built with the pond site). Each trunk lies against its own stump and
   points towards the pond. The pieces stand at least 4 m apart, south-west of his place and off the trails, so
   every gap that looks open is open on the 1 m path grid and Fuchs walks through the clearing, not around it
   (`node --test tests/beaver-clearing.test.cjs`). */
export const STUMPS = [[14.6, -20.8, .3], [20.4, -24.8, .26], [13.2, -28.2, .28], [22.6, -30.2, .24], [17.2, -31.6, .22], [29.6, -25.2, .26]];
export const FELLED = [[16.7, -20.6, .2, 1.62, 3], [15, -28, .16, 1.5, 2.4], [22.4, -24.7, .18, 1.75, 2.6]];
/* His stack of cut poles [x, z, yaw], solid like the rest. */
export const POLES = [22.8, -20.6, .4];

/* The badger's sett: the mound's centre and the way its main entrance faces [x, z, yaw]. Its bank is part of the ground
   (terrain.js `sett`); its heaps lie on the dug earth in front, [forward, across] from the centre (sett.js). */
export const SETT = [-53.4, -58.3, .35];
export const SETT_HEAPS = {hay: [2.3, 2.35], spoil: [3.15, -1.6]};
{ const at = ([f, s]) => [SETT[0] + Math.sin(SETT[2]) * f + Math.cos(SETT[2]) * s, SETT[1] + Math.cos(SETT[2]) * f - Math.sin(SETT[2]) * s];
  SOLIDS.push([...at(SETT_HEAPS.hay), .45], [...at(SETT_HEAPS.spoil), .6]); }   // Fuchs walks round the heaps, not through them

/* Small things to discover beside the paths (built by wonders.js): kind, place, turn, and how near Fuchs must be. */
export const WONDERS = [
  {id: 'wonder-0', kind: 'ring', x: -9, z: -31, yaw: 0, r: 24},
  {id: 'wonder-1', kind: 'log', x: 52, z: 12.5, yaw: 0.5, r: 24, opening: .15},
  {id: 'wonder-2', kind: 'stones', x: -70, z: 22, yaw: 0, r: 24},
  {id: 'wonder-3', kind: 'apple', x: -17, z: 10, yaw: 0, r: 24},
  {id: 'wonder-4', kind: 'berries', x: -22, z: 31.5, yaw: 0.3, r: 24, berry: 'red'},
  {id: 'wonder-5', kind: 'berries', x: -34, z: 36, yaw: 1.2, r: 24, berry: 'blue'},
  {id: 'wonder-6', kind: 'berries', x: 38, z: 29, yaw: 2, r: 24, berry: 'red'},
  {id: 'wonder-7', kind: 'well', x: 6.2, z: 9.5, yaw: .5, r: 24},
  {id: 'wonder-8', kind: 'lanterns', x: 1, z: 2, r: 30, posts: [[5, -1.4, 1.9], [-5, 1.8, -1.2], [3.6, 6, 2.9]]},
  {id: 'wonder-9', kind: 'table', x: 27, z: 17.5, r: 24},
  {id: 'wonder-10', kind: 'picnic', x: -8, z: 41.5, yaw: .25, r: 26, fire: [-4.6, 42.3]},
  {id: 'wonder-11', kind: 'sign', x: 31.4, z: 12, r: 22, arms: [-.35, 2.5, .95]},
  {id: 'wonder-12', kind: 'sign', x: -30.5, z: 12.3, r: 22, arms: [3.0, -.3, 2.1]},
  {id: 'wonder-16', kind: 'summit', x: 80, z: -95, r: 34, snowman: [84.6, -91.6]},
  {id: 'wonder-13', kind: 'fairyhouse', x: -12.5, z: -33.5, yaw: -.5, r: 24},
  {id: 'wonder-14', kind: 'apple', x: 2.5, z: 30.5, r: 24},
  {id: 'wonder-15', kind: 'apple', x: 41, z: 22, r: 24},
  {id: 'wonder-17', kind: 'highseat', x: -82.4, z: 4.6, r: 40, box: [-1.75, 0], floor: 3.05},   // the Hochsitz at the edge of the meadow, south of the Reh; its box [across, along] from the tree and how high its floor is
];

/* Landmark sites: objects built when Fuchs comes near (centre and radius decide when). */
export const SITES = [
  {id: 'home', x: 0, z: -6, r: 16},
  {id: 'falls', x: 64, z: -56, r: 26},
  {id: 'pond', x: 33, z: -15, r: 20},
  {id: 'swamp', x: -19, z: 76, r: 26},
  {id: 'meadow', x: -72, z: -4, r: 30},
  {id: 'sett', x: -52, z: -56, r: 26},
  {id: 'cave', x: 95, z: -66, r: 34},
  {id: 'mountain', x: 80, z: -98, r: 62},
  {id: 'front', x: 85, z: -67, r: 48},   // the cliffs of the Rock, no named area of its own
  {id: 'crossings', x: 10, z: 30, r: 60},
  {id: 'friends', x: 0, z: 0, r: 200},
  ...WONDERS,
];
