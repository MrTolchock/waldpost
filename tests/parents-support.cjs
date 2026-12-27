/* Shared by the browser suites: the way past the calculation for parents, and invented play data for the Lernstand. */
'use strict';
const press=async(page,digits)=>{for(const d of String(digits))await page.getByRole('button',{name:'Ziffer '+d,exact:true}).click();};
const answer=async page=>{const [a,b]=(await page.locator('.gate-task').innerText()).match(/\d+/g).map(Number);return a*b;};
/* Solves the parents' calculation, on the keypad or, in releases up to 12.0, in the text field. */
async function gate(page){
  await page.locator('.gate-task').waitFor();const right=await answer(page);
  if(await page.locator('.gate-submit').count()){await page.locator('.gate-input').fill(String(right));await page.locator('.gate-submit').click();}
  else await press(page,right);
}
/* Rounds of five Aufgaben, played by nobody: plan [{id, results:'11011…' (first tries), seconds, daysAgo}].
   Runs in the page and writes the play log of one child as the game stores it. */
async function play(page,child,plan){
  await page.evaluate(([child,plan])=>{
    const events=[],definitions={},DAY=864e5,L=child==='child2'?FK.kindergarten:FK.puzzleLevels,C=FK.puzzleCatalogue;let n=0;
    for(const {id,results,seconds=12,daysAgo=0,step=0}of plan){
      const all=child==='child2'?L.items(id):C.iterations(id),steps=L.distribution(id).map(([l])=>l),pool=all.filter(it=>L.level(id,it)===steps[Math.min(step,steps.length-1)]);
      let at=Date.now()-daysAgo*DAY-36e5+n*6e4;
      [...results].forEach((ok,i)=>{
        const it=pool[i%pool.length],taskKey=it.id+'@r',runId='run-'+child+'-'+n+'-'+Math.floor(i/5),base={sessionId:'s',puzzleId:id,puzzleRevision:'r',runId,taskKey};
        definitions[taskKey]={puzzleId:id,iterationId:it.id,puzzleRevision:'r',question:it.question};
        events.push({...base,event:'iteration_presented',timestamp:at});
        if(ok!=='1')events.push({...base,event:'puzzle_attempt',correct:false,selected:(it.question.choices||[]).find(c=>c!==it.question.answer)??{plan:[]},activeMs:4000,timestamp:at+=4000});
        events.push({...base,event:'puzzle_attempt',correct:true,selected:it.question.answer,activeMs:seconds*1000,timestamp:at+=seconds*1000});
        if(i%5===4)events.push({...base,taskKey:undefined,event:'puzzle_visit_ended',visitActiveMs:seconds*5000,timestamp:at},{...base,taskKey:undefined,event:'mail_puzzle_completed',timestamp:at},{...base,taskKey:undefined,event:'letter_session_finished',timestamp:at});
      });n++;
    }
    events.sort((a,b)=>a.timestamp-b.timestamp).forEach((e,i)=>{e.sequence=i+1;});
    localStorage.setItem(FK.player.key('friends',child,true)+'.log',PlayLog.encode(events,definitions,{}));
  },[child,plan]);
}
/* Between two releases the children's release list names the previous revisions, so a Rätsel changed since is locked in the
   children's version. Suites that test something else play with every Rätsel released at its present revision. */
async function releaseAll(context){
  const {FK}=require('../tools/puzzle-catalogue.cjs').setup(),puzzles=Object.fromEntries(FK.friendsLibrary.catalogue().map(g=>[g.id,FK.puzzleCatalogue.puzzleRevision(g.id)]));
  await context.route('**/js/friends/released.js*',r=>r.fulfill({contentType:'application/javascript',body:'window.FK=window.FK||{};FK.RELEASED='+JSON.stringify({source:'test.json',puzzles})+';'}));
}
module.exports={releaseAll,answer,gate,press,play};
