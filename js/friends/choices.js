/* Which Rätsel come in each child's letters: the parents' switches in the parents' area (owner, 23 Dec 2026).
   The older child starts with every Rätsel, the kindergarten child with the owner's picks for her
   (js/friends/kindergarten.js), who also gets a recommendation once she manages what a further Rätsel builds on.
   Kept on this device, per child: farbtupf.raetsel.v1 and farbtupf.kindergarten.child2.v1, both
   {version, on:{id:true|false}, later:{id: letters when the recommendation was put off}}. A guest gets every Rätsel. */
(function () {
  'use strict';
  const FK=window.FK,MIN_PLAYED=10,ASK_AGAIN=10,MIN_FRIENDS=3,books={};
  const map=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  const key=child=>child==='child2'?'farbtupf.kindergarten.'+(FK.player?.space?.('child2')||FK.player?.namespace?.()||'child2')+'.v1':FK.player?.key?.('raetsel','child')||'farbtupf.raetsel.v1';
  function book(child){
    const young=child==='child2',K=FK.kindergarten;let choices=null;
    const possible=id=>!young||K.has(id);
    function chosen(){
      if(choices)return choices;let saved=null;try{saved=JSON.parse(localStorage.getItem(key(child)));}catch{}
      const on={...map(saved?.on)};
      // Switched on before it became part of another Rätsel: then that one is on.
      for(const [was,id]of Object.entries(FK.friendsLibrary.JOINED)){if(on[was]===true)on[id]=true;delete on[was];}
      // Saved before the owner added these for her: on everywhere; a parent can switch them off again from then on (version 2).
      if(young&&!(saved?.version>=2))for(const id of K.ADDED)delete on[id];
      return choices={version:2,on,later:map(saved?.later)};
    }
    function keep(next){try{localStorage.setItem(key(child),JSON.stringify(next));}catch{return false;}choices=next;FK.emit?.('choices-change');return true;}
    const picked=id=>possible(id)&&(typeof chosen().on[id]==='boolean'?chosen().on[id]:!young||K.PICKS.includes(id));
    // Letters go to a different friend each time, so a few friends always keep a Rätsel.
    function pick(id,on){
      if(!possible(id))return false;
      const friends=new Set(FK.friendsLibrary.catalogue().filter(g=>g.id===id?on:picked(g.id)).map(g=>g.host));
      if(!on&&friends.size<MIN_FRIENDS)return false;
      return keep({...chosen(),on:{...chosen().on,[id]:!!on}});
    }
    const playing=()=>!FK.player?.who||FK.player.who()===child;
    const letters=()=>(playing()?FK.friends?.mail?.().completed:FK.player.letters(child)?.total)||0;
    const later=id=>keep({...chosen(),later:{...chosen().later,[id]:letters()}});
    // The next Rätsel to try, or null: {id, because: what she manages, starts: its easiest step}.
    function recommend(){
      if(!young)return null;const R=playing()?FK.puzzleRating:FK.puzzleRating.of(child);
      const manages=(id,stufe)=>{
        const s=R?.summary(id);if(!s||s.played<MIN_PLAYED)return false;
        const can=FK.lernweg.where(id,s.rating,R.played(id),K)?.can;
        return !!can&&K.step(can.level).rank>=K.step(stufe).rank;
      };
      for(const [id,needs]of Object.entries(K.NEEDS)){
        // One the parent switched off is not suggested again.
        if(picked(id)||chosen().on[id]===false||FK.puzzleReview&&!FK.puzzleReview.ready(id))continue;
        const asked=chosen().later[id];if(Number.isFinite(asked)&&letters()>=asked&&letters()-asked<ASK_AGAIN)continue;
        if(needs.every(n=>manages(...n)))return {id,because:needs.map(n=>K.says(...n)),starts:K.says(id,K.distribution(id)[0][0])};
      }
      return null;
    }
    return {possible,picked,pick,later,recommend};
  }
  FK.choices={of:child=>books[child]||=book(child),MIN_FRIENDS};
})();
