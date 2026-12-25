/* Where everything stands in the dwarfs' lantern works behind the round window of the toadstool house (metres from the
   middle of the sill; x to the right, z towards Fuchs). Read by the desk tool that builds the hall and its light
   (tools/factory/) and by the game, which moves the machines and the dwarfs (works.js). */
import {fbm, sstep} from '../../noise.js';
export const F = -2.2;                                         // the floor
export const HALL = {x: 0, z: -7.4, rx: 5.5, rz: 5.3, top: 4.3};      // its middle, half widths and the height of the wall
export const WHEEL = {x: -3.45, y: F + 1.72, z: -9.0, r: 1.55, wide: .52, blades: 16};
/** Toothed wheels, each driven by the one before: middle, radius, teeth, thickness, z. The first sits on the water wheel's axle. */
const mesh = (a, r, n, turn) => ({x: a.x + Math.cos(turn) * (a.r + r), y: a.y + Math.sin(turn) * (a.r + r), z: a.z, r, n, turn});
const A = {x: WHEEL.x, y: WHEEL.y, z: -8.3, r: .6, n: 24, turn: 0}, B = mesh(A, .9, 36, .62), G = mesh(B, .35, 14, .2);
export const GEARS = [A, B, G];
export const SHAFT = {y: F + 4.35, z: -9.3, from: -1.15, to: 4.3};    // the long shaft under the beams
export const FURNACE = {x: .8, z: -11, r: 1.2, mouth: F + 1.72, front: -9.86};
export const LADLE = {x: .8, y: F + 1.12, z: -9.0, r: .3};
export const TABLE = {x: .8, y: F + .5, z: -7.95, r: .86, moulds: 8};
export const HAMMERS = [{x: 2.72, phase: 0}, {x: 3.62, phase: .5}].map(h => ({...h, y: F + .92, z: -8.75, head: 1.02, tail: .62, anvil: F + .46}));
export const CAM = {y: F + 1.2, z: -9.42, from: 2.3, to: 4.15};
export const BELLOWS = {x: 3.12, y: F, z: -10.07, r: .42, h: .75};
export const DECK = {x: -2.25, y: F + .42, z: -5.55, r: 1.2};          // where glass is blown
export const KILN = {x: -2.95, z: -6.05, y: F + .42, port: F + 1.1, yaw: .95};
export const BENCH = {x: 1.92, y: -1.02, z: -3.35, w: 1.9, d: 1.5};    // the platform close to the window, on the right
export const LEFT = {y: .28, a: [-3.7, -3.0], r: .8}, RIGHT = {y: .95, a: [-1.02, .12], r: .78};   // the galleries: from where to where round the wall, how far in
export const RAIL = [[6, -6.5], [5.3, -6.34], [4.2, -6.12], [2.6, -6.05], [1, -5.9], [-.3, -6.28], [-1.0, -7.2], [-1.02, -8.5]];
export const HOPPER = {x: -1.02, y: F, z: -9.3};
/** The bucket lift: an endless belt over two wheels, `r` from their middle; the belt that drives it runs beside it. */
export const LIFT = {x: -.84, z: -10.1, top: F + 3.0, foot: F + .56, r: .17, drive: .3, pulley: .3, by: .12};
/** The heap from which the fire is fed: a stone box as high as the steps on which the stoker stands. */
export const COAL = {x: -.3, y: F + .6, z: -8.9};
export const TUB = {x: 3.86, y: F + .28, z: -6.97};
/** The stand on which castings cool, and the empty place on it. */
export const STAND = {x: -.03, z: -6.97, yaw: .1, free: [-.24, F + .517, -7.07]};
/** The two ways out at the foot of the wall: where the rails come in, and the one on the left. Angle, half the width. */
export const GATES = [[.2, .52], [-3.45, .5]];
/** The way of the two with the pipe: in at the left, round the glassblowers' floor, across, past the foot of the bench stairs, out along the rails. */
export const PIPE = [[-6.1, -5.95], [-5.2, -5.82], [-4.45, -5.5], [-3.85, -4.85], [-3.2, -4.15], [-2.25, -3.85], [-1.45, -4.05], [-.75, -4.72], [.1, -5.08], [1.1, -5.2], [2.3, -5.24], [3.3, -5.4], [4.2, -5.9], [5.0, -6.24], [6.1, -6.5]];
/** The endless chain on which the lanterns ride: from the bench past the window, along the left wall, out through a hatch at the back, and empty in again on the right. */
export const CHAIN = [[1.95, -.178, -3.35], [1.5, -.17, -3.14], [1.24, .2, -2.8], [1.05, 1.0, -2.45], [.7, 1.8, -2.25], [0, 2.28, -2.3], [-1.2, 2.4, -2.9], [-2.5, 2.3, -4.2], [-3.4, 2.35, -6.2], [-3.6, 2.45, -8.4], [-2.9, 2.6, -10.4], [-1.95, 2.7, -11.9], [-1.4, 2.7, -13.6], [.8, 2.7, -14.6], [3, 2.6, -13.4], [3.35, 2.55, -11.5], [3.85, 2.4, -9.2], [3.95, 2.1, -6.8], [3.55, 1.3, -5.1], [2.95, .3, -4.1], [2.45, -.12, -3.5]];
export const HOOKS = 24;
/** Where the lamplighter and the one who puts the lanterns together stand. */
export const LIGHTER = [1.27, BENCH.y + .16, -3.62], FITTER = [2.14, BENCH.y + .16, -3.785];
export const SKY = {x: -.9, y: 5.75, z: -8.4, r: .95};                 // the opening in the cap, through which the day falls
/** The little steel block on which roofs of lanterns are beaten into shape. */
export const BLOCK = [2.21, BENCH.y + .4375, -3.43];
/** What waits within his reach: the frames in their crate, the roofs and the glasses on the bench. */
export const READY = {cage: [2.66, BENCH.y + .3, -3.68], roof: [2.43, BENCH.y + .4375, -3.42], glass: [1.73, BENCH.y + .4375, -3.45]};
/** A place on the wall or in from it: angle (−π/2: straight ahead), share of the radius, height. */
export const on = (a, q = 1, y = 0) => [HALL.x + Math.cos(a) * HALL.rx * q, y, HALL.z + Math.sin(a) * HALL.rz * q];
/** Yaw of something on the wall at angle a, looking into the hall. */
export const inward = a => Math.atan2(-Math.cos(a) * HALL.rx, -Math.sin(a) * HALL.rz);
/** How high the ground is there: trodden earth, flagstones round the furnace, the ring round the table. */
export const ground = (x, z) => { const q = Math.hypot((x - HALL.x) / HALL.rx, (z - HALL.z) / HALL.rz), way = Math.min(...RAIL.slice(0, 3).concat(PIPE.slice(0, 3)).map(([a, b]) => Math.hypot(x - a, z - b))); let y = (fbm(x * 1.4 + 5, z * 1.4) - .5) * .09 * (1 - sstep(.75, .3, way)) + .3 * sstep(.86, 1.08, q) * sstep(.45, .95, way); if (Math.hypot((x - .8) / 2, (z + 9.1) / 2.1) < .97) y = Math.max(y, .06); if (Math.hypot((x - TABLE.x) / TABLE.r, (z - TABLE.z) / TABLE.r / .9) < 1.55) y = Math.max(y, .068); return F + y; };
/** Where feet stand: on the ground, or on the sleepers between the rails. */
export const foot = (x, z) => { for (let i = 1; i < RAIL.length; i++) { const [a, b] = RAIL[i - 1], [c, d] = RAIL[i], l = (c - a) ** 2 + (d - b) ** 2, u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)); if (Math.hypot(x - a - u * (c - a), z - b - u * (d - b)) < .3) return Math.max(F + .07, ground(x, z)); } return ground(x, z); };
/** Lanterns that hang still: [x, y, z]. */
export const LAMPS = [[-1.05, F + 1.75, -5.2], [-4.35, F + 2.0, -6.5], [2.85, .62, -3.75], [4.35, F + 2.0, -7.1], [-2.0, F + 1.95, -7.6], [3.2, F + 3.95, -8.2], [1.72, F + 1.95, -7.0], [-3.3, 1.5, -10.7], [3.6, 2.05, -10.3]];
/** The air of the hall in which light is known: from, to, how many points. */
export const AIR = {from: [-5.6, F - .1, -12.9], to: [5.6, 4.5, -1.6], n: [28, 18, 28]};
