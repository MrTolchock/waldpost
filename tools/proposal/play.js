/* The game's own forest on the page, one of its two states at a time, with the game's own sound. */
export async function start(host,which,{place,time,rain,secrets,progress}){
  progress('Loading the friends',.08);
  const {THREE,castReady,createForest,createWeather,createAudio}=await import(which==='new'?'./new.js':'./today.js');
  await castReady;progress('Growing the forest',.25);
  const test=location.hash==='#test',canvas=document.createElement('canvas');canvas.setAttribute('aria-label','The forest. Tap the ground and Fuchs walks there.');host.prepend(canvas);
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:test});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.setPixelRatio(test?1:Math.min(devicePixelRatio,1.5));
  const weather=createWeather(),none=()=>{},forest=createForest({renderer,software:false,onPosition:none,onAction:none,onMove:none,onNear:none,weather,secrets}),keys=new Set(),stick={x:0,z:0},off=new AbortController(),on={signal:off.signal};
  if(rain)weather.force(true,true,true);
  const audio=createAudio(()=>({ambience:true}),()=>forest.soundscape);audio.setArea('forest');   // it starts with the first touch, as browsers want it
  let clock=0,last=performance.now(),seen=true,frames=[],over=false,close=null,glide=0;
  const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(w&&h){renderer.setSize(w,h,false);forest.resize(w,h);}};
  forest.timeOfDay(time,true);for(let n=0;forest.build(24);n++){progress('Growing the forest',Math.min(.95,.25+n/260));await new Promise(r=>setTimeout(r));}
  forest.enter({x:place.at[0],z:place.at[1]});size();
  const ro=new ResizeObserver(size),io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;});ro.observe(host);io.observe(host);
  let down=null;canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
  canvas.addEventListener('pointerup',e=>{if(!down||close||Math.hypot(e.clientX-down[0],e.clientY-down[1])>14)return;const r=canvas.getBoundingClientRect();forest.pick((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);});
  addEventListener('keydown',e=>{if(/^Arrow/.test(e.key)&&seen&&!close&&document.activeElement===document.body){keys.add(e.key);e.preventDefault();}},on);addEventListener('keyup',e=>keys.delete(e.key),on);
  // a place with `eye` and `look` is seen from close by
  // `bring`: what the well's bucket brings next (secrets/well.js), again after every time while he is at that place
  let place0=place;const wish=()=>{if(place0.bring)forest.secrets?.of?.bucket?.bring?.(place0.bring);};wish();
  const eye=new THREE.Vector3(),aim=new THREE.Vector3(),was=new THREE.Vector3(),turn=new THREE.Quaternion(),q=new THREE.Quaternion(),m=new THREE.Matrix4(),up=new THREE.Vector3(0,1,0);
  const aimAt=p=>{close=p.eye&&p.look?p:null;if(close){eye.fromArray(p.eye);aim.fromArray(p.look);}frames=[];};
  const step=dt=>{clock+=dt;weather.step(dt);forest.update(dt,clock,{keys,stick});if(place0.bring&&!forest.fox.doing)wish();};
  const draw=(dt=0)=>{const c=forest.camera;glide=Math.max(0,Math.min(1,glide+(close?1:-1)*(FK.reduced||test?1:dt*1.2)));
    if(!glide){renderer.render(forest.scene,c);return;}
    was.copy(c.position);turn.copy(c.quaternion);const k=glide*glide*(3-2*glide),e=eye.clone().lerp(aim,-.35*Math.max(0,1-c.aspect));q.setFromRotationMatrix(m.lookAt(e,aim,up));c.position.lerp(e,k);c.quaternion.slerp(q,k);c.updateMatrixWorld(true);renderer.render(forest.scene,c);c.position.copy(was);c.quaternion.copy(turn);c.updateMatrixWorld(true);};
  const tick=now=>{if(over)return;requestAnimationFrame(tick);const ms=now-last,dt=Math.min(.1,ms/1000);last=now;if(!seen||document.hidden)return;step(dt);draw(dt);frames.push(ms);if(frames.length>90)frames.shift();};
  aimAt(place);if(!test)requestAnimationFrame(tick);
  const steps=(s,fps=60)=>{for(let i=0,n=Math.round(s*fps);i<n;i++)step(1/fps);};
  window.preview={THREE,forest,renderer,keys,stick,weather,draw,get time(){return clock;},step(s,{fps=60}={}){steps(s,fps);draw();}};
  return {forest,step:steps,draw,audio,go(p){place0=p;wish();forest.teleport(p.at[0],p.at[1]);aimAt(p);},stop(){over=true;off.abort();ro.disconnect();io.disconnect();audio.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();},get fps(){return frames.length>40?Math.round(1000/(frames.reduce((a,b)=>a+b)/frames.length)):0;}};
}
