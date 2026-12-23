/* «The answer happens» (version 13) for words and sentences: the Maus' words wake their picture up, the Dachs' questions
   and sentences come true on a little stage under the sentence. A place on that stage is counted in pictures: x from the
   middle, y above the ground, s the size; so every scene fits a phone and an iPad.
   Each tale names who waits there already (always taken from the question, so nobody gives the answer away) and what
   happens once the right picture arrives. js/screens/puzzle-stage.js moves the pictures. */
(function () {
  'use strict';
  const FK=window.FK,P=FK.puzzleScenes,all=list=>Promise.all(list),note=P.note,miss=P.miss;

  /* ---- the little stage ---- */
  const SHARP=1.4;   // pictures are drawn this much bigger than their unit, so that none grows beyond its sharp size
  function stage(S,{x,floor,w,side,head=1.25,home,silent}) {
    const spot=(at,y,s)=>({x:x+at*w,y:floor-(s/2+y)*w});
    const inPixels=({arc,hop,wave=0,buzz=0,drift=0,...rest})=>({...rest,arc:arc*w,hop:hop*w,wave:wave*w,buzz:buzz*w,drift:drift*w});
    const c={side,head,wait:S.wait,off:S.off,
      note:n=>{if(!silent)note(n);},sound:name=>{if(!silent)FK.sound[name]();},
      size:a=>a.s*SHARP,
      // Somebody new pops up. still: is simply there, for a scene that moves it itself.
      add(id,at=0,y=0,s=1,{still,...o}={}){const a=S.actor(id,{...spot(at,y,s),w:w*SHARP,s:s/SHARP,...o});a.id=id;if(!still)S.gesture(a,'pop',240);return a;},
      // Jumps and throws stay below the sentence.
      go(a,at,y,ms,{s=c.size(a),o=a.o,r=a.r,arc=0,hop=.12,...rest}={}){
        const room=Math.max(.08,head-Math.max(y,0)-s);
        return S.go(a,{...spot(at,y,s),s:s/SHARP,o,r},ms,inPixels({...rest,arc:Math.min(arc,room),hop:Math.min(hop,room)}));
      },
      put(a,at,y,s=c.size(a)){return Object.assign(a,spot(at,y,s),{s:s/SHARP});},
      do:(a,name,ms=420,o)=>S.gesture(a,name,ms,o),
      pose(a,id){a.id=id;return S.swap(a,id);},
      back(a){a.node.style.zIndex=1;return a;},
      // The tapped picture flies from its card into the scene. place: others stand in front of it.
      come(at,y=0,s=1,ms=380,{place,...how}={}){c.me=home(w*SHARP);if(place)c.back(c.me);return c.go(c.me,at,y,ms,{s,arc:.3,...how});},
      // Small things fall from the height y and vanish on the ground; leaves and snowflakes float.
      fall:(id,n,{x:at=0,wide=1,y=.6,s=.18,ms=460,each=60,floats=false,sound}={})=>all(Array.from({length:n},async(_,k)=>{
        const down=at+((k*.618+.31)%1-.5)*wide,a=c.add(id,down,y,s,{still:true,o:0});
        await c.go(a,down,0,ms,{o:1,delay:k*each,...floats?{ease:'line',drift:.09,waves:1.3}:{ease:'in'}});
        sound?.(k);await c.go(a,down,0,floats?320:120,{o:0});
      }))
    };
    return c;
  }

  /* ---- waking up: what each picture does. It starts and ends at its own place. ---- */
  // Runs out on the right and comes in again from the left.
  const lap=(pose,way={},ms=950)=>async(c,a)=>{
    const rest=a.id;if(pose)c.pose(a,pose);
    await c.go(a,c.side,0,ms*.46,{o:0,ease:'in',...way});c.put(a,-c.side,0);await c.go(a,0,0,ms*.54,{o:1,ease:'out',...way});
    if(pose)c.pose(a,rest);
  };
  const crawl=(x=.7,ms=900)=>async(c,a)=>{const f=a.flip;await c.go(a,x,0,ms*.45,{hops:3,hop:.03,ease:'line'});a.flip=-f;await c.go(a,0,0,ms*.45,{hops:3,hop:.03,ease:'line'});a.flip=f;await c.go(a,0,0,20);};
  const roll=(x=1.1)=>async(c,a)=>{c.note(6);await c.go(a,x,0,430,{roll:300,ease:'out'});c.note(4);await c.go(a,0,0,430,{roll:-300});};
  const float=async(c,a)=>{const y=up(c,a);await c.go(a,.5,y,280,{r:24,ease:'out'});await c.go(a,-.55,y*.55,320,{r:-22});await c.go(a,.3,y*.2,280,{r:14});await c.go(a,0,0,200,{r:0});c.note(5);};
  const grow=async(c,a)=>{const s=c.size(a);await c.go(a,0,0,160,{s:s*.4});c.note(5);await c.go(a,0,0,420,{s,ease:'land'});await c.do(a,'sway',380,{size:6});};
  const poke=sound=>async(c,a)=>{for(let k=0;k<3;k++)c.wait(120+k*230).then(()=>c.sound(sound));await c.do(a,'stitch',720,{size:14});};
  const act=(name,ms=520,times=1,sound)=>async(c,a)=>{sound?.(c);for(let k=0;k<times;k++)await c.do(a,name,ms);};
  const sleep=async(c,a)=>{for(let k=0;k<2;k++){c.note(3-k*2);await c.do(a,'breathe',560);}};
  // How high it can fly without touching the sentence.
  const up=(c,a)=>Math.max(.08,c.head-.05-c.size(a));
  const buzz=async(c,a)=>{await c.go(a,.9,up(c,a)*.7,340,{buzz:.1});await c.go(a,-.8,up(c,a),420,{buzz:.08});await c.go(a,0,0,320,{buzz:.06});};
  const flap=async(c,a)=>{
    const rest=a.id;let k=0,on=true;const beat=()=>{if(on)c.wait(110).then(()=>{if(on){c.pose(a,k++%2?rest:'butterfly-closed');beat();}});};beat();
    await c.go(a,.8,up(c,a)*.7,360,{wave:.06});await c.go(a,-.6,up(c,a),400,{wave:.06});await c.go(a,0,0,300);on=false;c.pose(a,rest);
  };
  const bite=(pose,times=3)=>async(c,a)=>{const rest=a.id;if(pose)c.pose(a,pose);for(let k=0;k<times;k++){c.sound('tick');await c.do(a,'bite',230);}if(pose)c.pose(a,rest);};
  const run={hops:3,hop:.2},swim={wave:.1,waves:2},fly={wave:.16,waves:1};
  const wakes={
    'hare-sit':lap('hare-run',{hops:3,hop:.34}),'hare-run':lap(null,{hops:3,hop:.34}),'dog-run':lap(null,run),'fox-run':lap(null,run),'mouse-run':lap(null,{hops:5,hop:.1}),
    'squirrel-run':lap(null,{hops:4,hop:.24}),'forest-marten':lap(null,run),'roe-run':lap(null,{hops:2,hop:.4}),'badger-walk':lap(null,{hops:5,hop:.05},1200),'hedgehog-walk':lap(null,{hops:6,hop:.05},1300),
    'bird-sit':lap('bird-fly',fly),'bird-fly':lap(null,fly),'duck-fly':lap(null,fly),'fish-swim':lap(null,swim),'duck-swim':lap(null,swim,1100),
    'frog-jump':async(c,a)=>{c.pose(a,'frog-sit');await c.do(a,'bite',160);c.pose(a,'frog-jump');c.sound('plip');await c.go(a,c.side,0,420,{o:0,arc:.5,ease:'line'});c.put(a,-c.side,0);c.sound('plip');await c.go(a,0,0,460,{o:1,arc:.5,ease:'line'});c.pose(a,'frog-sit');await c.do(a,'bite',160);c.pose(a,'frog-jump');},
    hedgehog:async(c,a)=>{c.pose(a,'hedgehog-curl');await c.go(a,1.2,0,440,{roll:360});await c.go(a,0,0,440,{roll:-360});c.pose(a,'hedgehog');await c.do(a,'hop',260);},
    beaver:bite('beaver-gnaw'),caterpillar:crawl(),ant:crawl(1),ladybird:crawl(.9),'vocab-worm':async(c,a)=>{await c.do(a,'wriggle',420);await crawl(.6,700)(c,a);},
    snail:async(c,a)=>{c.pose(a,'snail-retracted');c.note(4);await c.do(a,'wriggle',360);c.pose(a,'snail');c.note(7);await crawl(.4,560)(c,a);},
    bee:buzz,dragonfly:buzz,butterfly:flap,'forest-feather':float,'forest-leaf':float,
    'forest-apple':roll(),tomato:roll(),lemon:roll(),walnut:roll(),cherry:roll(.7),'forest-berry':roll(),tin:roll(),pear:roll(.8),
    ball:async(c,a)=>{for(let k=0;k<3;k++)c.wait(150+k*260).then(()=>c.note(8-k*2));await c.go(a,1.2,0,480,{hops:2,hop:.8,roll:240,ease:'line'});await c.go(a,0,0,400,{hops:1,hop:.5,roll:-240,ease:'line'});},
    'forest-rose':grow,'forest-flower':grow,'forest-mushroom':grow,'forest-fir':grow,'vocab-tower':grow,carrot:grow,
    cake:bite(),banana:act('sway',600),
    nest:async(c,a)=>{await c.do(a,'shake',320,{size:3});c.note(8);const chick=c.add('chick',0,.38,.5);await c.do(chick,'hop',300);c.note(10);await c.do(chick,'hop',300);await c.go(chick,0,.3,160,{o:0});},
    sun:async(c,a)=>{await c.go(a,0,-.45,160,{o:0});c.note(5);await c.go(a,0,0,520,{o:1,ease:'land'});c.note(9);await c.do(a,'glow',480);},
    cloud:async(c,a)=>{c.fall('water',5,{wide:.6,y:.2,s:.16,ms:380});await c.go(a,.7,.12,420);await c.go(a,0,0,420);},
    rain:async(c,a)=>{await all([c.do(a,'sway',620,{size:3}),c.fall('water',7,{wide:.7,y:.25,s:.16,ms:380,sound:k=>c.note(9-k%4*2)})]);},
    magnifier:async(c,a)=>{await c.go(a,-.7,-.75,300);await c.go(a,.7,-.75,420);await c.go(a,0,0,300);},
    camera:async(c,a)=>{c.sound('click');await c.do(a,'bite',160);c.sound('twinkle');await c.do(a,'pop',240);},
    needle:poke('tick'),fork:poke('tick'),spade:poke('pop'),
    bell:async(c,a)=>{[12,12,9].forEach((n,k)=>c.wait(k*230).then(()=>c.note(n)));await c.do(a,'ring',760);},
    book:act('turn',620,1,c=>c.sound('page')),hat:async(c,a)=>{await c.go(a,.1,up(c,a),260,{r:-22,ease:'out'});await c.wait(120);await c.go(a,0,0,240,{r:0});c.note(6);},
    trousers:act('sway',380,2),'vocab-pot':act('shake',620,1,c=>c.sound('blub')),'vocab-table':act('hop',300,2,c=>c.sound('tick')),
    'rhyme-mouth':act('bite',230,3),'vocab-head':act('nod',420,2),nose:act('nod',300,2),
    'mouse-sleep':sleep,'cat-sleep':sleep,'badger-sleep':sleep,'fox-sleep':sleep,'dog-sleep':sleep,'hedgehog-sleep':sleep,
    'cat-sit':act('nod',420),'squirrel-sit':act('hop',320,2),'frog-sit':async(c,a)=>{c.pose(a,'frog-croak');c.note(2);await c.do(a,'wriggle',520);c.pose(a,'frog-sit');},
    'roe-stand':async(c,a)=>{const guest=c.add('butterfly',-1.2,.8,.3,{still:true,o:0});await c.go(guest,.16,.86,620,{o:1,wave:.1});c.pose(guest,'butterfly-closed');c.note(9);await c.wait(320);}
  };
  // «Der Hase sitzt.» and «Der Vogel fliegt.» are about sitting and flying; as words they simply wake up.
  const sit=async(c,a)=>{await c.do(a,'hop',300);c.note(5);await c.do(a,'nod',520,{size:5});},verbs={'hare-sit':sit,'bird-sit':sit};

  /* ---- the Dachs' questions, by their right picture ---- */
  const eat=async(c,food,sizes,x,y=0)=>{for(const s of sizes){c.sound('tick');await c.go(food,x,y,150,{s:Math.max(s,.02),o:s?1:0});await c.wait(90);}};
  const tales={
    rain:[[['cloud',0,.42,.9]],async(c,cloud)=>{await c.come(0,.3,1);c.off(cloud);await c.fall('water',9,{wide:.7,y:.4,s:.17,sound:k=>c.note(10-k%5)});}],
    seedling:[[['bean',-.75,0,.45]],async(c,bean)=>{await c.come(.1,0,.35);await c.go(bean,.1,-.08,300,{s:.16,o:0,arc:.35});c.note(4);await c.go(c.me,.1,0,560,{s:1.05,ease:'land'});c.note(8);await c.do(c.me,'sway',420);}],
    snowman:[[['snowball',-1.45,0,.56],['snowball',-.95,0,.42],['snowball',-.55,0,.3]],async(c,a,b,d)=>{
      await c.go(a,.35,0,300,{roll:360});c.note(3);await c.go(b,.35,.44,260,{arc:.35,roll:360});c.note(5);await c.go(d,.35,.76,240,{arc:.35,roll:360});c.note(7);
      await c.come(.35,0,1.12);[a,b,d].forEach(c.off);await c.do(c.me,'hop',340);}],
    chick:[[['egg',0,0,.85]],async(c,egg)=>{await c.come(0,.16,.4);c.back(c.me);c.sound('tick');await c.do(egg,'ring',360,{size:14});c.sound('tick');c.off(egg);c.go(c.me,0,0,240,{s:1.05,ease:'land'});await c.wait(200);c.note(11);await c.do(c.me,'hop',260);c.note(13);await c.do(c.me,'hop',260);}],
    leaf:[[['tree',0,0,1.15]],async c=>{await c.come(.1,.62,.24);await all([c.go(c.me,.62,0,900,{r:-40,drift:.1,waves:1.5}),c.fall('maple-leaf',2,{x:-.35,wide:.9,y:.6,s:.2,ms:800,each:160,floats:true}),c.fall('oak-leaf',2,{x:.25,wide:.9,y:.65,s:.2,ms:850,each:200,floats:true})]);c.note(5);}],
    water:[[['plant',0,0,.7]],async(c,plant)=>{await c.come(0,.82,.3);c.go(c.me,0,.05,340,{s:.12,o:0,ease:'in'});await c.fall('water',5,{wide:.5,y:.8,s:.16,ms:300,each:40,sound:k=>k%2||c.sound('plip')});c.note(8);await c.go(plant,0,0,380,{s:1.1,ease:'land'});await c.do(plant,'sway',300);}],
    icicle:[[['rhyme-roof',0,.22,1.2]],async c=>{await c.come(-.47,.17,.4);c.note(12);c.add('icicle',.47,.24,.33);await c.wait(130);c.note(10);c.add('icicle',.2,.3,.29);await c.wait(160);const d=c.add('water',-.47,.08,.12);await c.go(d,-.47,0,240,{ease:'in'});c.sound('plip');}],
    cocoon:[[['butterfly',-1,.3,.6]],async(c,b)=>{await c.come(.2,0,1,380,{place:true});await c.go(b,.2,.25,380,{s:.15,o:0,wave:.08});c.note(5);await c.do(c.me,'ring',420,{size:12});c.note(9);c.put(b,.2,.25,.15);await c.go(b,1.05,.5,460,{s:.7,o:1,wave:.1});}],
    'butterfly-eggs':[[['butterfly',-1,.35,.6]],async(c,b)=>{await c.come(.15,0,1,380,{place:true});await c.go(b,.1,.42,380,{wave:.1});c.pose(b,'butterfly-closed');for(let k=0;k<3;k++){c.sound('plip');await c.do(b,'hop',170,{size:6});}c.pose(b,'butterfly');await c.go(b,1.2,.6,440,{wave:.1});}],
    sunset:[[['sun',0,.68,.46]],async(c,sun)=>{await c.come(0,0,1.15);c.back(sun);[9,7,5].forEach((n,k)=>c.wait(k*240).then(()=>note(n)));await c.go(sun,0,.3,760,{s:.4,o:0});}],
    snowflake:[[['cloud',0,.55,.8]],async c=>{await c.come(.05,.42,.34);await all([c.go(c.me,.15,0,900,{drift:.1,waves:1.5}),c.fall('snowflake',8,{wide:1.7,y:.55,s:.2,ms:620,each:50,floats:true})]);c.note(8);}],
    'vocab-worm':[[],async c=>{let was=-.95;await c.come(was,0,.6);for(const x of [-.2,.65]){await c.go(c.me,was,-.3,170,{o:0});was=x;c.put(c.me,x,-.3);c.add('vocab-sand',x,-.12,.42);c.sound('pop');await c.go(c.me,x,.1,220,{o:1});}await c.do(c.me,'wriggle',400);}],
    sunflower:[[['sun',-1.15,.6,.42]],async(c,sun)=>{await c.come(0,0,1.12);await c.go(c.me,0,0,160,{r:-13});c.note(6);c.wait(500).then(()=>c.note(9));await all([c.go(sun,1.15,.6,950,{arc:.2}),c.go(c.me,0,0,950,{r:13})]);}],
    fir:[[],async c=>{await c.come(0,0,1.2);const cone=c.add('pine-cone',.2,.62,.2);await c.do(c.me,'sway',420,{size:4});await c.go(cone,.55,0,360,{ease:'in',roll:180});c.sound('tick');await c.do(cone,'hop',220);}],
    'forest-nut':[[['oak-tree',0,0,1.2]],async c=>{await c.come(-.25,.6,.2);c.note(6);const b=c.add('forest-nut',.12,.72,.18);await c.wait(110);c.note(7);const d=c.add('forest-nut',.34,.52,.18);await c.wait(200);await all([[c.me,-.55],[b,.15],[d,.7]].map(([a,x],k)=>c.go(a,x,0,340,{delay:k*110,ease:'in'}).then(()=>{c.note(5-k);return c.do(a,'hop',220,{size:9});})));}],
    sun:[[['seedling',-.35,0,.6]],async(c,plant)=>{await c.come(.75,.62,.5);c.note(9);c.do(c.me,'glow',900);await c.go(plant,-.35,0,380,{s:.85,ease:'land'});c.pose(plant,'plant');c.note(6);await c.go(plant,-.35,0,380,{s:1.15,ease:'land'});await c.do(plant,'sway',320);}],
    apple:[[['apple-blossom',0,0,1]],async(c,b)=>{await c.do(b,'sway',260,{size:5});c.pose(b,'apple-unripe');c.note(5);c.do(b,'pop',240);await c.wait(330);await c.come(0,0,1);c.off(b);c.note(8);await c.do(c.me,'hop',340);}],
    snowdrop:[[['snowball',-.3,0,.5],['snowball',.3,0,.5]],async(c,a,b)=>{await c.come(0,0,.3);c.note(6);c.go(a,-.4,0,620,{s:.06,o:0});c.go(b,.4,0,620,{s:.06,o:0});await c.go(c.me,0,0,620,{s:1.12});c.note(9);await c.do(c.me,'sway',380);}],
    moon:[[],async c=>{await c.come(0,.2,.8,520,{arc:.5});for(const [x,y,s] of [[-.95,.62,.2],[.85,.75,.16],[.6,.25,.2],[-.6,.2,.14]]){c.add('star',x,y,s);c.sound('twinkle');await c.wait(140);}await c.do(c.me,'breathe',360);}],
    strawberry:[[['plant',0,0,1.15]],async c=>{await c.come(.36,.16,.3);c.note(5);const b=c.add('strawberry',-.36,.22,.28);await c.wait(150);c.note(7);const d=c.add('strawberry',.04,.06,.3);await c.wait(180);c.note(9);await all([c.me,b,d].map(a=>c.do(a,'ring',420,{size:14})));}],
    'watering-can':[[['flower',.75,0,.6]],async(c,flower)=>{await c.come(-.3,.42,.8);await c.go(c.me,-.3,.42,160,{r:22});await c.fall('water',6,{x:.62,wide:.4,y:.45,s:.14,ms:280,each:40,sound:k=>k%2||c.sound('plip')});c.go(c.me,-.3,.42,200,{r:0});c.note(8);await c.go(flower,.75,0,380,{s:1.05,ease:'land'});await c.do(flower,'sway',260);}],
    tree:[[['acorn',0,0,.4]],async(c,a)=>{await c.go(a,0,0,200,{s:.7});c.pose(a,'oak-seedling');c.note(4);await c.go(a,0,0,300,{s:.9});c.pose(a,'oak-sapling');c.note(6);await c.come(0,0,1.25);c.off(a);c.note(9);await c.do(c.me,'sway',400,{size:4});}],
    pear:[[['tree',-.35,0,1.2],['empty-basket',.9,0,.62]],async(c,tree,basket)=>{await c.come(-.6,.6,.24);const b=c.add('pear',-.3,.72,.22),d=c.add('pear',-.08,.55,.22);await c.wait(160);basket.node.style.zIndex=3;await all([c.me,b,d].map((a,k)=>c.go(a,.78+k*.12,.25+k%2*.05,380,{delay:k*130,arc:.3}).then(()=>{c.note(5+k*2);return c.do(basket,'hop',200,{size:4});})));}],
    'habitat-pond':[[['fish-swim',-1.2,0,.55]],async(c,f)=>{await c.come(.2,0,1.3,380,{place:true});await c.go(f,.05,.42,420,{s:.36,arc:.3});c.sound('blub');await c.go(f,.5,.38,360,{wave:.03});f.flip=-1;await c.go(f,-.05,.4,420,{wave:.03});}],
    nest:[[['blackbird',-1.05,0,.62]],async(c,b)=>{await c.come(.25,0,1.05);await c.go(b,.25,.48,460,{arc:.4});c.note(8);await c.do(b,'wriggle',340);c.note(10);await c.do(b,'nod',340);}],
    carrot:[[['hare-sit',-.4,0,1]],async(c,h)=>{await c.come(.05,.1,.42);c.off(c.me);c.pose(h,'rabbit-eat-carrot');for(let k=0;k<4;k++){c.sound('tick');await c.do(h,'bite',200);}await c.do(h,'hop',260);}],
    egg:[[['bird-nest-empty',.2,0,1.05],['blackbird',-.75,0,.62]],async(c,n,b)=>{await c.come(.2,.36,.3);c.sound('plip');c.off(c.me);c.pose(n,'nest');await c.do(n,'hop',220,{size:4});c.note(8);await c.go(b,.2,.48,360,{arc:.35});c.note(10);await c.do(b,'wriggle',340);}],
    flower:[[['bee',-1.1,.45,.45]],async(c,bee)=>{await c.come(.15,0,1.05,380,{place:true});await c.go(bee,.18,.52,460,{buzz:.08,s:.4});c.off(bee);c.pose(c.me,'bee-on-flower');c.note(8);await c.do(c.me,'sway',420,{size:5});c.note(10);await c.do(c.me,'bite',260);}],
    caterpillar:[[['leaf',.55,0,.75]],async(c,leaf)=>{await c.come(-.6,0,.8);await c.go(c.me,-.08,0,360,{hops:3,hop:.03});c.pose(c.me,'caterpillar-eat-leaf');c.do(c.me,'nod',700,{size:4});await eat(c,leaf,[.55,.32,0],.5);await c.do(c.me,'hop',260);}],
    'beaver-lodge':[[['beaver-carry-stick',-1.2,0,.75]],async(c,b)=>{await c.come(.35,0,1.3,380,{place:true});await c.go(b,.3,.12,620,{s:.34,o:0,hops:4,hop:.05});c.note(5);await c.do(c.me,'hop',300,{size:5});c.note(8);}],
    'forest-mushroom':[[['forest-fir',-.8,0,1.15],['tree',.8,0,1.15]],async c=>{await c.come(0,0,.2);c.note(5);await c.go(c.me,0,0,320,{s:.62,ease:'land'});for(const [x,s,n] of [[-.42,.36,7],[.42,.42,9]]){const m=c.add('forest-mushroom',x,0,.1);c.note(n);await c.go(m,x,0,260,{s,ease:'land'});}}],
    'badger-sett':[[['badger-walk',-1.25,0,.7]],async(c,b)=>{await c.come(.25,0,1.4,380,{place:true});await c.go(b,-.08,.26,380,{s:.36,hops:3,hop:.04});await c.go(b,.5,.25,320,{s:.38});c.pose(b,'badger-sleep');c.note(3);await c.do(b,'breathe',560);}],
    'ant-hill':[[['ant',-1.5,0,.32],['ant',-1.1,0,.32],['ant',-.72,0,.32]],async(c,...ants)=>{await c.come(.3,0,1.25,380,{place:true});await all(ants.reverse().map(async(a,k)=>{await c.go(a,-.2,0,300,{delay:k*160,hops:3,hop:.02});await c.go(a,.3,.62,360,{s:.2,o:0,r:-40});c.note(6+k*2);}));await c.do(c.me,'hop',260,{size:5});}],
    'fox-den-entrance':[[['fox-run',-1.15,0,.8]],async(c,f)=>{await c.come(.35,0,1.3,380,{place:true});await c.go(f,.4,.14,560,{s:.36,o:0,hops:3,hop:.12});c.note(4);await c.do(c.me,'hop',280,{size:5});c.note(7);}],
    'hollow-tree':[[['owl-fly',-1.15,.55,.62]],async(c,o)=>{await c.come(.3,0,1.22,380,{place:true});await c.go(o,.32,.53,560,{s:.3,wave:.08});c.pose(o,'forest-owl');c.note(5);await c.do(o,'nod',420);c.note(3);await c.do(o,'bite',260);}],
    'red-clover':[[['roe-stand',-.45,0,1.15]],async(c,r)=>{await c.come(.3,0,.5);c.pose(r,'roe-graze');c.do(r,'nod',760,{size:4});await eat(c,c.me,[.36,.22,0],.25);c.pose(r,'roe-stand');c.note(8);await c.do(r,'hop',280);}],
    'dandelion-flower':[[['hare-sit',-.75,0,.95]],async(c,h)=>{await c.come(.35,0,.6);await c.go(h,-.12,0,340,{hops:2,hop:.16});c.do(h,'nod',760,{size:8});await eat(c,c.me,[.42,.24,0],.3);c.note(8);await c.do(h,'hop',280);}],
    'rowan-sprig':[[['blackbird',-1.05,0,.62]],async(c,b)=>{await c.come(.25,.05,1.05);await c.go(b,-.28,0,360,{hops:2,hop:.12});for(let k=0;k<3;k++){c.sound('tick');c.do(c.me,'sway',240,{size:3});await c.do(b,'nod',240,{size:16});}c.note(9);await c.do(b,'hop',260);}],
    'fish-swim':[[],async c=>{await c.come(0,.1,1.05);c.sound('blub');await wakes['fish-swim'](c,c.me);}],
    ladybird:[[],async c=>{await c.come(0,0,.9);await wakes.ladybird(c,c.me);}],
    snail:[[],async c=>{await c.come(0,0,1);await wakes.snail(c,c.me);}],
    'forest-woodpecker':[[],async c=>{await c.come(0,0,1.15);c.pose(c.me,'woodpecker-peck');for(let k=0;k<6;k++){c.sound('click');await c.do(c.me,'nod',120,{size:5});}c.pose(c.me,'forest-woodpecker');}],
    'forest-bat':[[],async c=>{await c.come(0,.1,1.15);c.note(3);await c.do(c.me,'ring',560,{size:14});c.note(5);await c.do(c.me,'ring',480,{size:8});}],
    'forest-owl':[[],async c=>{await c.come(0,0,1.1);c.pose(c.me,'owl-stretch');c.note(3);await c.do(c.me,'nod',480,{size:6});c.pose(c.me,'forest-owl');c.note(1);await c.do(c.me,'bite',300);}],
    'forest-robin':[[],async c=>{await c.come(0,0,1.05);c.pose(c.me,'robin-sing');for(const n of [11,13,12,14]){c.note(n);await c.do(c.me,'hop',190,{size:5});}c.pose(c.me,'forest-robin');}],
    'forest-marten':[[],async c=>{await c.come(0,0,1);await wakes['forest-marten'](c,c.me);}],
    bee:[[['flower',-.85,0,.8],['honey',.85,0,.72]],async(c,f,jar)=>{await c.come(-.8,.5,.42);c.do(f,'sway',420,{size:4});await c.do(c.me,'wriggle',320);await c.go(c.me,.85,.62,520,{buzz:.08});c.note(7);await c.do(jar,'hop',260);c.note(10);}],
    cow:[[['milk-jug',.9,0,.62]],async(c,jug)=>{await c.come(-.15,0,1.2);[12,12,9].forEach((n,k)=>c.wait(k*180).then(()=>c.note(n)));await c.do(c.me,'nod',560,{size:6});c.sound('blub');await c.do(jug,'hop',300);}],
    spider:[[],async c=>{await c.come(-.1,.7,.34);const web=c.add('sign-spider-web',0,0,.3,{still:true});c.back(web);[6,8,10].forEach((n,k)=>c.wait(k*170).then(()=>c.note(n)));c.go(web,0,0,560,{s:1.3});await c.go(c.me,.2,.25,300);await c.go(c.me,-.15,.3,300);await c.do(c.me,'wriggle',300);}],
    tortoise:[[],async c=>{await c.come(-.05,0,1.05);const apple=c.add('apple',-.12,1.05,.26,{still:true,o:0});await c.go(apple,-.12,.66,260,{o:1,ease:'in'});c.sound('click');c.do(c.me,'bite',220);await c.go(apple,.95,0,460,{arc:.35,roll:300});c.sound('tick');await c.do(c.me,'nod',420,{size:5});}],
    butterfly:[[['caterpillar',0,0,.9]],async(c,k)=>{await c.do(k,'wriggle',220);c.pose(k,'butterfly-chrysalis');c.note(5);c.do(k,'pop',220);await c.wait(240);await c.come(0,.1,.85,340);c.off(k);c.note(9);await flap(c,c.me);}],
    sheep:[[],async c=>{await c.come(-.15,0,1.15);c.note(5);await c.do(c.me,'wriggle',420);for(const [x,s] of [[.68,.42],[1.05,.32]]){c.add('material-wool-tuft',x,0,s);c.sound('pop');await c.wait(170);}await c.do(c.me,'nod',340,{size:5});}],
    'alpine-ibex':[[['habitat-alpine-rocks',.45,0,1.2]],async c=>{await c.come(-.85,0,.6);await c.go(c.me,.7,.44,360,{s:.5,arc:.25});c.note(6);c.sound('tick');await c.go(c.me,.33,.76,320,{s:.48,arc:.12});c.note(9);await c.do(c.me,'nod',360,{size:6});}],
    'alpine-marmot':[[],async c=>{await c.come(0,0,.95);await c.go(c.me,0,0,220,{s:1.2,ease:'land'});for(const n of [16,17,16]){c.note(n);await c.do(c.me,'bite',220);}await c.do(c.me,'nod',320,{size:5});}],
    'wild-boar':[[],async c=>{await c.come(-.2,0,1.15);for(let k=0;k<2;k++){c.sound('tick');await c.do(c.me,'nod',240,{size:9});}const m=c.add('porcini',.72,0,.1,{still:true});c.sound('pop');await c.go(m,.72,0,280,{s:.42,ease:'land'});c.note(8);await c.do(c.me,'hop',260,{size:6});}],
    heron:[[['habitat-pond',0,0,1.4]],async c=>{await c.come(-.12,.24,1);const f=c.add('fish-swim',-.45,.24,.26,{still:true,o:0});c.sound('blub');await c.go(f,.48,.24,900,{o:1,wave:.02,ease:'line'});c.note(5);await c.do(c.me,'nod',380,{size:5});}],
    otter:[[['fish-swim',.35,0,.5]],async(c,f)=>{await c.come(-.6,0,.95);c.pose(c.me,'otter-swim');c.sound('blub');c.go(f,c.side,0,420,{o:0,wave:.06});await c.go(c.me,c.side,0,520,{o:0,wave:.05,ease:'in'});c.put(f,-c.side,0);c.put(c.me,-c.side,0);c.go(f,.55,0,480,{o:1,wave:.06,ease:'out'});await c.go(c.me,-.3,0,560,{o:1,wave:.05,ease:'out'});c.note(8);}],
    dragonfly:[[],async c=>{await c.come(0,.1,.85);await buzz(c,c.me);}],
    stork:[[],async c=>{await c.come(-.5,0,1.2);for(let k=0;k<4;k++)c.wait(k*210).then(()=>c.sound('tick'));await c.go(c.me,.5,0,880,{hops:4,hop:.09,ease:'line'});await c.do(c.me,'nod',340,{size:6});}],
    beaver:[[],async c=>{await c.come(-.85,0,.95);c.pose(c.me,'beaver-carry-stick');await c.go(c.me,-.05,0,480,{hops:3,hop:.05});for(const [x,y,r] of [[.7,0,0],[.95,0,50],[.82,.22,-30]]){c.add('forest-branch',x,y,.4,{r});c.sound('click');await c.wait(140);}await c.do(c.me,'hop',260);}]
  };

  /* ---- the Dachs reads one word wrong: first what he read, then what is true. By the right word. ---- */
  const no=async(c,a)=>{c.sound('nope');await c.do(a,'shake',420,{size:7});},nibble=async(c,a,food,n=3)=>{for(let k=0;k<n;k++){c.sound('tick');c.do(food,'shake',200,{size:3});await c.do(a,'bite',230);}};
  const stories={
    Teich:[async(c,fish,pond)=>{
      c.go(pond,.9,0,200,{o:0});const tree=c.back(c.add('tree',.2,0,1.2));await c.go(fish,-.05,.55,420,{s:.6,arc:.2});c.sound('blub');await c.go(fish,.45,.58,340,{wave:.04});fish.flip=-1;await c.go(fish,-.05,.5,340,{wave:.04});
      c.do(tree,'sway',420,{size:5});await c.go(fish,-.5,0,300,{ease:'in',r:-50});c.sound('nope');await c.do(fish,'hop',240);
    },async(c,fish,pond)=>{c.back(pond);c.go(pond,.2,0,300,{s:1.3});await c.go(fish,.05,.42,460,{s:.36,arc:.3});c.sound('blub');await c.go(fish,.5,.38,380,{wave:.03});fish.flip=-1;await c.go(fish,-.05,.4,420,{wave:.03});}],
    Nest:[async(c,bird,nest)=>{
      c.go(nest,.9,0,200,{o:0});const pot=c.add('vocab-pot',.3,0,.85);await c.go(bird,.3,.62,420,{s:.5,arc:.2});for(let k=0;k<2;k++){c.sound('blub');c.do(bird,'hop',300);await c.do(pot,'shake',320,{size:4});}
      c.sound('nope');await c.go(bird,-.75,0,360,{s:.6,arc:.3});
    },async(c,bird,nest)=>{c.go(nest,.25,0,260,{s:1.05});await c.go(bird,.25,.48,480,{s:.6,arc:.4});c.note(8);await c.do(bird,'wriggle',340);c.note(10);await c.do(bird,'nod',340);}],
    frisst:[async(c,a)=>{c.pose(a,'squirrel-sit');const book=c.add('book',.6,0,.8),nut=c.add('forest-nut',.6,.3,.34);await c.go(a,-.25,0,260,{s:.95});for(let k=0;k<2;k++){c.sound('page');c.do(nut,'hop',300,{size:8});await c.do(a,'nod',420,{size:6});}await no(c,a);},
      async(c,a)=>{await c.go(a,0,0,240,{s:1.1});for(let k=0;k<4;k++){c.sound('tick');await c.do(a,'bite',210);}c.note(9);await c.do(a,'hop',300);}],
    'schläft':[async(c,a)=>{c.pose(a,'fox-run');await c.go(a,c.side,0,420,{o:0,hops:3,hop:.14,ease:'in'});c.put(a,-c.side,0);await c.go(a,-.1,0,460,{o:1,hops:3,hop:.14,ease:'out'});c.sound('nope');c.pose(a,'fox-sleep');await c.do(a,'breathe',420);},
      async(c,a)=>{c.go(a,-.15,0,300,{s:1.05});const moon=c.add('moon',.85,.2,.36,{still:true,o:0});c.go(moon,.85,.7,620,{o:1});for(const n of [5,3,1]){c.note(n);await c.do(a,'breathe',520);}}],
    Blume:[async(c,a)=>{c.go(a,0,0,160,{o:0});const cat=c.add('cat-sit',0,0,1.05),bee=c.add('bee',-1.2,.7,.34,{still:true,o:0});await c.go(bee,.12,.84,420,{o:1,buzz:.07});await c.do(cat,'nod',260,{size:6});await no(c,cat);await c.go(bee,1.4,.8,360,{o:0,buzz:.08});},
      async(c,a)=>{c.pose(a,'flower');c.go(a,0,0,260,{s:1.05});const bee=c.add('bee',-1.3,.55,.42,{still:true,o:0});await c.go(bee,.02,.55,560,{o:1,buzz:.08});c.off(bee);c.pose(a,'bee-on-flower');c.note(8);await c.do(a,'sway',420,{size:5});c.note(10);await c.do(a,'bite',260);}],
    springt:[async(c,a)=>{const bird=c.add('bird-fly',-1.3,.55,.5,{still:true,o:0});c.go(bird,1.3,.7,1050,{o:1,wave:.1,ease:'line'});await c.go(a,.55,.6,620,{s:.6,wave:.08});await c.go(a,.7,.62,300,{wave:.05});c.pose(a,'frog-sit');c.sound('nope');await c.go(a,.7,0,240,{ease:'in'});await c.do(a,'wriggle',260);},
      async(c,a)=>{c.pose(a,'frog-sit');for(const x of [-.55,.55]){await c.do(a,'bite',150);c.pose(a,'frog-jump');c.sound('plip');await c.go(a,x,0,400,{s:.9,arc:.45,ease:'line'});c.pose(a,'frog-sit');}c.note(8);await c.do(a,'wriggle',300);}],
    Stacheln:[async(c,a)=>{await c.go(a,0,0,160,{s:.95});const plumes=[];for(const [x,y,r] of [[-.36,.36,-38],[-.12,.56,-14],[.12,.56,12]]){plumes.push(c.back(c.add('forest-feather',x,y,.46,{r})));c.sound('pop');await c.wait(110);}await c.do(a,'hop',280);c.do(a,'shake',460,{size:8});c.sound('nope');await all(plumes.map((f,k)=>c.go(f,(k-1)*.95,0,620,{drift:.08,waves:1.2,r:80,o:.2,delay:k*50})));},
      async(c,a)=>{await c.go(a,0,0,160,{s:.95});await wakes.hedgehog(c,a);}],
    Raupe:[async(c,a)=>{c.go(a,0,0,160,{o:0});const cow=c.add('cow',-1.2,0,1.15,{still:true,o:0}),leaf=c.add('leaf',.62,0,.5);await c.go(cow,-.2,0,420,{o:1,hops:2,hop:.05});[12,9].forEach((n,k)=>c.wait(k*200).then(()=>c.note(n)));c.do(cow,'nod',560,{size:7});await eat(c,leaf,[.32,.18,0],.55);await no(c,cow);},
      async(c,a)=>{const leaf=c.add('leaf',.55,0,.7);c.pose(a,'caterpillar');await c.go(a,-.08,0,300,{s:.85,hops:2,hop:.03});c.do(a,'nod',620,{size:4});await eat(c,leaf,[.5,.3,0],.45);c.note(9);await c.do(a,'hop',280);}],
    Schnecke:[async(c,a)=>{c.go(a,0,0,160,{o:0});const cat=c.add('cat-sit',0,0,1),house=c.add('snail-retracted',.02,.86,.4);await c.wait(200);c.sound('tick');c.do(cat,'nod',420,{size:5});await c.do(house,'ring',460,{size:9});await c.go(house,.75,0,380,{arc:.15,roll:300,ease:'in'});c.sound('tick');await no(c,cat);},
      async(c,a)=>{await c.go(a,0,0,180,{s:1.05});await wakes.snail(c,a);}],
    Ast:[async(c,a)=>{c.pose(a,'beaver');const k=c.add('cheese',.55,0,.62);await c.go(a,-.2,0,280,{s:.95});await nibble(c,a,k);await no(c,a);},
      async(c,a)=>{await c.go(a,-.1,0,200,{s:1.05});for(let k=0;k<3;k++){c.sound('tick');await c.do(a,'bite',220);}for(const [x,y,r] of [[.7,0,0],[.9,0,50]]){c.add('forest-branch',x,y,.38,{r});c.sound('click');await c.wait(130);}await c.do(a,'hop',260);}],
    Apfel:[async(c,tree,apple)=>{c.go(apple,.9,0,180,{o:0});await c.go(tree,0,0,220,{s:1.2});const fish=c.add('fish-swim',.26,.34,.52,{r:-70});c.do(tree,'sway',420,{size:4});await c.do(fish,'ring',620,{size:16});c.sound('nope');await c.go(fish,.62,0,280,{ease:'in',r:0});c.sound('blub');for(let k=0;k<2;k++)await c.do(fish,'hop',180);},
      async(c,tree,apple)=>{c.go(tree,0,0,260,{s:1.2});await c.go(apple,.24,.52,420,{s:.2,arc:.2});c.note(7);c.do(tree,'sway',420,{size:4});await c.do(apple,'ring',480,{size:18});await c.go(apple,.7,0,320,{ease:'in',s:.3,roll:160});c.note(5);await c.do(apple,'hop',240);}],
    Schnee:[async(c,a)=>{c.sound('pop');const heap=c.add('vocab-sand',0,-.08,1.25);await c.go(a,0,0,200,{s:.5,o:0});await c.do(heap,'shake',420,{size:5});c.put(a,0,0,.7);c.sound('pop');await c.go(a,-.85,0,460,{o:1,s:.9,arc:.4});await no(c,a);},
      async(c,a)=>{c.go(a,0,0,240,{s:1.1});await all([c.fall('snowflake',9,{wide:2,y:.75,s:.2,ms:620,each:50,floats:true}),c.wait(500).then(()=>{c.note(8);return c.do(a,'hop',320);}),c.wait(850).then(()=>{c.note(10);return c.do(a,'nod',320,{size:5});})]);}],
    Kuh:[async(c,cow,jug)=>{c.go(cow,-.9,0,200,{o:0});c.go(jug,.35,0,240,{s:.72});const duck=c.add('duck-swim',-.55,0,.75);await c.do(duck,'nod',300);await c.go(duck,.35,.62,420,{s:.6,arc:.15});c.sound('blub');c.do(duck,'wriggle',420);await c.do(jug,'shake',420,{size:5});await c.go(duck,-.6,0,360,{s:.75,arc:.15});await no(c,duck);},
      async(c,cow,jug)=>{c.go(jug,.8,0,240,{s:.62});await c.go(cow,-.2,0,240,{s:1.15});[12,12,9].forEach((n,k)=>c.wait(k*180).then(()=>c.note(n)));await c.do(cow,'nod',560,{size:6});c.sound('blub');await c.do(jug,'hop',300);}]
  };

  /* ---- the plays ---- */
  // Where a wrong picture finds room between those who wait there.
  const free=(who,side)=>[.5,.95,-.95,0].map(x=>Math.max(.85-side,Math.min(side-.85,x))).map(x=>[x,Math.min(9,...who.map(([,at,,s=1])=>Math.abs(at-x)-s*.35))]).reduce((a,b)=>b[1]>a[1]+.01?b:a)[0];
  const tell=tale=>async(S,{question:q,value,right,node,scene})=>{
    const text=scene.querySelector('.puzzle-read-text'),box=S.at(scene),line=S.at(text),top=box.y-box.h/2,[who,then]=tale(q)||[[]],wake=verbs[value]||wakes[value];
    // The sentence becomes the title; the rest of the frame is the stage.
    const small=Math.min(1,box.h*.3/line.h),title=line.h*small,floor=top+box.h-9,w=Math.min(118,(floor-top-title-14)/1.25);
    S.shift(text,{y:top+8+title/2-line.y,s:small},240);
    const c=stage(S,{x:box.x,floor,w,side:box.w/2/w+.4,home:size=>S.take(node.querySelector('.puzzle-picture'),{w:size})}),cast=who.map(p=>c.add(...p));
    if(right){
      if(then)await then(c,...cast);else{await c.come(0);c.note(6);await wake?.(c,c.me);}
      await S.wait(120);return;
    }
    await c.come(free(who,c.side),0,.8);
    if(!then)await wake?.(c,c.me);   // it does what it shows, and that is not what the sentence says
    miss();[text,c.me].forEach(a=>S.gesture(a,'shake',460));cast.forEach(a=>S.gesture(a,'shake',460,{size:4}));
    await S.hold(P.SEE*(then?.7:.55));await S.go(c.me,c.me.home,300,{arc:20});
  };
  // Dachs, colours: the meadow around the right flower comes up in the same colour, and a bee visits.
  const meadow=q=>[[],async c=>{
    await c.come(0,0,1.05);
    for(const [x,s,n] of [[-.62,.7,5],[.62,.7,7],[-1.15,.55,8],[1.15,.55,9]]){const f=c.add('puzzle-flower-'+q.answer,x,0,.08,{still:true});c.note(n);c.go(f,x,0,320,{s,ease:'land'});await c.wait(120);}
    await c.go(c.add('bee',-1.5,.6,.32,{still:true,o:0}),.02,.86,520,{o:1,buzz:.07});await c.do(c.me,'sway',360,{size:4});
  }];
  // Maus: the letter goes into its gap; when the word is right, its picture wakes up.
  async function vowels(S,{question:q,right,node,scene}) {
    const gap=scene.querySelector('.puzzle-letter-gap'),word=gap.parentElement,pic=scene.querySelector(':scope>.puzzle-picture'),goal=S.at(gap),from=S.at(node);
    const letter=S.actor(FK.h('b',{class:'puzzle-letter',style:{fontSize:getComputedStyle(node).fontSize},text:node.textContent}),{x:from.x,y:from.y,w:goal.h});
    await S.go(letter,{x:goal.x,y:goal.y},360,{arc:34});note(7);S.mark(gap,'is-filled',right?'is-correct':'is-missing');
    if(!right){
      miss();S.gesture(letter,'shake',460);S.gesture(word,'shake',460);await S.hold(P.SEE*.8);
      gap.classList.remove('is-filled','is-missing');await S.go(letter,{y:goal.y+goal.h*1.3,r:80,o:0},340,{ease:'in'});return;
    }
    const box=S.at(scene),p=S.at(pic),floor=p.y+p.h/2,room=floor-box.y+box.h/2-4,w=Math.max(p.w,Math.min(p.w*1.5,room/1.25)),c=stage(S,{x:p.x,floor,w,side:box.w/2/w+.4,head:room/w}),a=S.take(pic,{w:w*SHARP});
    a.id=q.picture;await c.go(a,0,0,180,{s:1});await wakes[a.id]?.(c,a);await S.wait(100);
  }
  // Dachs, one word wrong: the picture above the sentence comes alive where it stands.
  async function happen(S,{question:q,scene},which) {
    const line=S.at(scene.querySelector('.puzzle-words')),box=S.at(scene),floor=line.y-line.h/2-10,room=floor-(box.y-box.h/2)-6,w=Math.min(118,room/1.22);
    const c=stage(S,{x:box.x,floor,w,side:box.w/2/w+.4,head:room/w});
    await stories[q.answer][which](c,...[...scene.querySelectorAll('.puzzle-true>.puzzle-picture')].map((n,i)=>Object.assign(S.take(n,{w:w*SHARP}),{id:q.pictures[i]})));
  }
  const flies=(S,node,goal)=>{const from=S.at(node),a=S.actor(FK.h('b',{class:'puzzle-letter',style:{fontSize:getComputedStyle(node).fontSize},text:node.textContent}),{x:from.x,y:from.y,w:goal.h});return S.go(a,{x:goal.x,y:goal.y},400,{arc:30}).then(()=>a);};
  // She has found the wrong word: what he read happens once, then the word drops out of the sentence.
  async function mistake(S,task) {
    const p=S.at(task.node);S.mark(task.node,'is-chosen');note(7);await happen(S,task,0);
    const word=S.actor(FK.h('span',{class:'puzzle-word is-chosen',style:{fontSize:getComputedStyle(task.node).fontSize},text:task.node.textContent}),{x:p.x,y:p.y,w:p.w});
    S.hide(task.node);await S.go(word,{y:p.y+p.h*1.1,r:20,o:0},300,{ease:'in'});
  }
  async function correct(S,task) {
    const {right,node,scene}=task,gap=scene.querySelector('.puzzle-word.gap');if(!gap)return;   // a true word, tapped as the wrong one: only the common sign
    const goal=S.at(gap),word=await flies(S,node,goal);
    if(!right){miss();S.gesture(gap,'shake',460);await S.gesture(word,'shake',460);await S.go(word,{y:goal.y+goal.h,r:30,o:0},300,{ease:'in'});return;}
    note(7);S.off(word);S.write(gap.lastChild,node.textContent);S.write(task.paper.querySelector('.puzzle-says'),FK.text.word('Ja, genau!'));S.unmark(S.mark(gap,'is-correct'),'gap');await happen(S,task,1);await S.wait(100);
  }
  Object.assign(P.plays,{vowels,reading:tell(q=>tales[q.answer]),colours:tell(meadow),mistake,correct});

  // Every picture a scene brings along, found by playing it once without a stage; they load while the child still reads.
  async function pictures(q) {
    const ids=new Set(),rest=()=>Promise.resolve(),actor=(id,o={})=>{if(typeof id==='string')ids.add(id);return {node:{style:{}},s:1,o:1,r:0,flip:1,...o};};
    const S={actor,wait:rest,gesture:rest,go:(a,to)=>{Object.assign(a,to);return rest();},swap:(a,id)=>{ids.add(id);return a;},off(){}};
    const c=stage(S,{x:0,floor:0,w:1,side:3,silent:true,home:()=>Object.assign(actor(),{id:q.answer})});
    if(q.kind==='judge')return new Set(['hedgehog-walk']);
    if(q.kind==='correct'){for(const tale of stories[q.answer])await tale(c,...q.pictures.map(id=>Object.assign(actor(id),{id})));return ids;}
    if(q.kind==='vowels'){const a=actor();a.id=q.picture;await wakes[q.picture]?.(c,a);return ids;}
    const [who,then]=(q.kind==='colours'?meadow(q):tales[q.answer])||[[]],cast=who.map(p=>c.add(...p));
    if(then)await then(c,...cast);
    else for(const id of q.choices){const a=actor();a.id=id;await (verbs[id]||wakes[id])?.(c,a);}
    return ids;
  }
  // The painted sheets of these pictures, unpacked and ready to show.
  P.load=ids=>FK.pictures.preload([...new Set([...ids].map(id=>FK.visual.subjects[id]?.sheet).filter(Boolean).map(FK.visual.source))]);
  P.prepare=q=>{P.ready=['vowels','reading','colours','judge','correct'].includes(q.kind)?pictures(q).then(P.load):null;};
  Object.assign(P,{stage,wakes,verbs,tales,meadow,stories,pictures});
})();
