/* Opens the forest of tests/forest-preview.html for the tools beside this file, starts one of the little secrets and
   steps it by hand. The deed itself is the same in every run; animals that stroll about by chance may differ a little. Options shared by all of them:
     url=http://localhost:8765     where the repository is served (an older commit in a worktree on another port, to compare)
     page=/tests/forest-preview.html   any page that sets window.preview the same way (a proposal page)
     from=x,z    where Fuchs sets off          again=s   further taps, every s seconds
     bring=frog|apple   what comes up in the bucket of the well (nothing without it, never by chance)
     t=.4        the time of day, 0…1          size=1180x820   the screen (the iPad; the iPhone 13 is 390x844) */
const {chromium} = require('playwright');

function read(argv) {
  const plain = argv.filter(a => !a.includes('=')), opt = Object.fromEntries(argv.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
  return {kind: plain[0], place: +(plain[1] || 0), seconds: +(plain[2] || 30), opt};
}

async function open({kind, place, seconds, opt}, size) {
  const [width, height] = (opt.size || size).split('x').map(Number), browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), page = await browser.newPage({viewport: {width, height}});
  page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await page.addInitScript(() => { let a = 0; window.sameDice = () => { a = 1912; }; Math.random = () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });   // so that chance falls nearly the same way every time
  await page.goto(`${opt.url || 'http://localhost:8765'}${opt.page || '/tests/forest-preview.html'}?still=1&t=${opt.t || .4}#${opt.from || '58,91'}`);
  await page.waitForFunction('window.ready', null, {timeout: 120000});
  const known = await page.evaluate(async ({kind, place, seconds, opt}) => {
    const {forest: F, THREE, keys, stick} = preview, secret = F.secrets.of[kind]; if (!secret?.places[place]) return Object.keys(F.secrets.of);
    const p = secret.places[place], s = p.stand || p, [x, z] = opt.from ? opt.from.split(',').map(Number) : [s.x + 1.6, s.z + 1.6]; let time = preview.time || 100, next = +opt.again || Infinity;
    const world = (await import('/js/friends/world/index.js')).createWorld();
    const stage = window.stage = {F, THREE, secret, t: 0, walked: 0, over: null, fox: F.scene.getObjectByName('fox'), get group() { return F.scene.getObjectByName(secret.group.name) || secret.group; },
      /** What one stands on at x, z: the ground, or the water over it. */
      level(x, z) { const s = world.terrain.stillLevel?.(x, z), b = world.terrain.streamAt?.(x, z); return Math.max(world.groundY(x, z), s > -99 ? s : -Infinity, b?.stream && b.d < b.w / 2 ? b.level : -Infinity); },
      tick(dt) { time += dt; F.update(dt, time, {keys, stick}); },
      /** One step of the scene. False once it has been over for `rest` seconds, or after `seconds`. */
      step(dt, rest = .8) { stage.tick(dt); stage.t += dt; if (stage.t > next) { F.secrets.again(kind); next += +opt.again; } if (!F.fox.doing) stage.over ??= stage.t; else stage.over = null; return stage.t < seconds && (stage.over === null || stage.t < stage.over + rest); },
      /** Taps it and lets Fuchs walk there. True when the scene begins. */
      start() { sameDice(); F.teleport(x, z); for (let i = 0; i < 20 || F.fox.doing && i < 400; i++) stage.tick(1 / 40); secret.bring?.(opt.bring || 'nothing'); F.tapSecret(kind, place); while (!F.fox.doing && stage.walked < 25) { stage.tick(1 / 60); stage.walked += 1 / 60; } return !!F.fox.doing; }};
    return null;
  }, {kind, place, seconds, opt});
  if (known) { await browser.close(); console.error(`There is no "${kind}" with place ${place}. There are: ${known.join(', ')}`); process.exit(2); }
  return {page, browser};
}

module.exports = {read, open};
