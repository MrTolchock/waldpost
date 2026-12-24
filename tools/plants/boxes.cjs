/* How much of its cell each plant picture fills (BOXES in js/friends/world/big/atlas.js): the cards in the forest are cut to it.
   Run it after a cell of the atlas has been repainted; it prints what is painted there and fails if a box cuts into it:
     python3 -m http.server 8000 &
     node tools/plants/boxes.cjs */
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.FARBTUPF_BASE_URL || 'http://127.0.0.1:8000', RIM = 10;   // pixels left round the picture
(async () => {
  const browser = await chromium.launch({args: ['--no-sandbox']}), page = await browser.newPage({viewport: {width: 300, height: 200}}); page.setDefaultTimeout(180000);
  await page.goto(base + '/tests/forest-preview.html?still=1#2,14'); await page.waitForFunction(() => window.ready);
  const cells = await page.evaluate(async RIM => {
    const {ATLAS} = await import('/js/friends/world/big/atlas.js'); let image = null; window.preview.forest.scene.traverse(o => { if (o.name === 'foliage') image ??= o.material.map.image; });
    const c = document.createElement('canvas'); c.width = image.width; c.height = image.height; const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(image, 0, 0);
    return Object.entries(ATLAS).map(([name, a]) => {
      const W = Math.round(a[2] * c.width), H = Math.round(a[3] * c.height), d = g.getImageData(Math.round(a[0] * c.width), Math.round((1 - a[1] - a[3]) * c.height), W, H).data; let l = W, r = 0, t = H, b = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); }
      return {name, box: a.box || null, fits: [(l - RIM) / W, (r + RIM) / W, 1 - (b + RIM) / H, 1 - (t - RIM) / H].map(v => +Math.max(0, Math.min(1, v)).toFixed(2))};
    });
  }, RIM);
  await browser.close(); let bad = 0;
  for (const {name, box, fits} of cells) { const cut = box && (box[0] > fits[0] + .011 || box[1] < fits[1] - .011 || box[2] > fits[2] + .011 || box[3] < fits[3] - .011); if (cut) bad++; console.log(name.padEnd(13), 'painted', fits.join(' '), box ? 'box ' + box.join(' ') : 'whole cell', cut ? '← too small' : ''); }
  process.exit(bad ? 1 : 0);
})();
