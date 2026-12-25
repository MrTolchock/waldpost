/* What one hears through the window of the toadstool house, where the dwarfs make lanterns (world/big/dwarf-factory.js):
   recordings only, one after another in assets/audio/dwarf-works.mp3. Three run all the time, each at its place in the
   hall (the fire, the water at the wheel, the shaft that turns); everything else sounds at the moment it happens, from
   where it happens: left or right, near or far, and the hall gives a little of it back.
   Who recorded what: the audio-credits-content template in index.html. */
export const TAKES = /*takes*/{}/*takes*/;
const LOOPS = {fire: [0, -.8, -9.4], water: [-3.6, -.5, -9], shaft: [1.2, .2, -8.6]}, EYE = [0, 1.86, 1.5];

/* The least time (s) between two of a kind, so that a busy hall does not become a din. */
const PAUSE = {hammer: .16, bellows: .9, rail: .3, tap: .2, sweep: .8, chime: .12, hello: .15};

export function createWorksSounds(ctx, out, read) {
  const all = ctx.createGain(), dry = ctx.createGain(), hall = ctx.createConvolver(), wet = ctx.createGain(); all.gain.value = 0; wet.gain.value = .3;
  dry.connect(all); hall.connect(wet); wet.connect(all); all.connect(out); hall.buffer = echo(ctx);
  let buffer = null, asked = false, beds = null, quiet = 0; const last = {}, taken = {};
  /** Where something sounds from: its side, and how much of it arrives. */
  function place([x, y, z]) { const dx = x - EYE[0], dy = y - EYE[1], dz = z - EYE[2], d = Math.hypot(dx, dy, dz); return {pan: Math.max(-.8, Math.min(.8, dx / Math.max(2.5, Math.abs(dz)) * 1.3)), near: Math.min(1.3, (7 / Math.max(3, d)) ** .8), far: Math.min(1, Math.max(0, (d - 4) / 9))}; }
  function route(at, volume) {
    const p = place(at), g = ctx.createGain(), tone = ctx.createBiquadFilter(), pan = ctx.createStereoPanner?.(), send = ctx.createGain(); g.gain.value = volume * p.near; tone.type = 'lowpass'; tone.frequency.value = 15000 - 8500 * p.far; tone.Q.value = .3; send.gain.value = .25 + .75 * p.far;
    g.connect(tone); const end = pan || tone; if (pan) { pan.pan.value = p.pan; tone.connect(pan); } end.connect(dry); end.connect(send); send.connect(hall); return {in: g, drop() { for (const n of [g, tone, pan, send]) n?.disconnect(); }};
  }
  function start() {
    beds = Object.entries(LOOPS).filter(([name]) => TAKES[name]).map(([name, at]) => { const [volume, [[from, long]]] = TAKES[name], s = ctx.createBufferSource(), way = route(at, volume); s.buffer = buffer; s.loop = true; s.loopStart = from; s.loopEnd = from + long; s.connect(way.in); s.start(0, from + Math.random() * long); return {s, way}; });
  }
  function stop() { for (const {s, way} of beds) { s.stop(); way.drop(); } beds = null; }
  function strike({type, x, y, z, level = 1}) {
    const entry = TAKES[type]; if (!buffer || !entry) return false; const now = ctx.currentTime; if (now - (last[type] ?? -9) < (PAUSE[type] || 0)) return false; last[type] = now;
    const [volume, takes] = entry; let k = Math.floor(Math.random() * takes.length); if (takes.length > 1 && k === taken[type]) k = (k + 1) % takes.length; taken[type] = k;
    const s = ctx.createBufferSource(), way = route([x, y, z], volume * level * (.8 + .3 * Math.random())); s.buffer = buffer; s.playbackRate.value = .96 + .08 * Math.random(); s.connect(way.in); s.onended = () => { s.disconnect(); way.drop(); }; s.start(now + .01, takes[k][0], takes[k][1] + .05); return true;
  }
  return {
    get playing() { return !!beds; }, get loaded() { return !!buffer; },
    /** Ten times a second: how loud the hall is (0: he is not at the window), and what has just happened in it. */
    hear(loud, events) {
      if (loud > 0 && !asked) { asked = true; read(ctx, 'dwarf-works').then(b => { buffer = b; }).catch(() => { asked = false; }); }
      all.gain.setTargetAtTime(loud, ctx.currentTime, .25); quiet = loud > 0 ? 0 : quiet + 1;
      if (loud > 0 && buffer && !beds) start(); else if (beds && quiet > 15) stop();
      for (const e of events.splice(0)) if (loud > 0) strike(e);
    },
  };
}

/* The hall: wood, bark and warm air give back a soft, short echo. */
function echo(ctx) {
  const n = Math.floor(ctx.sampleRate * .9), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { const u = i / n; low += (Math.random() * 2 - 1 - low) * (.55 - .4 * u); d[i] = i < ctx.sampleRate * .012 ? 0 : low * Math.exp(-6.5 * u); } }
  return b;
}
