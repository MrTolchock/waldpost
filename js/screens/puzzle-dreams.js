/* «Fuchs dreams of it» (version 13, owner's pick of 23 Dec 2026). After the last letter Fuchs sleeps, and what the child did in
   this round drifts through his dream, a little magical: her fish swim through the air, the pattern plays its tune, and in a
   dream the fish may swim in the tree after all. Then it gets dark. Nothing is counted, given or kept for another day.
   Each dream has a stage of its own (js/screens/puzzle-stage.js) that grows out of Fuchs' head and floats away. */
(function () {
  'use strict';
  const FK=window.FK,h=FK.h,P=FK.puzzleScenes,all=list=>Promise.all(list),MOST=5;
  let quiet=false;const note=i=>{if(!quiet)P.note(i,.7);};

  /* ---- remembering: one Aufgabe of every letter ---- */
  const key=()=>FK.friendsLibrary.own('dream'),big=q=>({count:q.count,judge:q.places,add:q.answer,subtract:q.answer,compare:Math.max(q.a,q.b),fireflies:q.total,picnic:q.total}[q.kind]||0);
  // The Aufgabe that makes the best picture: the largest number, a silly sentence, a question with a story of its own.
  const worth=q=>q.kind==='correct'?3:q.kind==='reading'?(P.tales[q.answer]?2:1):q.kind==='colours'?1.5:big(q);
  function keep(host,questions) {
    const letters=FK.friends?.mail().session.id;if(!letters||!questions?.length)return;
    const before=FK.settings.get(key()),list=before?.letters===letters&&Array.isArray(before.list)?before.list:[],q=questions.reduce((a,b)=>worth(b)>=worth(a)?b:a);
    FK.settings.set(key(),{letters,list:[...list,{host,q}].slice(-12)});
  }
  // What he dreams tonight: the last letters, every kind of Aufgabe once before one comes again.
  function tonight() {
    const saved=FK.settings.get(key());if(!saved||saved.letters!==FK.friends?.mail().session.id||!Array.isArray(saved.list))return [];
    const seen=new Set(),fresh=[],again=[];for(const d of saved.list.slice().reverse())(seen.has(d.q?.kind)?again:fresh).push(d)&&seen.add(d.q?.kind);
    const chosen=new Set([...fresh,...again].slice(0,MOST));return saved.list.filter(d=>chosen.has(d));
  }

  /* ---- the dreams. b: the place in the sky; c: the little stage of the words, for scenes with a ground ---- */
  const round=n=>n>14?0:3,some=(k,by)=>(k*by+.37)%1-.5;   // some: always the same little disorder
  // One after the other they come out of his head and find a loose place in the air, with a note for each.
  async function swarm(S,b,id,n,{size=92,rows=0,buzz=0,wave=0,turn=26}={}) {
    const g=P.rows(n,b,size,size*.12),shift=k=>rows&&Math.floor(k/5)%2?g.cell*rows:0,beat=Math.min(140,1200/n);
    return all(Array.from({length:n},async(_,k)=>{
      const p=g.spot(k),a=S.actor(id,{x:b.head.x,y:b.head.y,w:g.cell,s:.15,o:0});
      await S.go(a,{x:p.x+shift(k)+some(k,.618)*g.cell*.24,y:p.y+some(k,.382)*g.cell*.34,s:1,o:1,r:some(k,.71)*turn},760,{delay:k*beat,arc:b.h*.16,buzz,wave,waves:1.2,ease:'out'});note(round(n)+k);return a;
    }));
  }
  // Her fish swim through the room, two and two rows like a real shoal.
  async function shoal(S,b,n) {
    b.leave='translate(16%,-3%)';const fish=await swarm(S,b,'fish-swim',Math.max(1,n),{size:100,rows:.42,wave:9,turn:8});
    await all(fish.map((a,k)=>S.go(a,{x:a.x+b.w*.07,y:a.y-b.h*.04},900,{delay:k%5*50,wave:10,waves:1.2})));
  }
  // Pictures in a bow like a rainbow; the row plays its tune.
  async function bow(S,b,ids) {
    const n=ids.length,w=Math.min(96,b.w/n-2),row=ids.map((id,i)=>{const u=n>1?i/(n-1):.5;return S.actor(id,{x:b.x+(u-.5)*(b.w-w),y:b.y+b.h*.18-Math.sin(Math.PI*u)*b.h*.42,w});});
    for(let k=0;k<2;k++)for(const [i,a] of row.entries()){note(P.pitch(ids[i])+(k?3:0));S.gesture(a,'hop',340,{size:w*.3});await S.wait(Math.min(170,1300/n));}
    await S.wait(260);
  }
  const written=(S,b,text)=>S.actor(h('b',{class:'puzzle-dream-word',text:FK.text.word(text)}),{x:b.x,y:b.y+b.h/2+28,w:44});
  const word=async(S,b,c,id,text)=>{written(S,b,text);const a=c.add(id,0,0,1.15);await S.wait(200);if(P.wakes[id])await P.wakes[id](c,a);else for(const n of [6,9]){c.note(n);await c.do(a,'hop',380,{size:20});}};
  const dreams={
    count:async(S,b,c,q)=>{await swarm(S,b,'ladybird',q.count,{buzz:12});await S.wait(500);},
    async judge(S,b,c,q){const n=q.preset?.length?Math.max(q.min,q.preset.length):q.min,top={...b,y:b.y-b.h*.12,h:b.h*.7},igel=c.add('hedgehog-walk',-c.side,0,.8,{still:true,o:0});c.go(igel,c.side*.7,0,2600,{o:1,hops:9,hop:.05,ease:'line'});await swarm(S,top,'ladybird',n,{size:72,buzz:12});await S.wait(500);},
    add:(S,b,c,q)=>shoal(S,b,q.answer),subtract:(S,b,c,q)=>shoal(S,b,q.answer||q.a),compare:(S,b,c,q)=>shoal(S,b,Math.max(q.a,q.b)),
    // Every fly has found the Frosch, and they dance around him.
    async fireflies(S,b,c,q){
      const n=q.total,frog=c.add('frog-croak',0,.1,.8),spot=(k,turn)=>{const v=2*Math.PI*(k/n+turn);return {x:b.x+Math.cos(v)*b.w*.4,y:b.y-b.h*.04+Math.sin(v)*b.h*.38};};
      const flies=Array.from({length:n},(_,k)=>S.actor('rhyme-fly',{x:b.x,y:b.y,w:40,s:.3,o:0}));
      await all(flies.map(async(a,k)=>{await S.go(a,{...spot(k,0),s:1,o:1},460,{delay:k*60,buzz:8});note(round(n)+k);}));
      c.do(frog,'hop',420,{size:22});for(let t=1;t<=3;t++)await all(flies.map((a,k)=>S.go(a,spot(k,t/9),420,{buzz:5,ease:'line'})));
    },
    async picnic(S,b,c,q){
      const who=q.guests||['fox','mouse','bird','deer'],n=q.friends,w=Math.min(130,b.w/n-24),each=q.goal||Array(n).fill(q.each);let at=3;
      await all(Array.from({length:n},async(_,i)=>{
        const x=b.x+(i-(n-1)/2)*Math.min(230,b.w/n),a=S.actor(FK.friendsLibrary.portrait(who[i]),{x,y:b.y+b.h/2-w/2,w}),row=b.w/n<120?3:5,berry=Math.min(w*.32,b.w/n/(row+.3));
        for(let k=0;k<each[i];k++){const berryAt={x:x+(k%row-(Math.min(row,each[i])-1)/2)*berry,y:b.y+b.h/2-w-berry*(.6+Math.floor(k/row))},f=S.actor('forest-berry',{x:berryAt.x,y:b.y-b.h/2,w:berry*1.1,o:0});await S.go(f,{...berryAt,o:1},240,{ease:'in'});note(at++%15);}
        await S.gesture(a,'hop',420,{size:18});
      }));await S.wait(200);
    },
    async matrix(S,b,c,q){
      const ids=q.matrix.map((id,i)=>i===q.gap?q.answer:id),g=P.rows(3,{x:0,y:0,w:b.w,h:b.h},Math.min(100,b.h/3-12)),w=g.cell,grid=ids.map((id,i)=>S.actor(id,{x:b.x+(i%3-1)*(w+16),y:b.y+(Math.floor(i/3)-1)*(w+10),w}));
      for(let k=0;k<2;k++)for(const [i,a] of grid.entries()){note(P.pitch(ids[i])+(k?3:0));S.gesture(a,'hop',320,{size:w*.22});await S.wait(i%3===2?210:110);}await S.wait(160);
    },
    pattern:(S,b,c,q)=>bow(S,b,q.sequence.map((id,i)=>i===q.gap?q.answer:id)),dam:(S,b,c,q)=>bow(S,b,q.row),
    // Biber looks into the mirror, and both of them jump.
    async mirror(S,b,c,q){
      const w=Math.min(58,b.h/3.4,b.w/10),side=Math.min(170,b.h*.5,b.w*.24),bibers=[-1,1].map(k=>S.actor(FK.friendsLibrary.portrait('beaver'),{x:b.x+k*(w*3.2+side*.5),y:b.y+w*.4,w:side,flip:-k}));
      const leaf=(i,k)=>S.actor('forest-leaf',{x:b.x+k*(k<0?2.6-i%3:i%3+.6)*w,y:b.y+(Math.floor(i/3)-1)*w,w:w*1.04,flip:-k}),leaves=[...q.left.map(i=>leaf(i,-1)),...q.answer.map(i=>leaf(i,1))];
      for(const n of [5,7,9]){note(n);await all([...bibers.map(a=>S.gesture(a,'hop',460,{size:26})),...leaves.map(a=>S.gesture(a,'hop',460,{size:n===9?16:7}))]);}
    },
    async treasure(S,b,c,q){
      const n=q.objects.length,w=Math.min(112,b.h*.34),spot=v=>({x:b.x+Math.cos(2*Math.PI*v)*b.w*.3,y:b.y+Math.sin(2*Math.PI*v)*b.h*.3}),ring=q.objects.map((id,i)=>S.actor(id,{...spot(i/n),w}));
      for(let t=1;t<=6;t++){note(4+t);await all(ring.map((a,i)=>S.go(a,spot(i/n+t/12),260,{ease:'line'})));}
    },
    async hide(S,b,c,q){
      const a=c.add('squirrel-sit',0,0,.95),n=q.acorns.length;await all(Array.from({length:n},async(_,k)=>{const x=(k%2?1:-1)*(.62+Math.floor(k/2)*.42),nut=c.add('forest-nut',x,c.head-.3,.4,{still:true,o:0});await c.go(nut,x,0,480,{o:1,delay:k*190,ease:'in',roll:200});c.note(5+k);await c.do(nut,'hop',220,{size:9});}));
      for(let k=0;k<2;k++){c.note(9+k);await c.do(a,'hop',340,{size:26});}
    },
    // The Reh leaps home, its tracks behind it.
    async robot(S,b,c,q){
      for(const [x,s] of [[1.15,1.1],[1.55,.9]])c.back(c.add('forest-fir',x,0,s));c.back(c.add('forest-stone',-.35,0,.5));const nut=q.collect===undefined?null:c.add('forest-nut',.42,0,.34),a=c.add('roe-run',-1.6,0,.95);
      for(const [i,x] of [-.95,.2,.8].entries()){c.pose(a,'roe-jump');await c.go(a,x,0,560,{arc:.45,ease:'line'});c.pose(a,'roe-stand');c.note(5+i*2);if(i===1&&nut)c.go(nut,.42,.8,300,{o:0});c.back(c.add('sign-deer-hoof',x-.1,-.16,.2,{r:90}));await S.wait(90);}
      await c.do(a,'nod',420);
    },
    async neighbours(S,b,c,q){
      const row=q.given==='left'?[q.n-1,q.n,q.n+1]:[q.answer[0],q.n,q.answer[1]],bird=S.actor(FK.friendsLibrary.portrait('kingfisher'),{x:b.x-b.w*.55,y:b.y-b.h*.3,w:Math.min(110,b.h*.42),o:0});S.go(bird,{x:b.x+b.w*.36,y:b.y-b.h*.26,o:1},1700,{wave:16,waves:1.5});
      for(const [i,n] of row.entries()){await S.wait(300);const a=S.actor(h('b',{class:'puzzle-dream-word is-number',text:n}),{x:b.x+(i-1)*Math.min(180,b.w*.32),y:b.y+b.h*.2,w:80});note(5+i*2);S.gesture(a,'pop',300);}
      await S.wait(900);
    },
    async bridge(S,b,c,q){
      const n=q.count,step=1.05;for(let i=0;i<n;i++)c.back(c.add('fallen-log',(i-(n-1)/2)*step,0,1.05));const a=c.add('alpine-ibex',-(n/2+.55)*step,.3,.8);
      for(let i=0;i<=n;i++){await c.go(a,(i-(n-1)/2)*step,i<n?.36:.1,520,{arc:.4,ease:'line'});c.note(4+i*2);}await c.do(a,'nod',380);
    },
    vowels:(S,b,c,q)=>word(S,b,c,q.picture,q.word),syllable:(S,b,c,q)=>word(S,b,c,q.picture,q.word),syllables:(S,b,c,q)=>word(S,b,c,q.picture,q.word),
    // What rhymes belongs together: one leaps over the other, and then both hop to the same note.
    async rhyme(S,b,c,q){
      written(S,b,q.text+' – '+q.answer);const one=c.add(q.picture,-.6,0,1.05),two=c.add(FK.puzzleRounds.wordArt[q.answer],-1.7,0,1.05,{still:true,o:0});await S.wait(260);await c.go(two,.6,0,620,{o:1,arc:.7});
      for(const n of [5,5,9]){c.note(n);await all([one,two].map(a=>c.do(a,'hop',400,{size:20})));}
    },
    async reading(S,b,c,q){const [who,then]=P.tales[q.answer]||[[]],cast=who.map(p=>c.add(...p));if(then)await then(c,...cast);else{await c.come(0,0,1.1);c.note(6);await (P.verbs[q.answer]||P.wakes[q.answer])?.(c,c.me);}},
    async colours(S,b,c,q){const [,then]=P.meadow(q);await then(c);},
    async correct(S,b,c,q){const n=q.pictures.length;await P.stories[q.answer][0](c,...q.pictures.map((id,i)=>c.add(id,n>1?(i?.75:-.55):0,0,.95)));}
  };
  // Anything without a dream of its own: the friend is there.
  const friend=async(S,b,host)=>{const a=S.actor(FK.friendsLibrary.portrait(host),{x:b.x,y:b.y,w:Math.min(190,b.h*.8)});for(const n of [5,7,9]){note(n);await S.gesture(a,'hop',420,{size:22});}};

  const comes=q=>q.kind==='colours'?'puzzle-flower-'+q.answer:q.answer;
  // The pictures of a dream, found by dreaming it once without a stage.
  async function pictures(list) {
    const ids=new Set(['ladybird','fish-swim','hedgehog-walk','frog-croak','rhyme-fly','forest-berry','forest-leaf']),rest=()=>Promise.resolve(),actor=(id,o={})=>{if(typeof id==='string')ids.add(id);return {node:{style:{}},s:1,o:1,r:0,flip:1,x:0,y:0,...o};};
    const S={actor,wait:rest,gesture:rest,go:(a,to)=>{Object.assign(a,to);return rest();},swap:(a,id)=>{ids.add(id);return a;},off(){}},b={x:0,y:0,w:600,h:300};
    quiet=true;
    try{for(const {q} of list)if(dreams[q.kind]&&!['count','judge','add','subtract','compare','fireflies','picnic','mirror'].includes(q.kind))await dreams[q.kind](S,b,P.stage(S,{x:0,floor:0,w:100,side:3,silent:true,home:()=>Object.assign(actor(comes(q)),{id:comes(q)})}),q);}finally{quiet=false;}
    return ids;
  }

  /* place: the element he sleeps in; from: where his head is; list: tonight(). done: when it is dark. */
  function play({place,from,list,wait=1500}) {
    const night=h('div',{class:'puzzle-night','aria-hidden':'true'}),stages=new Set();let over=false,resolve;const done=new Promise(r=>{resolve=r;}),later=ms=>new Promise(r=>setTimeout(r,ms));
    place.append(night);
    async function one({host,q},i) {
      const W=place.clientWidth,H=place.clientHeight,tall=H>W,S=FK.puzzleStage.open(place),head=from()||{x:W*.2,y:H*.45},calm=S.calm();stages.add(S);S.layer.classList.add('puzzle-dream');S.layer.style.height=H+'px';
      // Upper half, on the side where Fuchs is not; every second dream a little elsewhere.
      const w=Math.min(tall?W*.92:W*.64,760),ht=Math.min(H*(tall?.36:.48),400),b={head,w,h:ht,x:tall?W/2:W*(i%2?.62:.56),y:H*(tall?(i%2?.27:.3):(i%2?.34:.38))};
      const unit=Math.min(ht/1.6,w/3.3),c=P.stage(S,{x:b.x,floor:b.y+b.h/2,w:unit,side:w/2/unit+.2,head:1.45,home:size=>S.actor(comes(q),{x:head.x,y:head.y,w:size,s:.1})});
      S.layer.prepend(h('span',{class:'puzzle-dream-glow',style:{left:b.x-w*.5+'px',top:b.y-ht*.62+'px',width:w+'px',height:ht*1.24+'px'}}));
      S.layer.style.transformOrigin=head.x+'px '+head.y+'px';
      if(!calm)S.layer.animate([{transform:'scale(.05)',opacity:0},{opacity:1,offset:.45},{transform:'none',opacity:1}],{duration:950,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});
      await S.wait(420);await Promise.race([Promise.resolve((dreams[q.kind]||((s,at)=>friend(s,at,host)))(S,b,c,q)).catch(error=>{console.error(error);}),later(calm?0:6500)]);
      await S.hold(calm?1700:380);if(over)return;
      const away=()=>{stages.delete(S);S.close();};if(calm){away();return;}
      S.layer.animate([{transform:'none',opacity:1},{transform:b.leave||'translate(3%,-10%) scale(1.05)',opacity:0}],{duration:900,easing:'ease-in',fill:'both'}).onfinish=away;await later(520);
    }
    function stop(){if(over)return;over=true;stages.forEach(S=>S.close());night.remove();resolve(false);}
    (async()=>{
      await all([later(wait),Promise.race([pictures(list).then(P.load).catch(()=>{}),later(2500)])]);if(over)return;
      const head=from();if(head){night.style.setProperty('--x',head.x+'px');night.style.setProperty('--y',head.y+'px');}
      night.classList.add('is-on');
      for(const [i,d] of list.entries()){await one(d,i);if(over)return;}
      await later(300);if(over)return;night.classList.add('is-dark');for(const [k,n] of [4,2,0].entries())later(k*480).then(()=>{if(!over)note(n);});
      await later(2100);if(over)return;over=true;resolve(true);
    })();
    return {done,stop};
  }
  FK.puzzleDreams={keep,tonight,play,dreams};
})();
