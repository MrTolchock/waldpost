'use strict';
const test=require('node:test'),assert=require('node:assert');
const {versions,cacheName,check}=require('../tools/dev-version.cjs');
test('main is major.minor, dev continues it with a build number, and the offline cache name carries both',()=>{
  const {app,dev}=versions();
  assert.match(app,/^\d+\.\d+$/);assert.equal(dev.slice(0,2).join('.'),app,'dev 10.1.x belongs to main 10.1');
  assert.match(cacheName(app,dev.join('.')),/^farbtupf-v\d+\.\d+-d\d+\.\d+\.\d+-waldpost$/);
  assert.equal(check(),true,'sw.js cache name or file hashes are out of date: run node tools/dev-version.cjs patch (or hashes)');
});
