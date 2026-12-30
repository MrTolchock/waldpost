/* Runs in an empty page: where two pictures differ, and the sheet with both beside each other. */
const W = 590, CELL = 10;
const load = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
async function pixels(src) { const i = await load(src), c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * i.height / i.width); const d = c.getContext('2d', {willReadFrequently: true}); d.imageSmoothingQuality = 'high'; d.drawImage(i, 0, 0, W, c.height); return d.getImageData(0, 0, W, c.height); }

/** `cells`: the squares [x, y] in which clearly more than a trace of colour changed; `part`: their share of the picture. */
async function differ(a, b) {
  const [p, q] = await Promise.all([pixels(a), pixels(b)]), cols = Math.floor(W / CELL), rows = Math.floor(p.height / CELL), cells = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let n = 0; for (let j = 0; j < CELL; j++) for (let i = 0; i < CELL; i++) { const k = ((y * CELL + j) * W + x * CELL + i) * 4; if (Math.max(Math.abs(p.data[k] - q.data[k]), Math.abs(p.data[k + 1] - q.data[k + 1]), Math.abs(p.data[k + 2] - q.data[k + 2])) > 26) n++; }
    if (n > CELL * CELL * .15) cells.push([x, y]);
  }
  return {cells, part: cells.length / (cols * rows)};
}

/** Two pairs in a row, before on the left, after on the right with the changed squares outlined. At most 1500 px wide. */
async function contact(list) {
  const each = list.length > 1 ? 2 : 1, w = Math.floor((1500 - 6 * (each * 2 + 1)) / (each * 2)), first = await load(list[0].a), h = Math.round(w * first.height / first.width), c = document.createElement('canvas'), rows = Math.ceil(list.length / each); c.width = 1500; c.height = rows * (h + 6) + 6;
  const d = c.getContext('2d'); d.fillStyle = '#222'; d.fillRect(0, 0, c.width, c.height); d.font = '14px sans-serif';
  for (const [n, s] of list.entries()) {
    const x = 6 + n % each * 2 * (w + 6), y = 6 + Math.floor(n / each) * (h + 6), k = w / W * CELL, on = new Set(s.cells.map(String)); d.drawImage(await load(s.a), x, y, w, h); d.drawImage(await load(s.b), x + w + 6, y, w, h);
    d.strokeStyle = '#ff2bd6'; d.lineWidth = 1.5; d.beginPath();
    for (const [i, j] of s.cells) { const l = x + w + 6 + i * k, t = y + j * k; if (!on.has([i, j - 1] + '')) { d.moveTo(l, t); d.lineTo(l + k, t); } if (!on.has([i, j + 1] + '')) { d.moveTo(l, t + k); d.lineTo(l + k, t + k); } if (!on.has([i - 1, j] + '')) { d.moveTo(l, t); d.lineTo(l, t + k); } if (!on.has([i + 1, j] + '')) { d.moveTo(l + k, t); d.lineTo(l + k, t + k); } }
    d.stroke(); d.fillStyle = '#000b'; d.fillRect(x, y, d.measureText(s.name).width + 12, 21); d.fillStyle = '#fff'; d.fillText(s.name, x + 6, y + 15);
  }
  return c.toDataURL('image/jpeg', .86);
}
