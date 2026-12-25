/* What lies around and behind the single sounds of the forest: wide recordings that run on without a seam (the wood at
   dawn and by day, wind in leaves and in needles, reeds, crickets, brook, the cave), and the space the sounds stand in.

   - The recordings (assets/audio/beds) are fetched when Fuchs first comes near what they belong to, and let go again
     after a while: each takes about 8 MB while it can be heard.
   - The space is measured, not computed: how a real wood, a real mine and a real gorge answer a short sound
     (beds/spaces.mp3, two seconds each). The further off a sound is, the more of it comes from the space.
   - It is meant to be a calm walk: everything moves slowly, the sharp heights are taken back, and the wind goes with the
     wind one sees in the leaves (forest3d.js, `sound.wind`).
   Who recorded what: the audio-credits-content template in index.html. */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const EDGE = .05, SPARE = .1, REST = 50;   // seconds: where a loop begins in its file, what the file has too much at each end, and how long a silent one is kept
/** How loud each recording is at its fullest (they are all cut to the same loudness). */
const FULL = {dawn: .25, day: .16, canopy: .26, needles: .31, meadow: .15, crickets: .27, reeds: .34, swamp: .26, frogs: .13, stream: .5, torrent: 1.35, cave: .18, drops: .2, rainmeadow: .42};

/** How much open sky there is over the grass: the rain falls on the meadow there, not on leaves. */
export const open = env => clamp(Math.max(env.meadow || 0, .6 * (env.swamp || 0)) * (1 - .8 * (env.trees || 0)) * (1 - (env.snow || 0)));
/** What can be heard where Fuchs stands: {name: 0…1}. `wind`: 0…1, the gusts one sees. */
export function around(env, wind = .3) {
  const on = k => clamp(env[k] || 0), out = 1 - on('cave'), day = 1 - on('dusk'), dry = 1 - .85 * on('rain'), snow = on('snow'), leafy = on('trees') * (1 - on('spruce') * .75), firs = Math.max(on('spruce') * on('trees'), snow * 1.9, on('rock') * .5),
    morning = 1 - sstep(.05, .5, env.tod ?? .45), blow = .3 + .7 * wind, wood = Math.max(on('trees'), on('swamp') * .6, .12 * on('meadow')) * (1 - snow), birds = wood * (1 - .75 * on('spruce')) * (1 - .6 * on('falls')) * (1 - .5 * on('rock')), indoors = env.indoors ? .55 : 1, near = env.brook || 0;
  return {
    dawn: .9 * birds * day * dry * out * (.25 + .75 * morning) * indoors, day: .55 * birds * day * dry * out * (1 - .6 * morning) * indoors,
    canopy: Math.max(leafy, on('meadow')) * blow * out * (.75 + .5 * on('rain')) * (1 - .35 * on('dusk')) * indoors, needles: firs * blow * out * indoors * (1 + .5 * on('spruce')),
    meadow: env.indoors ? 0 : on('meadow') * (1 - .85 * on('dusk')) * dry * out * (1 - snow), crickets: Math.max(on('meadow'), on('swamp') * .5, on('trees') * .4) * Math.max(sstep(.45, 1, env.dusk || 0), .3 * on('meadow')) * dry * out * (1 - snow) * (env.indoors ? .4 : 1),
    reeds: env.indoors ? 0 : on('swamp') * blow * out, swamp: env.indoors ? 0 : on('swamp') * (1 - .5 * on('rain')) * out, frogs: env.indoors ? 0 : on('swamp') * (.35 + .65 * sstep(.1, .5, env.dusk || 0)) * out,
    stream: env.indoors ? 0 : clamp(near ** 1.8) * (1 - .6 * on('falls')) * out, torrent: env.indoors ? 0 : (env.falls || 0) ** 1.7 * out,
    rainmeadow: env.indoors ? 0 : on('rain') * open(env) * out, cave: env.indoors ? 0 : sstep(.3, 1, env.cave || 0), drops: env.indoors ? 0 : on('fresh') * (1 - on('rain')) * on('trees') * out,
  };
}
/** How much the wood, the cave and the gorge answer. */
export const spaceAt = env => { const c = env.cave || 0; return {wood: env.indoors ? 0 : (1 - c) * (.35 + .65 * (env.trees || 0)) * (1 - .8 * (env.snow || 0)), cave: env.indoors ? 0 : c, gorge: env.indoors ? 0 : (1 - c) * sstep(.25, .9, Math.max(env.rock || 0, (env.falls || 0) * .5))}; };

/** `bus`: where the wood goes in; `read(name)`: fetches a file, `null` when there is none. */
export function createSurround(ctx, {bus, read}) {
  const beds = {}, spaces = {}, level = (v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g; }; let dead = false, ready = false;
  // one soft tone for all of it: a little less of the highest, so that it stays warm on small loudspeakers
  const warm = ctx.createBiquadFilter(), step = level(1); warm.type = 'highshelf'; warm.frequency.value = 5200; warm.gain.value = -4; warm.connect(step); step.connect(bus);
  const send = level(1), decode = async (data, rate) => { const Quiet = window.OfflineAudioContext || window.webkitOfflineAudioContext;   // decoded at 32 kHz it takes a third less memory
    try { return await new Quiet(2, 1, rate).decodeAudioData(data.slice(0)); } catch { return ctx.decodeAudioData(data); } };
  read('spaces').then(d => decode(d, ctx.sampleRate)).then(all => { if (dead) return;
    ['wood', 'cave', 'gorge'].forEach((name, k) => { const from = Math.round((2 * k + .08) * all.sampleRate), long = Math.round([1.4, 2.0, 1.7][k] * all.sampleRate), b = ctx.createBuffer(2, long, all.sampleRate); for (const c of [0, 1]) b.copyToChannel(all.getChannelData(Math.min(c, all.numberOfChannels - 1)).subarray(from, from + long), c);
      const room = ctx.createConvolver(), out = level(0); room.normalize = true; room.buffer = b; room.connect(out); out.connect(bus); spaces[name] = {room, out, on: false, since: -9}; }); ready = true; }).catch(() => { /* without it the sounds stand in the open */ });
  function bed(name) { if (beds[name]) return beds[name]; const b = beds[name] = {gain: level(0), pan: ctx.createStereoPanner?.() || level(1), want: 0, last: ctx.currentTime, source: null, busy: true, tried: ctx.currentTime};
    b.gain.connect(b.pan); b.pan.connect(warm);
    read(name).then(d => decode(d, 32000)).then(buffer => { b.busy = false; if (dead || beds[name] !== b) return; const s = b.source = ctx.createBufferSource(), long = buffer.duration - 2 * SPARE; s.buffer = buffer; s.loop = true; s.loopStart = EDGE; s.loopEnd = EDGE + Math.max(1, Math.round(long * 2) / 2); s.connect(b.gain); s.start(0, EDGE + Math.random() * long * .9); b.gain.gain.setTargetAtTime(b.want, ctx.currentTime, 1.1); }).catch(() => { b.busy = false; b.lost = true; });
    return b; }
  function drop(name) { const b = beds[name]; try { b.source?.stop(); } catch { /* never started */ } b.source?.disconnect(); b.gain.disconnect(); b.pan.disconnect(); delete beds[name]; }
  let slow = null, ducked = 0;
  return {
    /** Sounds that stand in the space go in here as well, by as much as they are far away. */
    send,
    /** Ten times a second. env as in soundscape.js. */
    update(env) { const now = ctx.currentTime, wind = env.wind ?? .3; if (slow === null) slow = wind; const rising = wind - slow; slow += (wind - slow) * .06;
      const want = around(env, clamp(wind));
      // the birds of the background come and go too, over minutes: never the same amount twice
      const breath = .62 + .38 * Math.sin(now / 17 + 1) * Math.sin(now / 41);
      for (const name in want) { const v = want[name] * FULL[name] * (name === 'day' ? breath : name === 'dawn' ? .5 + .5 * breath : 1), b = v > .003 ? bed(name) : beds[name]; if (!b) continue; if (v > .003) b.last = now; else if (now - b.last > REST && !b.busy) { drop(name); continue; } else if (b.lost && now - b.tried > 20) { drop(name); continue; }
        b.want = v; if (b.source) b.gain.gain.setTargetAtTime(v, now, name === 'stream' || name === 'torrent' ? .5 : 1.3); }
      if (beds.canopy?.pan.pan) beds.canopy.pan.pan.setTargetAtTime(clamp(-rising * 1.6, -.45, .45), now, 1.6);   // a gust comes from the left and leaves to the right
      if (beds.stream?.pan.pan) beds.stream.pan.pan.setTargetAtTime((env.brookPan || 0) * .6 * (1 - .5 * (env.brook || 0)), now, .4); if (beds.torrent?.pan.pan) beds.torrent.pan.pan.setTargetAtTime((env.fallsPan || 0) * .6, now, .5);
      step.gain.setTargetAtTime(now < ducked ? .72 : 1, now, now < ducked ? .12 : .9);
      if (ready) { const here = spaceAt(env); for (const name in spaces) { const s = spaces[name], v = here[name]; if (v > .02) s.since = now; const on = now - s.since < 3; if (on !== s.on) { s.on = on; if (on) send.connect(s.room); else send.disconnect(s.room); } s.out.gain.setTargetAtTime(v * {wood: .8, cave: 1.15, gorge: .8}[name], now, .4); } } },
    /** What Fuchs does comes to the front for a moment: the background steps back a little. */
    stepBack(seconds = .8) { ducked = ctx.currentTime + seconds; },
    get loaded() { return Object.keys(beds).filter(k => beds[k].source); }, get spaces() { return ready; },
    stop() { dead = true; for (const name of Object.keys(beds)) drop(name); for (const k in spaces) { spaces[k].room.disconnect(); spaces[k].out.disconnect(); } send.disconnect(); warm.disconnect(); step.disconnect(); },
  };
}
