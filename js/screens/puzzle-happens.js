/* After a right answer it happens (14.1): what she built or shared is used, and only then the next Aufgabe comes.
   Two Rätsel have it. Everything depends on the time only (draw), so a slow device shows the same scene, and with reduced
   motion it stays as before. The friends are the painted portraits themselves, cut at the joints; nothing new is drawn.

   Zahlen zerlegen: once the bridge fits, the Steinbock jumps up, trots over it and jumps down beside the fir. He takes one
   step for every field, so the whole gap can be seen and heard once more. Every hoof stays where it stands, and the leg between hoof and hip follows.

   Mengen verteilen: the friends eat their berries, all of them one berry at the same time. Whoever has as many as the others
   is done together with them. */
(function () {
  'use strict';
  const FK=window.FK,h=FK.h;
  const RISE=.3,DOWN=.36,REST=.6;                       // seconds: up onto the bridge, down from it, standing at the end
  // Outlines and hips in the portrait's own field of 960 × 960. Far legs lie behind the body, near legs before it.
  const PARTS={
    farBack:{hip:[330,655],hoof:[352,860],cut:[[262,640],[400,640],[400,740],[425,880],[300,880],[272,790],[261,735],[285,700]]},
    farFront:{hip:[588,640],hoof:[610,860],cut:[[555,610],[640,600],[640,740],[675,880],[580,885],[577,845],[549,800],[546,720],[560,670]]},
    body:{cut:[[130,420],[470,400],[500,480],[545,520],[640,515],[700,440],[700,620],[648,625],[612,662],[572,668],[555,684],[520,692],[488,684],[474,684],[470,702],[330,702],[300,690],[288,694],[270,707],[240,712],[205,704],[182,680],[130,680]]},
    head:{hip:[590,480],cut:[[230,30],[860,30],[860,540],[660,540],[655,520],[610,545],[560,535],[520,500],[508,440],[460,390],[440,290],[230,290]]},
    nearBack:{hip:[240,650],hoof:[222,880],cut:[[178,650],[192,615],[222,592],[255,590],[285,608],[300,640],[300,690],[262,732],[261,770],[275,800],[285,900],[140,900],[150,720]]},
    nearFront:{hip:[520,634],hoof:[532,882],cut:[[464,634],[475,600],[505,582],[538,582],[565,600],[574,634],[560,670],[545,720],[548,800],[577,845],[585,900],[460,900],[462,720]]}
  };
  const LEGS=['nearBack','farFront','farBack','nearFront'],GROUND=880;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),soft=u=>{u=clamp(u);return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u;
  // Smooth way through [time, value] marks, resting at each of them.
  const through=(marks,t)=>{let i=0;while(i<marks.length-2&&t>marks[i+1][0])i++;const [a,b]=[marks[i],marks[i+1]];return mix(a[1],b[1],soft((t-a[0])/(b[0]-a[0])));};
  // Smooth way with a given speed at both ends.
  const glide=(a,b,va,vb,T,t)=>{const u=clamp(t/T),q=u*u,c=q*u;return (2*c-3*q+1)*a+(c-2*q+u)*va*T+(3*q-2*c)*b+(c-q)*vb*T;};

  /** The whole crossing as numbers: size of the picture, x of his middle, all in pixels. top: height of the logs. */
  function plan({size,from,left,right,to,top,fields}){
    const S=size,k=S/960,pace=clamp(1.5/fields,.112,.17),walk=pace*fields,up=RISE+.12,off=up+walk,T=off+DOWN+.1;
    const start=left+S*.34,end=right-S*.34,v=(end-start)/walk;
    const x=t=>t<.1?from:t<up?glide(from,start,0,v,up-.1,t-.1):t<off?start+v*(t-up):t<off+DOWN?glide(end,to,v,0,DOWN,t-off):to;
    const down=t=>through([[0,0],[.1,.05],[.2,0],[up-.04,0],[up+.05,.03],[up+.13,0],[off-.07,0],[off,.035],[off+.1,0],[off+DOWN-.06,0],[off+DOWN+.04,.05],[T+.12,0],[T+1,0]],t)*S;
    const leap=(t,a,b,ya,yb,high)=>{const u=clamp((t-a)/(b-a));return mix(ya,yb,u)+high*4*u*(1-u);};
    const y=t=>{
      const base=t<up?leap(t,.12,up,0,top,S*.2):t<off?top:leap(t,off,off+DOWN,top,0,S*.16);
      const trot=t>up&&t<off?Math.abs(Math.sin(Math.PI*(t-up)/pace))*S*.035:0;return base+trot-down(t);
    };
    const tilt=t=>through([[0,0],[.1,4],[.22,-17],[up-.02,3],[up+.12,0],[off-.06,0],[off+.08,-5],[off+DOWN*.7,13],[off+DOWN+.08,-2],[T+.14,0],[T+1,0]],t);
    const nod=t=>through([[0,0],[.1,5],[.24,-6],[up+.04,6],[up+.16,0],[off-.02,0],[off+.12,-5],[off+DOWN+.06,9],[T+.16,-4],[T+.36,0],[T+1,0]],t)+(t>up&&t<off?Math.sin(2*Math.PI*(t-up)/pace)*1.3*soft((t-up)*8)*soft((off-t)*8):0);
    // Where each hoof stands, from when to when. Diagonal hooves go together, one pair on every field.
    const stands={};
    LEGS.forEach((leg,i)=>{
      const pair=i<2?0:1,front=leg.endsWith('Front'),reach=(PARTS[leg].hoof[0]-480)*k,list=[{x:from+reach,y:0,a:-9,b:front?.11:.17}];
      for(let s=pair;s<fields;s+=2){
        // coming up, the second pair sets down once between the first two fields
        if(s===1)list.push({x:x(up+.3*pace)+reach,y:top,a:up-(front?.01:-.04),b:up+.55*pace});
        list.push({x:x(up+(s+.5)*pace)+reach,y:top,a:s?up+(s+.02)*pace:up-(front?.03:-.02),b:up+(s+.96)*pace});
      }
      const last=list.at(-1);last.b=Math.max(last.a+.05,Math.min(off+(front?-.05:.04),last.a+pace*1.1));
      list.push({x:to+reach,y:0,a:off+DOWN+(front?-.05:.03),b:99});stands[leg]=list;
    });
    function hoof(leg,t){
      const list=stands[leg];let i=list.length-1;while(i&&t<list[i].a)i--;
      const s=list[i],n=list[i+1];if(!n||t<=s.b)return {x:s.x,y:s.y,down:true};
      const u=clamp((t-s.b)/(n.a-s.b)),jump=s.y!==n.y;
      // Up he lifts the hooves first and then sets them forward, down the other way round, so no hoof goes through a log.
      const sx=jump?(n.y>s.y?u**1.5:1-(1-u)**1.5):soft(u),X=mix(s.x,n.x,sx),sy=jump?(n.y>s.y?1-(1-u)**2.2:clamp((X-right)/(n.x-right))**1.3):u;
      return {x:X,y:mix(s.y,n.y,sy)+Math.sin(Math.PI*u)*S*(jump?.1:.075),down:false};
    }
    const steps=Array.from({length:fields},(_,i)=>up+i*pace);
    return {T,up,off,pace,steps,x,y,tilt,nod,hoof,k,S,stands};
  }

  /** Builds him over the bridge. draw(seconds) sets one picture, close() takes him away again. */
  function openBridge(bridge){
    const banks=bridge.querySelectorAll('.puzzle-bridge-bank'),track=bridge.querySelector('.puzzle-bridge-track'),own=banks[0].firstElementChild;
    const box=bridge.getBoundingClientRect(),z=box.width?bridge.offsetWidth/box.width:1,at=n=>{const r=n.getBoundingClientRect();return {l:(r.left-box.left)*z,r:(r.right-box.left)*z,t:(r.top-box.top)*z,b:(r.bottom-box.top)*z};};
    const me=at(own),gap=at(track),there=at(banks[1]),wood=at(track.querySelector('.puzzle-log-wood')),fields=track.querySelectorAll('.puzzle-log-wood>i');
    const S=me.r-me.l,ground=me.t+S*GROUND/960,p=plan({size:S,from:(me.l+me.r)/2,left:gap.l,right:gap.r,to:(there.l+there.r)/2,top:ground-wood.t-1,fields:fields.length});
    const nodes={},rig=h('div',{class:'puzzle-crossing','aria-hidden':'true',style:{width:S+'px',height:S+'px'}});
    for(const [name,part]of Object.entries(PARTS)){
      const look=own.cloneNode(true);look.style.clipPath=outline(part.cut,960);
      look.style.transformOrigin=(part.hip||[480,GROUND]).map(v=>v/9.6+'%').join(' ');nodes[name]=look;rig.append(look);
    }
    bridge.append(rig);own.style.visibility='hidden';
    const pivot=[480,GROUND-210];
    function draw(t){
      const X=p.x(t),Y=p.y(t),a=p.tilt(t)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
      rig.style.transformOrigin=pivot.map(v=>v/9.6+'%').join(' ');
      rig.style.transform='translate('+(X-S/2).toFixed(2)+'px,'+(ground-S*GROUND/960-Y).toFixed(2)+'px) rotate('+(a*180/Math.PI).toFixed(2)+'deg)';
      nodes.head.style.transform='rotate('+p.nod(t).toFixed(2)+'deg)';
      const seen={};
      for(const leg of LEGS){
        const part=PARTS[leg],to=p.hoof(leg,t),lift=(GROUND-part.hoof[1])*p.k;
        // the hoof's place, seen from the tilted body, in the portrait's field
        const dx=(to.x-X)/p.k+480-pivot[0],dy=GROUND-(to.y-Y+lift)/p.k-pivot[1],q=[dx*c+dy*s+pivot[0],-dx*s+dy*c+pivot[1]];
        const rest=[part.hoof[0]-part.hip[0],part.hoof[1]-part.hip[1]],now=[q[0]-part.hip[0],q[1]-part.hip[1]];
        const L=Math.hypot(...rest),want=Math.hypot(...now)/L,stretch=clamp(want,.6,1.16),r0=Math.atan2(rest[0],rest[1]),r1=clamp(Math.atan2(now[0],now[1]),-1.1,1.1);
        nodes[leg].style.transform='rotate('+(-r1).toFixed(4)+'rad) scaleY('+stretch.toFixed(4)+') rotate('+r0.toFixed(4)+'rad)';
        seen[leg]={x:to.x,y:to.y,down:to.down,stretch:want,turn:r1};
      }
      p.steps.forEach((at,i)=>fields[i].classList.toggle('is-walked',t>=at));
      return {x:X,y:Y,legs:seen};
    }
    const close=()=>{rig.remove();own.style.visibility='';fields.forEach(f=>f.classList.remove('is-walked'));};
    const tones=[...track.querySelectorAll('.puzzle-log')].flatMap((n,i)=>Array(Number(n.dataset.answer)).fill(i));let said=0;
    return {plan:p,draw,close,layer:rig,seconds:p.T+REST,hear(t,sound){
      const n=p.steps.filter(at=>t>=at).length;if(n>said&&said<tones.length){said=n;sound.hoof(tones[n-1]);}
      if(said===tones.length&&t>=p.off+DOWN){said++;sound.star();}}};
  }

  // The heads of the four guests in the portrait's field of 350 × 350: outline of head and body, neck, and where the mouth is.
  const GUESTS={
    fox:{neck:[225,172],mouth:[284,146],head:[[100,20],[320,20],[320,152],[290,168],[262,180],[215,186],[175,181],[148,166],[100,145]],body:[[20,158],[330,158],[330,345],[20,345]]},
    mouse:{neck:[185,182],mouth:[256,156],head:[[40,10],[320,10],[320,165],[240,172],[225,189],[190,196],[150,190],[118,168],[40,155]],body:[[60,174],[310,174],[310,345],[60,345]]},
    bird:{neck:[215,146],mouth:[300,84],head:[[110,10],[330,10],[330,150],[290,158],[215,165],[140,150],[110,140]],body:[[20,138],[330,138],[330,345],[20,345]]},
    deer:{neck:[222,146],mouth:[284,122],head:[[130,10],[310,10],[310,130],[262,146],[238,152],[204,152],[184,132],[130,110]],body:[[50,138],[310,138],[310,345],[50,345]]}
  };
  const outline=(cut,size)=>'polygon('+cut.map(q=>q.map(v=>(v/size*100).toFixed(2)+'%').join(' ')).join(',')+')';
  // What is left of a berry after bites from the left: a scalloped edge. e: how much is gone, 0 to 1, of the drawn berry.
  const bitten=e=>{if(e<=0)return 'none';const x=14+72*e,edge=[];for(let i=0;i<=18;i++)edge.push((x+5*Math.abs(Math.sin(Math.PI*i/6))-3).toFixed(1)+'% '+(i/18*100).toFixed(1)+'%');return 'polygon('+edge.join(',')+',100% 100%,100% 0%)';};

  /** The guests eat. places: the row of plates. One berry takes `beat` seconds: it flies up and is gone after two or three bites. */
  function openBerries(places){
    const scene=places.parentElement,layer=h('div',{class:'puzzle-happens','aria-hidden':'true'});scene.append(layer);
    const box=layer.getBoundingClientRect(),z=box.width?layer.offsetWidth/box.width:1,at=n=>{const r=n.getBoundingClientRect();return {x:(r.left-box.left)*z,y:(r.top-box.top)*z,s:r.width*z};};
    const guests=[...places.children].map((place,i)=>{
      const own=place.querySelector('.forest-portrait'),g=GUESTS[own.dataset.character],p=at(own),parts={};
      const rig=h('div',{class:'puzzle-guest',style:{left:p.x+'px',top:p.y+'px',width:p.s+'px',height:p.s+'px'}});
      for(const name of ['body','head']){const look=own.cloneNode(true);look.style.clipPath=outline(g[name],350);look.style.transformOrigin=(name==='head'?g.neck:[175,325]).map(v=>v/3.5+'%').join(' ');parts[name]=look;rig.append(look);}
      const berries=[...place.querySelectorAll('.puzzle-picnic-berry>.puzzle-picture')].map(node=>{const b=at(node),copy=node.cloneNode(true);copy.classList.add('puzzle-berry-eaten');Object.assign(copy.style,{left:b.x+'px',top:b.y+'px',width:b.s+'px',height:b.s+'px'});return {node,copy,...b};});
      return {own,rig,parts,berries,i,mouth:[p.x+g.mouth[0]/350*p.s,p.y+g.mouth[1]/350*p.s],S:p.s};
    });
    for(const g of guests){layer.append(g.rig);g.own.style.visibility='hidden';}
    for(const g of guests)for(const b of g.berries){layer.append(b.copy);b.node.style.visibility='hidden';}
    const most=Math.max(...guests.map(g=>g.berries.length)),beat=clamp(2.6/most,.27,.5),fly=beat*.42,chewing=beat-fly,BITES=beat<.4?2:3,start=.3,end=start+most*beat;
    const bites=[];for(let k=0;k<most;k++)for(let j=1;j<=BITES;j++)bites.push(start+k*beat+fly+j*chewing/BITES);
    function draw(t){
      for(const g of guests){
        const n=g.berries.length,done=start+n*beat;let nod=0,chew=0;
        g.berries.forEach((b,k)=>{
          const t0=start+k*beat,u=clamp((t-t0)/fly),e=clamp((t-t0-fly)/chewing),gone=Math.floor(e*BITES+1e-6)/BITES;
          // at the mouth its left edge, and later the bitten edge, lies between the lips
          const x=g.mouth[0]-b.s*(.14+.72*gone),y=g.mouth[1]-b.s*.5;
          b.copy.style.transform='translate('+mix(0,x-b.x,soft(u)).toFixed(2)+'px,'+(mix(0,y-b.y,u)-Math.sin(Math.PI*u)*b.s*.35).toFixed(2)+'px)';
          b.copy.style.clipPath=bitten(gone);b.copy.style.zIndex=u<1?1:3;   // on its way it passes behind him
         b.copy.style.visibility=gone>=1?'hidden':'';
          if(u>0&&e<1){const bite=u<1?soft(u)*.35:Math.abs(Math.cos(Math.PI*e*BITES));nod=u<1?-5*Math.sin(Math.PI*u):8*bite;chew=u<1?0:1-bite;}
        });
        // the last one swallowed: a small jump for joy, each guest when his plate is empty
        const j=clamp((t-done-.06)/.4),hop=Math.sin(Math.PI*clamp((j-.2)/.6)),squash=Math.sin(Math.PI*clamp(j/.24))+Math.sin(Math.PI*clamp((j-.78)/.22))*.7;
        const jump='translateY('+(-hop*g.S*.16).toFixed(2)+'px) scale('+(1+squash*.05).toFixed(3)+','+(1-squash*.08).toFixed(3)+')';
        g.rig.style.transform=jump;g.parts.head.style.transform='rotate('+(nod-7*hop).toFixed(2)+'deg) scale('+(1+chew*.025).toFixed(3)+','+(1-chew*.035).toFixed(3)+')';
      }
      return {bites:bites.filter(b=>t>=b).length};
    }
    const close=()=>{layer.remove();for(const g of guests){g.own.style.visibility='';for(const b of g.berries)b.node.style.visibility='';}};
    let said=0;
    return {layer,guests,draw,close,beat,end,seconds:end+.7,hear(t,sound){const n=bites.filter(b=>t>=b).length;if(n>said){said=n;sound.munch(n%BITES===0);}}};
  }

  /** Plays what happens in this Rätsel and says how many milliseconds it takes; 0 with reduced motion. */
  function play(kind,node){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||!node.isConnected)return 0;
    const act=open[kind](node);let begun=0;
    const frame=now=>{
      if(!act.layer.isConnected||node.closest('.screen')?.hidden)return;
      begun=begun||now;const t=(now-begun)/1000;act.draw(t);act.hear(t,FK.sound);if(t<act.seconds)requestAnimationFrame(frame);
    };
    act.draw(0);requestAnimationFrame(frame);return Math.round(act.seconds*1000);
  }
  const open={bridge:openBridge,berries:openBerries};
  FK.puzzleHappens={open,play,plan};
})();
