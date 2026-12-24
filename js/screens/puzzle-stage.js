/* The stage of a Rätsel (version 13, «The answer happens»): copies of the painted pictures move on a layer over the paper,
   while the Aufgabe below stays as it is. close() takes everything back at once, so a second tap, a turned screen or
   leaving the Rätsel never leaves anything behind. After close() no step of a scene goes on.
   With reduced motion every move is its end state; only hold() still takes time, so that the child can see it. */
(function () {
  'use strict';
  const FK=window.FK,h=FK.h;
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eases={line:u=>u,in:u=>u*u,out:u=>1-(1-u)**2,both:u=>u<.5?2*u*u:1-2*(1-u)**2,land:u=>1+2*(u-1)**3+(u-1)**2};
  const shape=a=>'translate('+a.x.toFixed(1)+'px,'+a.y.toFixed(1)+'px) rotate('+a.r.toFixed(1)+'deg) scale('+(a.s*a.flip).toFixed(3)+','+a.s.toFixed(3)+')';
  // Small gestures of a picture where it stands. px is the size of the movement.
  const gestures={
    hop:(px=10)=>[{transform:'none'},{transform:'translateY('+-px+'px) scale(.97,1.04)',offset:.38},{transform:'scale(1.05,.94)',offset:.76},{transform:'none'}],
    shake:(px=6)=>[0,-1,1,-1,1,-.5,0].map(k=>({transform:'translateX('+k*px+'px) rotate('+k*px*.5+'deg)'})),
    pop:()=>[{transform:'scale(.5)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.7},{transform:'none',opacity:1}],
    sway:(deg=8)=>[0,-1,1,-.6,.6,0].map(k=>({transform:'rotate('+k*deg+'deg)'})),
    ring:(deg=22)=>[0,-1,1,-.8,.8,-.4,0].map(k=>({transform:'rotate('+k*deg+'deg)',transformOrigin:'50% 4%'})),
    breathe:()=>[{transform:'none'},{transform:'scale(1.045,1.07)'},{transform:'none'}],
    nod:(deg=10)=>[0,1,-.3,1,0].map(k=>({transform:'rotate('+k*deg+'deg)'})),
    stitch:(px=12)=>[0,1,0,1,0,1,0].map(k=>({transform:'translateY('+k*px+'px) rotate('+-k*8+'deg)'})),
    wriggle:()=>[1,.86,1.08,.86,1.08,1].map(k=>({transform:'scale('+k+','+(2-k)+')'})),
    turn:()=>[{transform:'scaleX(1)'},{transform:'scaleX(-1)',offset:.3},{transform:'scaleX(-1)',offset:.6},{transform:'scaleX(1)'}],
    glow:()=>[{transform:'none'},{transform:'scale(1.16) rotate(20deg)'},{transform:'scale(1) rotate(40deg)'}],
    bite:()=>[{transform:'none'},{transform:'scale(.92,.9)'},{transform:'none'}]
  };
  function open(paper) {
    const layer=h('div',{class:'puzzle-stage','aria-hidden':'true'}),undo=[],timers=new Set(),running=new Set();let live=true;
    layer.style.height=paper.scrollHeight+'px';paper.append(layer);
    // Places are measured in the layer's own pixels, also where the whole screen is shown smaller.
    function at(node){const a=node.getBoundingClientRect(),b=layer.getBoundingClientRect(),k=b.width?layer.offsetWidth/b.width:1;return {x:(a.left-b.left+a.width/2)*k,y:(a.top-b.top+a.height/2)*k,w:a.width*k,h:a.height*k};}
    // Steps wait for these promises. After close() they never resolve, so a stopped scene simply ends.
    const pause=ms=>new Promise(done=>{const t=setTimeout(()=>{timers.delete(t);if(live)done();},ms);timers.add(t);});
    const wait=ms=>calm()?Promise.resolve():pause(ms);
    function run(node,frames,ms,{delay=0,times=1,keep=false,easing='linear'}={}){
      const last=()=>{const f=frames.at(-1);for(const k of ['transform','opacity'])if(f[k]!==undefined)node.style[k]=f[k];};
      return new Promise(done=>{
        if(!live)return;
        if(calm()){if(keep)last();done();return;}
        const move=node.animate(frames,{duration:ms,delay,iterations:times,easing,fill:'both'});running.add(move);
        move.onfinish=()=>{running.delete(move);if(!live)return;if(keep)last();move.cancel();done();};
      });
    }
    const pose=a=>{a.node.style.transform=shape(a);a.node.style.opacity=a.o;return a;};
    // An actor is one painted picture (a library id or a copied node) that knows where it is, how big and how it is turned.
    function actor(look,{x=0,y=0,w=60,s=1,r=0,o=1,flip=1,cls='',behind=false}={}){
      const inner=h('span',{class:'puzzle-actor-look'},typeof look==='string'?FK.puzzleUI.picture(look):look),node=h('span',{class:'puzzle-actor '+cls},inner);
      Object.assign(node.style,{width:w+'px',height:w+'px',margin:-w/2+'px 0 0 '+-w/2+'px'});
      behind?layer.prepend(node):layer.append(node);
      return pose({node,inner,x,y,w,s,r,o,flip});
    }
    // Hides a part of the Aufgabe while its copy plays; close() shows it again.
    function hide(node){const was=node.style.visibility;node.style.visibility='hidden';undo.push(()=>{node.style.visibility=was;});return node;}
    // w: the size it will grow to. The copy is drawn that big from the start, so that it stays sharp.
    function take(node,{w,...options}={}){const p=at(node),size=Math.max(p.w,p.h),a=actor(node.cloneNode(true),{x:p.x,y:p.y,w:w||size,s:w?size/w:1,...options});a.home={x:a.x,y:a.y,s:a.s,r:0,o:1};hide(node);return a;}
    function mark(node,...classes){node.classList.add(...classes);undo.push(()=>node.classList.remove(...classes));return node;}
    const unmark=(node,...classes)=>{const had=classes.filter(c=>node.classList.contains(c));node.classList.remove(...had);undo.push(()=>node.classList.add(...had));return node;};
    // Moves a part of the Aufgabe itself, for example the sentence that becomes the title of its scene.
    function shift(node,{x=0,y=0,s=1},ms=260){
      const was=node.style.transform,to='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+s.toFixed(3)+')';
      undo.push(()=>{node.style.transform=was;});return run(node,[{transform:'none'},{transform:to}],ms,{easing:'ease-in-out',keep:true});
    }
    function write(node,text){const was=node.textContent;node.textContent=text;undo.push(()=>{node.textContent=was;});return node;}
    /* Moves an actor. arc: height of the throw; hops: little jumps on the way; wave: swimming up and down; drift: floating
       from side to side; buzz: an insect's flight; roll: degrees it turns while rolling. */
    function go(a,to,ms,{delay=0,arc=0,hops=0,hop=10,wave=0,waves=2,drift=0,buzz=0,roll=0,ease='both'}={}){
      const from={x:a.x,y:a.y,s:a.s,r:a.r,o:a.o},phase=buzz?Math.random()*6:0,f=eases[ease];
      Object.assign(a,to);
      const end={x:a.x,y:a.y,s:a.s,r:a.r+roll,o:a.o},steps=calm()?1:Math.max(6,Math.round(ms/45));a.r=end.r%360;
      const frames=Array.from({length:steps+1},(_,i)=>{
        const u=i/steps,e=f(u),still=Math.sin(Math.PI*u),mix=k=>from[k]+(end[k]-from[k])*e;
        // It appears at the beginning of its way and vanishes only at the end of it.
        const seen=end.o<from.o?Math.max(0,(u-.6)/.4):Math.min(1,u/.4);
        return {opacity:(from.o+(end.o-from.o)*seen).toFixed(3),transform:shape({flip:a.flip,s:mix('s'),
          x:mix('x')+buzz*Math.cos(u*9+phase)*still+drift*Math.sin(2*Math.PI*waves*u)*Math.min(1,still*2),
          y:mix('y')-arc*still-(hops?Math.abs(Math.sin(Math.PI*hops*u))*hop:0)+wave*Math.sin(2*Math.PI*waves*u)*Math.min(1,still*2)+buzz*Math.sin(u*13+phase)*still,
          r:mix('r')+(buzz?Math.sin(u*13+phase)*10*still:0)+(wave?Math.cos(2*Math.PI*waves*u)*5*still:0)+(drift?Math.cos(2*Math.PI*waves*u)*26*still:0)})};
      });
      return run(a.node,frames,ms,{delay,keep:true}).then(()=>pose(a));
    }
    // A gesture of an actor (its inner picture) or of a part of the Aufgabe, also where shift() put it; it ends as it began.
    function gesture(who,name,ms=420,{size,...options}={}){
      const node=who.inner||who,base=node.style.transform,frames=gestures[name](size);
      return run(node,base&&base!=='none'?frames.map(f=>({...f,transform:base+(f.transform==='none'?'':' '+f.transform)})):frames,ms,{easing:'ease-in-out',...options});
    }
    // The same actor in another painted pose.
    const swap=(a,id)=>{a.inner.replaceChildren(FK.puzzleUI.picture(id));return a;};
    const off=a=>a.node.remove();
    // soft: the scene has come to its end and melts into the Aufgabe as it was.
    function close(soft){
      if(!live)return;live=false;timers.forEach(clearTimeout);running.forEach(m=>m.cancel());
      undo.reverse().forEach(back=>back());
      if(!soft||calm()){layer.remove();return;}
      layer.animate([{opacity:1},{opacity:0}],{duration:200,fill:'both'}).onfinish=()=>layer.remove();
    }
    return {layer,at,actor,take,hide,mark,unmark,shift,write,go,gesture,swap,off,run,wait,hold:pause,close,calm,get live(){return live;}};
  }
  FK.puzzleStage={open};
})();
