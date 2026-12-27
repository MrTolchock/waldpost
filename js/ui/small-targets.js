/* A card that is smaller than a finger (a placed card in a long pattern on an upright phone) also takes a touch just
   beside it, inside its own frame: the nearest one whose 44 px square holds the point. Nothing looks different.
   [owner's review comment, 27 Dec 2026]

   It stands beside gestures.js and only steps in where that file does nothing: the touch missed the card when it came
   down or when it lifted. gestures.js counts towards every Rätsel's approval, so this stays a file of its own. */
(function(){
'use strict';
  const FINGER=44,LATE=1500,presses=new Map();
  let pending=[];
  const buttonAt=target=>target?.closest?.('button');
  // The button under the point, or else the nearest small one of the frame that was touched.
  function touched(x,y,target){
    const hit=buttonAt(target),frame=hit?null:target?.closest?.('.puzzle-scene');
    if(!frame)return hit;
    let near=null,best=Infinity;
    for(const button of frame.querySelectorAll('button:not(:disabled)')){
      const r=button.getBoundingClientRect(),dx=Math.abs(x-r.left-r.width/2),dy=Math.abs(y-r.top-r.height/2);
      if(!r.width||Math.min(r.width,r.height)>=FINGER||dx>FINGER/2||dy>FINGER/2||Math.hypot(dx,dy)>=best)continue;
      near=button;best=Math.hypot(dx,dy);
    }
    return near;
  }
  document.addEventListener('pointerdown',event=>{
    pending=pending.filter(p=>performance.now()-p.at<LATE);
    if(event.pointerType!=='touch')return;
    if(!event.isPrimary){presses.clear();return;}
    presses.set(event.pointerId,{direct:buttonAt(event.target),button:touched(event.clientX,event.clientY,event.target),x:event.clientX,y:event.clientY,moved:false});
  },true);
  document.addEventListener('pointermove',event=>{
    const press=presses.get(event.pointerId);
    if(press&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>14)press.moved=true;
  },true);
  document.addEventListener('pointercancel',event=>presses.delete(event.pointerId),true);
  document.addEventListener('pointerup',event=>{
    const press=presses.get(event.pointerId);presses.delete(event.pointerId);
    const button=press?.button;
    if(!button||press.moved||event.fkPlayHandled||!button.isConnected||button.disabled||press.direct&&press.direct!==button)return;
    const under=document.elementFromPoint(event.clientX,event.clientY);
    if(press.direct===button&&buttonAt(under)===button)return; // an ordinary tap: gestures.js has done it
    if(touched(event.clientX,event.clientY,under)!==button)return;
    pending.push({x:event.clientX,y:event.clientY,at:performance.now()});
    button.click();
  });
  // The browser's own click of such a touch must not act again, also if it was moved onto a neighbouring button.
  document.addEventListener('click',event=>{
    if(event.detail===0)return;
    const record=pending.find(p=>Math.hypot(event.clientX-p.x,event.clientY-p.y)<26);
    if(!record)return;
    pending=pending.filter(p=>p!==record);event.preventDefault();event.stopImmediatePropagation();
  },true);
})();
