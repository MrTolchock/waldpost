/* Shared touch gestures. */
(function(){
'use strict';
const FK=window.FK;
  // One shared button gesture for the whole app, including the world, books,
  // settings and popovers. Suppress only the compatibility click of that gesture.
  const presses=new Map(), consumed=new Set();
  // A touch acts once, on pointerup. Its native click can arrive late, even after the next tap has begun (iOS on a
  // busy page), so every touch keeps its own record until that click has come. [review comments, 22 Dec 2026]
  let pending=[],acted=null,compatibility=null,lastDown=null,inputMethod='unknown';
  const LATE=1500,SAME=700;
  const buttonAt=target=>target?.closest?.('button');
  // A card that is smaller than a finger (a placed card in a long pattern on an upright phone) also takes a touch just
  // beside it, inside its own frame: the nearest one whose 44 px square holds the point. Nothing looks different.
  // [owner's review comment, 27 Dec 2026]
  const FINGER=44;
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
  function suppressCompatibility(event,button=null){
    compatibility={id:event.pointerId,type:event.pointerType,x:event.clientX,y:event.clientY,button,at:performance.now()};
    if(event.pointerType==='touch')pending.push(compatibility);
  }
  document.addEventListener('pointerdown',event=>{
    const now=performance.now();compatibility=acted=null;pending=pending.filter(p=>now-p.at<LATE);consumed.delete(event.pointerId);lastDown=event;inputMethod=event.pointerType||'unknown';
    if(event.pointerType!=='touch')return;
    if(!event.isPrimary){presses.forEach(p=>p.moved=true);return;}
    presses.set(event.pointerId,{button:touched(event.clientX,event.clientY,event.target),x:event.clientX,y:event.clientY,moved:false});
  },true);
  document.addEventListener('pointermove',event=>{
    const press=presses.get(event.pointerId);
    if(press&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>14)press.moved=true;
  },true);
  document.addEventListener('pointercancel',event=>{const press=presses.get(event.pointerId);if(press?.button)FK.playLog?.issue('pointer_cancelled',press.button,event.pointerType);presses.delete(event.pointerId);consumed.delete(event.pointerId);},true);
  document.addEventListener('pointerup',event=>{
    const press=presses.get(event.pointerId);presses.delete(event.pointerId);
    if(consumed.delete(event.pointerId)||event.fkPlayHandled){suppressCompatibility(event);return;}
    if(event.pointerType!=='touch'||!event.isPrimary||!press?.button)return;
    const button=press.button;
    // Hit-test the stable button, rather than a picture/text node that an atlas
    // or a counter may replace between down and up. Scrolling is never a tap.
    if(press.moved||!button.isConnected||button.disabled||touched(event.clientX,event.clientY,document.elementFromPoint(event.clientX,event.clientY))!==button){
      FK.playLog?.issue(press.moved?'drag_or_scroll':!button.isConnected?'control_replaced':button.disabled?'disabled':'released_outside',button,event.pointerType);
      suppressCompatibility(event);return;
    }
    suppressCompatibility(event,button);acted={button,at:performance.now()};
    button.click(); // detail=0: keyboard and programmatic activation stay native.
  });
  document.addEventListener('click',event=>{
    if(event.detail===0)return;
    // Match the click to its own gesture, however late it comes. An earlier touch may only take back a button press:
    // form controls and links live from their native click, so for them only the current gesture counts.
    const button=buttonAt(event.target),matches=p=>{
      const near=Math.hypot(event.clientX-p.x,event.clientY-p.y)<26;
      const convertedTouch=p.type==='touch'&&(event.pointerType==='touch'||event.sourceCapabilities?.firesTouchEvents||!event.pointerType);
      const legacyMouse=!event.pointerType&&p.type==='mouse';
      return near&&(event.pointerId===p.id||convertedTouch||legacyMouse)||
        !!button&&p.button===button&&performance.now()-p.at<SAME;
    };
    const records=button?[...pending,...(compatibility&&!pending.includes(compatibility)?[compatibility]:[])]:compatibility?[compatibility]:[];
    const record=records.find(p=>event.pointerId===p.id&&matches(p))||records.find(matches);
    // One gesture, one action: some browsers add a second native click without a new press.
    const repeated=!record&&button&&acted?.button===button&&performance.now()-acted.at<SAME;
    if(!record&&!repeated){if(button)acted={button,at:performance.now()};return;}
    pending=pending.filter(p=>p!==record);if(compatibility===record)compatibility=null;
    event.preventDefault();event.stopImmediatePropagation();
  },true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){presses.clear();consumed.clear();compatibility=null;pending=[];acted=null;lastDown=null;}});
  function consumeGesture(event=lastDown){if(event)consumed.add(event.pointerId);}
  // Kept for existing activities; the document delegate already includes them.
  function bindTouch(root){return root;}
  document.addEventListener('keydown',()=>{inputMethod='keyboard';},true);

FK.play={consumeGesture,bindTouch,inputMethod:()=>inputMethod};
})();
