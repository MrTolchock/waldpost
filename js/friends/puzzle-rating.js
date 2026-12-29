/* The rating system (owner, 21 Dec 2026; design/LEVELS.md «Rating system»).
   Goal: challenge the child without frustrating her. Every Aufgabe has a rating (its difficulty) and the child has a
   rating per Rätsel and per Lernpfad (her skill). Both live on one scale in which one Waldpost-Stufe is one step, so
   an Aufgabe starts at the rank of its written Stufe (1.1 = 0, 1.2 = 1 …; Merkstufe 1 = 0 …). The chance that she
   solves an Aufgabe on the first try is P = 1 / (1 + e^(rating of the Aufgabe − her rating)).
   After every first answer both ratings move by the surprise (result − P), like chess ratings (Math Garden, Klinkenberg
   et al. 2011). A wrong answer faster than 2.5 s counts as a guess: it says little, so her rating moves half as much
   and the Aufgabe keeps its rating. Speed never earns points (no timer).
   A round of five aims at about three successes in four: one warm-up (P ≈ 0.9), three at the edge (≈ 0.75) and one
   stretch (≈ 0.6). After two misses in a row the next Aufgabe is a sure success (≈ 0.95). There are no hints.
   The kindergarten child plays gently (owner, 23 Dec 2026): every Rätsel starts at its easiest Aufgaben, whatever she
   can do elsewhere, the targets are higher, and an Aufgabe below a 60 % chance waits until she is ready for it.
   Child play only: reviews and the gallery never read or change ratings. */
(function (root) {
  'use strict';
  const GUESS_MS=2500,TARGETS=[0.9,0.75,0.75,0.75,0.6],SURE=0.95,EXHAUSTED=0.9,GENTLE={targets:[0.9,0.8,0.8,0.8,0.7],floor:0.6};
  const P=(theta,beta)=>1/(1+Math.exp(beta-theta));
  const round2=x=>Math.round(x*100)/100;
  // Moves get smaller as evidence grows; the child keeps a floor so she can always climb further.
  // The older child's floor was doubled on 29 Dec 2026 (owner): each Rätsel comes once or twice a week, and a step took her
  // four to five flawless rounds. The kindergarten child keeps the slower one.
  const kChild=(n,gentle)=>Math.max(gentle?0.25:0.5,0.6/(1+n/10)),kItem=n=>Math.max(0.05,0.4/(1+n/5));
  /* A Rätsel that became part of another one: her two ratings become one, each with the weight of its answers. The
     Aufgaben keep their IDs and so their own ratings. */
  function join(state,joined){
    if(!state||!state.child)return state;
    for(const [was,id]of Object.entries(joined||{})){
      const a=state.child[id],b=state.child[was];if(!b)continue;
      state.child[id]=a?{r:round2((a.r*a.n+b.r*b.n)/Math.max(1,a.n+b.n)),n:a.n+b.n}:b;delete state.child[was];
      if(state.misses){state.misses[id]=Math.min(state.misses[id]||0,state.misses[was]||0);delete state.misses[was];}
    }
    return state;
  }
  function blank(){return {version:1,child:{},subject:{},items:{},misses:{},seeded:false};}
  /* rank(puzzleId,item) → number (rank of the Aufgabe's written Stufe); subject(puzzleId) → Lernpfad id. */
  function create(state,{rank,subject,gentle=()=>false}){
    state=state&&state.version===1?state:blank();
    for(const k of ['child','subject','items','misses'])state[k]=state[k]&&typeof state[k]==='object'?state[k]:{};
    const itemRating=(id,item)=>state.items[item.id]?.r??rank(id,item);
    // A Rätsel she has not played starts from her Lernpfad rating, otherwise so that its easiest Aufgabe is a 75 % chance.
    const start=(id,items)=>{const s=!gentle()&&state.subject[subject(id)];if(s)return s.r;const low=items?.length?Math.min(...items.map(it=>rank(id,it))):0;return low+Math.log(3);};
    const childRating=(id,items)=>state.child[id]?.r??start(id,items);
    const expect=(id,item,items)=>P(childRating(id,items),itemRating(id,item));
    function record(id,item,{correct,ms}={},items){
      const theta=childRating(id,items),beta=itemRating(id,item),p=P(theta,beta),score=correct?1:0;
      const guess=!correct&&Number.isFinite(ms)&&ms<GUESS_MS;
      const c=state.child[id]||{r:theta,n:0},it=state.items[item.id]||{r:beta,n:0},sub=subject(id),s=state.subject[sub]||{r:theta,n:0};
      const kc=kChild(c.n,gentle())*(guess?0.5:1);
      c.r=round2(c.r+kc*(score-p));c.n++;state.child[id]=c;
      s.r=round2(s.r+kChild(s.n,gentle())*0.5*(guess?0.5:1)*(score-p));s.n++;state.subject[sub]=s;
      // One child's answers move an Aufgabe at most one Stufe away from its written rule.
      if(!guess){const home=rank(id,item);it.r=round2(Math.min(home+1,Math.max(home-1,it.r-kItem(it.n)*(score-p))));it.n++;state.items[item.id]=it;}
      state.misses[id]=correct?0:(state.misses[id]||0)+1;
      return {p:round2(p),guess,child:c.r,item:state.items[item.id]?.r??beta};
    }
    // The chance this position of the round aims for.
    const target=(id,index)=>{const goals=gentle()?GENTLE.targets:TARGETS;return (state.misses[id]||0)>=2?SURE:goals[Math.min(index,goals.length-1)];};
    // Aufgaben she is ready for: all of them, except for the kindergarten child.
    const ready=(id,item,items)=>!gentle()||expect(id,item,items)>=GENTLE.floor;
    /* The Aufgabe whose chance is closest to the target. Near ties (within 0.04) are drawn with rand; Aufgaben seen
       in the last round come last. recent: a Set of those, or a Map with a penalty per Aufgabe. When she is ready for
       none, the easiest ones are left. narrow: a last choice among those, for variety; for the kindergarten child it never
       leads to a higher Stufe than the Aufgabe she would get without it. */
    function choose(id,candidates,goal,rand=Math.random,recent=new Set(),items=candidates,narrow=pool=>pool){
      if(!candidates.length)return null;
      let pool=candidates.filter(it=>ready(id,it,items));
      if(!pool.length){const low=Math.min(...candidates.map(it=>rank(id,it)));pool=candidates.filter(it=>rank(id,it)===low);}
      const penalty=it=>recent.get?recent.get(it.id)||0:recent.has(it.id)?1:0;
      const score=pool=>pool.map(it=>({it,d:Math.abs(expect(id,it,items)-goal)+penalty(it)})).sort((a,b)=>a.d-b.d);
      if(gentle()){const most=rank(id,score(pool)[0].it);pool=pool.filter(it=>rank(id,it)<=most);}
      const scored=score(narrow(pool));
      const close=scored.filter(x=>x.d<=scored[0].d+0.04);
      return close[Math.floor(rand()*close.length)%close.length].it;
    }
    // Her rating passed the hardest Aufgabe: she solves even that one nine times in ten. Time for new Aufgaben.
    const exhausted=(id,items)=>!!state.child[id]&&state.child[id].n>=5&&items.length>0&&Math.min(...items.map(it=>expect(id,it,items)))>=EXHAUSTED;
    /* Replays an exported play log once, so ratings start from what she has already played. First answers only;
       development and guest play are never in that log. */
    function replay(events,find){
      const seen=new Set();let used=0;
      const attempts=(events||[]).filter(e=>e&&e.event==='puzzle_attempt'&&!e.development&&e.taskKey&&e.puzzleId).sort((a,b)=>String(a.timestamp).localeCompare(String(b.timestamp)));
      for(const e of attempts){const k=e.runId+'|'+e.taskKey;if(seen.has(k))continue;seen.add(k);const item=find(e.puzzleId,e.taskKey.split('@')[0]);if(!item)continue;record(e.puzzleId,item,{correct:!!e.correct,ms:e.activeMs},null);used++;}
      state.seeded=true;return used;
    }
    return {state,expect,record,target,ready,choose,exhausted,replay,childRating,itemRating,start};
  }
  const api={create,blank,join,P,GUESS_MS,TARGETS,SURE,EXHAUSTED,GENTLE};
  if(typeof module!=='undefined'){module.exports=api;return;}
  const FK=root.FK,C=()=>FK.puzzleCatalogue;
  // The ratings of whoever plays, bound to one storage key. K: the kindergarten child's own Stufen and Aufgaben
  // (js/friends/kindergarten.js) on the same scale, or null. events: her play log, for the first ratings.
  function ratings({key,K,events,keep=true}){
    let saved=null;try{saved=join(JSON.parse(localStorage.getItem(key)),FK.friendsLibrary?.JOINED);}catch{}
    const L=()=>K()||FK.puzzleLevels;
    const rank=(id,item)=>{const l=L().level(id,item);return L().step(l).rank;};
    const engine=create(saved,{rank,subject:id=>L()?.path(id)||id,gentle:()=>!!K()});
    const store=()=>{if(keep)try{localStorage.setItem(key,JSON.stringify(engine.state));}catch{}};
    const items=id=>K()?.items(id)||C()?.iterations(id)||[];
    const find=(id,itemId)=>L()?.has(id)?items(id).find(it=>it.id===itemId):null;
    function seed(){if(engine.state.seeded)return;try{const now=FK.friendsLibrary?.now||(id=>id),list=events()?.map(e=>e&&{...e,puzzleId:now(e.puzzleId)});if(!list)return;engine.replay(list,find);store();}catch{}}
    // A Stufe label for a rating: the hardest Stufe at which she solves three in four.
    // Not limited to the Rätsel's own Stufen, so a Rätsel that has become too easy shows it.
    function stufe(id,r){const memory=L().distribution(id)[0][0].startsWith('M'),steps=memory?L().MEMORY:L().SCALE,at=r-Math.log(3);let best=steps[0];for(const s of steps)if(s.rank<=at+0.25)best=s;return best;}
    return {
      has:id=>!!L()?.has(id),
      seed,
      record(id,itemId,answer){const item=find(id,itemId);if(!item)return null;const r=engine.record(id,item,answer,items(id));store();return r;},
      target:(id,index)=>engine.target(id,index),
      choose:(id,candidates,goal,rand,recent,narrow)=>engine.choose(id,candidates,goal,rand,recent,items(id),narrow),
      expect:(id,item)=>engine.expect(id,item,items(id)),
      ready:(id,item)=>engine.ready(id,item,items(id)),
      // Stufen of which she has answered at least one Aufgabe.
      played:id=>new Set(items(id).filter(it=>engine.state.items[it.id]?.n>0).map(it=>L().level(id,it))),
      item:itemId=>engine.state.items[itemId]?{...engine.state.items[itemId]}:null,
      // Summary for the parent settings and the Rätsel-Prüfung.
      summary(id){if(!L()?.has(id))return null;const c=engine.state.child[id],r=engine.childRating(id,items(id)),st=stufe(id,r);
        const top=L().distribution(id).at(-1)[0];
        return {played:c?.n||0,rating:round2(r),stufe:st.id,label:st.id.startsWith('M')?'Merkstufe '+st.id.slice(1):'Stufe '+st.id,top,above:L().step(st.id).rank>L().step(top).rank,exhausted:engine.exhausted(id,items(id)),subject:L().subject(id)};},
      subjects(){return Object.fromEntries(Object.entries(engine.state.subject).map(([k,v])=>[k,{...v}]));}
    };
  }
  const young=()=>!!FK.player?.young?.();
  FK.puzzleRating=ratings({key:'farbtupf.ratings.'+(young()?FK.player.namespace()+'.':FK.DEV_SITE===true||new URLSearchParams(location.search).get('dev')==='1'?'development.':FK.player?.guest()?'guest.':'')+'v1',
    K:()=>young()&&FK.kindergarten||null,events:()=>FK.friends?.exportLog?.()?.events});
  FK.puzzleRating.create=create;
  // Read only: another child's ratings, for the parents' area. real: from the children's version, also in the development copy.
  FK.puzzleRating.of=(child,{real=false,events=()=>null}={})=>ratings({key:FK.player.key('ratings',child,real),K:()=>child==='child2'?FK.kindergarten:null,events,keep:false});
})(typeof window!=='undefined'?window:globalThis);
