/* The commands that keep the work short: tools/check.cjs, tools/to-dev.cjs, tools/proposal/build.cjs. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {suitesFor,suites,why}=require('../tools/check.cjs'),{settle,newer,GENERATED}=require('../tools/to-dev.cjs'),{page}=require('../tools/proposal/build.cjs');
const clash=(ours,theirs)=>`before\n<<<<<<< HEAD\n${ours}=======\n${theirs}>>>>>>> origin/dev\nafter\n`;
test('the suites follow from the changed files, and an unknown file calls for all of them',()=>{
 assert.deepEqual(suitesFor(['docs/README.md','sw.js']),[]);
 assert.ok(suitesFor(['js/friends/world/big/water.js']).includes('water'));
 assert.ok(!suitesFor(['js/friends/world/big/water.js']).includes('puzzle-review'));
 assert.equal(suitesFor(['js/friends/world/big/water.js','js/screens/puzzle.js']),null);
 const known=suites();for(const f of ['js/friends/forest3d.js','js/friends/audio.js','assets/forest-friends/world-map.webp','js/friends/settings.js','js/friends/play-log.js','js/friends/puzzle-review.js'])
  for(const s of suitesFor([f]))assert.ok(s==='review'||known.includes(s),`${s} is a suite`);
});
test('a failure is told in a few short lines',()=>{
 const text=why(['ok 1 - fine','not ok 2 - tests/a.test.cjs',"  error: 'test failed'",'# Error: the brook is dry','#     at x (y.js:1)',...Array(50).fill('# Error: again '+'x'.repeat(400))].join('\n'));
 assert.match(text,/not ok 2/);assert.match(text,/the brook is dry/);assert.doesNotMatch(text,/test failed/);assert.ok(text.length<2200);
});
test('only version numbers and hashes are settled without a person',()=>{
 assert.equal(settle(clash("  FK.DEV_VERSION = '12.3.1';\n","  FK.DEV_VERSION = '12.3.2';\n")),"before\n  FK.DEV_VERSION = '12.3.2';\nafter\n");
 assert.equal(settle(clash("const CACHE = 'farbtupf-v12.3-d12.3.1-waldpost'+(DEV?'-dev':'');\n","const CACHE = 'farbtupf-v12.3-d12.3.2-waldpost'+(DEV?'-dev':'');\n")),"before\nconst CACHE = 'farbtupf-v12.3-d12.3.2-waldpost'+(DEV?'-dev':'');\nafter\n");
 assert.equal(settle(clash("  './js/a.js':'0123456789abcdef',\n","")),'before\nafter\n');
 assert.equal(settle(clash("  './js/a.js',\n","  './js/b.js',\n")),null,'a file added to the offline list is for a person');
 assert.ok(newer('12.3.10','12.3.9')&&!newer('12.3.2','12.3.2')&&!newer('12.2.9','12.3.0'));
 assert.ok(GENERATED.test('js/friends/puzzle-implementation.js')&&!GENERATED.test('js/friends/puzzle-catalogue.js'));
});
test('a proposal page takes everything from its description',()=>{
 const html=page({title:'Brook & <stone>',about:['One.'],places:[{name:'</script>',at:[1,2]}],today:false},fs.readFileSync(path.join(__dirname,'../tools/proposal/page.html'),'utf8'));
 assert.doesNotMatch(html,/\{\{/);assert.match(html,/<title>Brook &amp; &lt;stone&gt;<\/title>/);
 const plan=JSON.parse(html.match(/id="plan">(.*?)<\/script>/)[1]);assert.equal(plan.today,false);assert.equal(plan.places[0].name,'</script>');
});
test('both halves of the browser suites together are all of them',()=>{
 const {partOf}=require('../tools/check.cjs'),all=suites();
 assert.deepEqual([...partOf(all,'1/2'),...partOf(all,'2/2')].sort(),all.sort());assert.throws(()=>partOf(all,'3/2'));
});
test('a release is published only when it is prepared, continues main and was checked',()=>{
 const {kindOf,passed}=require('../tools/release.cjs'),r=(name,conclusion,status='completed')=>({name,conclusion,status});
 assert.deepEqual(kindOf({dev:[15,0,0],mainInside:true,devInside:true}).branches,['main','dev']);
 assert.deepEqual(kindOf({dev:[14,1,0],mainInside:true,devInside:false}).branches,['main'],'a release of fixes leaves dev alone');
 assert.ok(kindOf({dev:[14,0,3],mainInside:true,devInside:true}).error);assert.ok(kindOf({dev:[15,0,0],mainInside:false,devInside:true}).error);
 assert.ok(passed([r('known','success'),r('validate','success'),r('browser (a)','success'),r('remember','success')]));
 assert.ok(passed([r('known','success'),r('validate','skipped'),r('browser','skipped'),r('remember','skipped')]),'the same content passed before');
 assert.ok(!passed([r('known','success'),r('validate','success'),r('browser (a)','failure'),r('remember','skipped')]));
 assert.ok(!passed([r('known','success'),r('validate',null,'in_progress')]));assert.ok(!passed([]));
});
