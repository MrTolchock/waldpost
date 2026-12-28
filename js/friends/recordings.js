/* Real recordings for single sounds: animals, water, wood, and Fuchs' paws on every kind of ground. All of them sit
   one after another in assets/audio/forest-sounds.mp3, so they are one download and one entry in the offline cache.
   TAKES says where each one is: [volume, [[start, length], …]] in seconds. Several takes of the same sound alternate.
   Until the file has loaded (or when it cannot), the made-up sound in audio.js plays instead.
   Who recorded what: the audio-credits-content template in index.html. */
export const TAKES = {
  bats: [0.13, [[0.1, 2.431]]],
  blow: [0.09, [[96.304, 1.3]]],   // as long as Fuchs blows (made from one puff, 2.681 in the file)
  splash: [0.14, [[3.355, 0.758]]],
  plop: [0.28, [[4.263, 0.823]]],
  skip: [0.19, [[5.236, 0.218]]],
  stone: [0.43, [[5.604, 0.51]]],
  pawstone: [0.14, [[6.264, 0.138], [6.552, 0.077]]],
  dig: [0.08, [[6.778, 0.801], [7.73, 0.779]]],
  pop: [0.15, [[8.658, 0.372]]],
  rustle: [0.08, [[9.181, 0.839]]],
  sniff: [0.07, [[10.17, 1.126]]],
  snow: [0.08, [[11.447, 0.715], [12.312, 0.681]]],
  crackle: [0.09, [[13.143, 3.532]]],
  drip: [0.26, [[16.825, 0.36]]],
  owl: [0.5, [[17.335, 5.893]]],
  woodpecker: [0.15, [[23.379, 0.813], [24.341, 0.781]]],
  frog: [0.28, [[25.272, 3.452]]],
  cricket: [0.07, [[28.874, 3.0]]],
  bee: [0.15, [[32.023, 2.395]]],
  gust: [0.12, [[34.569, 5.815]]],
  knock: [0.59, [[40.534, 0.352]]],
  hollow: [0.45, [[41.035, 0.347]]],
  twig: [0.08, [[41.532, 0.179]]],
  door: [0.39, [[41.861, 1.564]]],
  paper: [0.44, [[43.575, 0.571]]],
  flap: [0.44, [[44.296, 0.259]]],
  land: [0.44, [[44.705, 0.174]]],
  creak: [0.09, [[45.029, 1.199]]],
  crunch: [0.09, [[46.378, 1.085]]],
  'step-needles': [0.14, [[47.613, 0.243], [48.006, 0.215], [48.37, 0.2], [48.721, 0.176], [49.047, 0.182], [49.379, 0.227]]],
  'step-grass': [0.12, [[49.755, 0.306], [50.211, 0.303], [50.664, 0.303], [51.117, 0.281]]],
  'step-earth': [0.2, [[51.548, 0.241], [51.939, 0.243], [52.331, 0.233], [52.715, 0.239], [53.104, 0.208], [53.462, 0.231]]],
  'step-wood': [0.4, [[53.843, 0.2], [54.192, 0.207], [54.549, 0.211], [54.91, 0.218], [55.278, 0.21], [55.639, 0.211]]],
  'step-rock': [0.12, [[56.0, 0.067]]],
  'step-wet': [0.11, [[56.217, 0.142], [56.509, 0.197]]],
  'step-snow': [0.1, [[56.855, 0.291], [57.296, 0.288], [57.735, 0.275], [58.16, 0.278], [58.588, 0.273], [59.012, 0.284]]],
  'step-water': [0.26, [[59.445, 0.4], [59.995, 0.402], [60.548, 0.404], [61.101, 0.404], [61.655, 0.396], [62.201, 0.398]]],
  'step-den': [0.12, [[62.749, 0.198], [63.097, 0.181], [63.428, 0.176], [63.754, 0.189], [64.093, 0.182], [64.425, 0.211]]],
  breath: [0.05, [[64.786, 0.705], [65.641, 0.677], [66.468, 0.742]]],
  dove: [0.59, [[67.36, 11.145]]],
  // Fuchs at the well: the bucket runs down, hits the water, is wound up turn by turn; he drinks and pours the rest out
  unwind: [0.1, [[79.294, 1.9]]],
  wellsplash: [0.16, [[81.394, 2.6]]],
  windlass: [0.09, [[84.194, 0.42], [84.814, 0.42], [85.434, 0.4], [86.034, 0.4]]],
  lap: [0.09, [[86.634, 2.95]]],
  pour: [0.045, [[89.784, 1.7]]],
  cavesplash: [0.2, [[92.016, 2.95]]],
  // made to the length of what Fuchs does
  inhale: [0.12, [[95.595, 0.559]]],
  bush: [0.1, [[97.754, 1.05], [98.954, 1.193]]],
  stroke: [0.1, [[100.297, 0.497], [100.945, 0.6], [101.695, 0.58], [102.425, 0.62]]],
  shake: [0.11, [[103.195, 1.2]]],
  glide: [0.11, [[104.545, 1.7]]],
  flutter: [0.07, [[106.723, 0.486], [107.359, 0.474]]],   // a small bird flies off
  // the green woodpecker's laugh; its beak opens with every note (NOTES in world/secrets/woodpecker.js)
  // the dark spruce wood: the red stag's call (his mouth opens with it: CALL in world/secrets/stag.js), wild boar and piglets
  // the third entry: always at its own pace, because a mouth moves to it (secrets/stag.js, secrets/wallow.js)
  roar: [0.31, [[119.105, 6]], true],
  bellow: [0.23, [[125.355, 7.9]], true],
  rootle: [0.2, [[133.505, 4.1]], true],
  grunt: [0.12, [[137.855, .3], [138.405, .38], [139.035, .3], [139.585, .35], [140.185, .36]]],
  piglet: [0.07, [[140.795, .47], [141.515, .75], [142.515, .4]]],
  hum: [0.05, [[114.063, 4.5]]],   // the stag beetle's flight, as long as it lasts: nearest after 2 s, as quiet as the bee
  chirp: [0.07, [[143.503, 2.54]], true],   // the field cricket behind the meadow; its wings beat with it (CHIRPS in world/secrets/cricket.js)
  yaffle: [0.13, [[108.316, 2.48], [111.056, 2.44]]],
  beg: [0.075, [[146.431, 0.47], [147.101, 0.35], [147.651, 0.36], [148.211, 0.62], [149.031, 0.56], [149.791, 0.38], [150.371, 0.36]]],   // hungry young tits, one call of two or three notes at a time (thanks/chicks.js)
};

/** Sounds in a small file of their own, assets/audio/<name>.mp3, for a scene that is loaded later: the syllable drum (boards/drum.js). */
export const ALONE = {drum: [0.8, [[0, 1.22]]]};

export function createRecordings(ctx, read) {
  let buffer = null; const alone = {}; const last = {}, playing = new Map();
  const ready = read(ctx, 'forest-sounds').then(b => { buffer = b; }).catch(() => { /* the made-up sounds stand in */ });
  for (const name in ALONE) read(ctx, name).then(b => { alone[name] = b; }).catch(() => { /* then it stays silent */ });
  /** Plays one take of `name` at time t and returns when it ends, or 0 when there is no recording to play. `lasts`: only
      its first seconds (one stroke of several), faded out. `take`: that one and no other. */
  function play(name, out, t, {level = 1, low = .96, high = 1.04, lasts = Infinity, take = -1} = {}) {
    const entry = TAKES[name] || ALONE[name], from = ALONE[name] ? alone[name] : buffer; if (!from || !entry) return 0;
    const [volume, takes, steady] = entry; let k = Math.floor(Math.random() * takes.length); if (takes.length > 1 && k === last[name]) k = (k + 1) % takes.length; if (take >= 0) k = take; last[name] = k;
    const [start, whole] = takes[k], length = Math.min(whole, lasts), source = ctx.createBufferSource(), gain = ctx.createGain(), rate = steady ? 1 : low + (high - low) * Math.random();
    source.buffer = from; source.playbackRate.value = rate; gain.gain.value = volume * level; if (length < whole) { gain.gain.setValueAtTime(volume * level, t + length / rate * .7); gain.gain.linearRampToValueAtTime(0, t + length / rate); } source.connect(gain); gain.connect(out);
    playing.set(gain, name); source.onended = () => { playing.delete(gain); source.disconnect(); gain.disconnect(); };
    source.start(t, start, length + .06); return t + length / rate;     // the pause between two takes is longer than this
  }
  /** Fades out what is still playing of `names`: Fuchs walked off in the middle of it. */
  function hush(names) { for (const [gain, name] of playing) if (names.includes(name)) gain.gain.setTargetAtTime(0, ctx.currentTime, .08); }
  return {play, hush, ready, get loaded() { return !!buffer; }};
}
