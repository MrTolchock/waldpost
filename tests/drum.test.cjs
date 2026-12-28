/* The drum for syllables: every word has something to show on the swing, and room for all its beats in the log. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{setup}=require('../tools/puzzle-catalogue.cjs');
const {FK}=setup(),C=FK.puzzleCatalogue,read=f=>fs.readFileSync(path.join(__dirname,'../js/friends/boards',f),'utf8');
test('every word stands on the swing as a thing of its own, a friend, or the Blaumeise herself',()=>{
 const code=read('things.js'),made=new Set([...code.matchAll(/^ {4}([\p{L}]+)\(\) \{/gmu)].map(m=>m[1])),friends=new Set([...code.match(/FRIEND = \{(.*?)\}/)[1].matchAll(/([\p{L}]+): '/gu)].map(m=>m[1])),herself=code.match(/HERSELF = new Set\(\['(.*?)'\]\)/)[1];
 const words=C.iterations('syllable').map(it=>it.question.word);assert.equal(words.length,47);assert.equal(new Set(words).size,47);
 for(const w of words)assert.equal(Number(made.has(w))+Number(friends.has(w))+Number(w===herself),1,w);
});
test('the drum belongs to the Blaumeise, takes one beat for each syllable and shows no number cards',()=>{
 const p=C.puzzle('syllable');assert.equal(p.host,'bird');assert.equal(p.screen,'board');const room=Number(read('drum.js').match(/NUTS = (\d)/)[1]);
 for(const {id,question:q} of C.iterations('syllable')){assert.equal(q.answer,q.parts.length,id);assert.ok(q.answer>=1&&q.answer<room,id+' leaves a hollow free, so the log gives nothing away');assert.equal(q.choices,undefined);}
});
