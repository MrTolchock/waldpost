/* A touched word of a Rätsel shows its syllables (js/screens/puzzle-touch.js): every word that can be touched is in the list. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {environment}=require('../tools/puzzle-environment.cjs');
const {FK,execute}=environment({review:false});execute('js/friends/word-syllables.js');
const words=text=>(text||'').match(/\p{L}+/gu)||[];
test('every word of a question, a sentence or a speech bubble can be clapped',()=>{
 const missing=new Set(),look=text=>words(text).filter(w=>!FK.syllablesOf(w)).forEach(w=>missing.add(w));
 for(const game of FK.friendsLibrary.catalogue().filter(g=>g.screen==='puzzle'))for(const {question:q} of FK.puzzleCatalogue.iterations(game.id)){
  look(q.prompt);if(q.kind==='vowels')look(q.word);
  // Sentences to correct and the first syllable are answers, not words to touch.
  if(!['correct','syllable'].includes(q.kind))look(q.text);
 }
 // What the friends say and ask while the child checks them is written in the renderer.
 const screen=fs.readFileSync(path.join(__dirname,'../js/screens/puzzle.js'),'utf8');
 for(const [,text] of screen.matchAll(/\b(?:says|ask)\('([^']+)'/g))look(text);
 assert.deepEqual([...missing],[],'words without syllables in js/friends/word-syllables.js');
});
test('syllables keep the writing of the word and leave nothing out',()=>{
 for(const [word,parts] of [['Schmetterling',['Schmet','ter','ling']],['MARIENKÄFER',['MA','RI','EN','KÄ','FER']],['Igel',['I','gel']],['und',['und']]])assert.deepEqual([...FK.syllablesOf(word)],parts);
 assert.equal(FK.syllablesOf('Quatschwort'),null);
});
