import {createWorld,places,exitPoints} from './world.js';
import {createAudio} from './audio.js';
import {mapPoint,mapPin,extraMapPlaces} from './map-layout.js';
import {createTestPanel} from './test-panel.js';
const FK=window.FK,h=FK.h,C=window.FriendsContent;
let root,canvas,world,state,audio,overlay,hotspots,nav,statusBar,nearButton,letterStatus,caption,fader,doorScene,denEnvelope,framing=false,backdropTap=null,awaited=null;
let area='den',panel=null,host=null,example=false,feedbackTimer=null,activeMs=0,lastTick=performance.now(),returnArea='den',finalSleep=false;
let tests=null;   // «Orte & Wetter», in the development version only
const actionPictures={outside:'door'};
const noLetterYet='Heute ist noch kein Brief da. Du kannst draussen den Wald erkunden.',letterArrived='Oh, ein Brief! Er kommt durch die Briefklappe. Tippe auf den Umschlag.';
let letterHeld=false;
let thanking=null;   // the friend whose thank-you comes now or plays (js/friends/thanks/)
let visited=null;    // the friend whose Rätsel was opened from the forest and has not been thanked for yet
const actionNames={outside:'Nach draussen'};
const doorSVG=`<svg viewBox="0 0 1448 1086" preserveAspectRatio="none"><defs><linearGradient id="letter-flap" x2="0" y2="1"><stop stop-color="#cc9743"/><stop offset=".5" stop-color="#e5bd70"/><stop offset="1" stop-color="#ae7633"/></linearGradient></defs><rect class="ff-mail-opening" x="1180" y="280" width="106" height="34" rx="3" fill="#49331f"/><rect class="ff-mail-lid" x="1180" y="280" width="106" height="34" rx="3" fill="url(#letter-flap)" stroke="#d7af64" stroke-width="2"/></svg>`;
function syncMail(){
  if(!world||!state||!doorScene)return;
  const m=state.mail();root.dataset.mail=m.phase;
  if(m.host&&m.host!==awaited){awaited=m.host;FK.pictures.preload(FK.pictures.background(m.host));}   // the next Rätsel's background is ready before the child gets there
  if(letterStatus){const {completed,limit}=m.session;letterStatus.textContent=completed+'/'+limit;letterStatus.dataset.compact=String(letterStatus.textContent.length>4);letterStatus.setAttribute('aria-label',completed+' von '+limit+' Briefen geschafft');}
  const arriving=denEnvelope.hidden;doorScene.hidden=area!=='den';denEnvelope.hidden=area!=='den'||m.phase!=='den-letter'||!!panel||state.waiting();
  if(arriving&&!denEnvelope.hidden)audio?.cue({type:'letterbox',pan:.55});   // the letter comes through the flap (timed to its animation)
  if(thanking){positionDoor();return;}   // the scene has its own hour, and no arrow leads away from it
  world.mailTarget(area==='forest'?(m.phase==='to-friend'?m.host:m.phase==='to-mailman'?'mailman':m.phase==='return-home'||m.phase==='den-letter'&&!state.waiting()?'home':null):null);
  // The day follows the journey: morning for the first letter, golden afternoon in the middle, dusk on the way home.
  // Time passes while a puzzle is solved, so the new hour is there at once when the forest shows again (no crawling shadows).
  const j=m.session||{limit:1,completed:0};world.timeOfDay?.(tests?.hour??(['return-home','sleeping','finished'].includes(m.phase)?1:j.limit>1?Math.min(1,j.completed/(j.limit-1))*.55:0),true);
  positionDoor();
}
// A pin (70 px circle above its point) never sits under the letter counter, map and settings: near the top
// edge it moves down below them (release review 2026-11-25, B-5).
function menuArea(){if(!nav||nav.hidden||!hotspots)return null;const n=nav.getBoundingClientRect(),o=hotspots.getBoundingClientRect();return n.width?{left:n.left-o.left-8,right:n.right-o.left+8,bottom:n.bottom-o.top+8}:null;}
function clearOfMenu(x,y,bar){return bar&&x+35>bar.left&&x-35<bar.right&&y-82<bar.bottom?bar.bottom+82:y;}
function positionDoor(){
  if(!doorScene||area!=='den')return;
  const sizes=canvas.style.backgroundSize.split(' ').map(parseFloat),pos=canvas.style.backgroundPosition.split(' ').map(parseFloat);
  if(!sizes[0]||!sizes[1])return;
  Object.assign(doorScene.style,{width:sizes[0]+'px',height:sizes[1]+'px',left:(pos[0]||0)+'px',top:(pos[1]||0)+'px'});
  const ew=Math.max(65,sizes[0]*.075),eh=Math.max(48,ew*85/120);
  Object.assign(denEnvelope.style,{left:((pos[0]||0)+sizes[0]*(1233/1448)-ew/2)+'px',top:((pos[1]||0)+sizes[1]*.435)+'px',width:ew+'px',height:eh+'px'});
  denEnvelope.style.setProperty('--ff-mail-start-y',(sizes[1]*(297/1086-.435)-eh/2)+'px');
}
function showLetter(fromMailman){
  const before=state.mail();
  if(!['den-letter','to-friend','to-mailman'].includes(before.phase)){say('Fuchs geht jetzt nach Hause schlafen.');return;}
  if(before.phase==='den-letter'&&area!=='den')return;
  if(state.waiting()){say(noLetterYet);return;}
  if(before.phase==='to-mailman'&&!fromMailman){say('Der Briefträger hat deinen nächsten Brief. Folge dem Pfeil zu ihm.');return;}
  if(before.phase!=='to-friend'&&!state.openLetter()){saveStatus();return;}
  open('letter');renderNav();syncMail();
  const id=state.mail().host;
  overlay.classList.add('ff-postcard-overlay');
  const letter=h('button',{type:'button',class:'ff-letter-paper','data-host':id,'aria-label':'Zum Freund gehen','aria-description':'Ein Brief von '+C.hosts[id].name,onclick:()=>go('forest')},letterPortrait(id));
  overlay.append(letter);
  requestAnimationFrame(()=>letter.focus());
}
function letterPortrait(id){
 const pic=FK.friendsArt.letterPortrait(id);pic.classList.add('ff-letter-friend');pic.removeAttribute('aria-hidden');pic.setAttribute('role','img');pic.setAttribute('aria-label',C.hosts[id].name);pic.dataset.friend=id;return pic;
}
// Character identity, utility controls and drawn subjects have separate sources.
function art(name,cls=''){
 const id=name.startsWith('friend-')?name.slice(7):name;
 if(C.hosts[id]||['fox','mailman','ibex'].includes(id))return h('span',{class:'ff-picture '+cls},FK.friendsArt.portrait(id));
 if(FK.hudArt?.has(name))return h('span',{class:'ff-picture ff-hud-picture '+cls},FK.hudArt.element(name));   // the world's own painted buttons
 const control={pencils:'pencil',gallery:'gallery',door:'home',bag:'book',skip:'next'}[name]||name;
 if(FK.icons.has(control))return h('span',{class:'ff-picture '+cls},FK.icons.element(control));
 return h('span',{class:'ff-picture ff-painted-picture '+cls},FK.visual.art(name));
}
function button(name,pic,fn,cls=''){const b=h('button',{type:'button',class:'ff-button '+cls,'aria-label':name,title:name,onclick:()=>{audio?.unlock();fn();}},art(pic));return pic==='back'?FK.hudArt.decorateBack(b):b;}
function say(text){caption.textContent=text;caption.hidden=panel!=='puzzle';}
function saveStatus(){if(!statusBar||!state)return;statusBar.hidden=!state.error;statusBar.replaceChildren(...(state.error?[h('span',{text:state.error}),button('Erneut versuchen','undo',()=>{state.retrySave();saveStatus();})]:[]));}
function tick(){const now=performance.now();if(panel==='puzzle'&&!example&&!document.hidden&&state.round(host)?.feedback!=='correct')activeMs+=Math.min(500,now-lastTick);lastTick=now;}
setInterval(tick,100);
function close({restoreFocus=true}={}){
  const returnLabel=restoreFocus&&['map','letter'].includes(panel)?'Bildkarte':null;backdropTap=null;
  overlay.classList.remove('ff-postcard-overlay','ff-session-end-overlay');
  tick();if(panel==='puzzle'&&host){state.record('task_leave',{host,activeMilliseconds:activeMs});if(activeMs)state.duration(host,activeMs);activeMs=0;}
  clearTimeout(feedbackTimer);feedbackTimer=null;panel=null;example=false;overlay.hidden=true;overlay.replaceChildren();world.pause(false);nav.hidden=false;renderHotspots();caption.hidden=true;syncMail();
  // Let the touch-generated click finish before restoring focus to the launcher.
  if(returnLabel)requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!panel&&!nav.hidden&&FK.current()==='friends')nav.querySelector('[aria-label="'+returnLabel+'"]')?.focus({preventScroll:true});
  }));
}
function open(kind){tests?.close();clearTimeout(feedbackTimer);backdropTap=null;panel=kind;world.pause(true);nav.hidden=true;hotspots.replaceChildren();nearButton.hidden=true;overlay.hidden=false;overlay.setAttribute('aria-label',kind==='map'?'Bildkarte des Waldes':'Waldaktivität');overlay.replaceChildren();}
function go(next,restore=false){
  if(next!=='den'&&['sleeping','finished'].includes(state.mail().phase))return;
  if(next!=='forest'||world.thanks?.on)thanking=null;
  close({restoreFocus:false});root.classList.toggle('ff-thanking',!!thanking);if(!restore&&next==='forest'&&area==='den')state.position(exitPoints.den.x,exitPoints.den.z);
  const from=area;area=next;root.dataset.area=next;if(fader){fader.classList.remove('on');void fader.offsetWidth;fader.classList.add('on');}
  world.setArea(next);audio.setArea(next);if(!restore&&from!==next)audio.cue({type:'door',pan:.5});state.record('area_transition',{area:next});renderNav();renderHotspots();caption.hidden=true;syncMail();
  if(next==='den'&&state.mail().phase==='return-home'){if(state.beginSleep())sequence('sleep',true);else saveStatus();return;}
  if(next==='den'&&state.mail().phase==='sleeping'){sequence('sleep',true);return;}
  if(state.mail().phase==='finished'){showSessionEnd();return;}
  say(next==='den'?'Dein Zuhause. Schau, ob ein Brief für dich da ist.':state.mail().phase==='to-mailman'?'Der Briefträger ist ganz in deiner Nähe. Folge dem Pfeil.':'Folge dem Pfeil zum Freund auf deinem Brief. Tippe auf den Boden, um zu gehen.');
}
// Whoever plays sees the own leaf and gets back to «Wer spielt?» with it; the lock leads to the parents' area.
function playerButton(){const P=FK.player,who=P.who();return h('button',{type:'button',class:'ff-button ff-player-button','aria-label':'Wer spielt?',title:'Wer spielt?',onclick:()=>{audio?.unlock();FK.go('players');}},FK.playerPicture(who),h('span',{class:'ff-player-label',text:P.label(who)}));}
function lockButton(label=''){return h('button',{type:'button',class:'ff-button ff-lock-button'+(label?' has-label':''),'aria-label':label||'Für Eltern',title:label||'Für Eltern',onclick:()=>{audio?.unlock();FK.ui.parentGate(()=>FK.go('settings',{tab:'runde'}));}},FK.icons.element('lock'),label?h('span',{text:label}):null);}
function renderNav(){nav.replaceChildren();tests?.close();if(state.development||FK.playLog.development())nav.append(h('div',{class:'ff-dev-bar'},h('strong',{class:'ff-dev',text:'ENTWICKLUNG '+FK.DEV_VERSION+(FK.player?.young?.()?' · KINDERGARTEN':'')}),tests&&!['sleeping','finished'].includes(state.mail().phase)?tests.button:null));else if(FK.player?.guest())nav.append(h('strong',{class:'ff-dev ff-guest',text:'GAST'}));
  if(!['sleeping','finished'].includes(state.mail().phase)){
    const {completed,limit}=state.mail().session;
    letterStatus=h('span',{class:'ff-letter-status',role:'status','aria-live':'polite',text:completed+'/'+limit,'data-compact':String((completed+'/'+limit).length>4),'aria-label':completed+' von '+limit+' Briefen geschafft'});
    // The map is for the forest only (owner request 6 Dec 2026): in the den, for every player, the toolbar has no map.
    const destination=area==='den'?null:button('Bildkarte','map',map);
    nav.append(playerButton(),letterStatus);if(destination)nav.append(destination);
  }
  nav.append(lockButton());
}
function renderHotspots(){if(panel||thanking){if(thanking)hotspots.replaceChildren();return;}hotspots.replaceChildren();if(['sleeping','finished'].includes(state.mail().phase))return;
  // The den is left by opening the letter. The door appears only when Fuchs comes home in the middle of a journey
  // (letters still open), or while no letter can come yet, so the forest stays reachable.
  const ids=area==='forest'?Object.keys(places):state.mail().phase!=='den-letter'||state.waiting()?['outside']:[];
  for(const id of ids){const p=places[id],m=state.mail();if(id==='mailman'&&m.phase!=='to-mailman')continue;
    const b=button(area==='forest'?p.name:actionNames[id],area==='forest'?p.picture:actionPictures[id],()=>act(id),'ff-hotspot');b.dataset.place=id;
    b.classList.toggle('ff-invited',area==='forest'&&((m.phase==='to-friend'&&m.host===id)||(m.phase==='to-mailman'&&id==='mailman')||(m.phase==='return-home'&&id==='home')));hotspots.append(b);
  }
}
function act(id){if(panel||['sleeping','finished'].includes(state.mail().phase))return;state.record('place_tapped',{placeId:id,area,matchesLetter:state.canPuzzle(id),distance:area==='forest'&&places[id]?Math.round(Math.hypot(world.position.x-places[id].x,world.position.z-places[id].z)*10)/10:null});if(area==='forest'){
  const destination=places[id];if(!destination)return;
  const p=world.position;if(Math.hypot(p.x-destination.x,p.z-destination.z)>3.2){world.route(id);say('Folge Fuchs zu '+(C.hosts[id]?.name||(id==='home'?'deinem Zuhause':'dem Briefträger'))+'.');return;}
  if(id==='home')go('den');else if(id==='mailman'){if(state.mail().phase==='to-mailman')showLetter(true);}else meet(id);
}else if(id==='outside'){if(state.mail().phase==='den-letter'&&!state.waiting())showLetter(false);else go('forest');}}
// Picture-only touch targets sit on the calibrated painting; routes still use the actual world destinations.
function map(){
  state.record('map_opened',{area});open('map');const card=h('section',{class:'ff-card ff-map-card'});overlay.append(card);
  const board=h('div',{class:'ff-map ff-map-storybook','aria-label':'Bildkarte des Waldes'}),mail=state.mail();
  const links=document.createElementNS('http://www.w3.org/2000/svg','svg');links.setAttribute('viewBox','0 0 1536 1024');links.setAttribute('aria-hidden','true');links.classList.add('ff-map-links');board.append(links);
  for(const [id,p]of Object.entries({...places,...extraMapPlaces})){
    if(id==='mailman')continue;
    const b=button(p.name,p.picture,()=>{if(area!=='forest')go('forest');else close();world.route(id);});
    const pin=mapPin(id),[ax,ay]=mapPoint(p.x,p.z);
    b.removeAttribute('title'); // Picture-only pins; keep the accessible destination name.
    b.replaceChildren(id==='home'?FK.hudArt.element('den'):FK.friendsArt.portrait(id));b.dataset.place=id;if(id==='home')b.classList.add('ff-map-home');
    const line=document.createElementNS(links.namespaceURI,'line');for(const [key,value]of Object.entries({x1:ax*1536,y1:ay*1024,x2:pin.x*1536,y2:pin.y*1024}))line.setAttribute(key,String(value));links.append(line);
    const invited=mail.phase==='to-friend'&&mail.host===id||mail.phase==='return-home'&&id==='home';b.classList.toggle('ff-map-invited',invited);
    // Only a friend with a letter gets the envelope; the way home to sleep is highlighted without one.
    if(invited&&id!=='home')b.append(h('span',{class:'ff-map-invitation'},FK.hudArt.element('letter')));
    b.style.left=(pin.x*100)+'%';b.style.top=(pin.y*100)+'%';board.append(b);
  }
  // One steady dot above every pin marks the exact current position (in the den: at home).
  const here=area==='forest'?world.position:places.home,[hx,hy]=mapPoint(here.x,here.z);
  const me=h('div',{class:'ff-map-here',role:'img','aria-label':'Hier ist Fuchs'});
  me.style.left=(hx*100)+'%';me.style.top=(hy*100)+'%';board.append(me);
  // Keep picture-only 64 px pins separated on phones; the map pans sideways. It opens so that Fuchs and the
  // current destination are both in view; when they are too far apart for a narrow screen, the destination wins.
  const goal=board.querySelector('.ff-map-invited'),gx=goal?parseFloat(goal.style.left)/100:hx;
  const scroller=h('div',{class:'ff-map-scroll'},board);card.append(scroller);
  const width=scroller.scrollWidth,view=scroller.clientWidth,both=Math.abs(gx-hx)*width<=view-96,centre=both?(hx+gx)/2:gx;
  scroller.scrollLeft=Math.max(0,Math.min(width-view,centre*width-view/2));board.querySelector('button')?.focus({preventScroll:true});
  if(mail.phase==='to-mailman'){
    const b=button('Zum Briefträger','mailman',()=>{if(area!=='forest')go('forest');else close();world.route('mailman');},'ff-map-courier');
    b.removeAttribute('title');b.replaceChildren(FK.friendsArt.portrait('mailman'));b.dataset.place='mailman';card.append(b);
  }
}
function meet(id){
  if(!state.canPuzzle(id)){const m=state.mail(),toward=m.phase==='to-friend'?m.host:m.phase==='to-mailman'?'mailman':m.phase==='return-home'?'home':null,name=C.hosts[id]?.name||(extraMapPlaces[id]?mapPin(id).label:'');
    state.record('friend_unavailable',{host:id,reason:m.phase==='to-friend'?'wrong_letter':m.phase==='return-home'?'return_home':'needs_letter'});
    // A visit still shows something: the friend does a little trick and points the way.
    world.visit?.(id,toward);
    FK.ui.toast(m.phase==='return-home'?name+' winkt. Fuchs geht nach Hause schlafen.':m.phase==='to-friend'?name+' zeigt dir den Weg zu '+(C.hosts[m.host]?.name||'deinem Freund')+'.':m.phase==='to-mailman'?name+' zeigt dir den Weg zum Briefträger.':'Dein Brief zeigt dir deinen Freund.');return;}
  const game=FK.friendsLibrary.pick(id);if(!game){state.record('friend_unavailable',{host:id,reason:'not_reviewed'});
    // Never strand the child: the letter goes to a friend who can play, and the trail leads there (release review R-2).
    if(state.retarget()){syncMail();const to=state.mail().host;world.visit?.(id,to);FK.ui.toast((C.hosts[id]?.name||'Dein Freund')+' schickt dich weiter zu '+(C.hosts[to]?.name||'einem anderen Freund')+'.');return;}
    FK.ui.toast("Dieses Rätsel wartet noch auf die Freigabe von Erwachsenen.");return;}
  // a short close shot of the two friends, then the puzzle opens
  world.thanks?.prepare(id);
  if(framing)return;const wait=world.frame?.(id)||0;framing=true;
  setTimeout(()=>{framing=false;if(!state.canPuzzle(id)||panel==='puzzle')return;state.record('friend_visited',{host:id,puzzleId:game.id});if(panel)close();world.pause(true);world.thanks?.prepare(id);visited=id;
    // A child is playing now: the parents' area asks its calculation again (js/core/adult.js).
    if(FK.playLog.recording())FK.adult?.lock();
    FK.friendsLibrary.visit(game);},wait*1000);
}
function sequence(item,finish=false){
  finalSleep=finish;returnArea=area;
  close();open('animation');root.dataset.area='den';world.setArea('den');world.sequence(item,{hold:finish});overlay.classList.add('ff-animation-overlay');
  if(!finish)overlay.append(button('Animation überspringen','skip',()=>endSequence(true),'ff-skip'));
  say('Gute Nacht, kleiner Fuchs.');
}
function showSessionEnd(){
  open('session-end');overlay.classList.remove('ff-animation-overlay');overlay.classList.add('ff-session-end-overlay');
  const count=state.mail().session.completed,P=FK.player,who=P.who();
  overlay.append(h('section',{class:'ff-card ff-session-end',role:'status'},FK.friendsArt.portrait('fox-sleep'),h('h2',{text:'Gute Nacht, Fuchs!'}),h('p',{text:(who==='guest'?'Der Gast':P.label(who))+' hat '+count+' '+(count===1?'Brief':'Briefe')+' geschafft.'}),
    h('div',{class:'ff-session-buttons'},h('button',{type:'button',class:'ff-button has-label',onclick:()=>FK.go('players')},FK.playerPicture(who),h('span',{text:'Wer spielt?'})),lockButton('Neue Runde'))));
}
function endSequence(skipped=false){
  if(finalSleep){if(state.mail().phase==='sleeping'&&!state.finishLetterSession()){saveStatus();return;}showSessionEnd();return;}
  world.skip();overlay.classList.remove('ff-animation-overlay');if(state.get().animation&&!state.finishAnimation(skipped)){saveStatus();return;}go(returnArea);
}
FK.screen('friends',{
  build(el){root=el;root.classList.add('ff-game');root.dataset.area=area;canvas=h('canvas',{class:'ff-world','aria-label':'Dreidimensionale Waldwelt'});hotspots=h('div',{class:'ff-hotspots'});nav=h('nav',{class:'ff-nav','aria-label':'Waldmenü'});overlay=h('div',{class:'ff-overlay',hidden:true,role:'dialog','aria-label':'Waldaktivität','aria-modal':'true'});statusBar=h('div',{class:'ff-save-status',role:'alert',hidden:true});caption=h('div',{class:'ff-caption','aria-live':'polite'});nearButton=button('Mit Freund sprechen','check',()=>act(world.near),'ff-near');nearButton.hidden=true;
    overlay.addEventListener('pointerdown',e=>{backdropTap=e.isPrimary&&e.button===0&&e.target===overlay&&['map','letter'].includes(panel)?{id:e.pointerId,x:e.clientX,y:e.clientY,panel}:null;});
    overlay.addEventListener('pointermove',e=>{if(backdropTap&&Math.hypot(e.clientX-backdropTap.x,e.clientY-backdropTap.y)>8)backdropTap=null;});
    overlay.addEventListener('pointercancel',()=>{backdropTap=null;});
    overlay.addEventListener('pointerup',e=>{const tap=backdropTap;backdropTap=null;if(tap&&tap.id===e.pointerId&&tap.panel===panel&&e.target===overlay&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=8){e.preventDefault();e.stopPropagation();
      // In the den, a tap anywhere around the opened letter also sets off: the letter leads out of the den (owner, 5 Dec 2026).
      if(tap.panel==='letter'&&area==='den')go('forest');else close();}});
    doorScene=h('div',{class:'ff-den-door',html:doorSVG,'aria-hidden':'true'});
    denEnvelope=button('Brief öffnen','letter',()=>showLetter(false),'ff-den-envelope');
    fader=h('div',{class:'ff-fader','aria-hidden':'true'});
    root.append(canvas,doorScene,denEnvelope,hotspots,nav,nearButton,caption,fader,overlay,statusBar);
    let storage;try{storage=window.localStorage;}catch{storage={getItem(){throw new Error('storage blocked');},setItem(){throw new Error('storage blocked');},removeItem(){}};}
    state=window.FriendsState.create({storage,content:C,puzzleHosts:()=>FK.friendsLibrary.forPlayer(true).map(g=>g.host),eligible:host=>!FK.puzzleReview||FK.friendsLibrary.forPlayer().some(g=>g.host===host&&FK.puzzleReview.ready(g.id)),development:FK.DEV_SITE===true||new URLSearchParams(location.search).get('dev')==='1',namespace:FK.player?.namespace()||'',onStatus:()=>queueMicrotask(saveStatus),appVersion:()=>FK.VERSION,logContext:()=>({screen:FK.current(),viewport:{width:innerWidth,height:innerHeight},textCase:FK.text.mode()})});
    // An adult has just started a round for this child in the parents' area.
    const letters=FK.player?.takeStart()||0;if(letters)state.startLetterSession(letters);
    FK.friends=state;letterHeld=state.waiting();
    FK.on('settings',event=>{if(event.key==='developerMode')renderNav();});
    // Released Rätsel can change while playing (review data loads or is withdrawn): keep the open letter playable.
    // While no Rätsel is released the den has no letter; it comes through the flap as soon as the review data arrives.
    // The parents can also switch a child's Rätsel on or off (js/friends/choices.js).
    for(const change of ['puzzle-review-change','choices-change'])FK.on(change,()=>{const held=letterHeld;state.retarget();letterHeld=state.waiting();syncMail();if(!panel){renderNav();renderHotspots();}if(held&&!letterHeld&&area==='den'&&!panel)say(letterArrived);});
    audio=createAudio(()=>{const forest=FK.settings.get('ambience');return {...state.audioSettings(),...(forest===undefined?{}:{ambience:forest})};},()=>world?.soundscape);FK.friendsAudio=audio;
    world=createWorld(canvas,{position:()=>state.get().world,onPosition:(x,z,region)=>state.position(x,z,region),onMove:e=>state.record(e.event,e),onNear:()=>{},onAction:act,onAnimationEnd:()=>endSequence(false),onProject:items=>{positionDoor();const bar=items.some(p=>p.visible)?menuArea():null;for(const p of items){const b=hotspots.querySelector(`[data-place="${p.id}"]`);if(!b)continue;b.hidden=!p.visible;if(p.visible){b.style.left=p.x+'px';b.style.top=clearOfMenu(p.x,p.y,bar)+'px';}}}});
    if(FK.CHANNEL!=='main'&&FK.playLog.development()){tests=createTestPanel({root,go:()=>{if(area!=='forest')go('forest');},relight:syncMail,thank:id=>{if(area==='forest'&&!panel)thank(id);}});root.append(tests.list);canvas.addEventListener('pointerdown',tests.close);}
    FK.friendsView=()=>({...world.diagnostics,soundscape:world.soundscape});renderNav();renderHotspots();saveStatus();
    const interrupted=state.get().animation;if(interrupted)state.finishAnimation(true);
    if(['return-home','sleeping','finished'].includes(state.mail().phase)){go('den',true);}
    else say(state.mail().phase==='den-letter'?(state.waiting()?noLetterYet:letterArrived):'Dein Brief wartet auf dich. Er zeigt dir, wen du besuchen kannst.');
    syncMail();
    // The den appears with its painting and its finished Fuchs; what the child opens next is made ready meanwhile.
    FK.pictures.hold(root,Promise.all([FK.pictures.preload('assets/forest-friends/den-v2.webp',{pin:true}),world.ready]),4000);
    world.ready.then(()=>FK.pictures.preload(['assets/interface/letter-paper.webp','assets/forest-friends/character-portraits.webp','assets/interface/navigation-symbols.webp','assets/interface/navigation-back.webp','assets/interface/navigation-close.webp','assets/interface/den-marker.webp','assets/interface/exit-symbol.webp','assets/waldatelier/forest-objects.webp','assets/forest-friends/world-map.webp'],{pin:true}));
    document.addEventListener('visibilitychange',()=>{tick();if(document.hidden){if(panel==='puzzle'&&activeMs){state.duration(host,activeMs);activeMs=0;}state.record('pause',{reason:'hidden'});state.flushLog();}else state.record('resume',{reason:'visible'});});
    window.addEventListener('pagehide',()=>{tick();if(panel==='puzzle'&&activeMs){state.duration(host,activeMs);activeMs=0;}state.record('session_end');state.flushLog();});
    root.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel){e.preventDefault();e.stopPropagation();if(panel==='session-end')return;if(panel==='animation')endSequence(true);else close();}if(e.key==='Tab'&&panel){const list=[...overlay.querySelectorAll('button:not(:disabled),a,input')].filter(el=>!el.hidden);const first=list[0],last=list.at(-1);if(e.shiftKey&&document.activeElement===first){last?.focus();e.preventDefault();}else if(!e.shiftKey&&document.activeElement===last){first?.focus();e.preventDefault();}}});
  },
  enter(){if(state?.mail().phase==='finished'){if(!finalSleep){world.setArea('den');world.sequence('sleep',{hold:true});finalSleep=true;}showSessionEnd();return;}world?.pause(!!panel);
    // The back arrow during the celebration: the letter is done, so the friend says thank you all the same.
    const id=visited;visited=null;if(id&&solved(id)){FK.friendsPuzzleCompleted(id);return;}
    if(state?.mail().phase==='to-mailman'&&!thanking)world?.summonMailman();renderHotspots();syncMail();},leave(){world?.pause(true);}
});
// Right after its Rätsel a friend says thank you, at its own place (js/friends/thanks/). Nothing of it is counted or kept:
// the letter is done before it begins, and whatever happens the way goes on as without it.
async function thank(id,onward=()=>{}){
  if(!world.thanks?.has(id)){onward();return;}
  thanking=id;root.classList.add('ff-thanking');renderHotspots();world.mailTarget(null);
  const done=()=>{if(thanking!==id)return;thanking=null;root.classList.remove('ff-thanking');tests?.sky();renderHotspots();syncMail();onward();};
  if(!await world.thanks.start(id,{cue:c=>audio.cue(c),done})&&!world.thanks.on)done();
}
/** The letter to this friend is done: the screen of the Rätsel notes that itself, before its celebration. */
const solved=id=>state.mail().host===id&&['to-mailman','return-home'].includes(state.mail().phase);
// Shared book callbacks return to the paused world before opening a round/saved sheet.
FK.friendsPuzzleCompleted=id=>{
  const matching=state.mail().host===id;
  if(matching&&state.mail().phase==='to-friend'&&!state.completeMail(id)){saveStatus();return;}
  visited=null;if(solved(id)&&world.thanks?.has(id))thanking=id;
  if(FK.current()!=='friends')FK.go('friends');
  go(state.mail().phase==='den-letter'?'den':'forest');
  if(thanking)thank(id,()=>onward(matching));else onward(matching);
};
function onward(matching){
  if(matching&&state.mail().phase==='return-home'){syncMail();say('Alle Briefe geschafft. Folge dem Pfeil nach Hause zum Schlafen.');}
  if(matching&&state.mail().phase==='to-mailman'){world.summonMailman();syncMail();state.record('courier_waiting',{distance:Math.round(Math.hypot(world.position.x-world.mailman.x,world.position.z-world.mailman.z)*10)/10});say('Danke fürs Helfen! Der Briefträger wartet mit einem neuen Brief auf dich. Folge dem Pfeil.');}
}
FK.friendsStartRound=id=>{if(area==='forest')act(id);};
FK.friendsStartSession=limit=>{
  if(!state.startLetterSession(limit)){saveStatus();return false;}
  finalSleep=false;world.skip();if(FK.current()!=='friends')FK.go('friends');go('den',true);return true;
};
FK.go('friends');
