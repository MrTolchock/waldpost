'use strict';
// The Steinbock on the bridge she built (js/screens/puzzle-happens.js): hooves stand still, never go through a log, one step for every field.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const window={FK:{h:()=>({})}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/screens/puzzle-happens.js'),'utf8'),{window,matchMedia:()=>({matches:false})});
const {plan}=window.FK.puzzleHappens,LEGS=['nearBack','farFront','farBack','nearFront'];
// picture, width of a field: iPad, iPhone, narrow phone
for(const [name,S,unit]of [['iPad',84,g=>Math.min(44,560/g)],['iPhone',52,g=>Math.min(44,222/g)],['narrow phone',52,g=>Math.min(44,152/g)]])test('crossing on the '+name,()=>{
 for(let fields=6;fields<=15;fields++){
  const left=100,right=left+fields*unit(fields),top=S*.55,p=plan({size:S,from:left-8-S*.35,left,right,to:right+8+S*.35,top,fields}),at='gap '+fields+', ';
  assert.equal(p.steps.length,fields);assert.ok(p.T+.6<3.6,at+'takes '+p.T);
  for(const leg of LEGS){
   const list=p.stands[leg];list.forEach((s,i)=>{assert.ok(s.b>s.a,at+leg+' stands '+i);if(i)assert.ok(s.a>list[i-1].b,at+leg+' lifts before it lands again '+i);});
   let old;
   for(let t=0;t<p.T;t+=1/120){const h=p.hoof(leg,t);
    if(old?.down&&h.down)assert.ok(Math.abs(h.x-old.x)<1e-9,at+leg+' slides at '+t.toFixed(2));
    if(h.x>left+3&&h.x<right-3)assert.ok(h.y>=top-S*.02,at+leg+' is inside a log at '+t.toFixed(2)+': '+(h.y-top).toFixed(1));
    old=h;}
  }
 }
});
