/* «The answer happens» (version 13, owner's pick of 23 Dec 2026): what the child answers plays out in the picture, right or
   wrong, before the common feedback. Her number becomes that many places, the missing thing rolls into its gap, the
   animal does what the sentence says. The answer itself counts and is saved at the tap (js/screens/puzzle.js).
   Rules: the right answer is always the nicest one to watch; a wrong one shows what does not fit and nothing else; a
   scene lasts about one and a half seconds; every picture comes from the painted library. */
(function () {
  'use strict';
  const FK=window.FK,h=FK.h,all=list=>Promise.all(list),miss=()=>FK.sound.undo();
  // With reduced motion everything happens at once: then the first note stands for all of them.
  let last=0;const note=(i,strength=1)=>{const now=performance.now();if(FK.reduced&&now-last<200)return;last=now;FK.sound.note(Math.max(0,Math.min(17,i)),0,strength);};
  const SEE=850;   // how long a wrong answer stays to be looked at

  /* ---- numbers: Frosch, Fisch, Igel ---- */
  // Rows of five; more than ten stand on two rows of ten where the frame is wide enough.
  function rows(count,box,size,gap=4) {
    const w=box.w-16,tall=box.h-12,fit=cols=>{const lines=Math.ceil(count/cols),split=cols===10?14:0;return {cols,split,lines,cell:Math.min(size,(w-split-(cols-1)*gap)/cols,(tall-(lines-1)*gap)/lines)};};
    const five=fit(Math.min(5,count)),ten=fit(10),g=count>10&&ten.cell>five.cell?ten:five,{cols,split,lines,cell}=g;
    const left=box.x-(cols*cell+(cols-1)*gap+split)/2+cell/2,top=box.y-(lines*cell+(lines-1)*gap)/2+cell/2;
    return {cell,spot:k=>({x:left+k%cols*(cell+gap)+(k%cols>=5?split:0),y:top+Math.floor(k/cols)*(cell+gap)})};
  }
  /* Her number as numbered places. The animals take them one after the other, each with a higher note. An animal without
     a place, or a place without an animal, shows how far off the number is. */
  async function seat(S,{n,animals,spot,cell,right,move}) {
    const total=Math.max(n,animals.length),low=total>14?0:3,beat=Math.min(95,1000/total);
    const place=(k,number)=>{const p=spot(k),s=h('span',{class:'puzzle-place'},number&&h('b',{text:number}));Object.assign(s.style,{left:p.x-cell/2+'px',top:p.y-cell/2+'px',width:cell+'px',height:cell+'px',fontSize:Math.min(34,cell*.5)+'px'});S.layer.append(s);return s;};
    const seats=Array.from({length:n},(_,k)=>place(k,k+1));seats.forEach((s,k)=>S.gesture(s,'pop',180,{delay:k*8}));
    await all(animals.map(async(a,k)=>{
      await move(a,spot(k),k*beat);
      if(k<n){seats[k].classList.add('is-taken');note(low+k);S.gesture(a,'hop',240,{size:cell*.12});}
    }));
    if(right){seats.forEach((s,k)=>S.wait(k*28).then(()=>s.classList.add('is-correct')));animals.forEach((a,k)=>S.gesture(a,'hop',340,{delay:k*28,size:cell*.2}));await S.wait(150);return;}
    // Places left over, or animals without a place: both get the warm dashed line.
    miss();seats.slice(animals.length).concat(animals.slice(n).map((a,k)=>place(n+k))).forEach(s=>{s.classList.add('is-missing');S.gesture(s,'shake',460);});animals.slice(n).forEach(a=>S.gesture(a,'shake',460));
    await S.hold(SEE);
  }
  // A free cell whose picture now stands on the layer above it looks like every full one.
  const fill=(S,cell)=>S.unmark(S.mark(cell,'is-taken'),'is-empty','gap');
  const empty=cell=>{cell.classList.remove('is-taken');cell.classList.add(cell.matches('.puzzle-firefly-slot')?'is-empty':'gap');};
  // The number she tapped takes the place of the «?» in the sum.
  async function say(S,scene,node,n) {
    const sum=scene.querySelector('.puzzle-equation'),text=sum.firstChild,at=text.nodeValue.lastIndexOf('?'),range=document.createRange();
    range.setStart(text,at);range.setEnd(text,at+1);
    const goal=S.at(range),from=S.at(node),size=getComputedStyle(node).fontSize,a=S.actor(h('b',{class:'puzzle-letter',style:{fontSize:size},text:n}),{x:from.x,y:from.y,w:goal.h});
    await S.go(a,{x:goal.x,y:goal.y},340,{arc:24});S.off(a);S.write(sum,text.nodeValue.slice(0,at)+n);
  }
  // The Igel stands left of a ladybird, his nose at it. pace: 1 the first time, more when he counts again slowly.
  const low=n=>n>14?0:3,walker=(S,x,y,w)=>S.actor('hedgehog-walk',{x,y:y+w*.1,w:w*.92}),beside=(p,w)=>({x:p.x-w*.62,y:p.y+w*.1});
  async function counts(S,scene,pace) {
    const cells=[...scene.querySelectorAll('.puzzle-places>.has-bug')],at=cells.map(S.at),w=at[0].w,tags=cells.map(c=>[...c.querySelectorAll('.puzzle-tag')]),step=Math.min(330,4600/cells.length)*pace;
    tags.flat().forEach(S.hide);const igel=walker(S,at[0].x-w*1.9,at[0].y,w);let said=0;
    for(let k=0;k<cells.length;k++){
      if(!tags[k].length)continue;   // he walks past this one
      const p=at[k],row=p.y-igel.y>w*.5;
      if(row){igel.flip=-1;await S.go(igel,{x:at[k].x-w*1.1,y:beside(p,w).y},step*1.3,{hops:3,hop:4});igel.flip=1;}
      await S.go(igel,beside(p,w),row?step*.4:step*(k&&!tags[k-1].length?1.2:.7),{hops:2,hop:4});
      for(const [i,tag] of tags[k].entries()){
        if(i){await S.wait(step*.6);S.gesture(igel,'hop',240);}
        tag.style.visibility='';note(low(cells.length)+said++);S.gesture(tag,'pop',200);S.gesture(cells[k].firstElementChild,'hop',220,{size:7});await S.wait(step*.3);
      }
    }
    await S.gesture(igel,'hop',300);await S.go(igel,{x:igel.x+w*1.1,o:0},360,{hops:2,hop:5});
  }
  const plays={
    // Frosch: as many flies as she says come out of her number and look for a place.
    async fireflies(S,{value:n,right,node,scene,paper}) {
      const slots=[...scene.querySelectorAll('.puzzle-firefly-slot')],free=slots.filter(s=>s.classList.contains('is-empty')),from=S.at(node),w=S.at(slots[0]).w*.84,beat=Math.min(170,1000/Math.max(n,1));
      // One fly too many lands on the Frosch himself; he leans forward for it.
      const face=paper.querySelector('.puzzle-context>.forest-portrait'),size=S.at(face).w,frog=n>free.length?S.take(face,{w:size*1.6}):null;
      if(frog){S.go(frog,{s:1,x:frog.x+size*.28,y:frog.y+size*.32},420,{delay:free.length*beat});S.shift(face.nextElementSibling,{x:size*.62},420);}
      const head=frog&&{x:frog.x+size*.1,y:frog.y-size*.6},flies=await all(Array.from({length:n},async(_,k)=>{
        const fly=S.actor('rhyme-fly',{x:from.x,y:from.y,w,s:.2}),fits=k<free.length,goal=fits?S.at(free[k]):{x:head.x+(k-free.length)*w*.4,y:head.y};
        await S.wait(k*beat);await S.go(fly,{x:goal.x,y:goal.y,s:fits?1:.62},fits?600:820,{arc:40,buzz:14,ease:'out'});
        if(fits){fill(S,free[k]);note(4+k);S.gesture(fly,'hop',240,{size:8});}else S.gesture(frog,'nod',420);
        return fly;
      }));
      if(right){free.forEach(s=>S.mark(s,'is-correct'));slots.forEach((s,k)=>S.gesture(flies[free.indexOf(s)]||s.firstElementChild,'hop',340,{delay:k*35,size:13}));await S.wait(150);return;}
      miss();free.slice(n).forEach(s=>{S.mark(s,'is-missing');S.gesture(s,'shake',460);});await S.hold(SEE);
      free.forEach(empty);if(frog)S.go(frog,frog.home,300,{delay:250});
      await all(flies.map((fly,k)=>S.go(fly,{x:S.layer.offsetWidth+w,y:fly.y-50-k%3*18},480,{delay:k*35,buzz:12,ease:'in'})));
    },
    // Igel: bees and snails leave, the ladybirds crawl to her numbers.
    async count(S,{question:q,value:n,right,scene}) {
      const cells=[...scene.querySelectorAll('.puzzle-counter')],box=cells.map(S.at),dx=box[1].x-box[0].x,dy=box[5].y-box[0].y,looks=cells.map(c=>S.take(c.firstElementChild));
      const asked=looks.filter((_,i)=>q.bugs[i]==='ladybird'),others=looks.filter(a=>!asked.includes(a));
      others.forEach((a,k)=>S.go(a,{x:a.x+a.w*.9,y:a.y-a.w*.5,o:0},300,{delay:k*18,ease:'in'}));await S.wait(180);
      await seat(S,{n,animals:asked,right,cell:box[0].w,spot:k=>({x:box[0].x+k%5*dx,y:box[0].y+Math.floor(k/5)*dy}),move:(a,p,late)=>S.go(a,{x:p.x,y:p.y,s:.86},260+Math.hypot(p.x-a.x,p.y-a.y)*.4,{delay:late,hops:3,hop:4})});
    },
    // Fisch, adding: two shoals swim together.
    async add(S,{value:n,right,node,scene}) {
      const pond=scene.querySelector('.puzzle-addition'),box=S.at(pond),fish=[...pond.querySelectorAll('.puzzle-objects>.puzzle-picture')].map(f=>S.take(f)),g=rows(Math.max(n,fish.length),box,fish[0].w);
      S.hide(pond);const card=h('span',{class:'puzzle-pond'});Object.assign(card.style,{left:box.x-box.w/2+'px',top:box.y-box.h/2+'px',width:box.w+'px',height:box.h+'px'});S.layer.prepend(card);
      const said=say(S,scene,node,n);   // all of them set off at once and arrive one after the other
      await seat(S,{n,animals:fish,right,cell:g.cell,spot:g.spot,move:(a,p,late)=>S.go(a,{x:p.x,y:p.y,s:g.cell/a.w},400+late,{wave:7,waves:1.5+late/600})});await said;
    },
    // Fisch, taking away: the crossed-out fish swim off; the others are counted where they are.
    async subtract(S,{question:q,value:n,right,node,scene}) {
      const looks=[...scene.querySelectorAll('.puzzle-objects>.puzzle-picture')],box=looks.map(S.at),w=box[0].w,step=w+4,fish=looks.map(f=>S.take(f)),stay=fish.slice(0,q.a-q.b),leave=fish.slice(q.a-q.b);
      const said=say(S,scene,node,n);FK.sound.blub();
      leave.forEach((a,k)=>S.go(a,{x:S.layer.offsetWidth+w},640,{delay:k*45,wave:8,ease:'in'}));await S.wait(380);
      await seat(S,{n,animals:stay,right,cell:w,spot:k=>({x:box[0].x+(q.a<5?k:k%5)*step,y:box[0].y+(q.a<5?0:Math.floor(k/5)*step)}),move:(a,p,late)=>S.wait(90+late)});await said;
    },
    // Fisch, comparing: every fish looks for a partner. Those that stay alone show where there are more.
    async compare(S,{question:q,right,scene}) {
      const groups=[...scene.querySelectorAll('.puzzle-berry-plate')].map(p=>[...p.querySelectorAll('.puzzle-objects>.puzzle-picture')].map(f=>S.take(f))),[few,many]=q.a<=q.b?groups:groups.slice().reverse();
      const beat=Math.min(110,1000/few.length),w=many[0].w;
      await all(few.map(async(a,k)=>{
        const b=many[k],{x,y}=b;await S.wait(k*beat);S.go(b,{x:x-w*.23,s:.6},420);
        await S.go(a,{x:x+w*.23,y,s:.6},520,{wave:9,waves:1.5,ease:'out'});a.flip=-1;await S.go(a,{},60);note(few.length>14?k:3+k);S.gesture(a,'hop',240,{size:w*.12});S.gesture(b,'hop',240,{size:w*.12});
      }));
      const alone=many.slice(few.length);
      if(right){(alone.length?alone:few.concat(many)).forEach((a,k)=>{S.gesture(a,'hop',380,{delay:alone.length?k*70:0,size:w*.3});if(alone.length)S.wait(k*70).then(()=>note(6+k));});await S.wait(alone.length?Math.min(400,alone.length*70+80):150);return;}
      miss();(alone.length?alone:few.concat(many)).forEach(a=>S.gesture(a,alone.length?'shake':'nod',460));await S.hold(SEE);
    },

    /* ---- «Now she asks»: the Igel counts, she checks ---- */
    // He walks from one ladybird to the next; each gets the number that he says.
    walk:(S,{scene})=>counts(S,scene,1),
    async judge(S,{question:q,value,right,scene,paper}) {
      const cells=[...scene.querySelectorAll('.puzzle-places>.has-bug')],line=paper.querySelector('.puzzle-says'),tell=text=>S.write(line,FK.text.word(text));
      if(!right){
        // Not what he counted wrong: its own number hops. A wrong «Stimmt» or «Stimmt nicht»: he counts again, slowly.
        if(typeof value==='number'){miss();await S.gesture(cells[value].querySelector('.puzzle-tag'),'hop',340);return;}
        miss();tell('Ich zähle nochmals.');await S.wait(300);await counts(S,scene,1.35);return;
      }
      if(value==='yes'){tell('Juhui, danke!');await all(cells.map((c,k)=>{S.wait(k*45).then(()=>note(low(cells.length)+k));return S.gesture(c.firstElementChild,'hop',300,{delay:k*45,size:12});}));return;}
      // She has found his mistake: he comes back to that ladybird and puts the numbers right from there.
      const w=S.at(cells[0]).w,p=S.at(cells[value]),igel=walker(S,p.x-w*2.2,p.y,w);
      tell({skip:'Oh, den habe ich vergessen!',twice:'Oh, der war doppelt!',jump:'Oh, nach '+value+' kommt '+(value+1)+'!'}[q.slip]);
      await S.go(igel,beside(p,w),420,{hops:3,hop:5});await S.gesture(igel,'hop',260);
      for(let k=value;k<cells.length;k++){
        cells[k].querySelectorAll('.puzzle-tag').forEach(t=>t.remove());const tag=h('b',{class:'puzzle-tag',text:k+1});cells[k].append(tag);
        note(low(cells.length)+k);S.gesture(tag,'pop',220);await S.wait(k===value?260:90);
      }
      S.go(igel,{x:igel.x+w*.8,o:0},420,{hops:2,hop:5});tell('Danke! Es sind '+cells.length+'.');await S.wait(260);
    },

    /* ---- patterns and things: Steinbock, Biber, Eichhörnchen ---- */
    // Steinbock: the picture goes into the gap and the row plays as a tune, one note for each picture.
    async pattern(S,{question:q,value,right,node,scene}) {
      const cells=[...scene.querySelectorAll('.puzzle-pattern-cell')],gap=cells[q.gap],goal=S.at(gap),a=S.take(node.querySelector('.puzzle-picture')),home={x:a.x,y:a.y,s:1};
      await S.go(a,{x:goal.x,y:goal.y,s:(goal.w-8)/a.w},380,{arc:44});fill(S,gap);
      if(await tune(S,cells.map((c,i)=>i===q.gap?{who:a,id:value,wrong:!right}:{who:c.firstElementChild,id:q.sequence[i]}),goal.w)){S.mark(gap,'is-correct');return;}
      await S.hold(SEE*.6);empty(gap);await S.go(a,home,340,{arc:30});
    },
    async dam(S,{question:q,value:built,scene}) {
      const cells=[...scene.querySelectorAll('.puzzle-dam>*')],w=S.at(cells[0]).w;
      await tune(S,cells.map((c,i)=>{const k=i-q.shown;return {who:c.firstElementChild,id:k<0?q.row[i]:built[k],wrong:k>=0&&built[k]!==q.answer[k],cell:k<0?null:c};}),w);
    },
    // Biber: the missing thing rolls into its place; then every row rings with the same notes.
    async matrix(S,{question:q,value,right,node,scene}) {
      const cells=[...scene.querySelectorAll('.puzzle-matrix-row>span')],gap=cells[q.gap],a=await roll(S,node,gap);
      if(!right)return bounce(S,a,gap);
      S.mark(gap,'is-correct');
      for(let r=0;r<3;r++){[0,1,2].forEach(c=>{const i=r*3+c;S.wait(c*75).then(()=>{note(pitch(q.matrix[i]===undefined||i===q.gap?value:q.matrix[i]));S.gesture(i===q.gap?a:cells[i].firstElementChild,'hop',260,{size:10});});});await S.wait(270);}
    },
    // Eichhörnchen: the thing that was missing comes rolling back, and the others make a little jump.
    async treasure(S,{question:q,right,node,scene}) {
      const cells=[...scene.querySelectorAll('.puzzle-treasures>span')],gap=cells[q.missing],a=await roll(S,node,gap);
      if(!right)return bounce(S,a,gap);
      S.mark(gap,'is-correct');await all(cells.map((c,i)=>{const far=Math.abs(i-q.missing);S.wait(far*90).then(()=>note(5+i*2));return S.gesture(i===q.missing?a:c.firstElementChild,'hop',340,{delay:far*90,size:14});}));
    }
  };
  const TUNE={'forest-stone':1,'forest-leaf':4,'forest-fir':6,'forest-nut':6,'forest-flower':9,'forest-feather':9},pitch=id=>TUNE[id]??3;
  // Plays the row from left to right and stops at the picture that sounds wrong. True when all of it fits.
  async function tune(S,row,w) {
    const beat=Math.min(170,1500/row.length);
    for(const {who,id,wrong,cell} of row){
      if(wrong){miss();S.gesture(who,'shake',460,{size:w*.08});return false;}
      note(pitch(id));if(cell)S.mark(cell,'is-correct');S.gesture(who,'hop',Math.max(220,beat*1.6),{size:w*.16});await S.wait(beat);
    }
    await S.wait(160);return true;
  }
  async function roll(S,node,gap) {
    const goal=S.at(gap),a=S.take(node.querySelector('.puzzle-picture'));a.home={x:a.x,y:a.y,s:1};const way=goal.x<a.x?-1:1;
    await S.go(a,{x:goal.x,y:goal.y,s:Math.min(1,(goal.w-10)/a.w)},560,{arc:36,roll:way*360});fill(S,gap);note(5);await S.gesture(a,'hop',220,{size:8});return a;
  }
  async function bounce(S,a,gap) {
    miss();S.gesture(a,'shake',460);S.mark(gap,'is-missing');await S.hold(SEE*.7);empty(gap);await S.go(a,a.home,420,{arc:30,roll:a.home.x<a.x?-360:360});
  }

  // Plays the answer of a task; null when this kind of Aufgabe has no scene. Nothing holds the child up: a scene that fails, a
  // turned screen or pictures that are not there in time end in the common feedback at once.
  // stays: what the scene has changed remains (always after a right answer). name: a scene in the middle of an Aufgabe.
  function play({stays,...task}) {
    const act=plays[task.name||task.question.kind];if(!api.on||!act)return null;
    const S=FK.puzzleStage.open(task.paper);let over=false,resolve;const done=new Promise(r=>{resolve=r;});
    const finish=broken=>{if(over)return;stop(!stays||broken===true,!broken);resolve();},turned=()=>finish(true),limit=setTimeout(turned,14000);   // the longest is the Igel counting to 20 again, 9 s
    function stop(close=true,soft=false){over=true;clearTimeout(limit);removeEventListener('resize',turned);if(close)S.close(soft);}
    addEventListener('resize',turned);
    const late=setTimeout(turned,400);
    Promise.resolve(api.ready).then(()=>{clearTimeout(late);if(!over)return act(S,task);}).then(()=>finish(),error=>{console.error(error);finish(true);});
    return {done,node:task.node,stop(){stop();}};
  }
  const api=FK.puzzleScenes={on:true,plays,play,pitch,rows,has:kind=>Object.hasOwn(plays,kind),note,miss,SEE,ready:null,prepare(){}};
})();
