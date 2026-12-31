/* Whole words with the Maus: every word has its thing, its letters and one right end only. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{setup}=require('../tools/puzzle-catalogue.cjs');
const {FK}=setup(),C=FK.puzzleCatalogue,L=FK.puzzleLevels,items=C.iterations('vowels'),read=f=>fs.readFileSync(path.join(__dirname,'../js/friends/boards',f),'utf8');
const sorted=l=>[...l].sort().join(''),lays=q=>[...q.word].filter((_,i)=>!q.given?.includes(i)).join('');
/** What is over once the word is laid. */
const over=q=>{const l=[...q.loose];for(const c of lays(q)){const i=l.indexOf(c);assert.ok(i>=0,q.word+' lacks '+c);l.splice(i,1);}return l;};
test('it stays with the Maus and is played in the forest; the missing vowels are gone',()=>{const p=C.puzzle('vowels');assert.equal(p.host,'mouse');assert.equal(p.screen,'board');assert.equal(items.length,64);assert.ok(items.every(it=>it.question.kind==='letters'));assert.equal(new Set(items.map(it=>it.id)).size,64);assert.equal(new Set(items.map(it=>it.question.word)).size,29);});
test('every word has its thing in the forest',()=>{const code=read('things.js');for(const word of new Set(items.map(it=>it.question.word)))assert.match(code,new RegExp('(^|[\\s{,])'+word+'(\\(|:)','m'),word);assert.match(read('word.js'),/w === 'Beere'/,'one berry, as the word says');});
test('the letters make the word, the syllables too, and the sentence names it',()=>{
 for(const {id,question:q} of items){assert.equal(q.answer,q.word,id);assert.equal(q.parts.join('').toLowerCase(),q.word.toLowerCase(),id);assert.ok(['ein ','eine ','die '].some(a=>q.name===a+q.word),id);assert.ok(!/ß/.test(q.word),id);
  const rest=over(q);assert.ok(q.word.length<=8&&q.loose.length<=9,id);assert.ok(rest.length<=2,id);assert.notEqual(q.loose.slice(0,lays(q).length),lays(q),id+' does not lie there ready');
  // letters that do not belong to a word never make another of our words out of it
  for(const other of new Set(items.map(it=>it.question.word)))if(other!==q.word&&(q.open||other.length===q.word.length)&&(q.given||[]).every(i=>other[i]===q.word[i])){const l=[...q.loose];assert.ok(!lays({...q,word:other}).split('').every(c=>{const i=l.indexOf(c);if(i>=0)l.splice(i,1);return i>=0;}),id+' could also be '+other);}
 }
});
test('where the length is hers to find out nothing is given and letters are over; only there is the hollow a single one',()=>{
 const open=items.filter(it=>it.question.open);assert.equal(open.length,7);for(const {id,question:q} of items){assert.equal(!!q.open,id.startsWith('vowels/laenge-'),id);if(q.open){assert.ok(!q.given,id);assert.ok(over(q).length>=1,id);assert.ok(q.word.length<8,id+' leaves room');}}
});
test('the Stufen follow the written rule, each has enough for a round without a word twice',()=>{const n={},words={};for(const it of items){const l=L.level('vowels',it).id||L.level('vowels',it);n[l]=(n[l]||0)+1;(words[l]||=new Set()).add(it.question.word);}assert.deepEqual(n,{'1.2':12,'1.3':13,'1.4':14,'2.1':14,'2.2':11});for(const [l,w] of Object.entries(words))assert.ok(w.size>=5,l);});
