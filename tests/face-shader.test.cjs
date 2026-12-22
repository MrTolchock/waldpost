/* The softness of painted edges (fwidth) must be worked out before a shader returns or discards: afterwards some
   phones leave it undefined, which drew a dotted line down the side of every head. */
const test = require('node:test'), assert = require('node:assert/strict'), {readFileSync} = require('node:fs'), {join} = require('node:path');
const read = f => readFileSync(join(__dirname, '../js/friends', f), 'utf8');
const between = (s, a, b) => { const i = s.indexOf(a); assert.ok(i >= 0, a); return s.slice(i, s.indexOf(b, i + a.length)).replace(/\/\/.*$/gm, ''); };

test('faces and fur take their edge softness before any return or discard', () => {
  const paint = between(read('faces.js'), 'void fcPaint(', '\n}`'), eye = between(read('faces.js'), 'vec3 fcEyeball(', '\n}`'), hair = between(read('fur.js'), 'const HAIR = `', '`;');
  assert.ok(paint.indexOf('fwidth') > 0 && paint.lastIndexOf('fwidth') < paint.indexOf('return'));
  assert.ok(hair.indexOf('fwidth') > 0 && hair.lastIndexOf('fwidth') < hair.indexOf('discard'));
  assert.ok(!eye.includes('fwidth'), 'the eyeball is drawn inside a condition: its softness comes from outside');
});
