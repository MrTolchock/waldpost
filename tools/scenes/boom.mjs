// The boom of four floating logs swings open in the current: calculated once with Rapier, played back in the game (js/friends/boards/pool.js).
// npm install --no-save @dimforge/rapier3d-compat@0.21.0 && node tools/scenes/boom.mjs
import R from '@dimforge/rapier3d-compat';import fs from 'fs';await R.init();
const N=4,L=.19,r=.05,GAP=.014,Z=1,WATER=-.04,X0=-(N*L+(N-1)*GAP)/2,w=new R.World({x:0,y:-9.4,z:0});w.timestep=1/240;
const fix=(d,x,y,z)=>w.createCollider(d.setFriction(.3).setRestitution(.1),w.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(x,y,z)));
for(const s of [-1,1]){fix(R.ColliderDesc.cylinder(.3,.045),s*.49,0,Z);fix(R.ColliderDesc.cuboid(1.5,.3,.3),s*1.95,-.02,Z-.24);}
const logs=[],q=Math.SQRT1_2;let prev=w.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(.49,WATER,Z));
for(let i=N-1;i>=0;i--){const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(X0+L/2+i*(L+GAP),WATER+.008,Z).setRotation({x:0,y:0,z:-q,w:q}).setLinearDamping(.2).setAngularDamping(1.2));
 w.createCollider(R.ColliderDesc.cylinder(L/2,r).setDensity(560+(i%2)*90).setFriction(.3).setRestitution(.1),b);
 const at=i===N-1?{x:0,y:0,z:0}:{x:0,y:-(L/2+GAP/2),z:0};w.createImpulseJoint(R.JointData.spherical(at,{x:0,y:i===N-1?.49-(X0+L/2+i*(L+GAP)):L/2+GAP/2,z:0}),prev,b,true);logs[i]=b;prev=b;}
const flow=p=>{const k=Math.min(1,Math.max(0,(p.z-1.02)/.28)),m=Math.exp(-((p.x/.4)**2));return {x:1.5*k,z:.8*(1-k)*m+.05*k*Math.sin(p.x*4)};};
const out=[],FPS=30,T=4.2;let c=0;
for(let i=0;i<=T*240;i++){
 if(i%8===0)out.push(logs.map(b=>{const p=b.translation(),o=b.rotation();return [p.x,p.y,p.z,o.x,o.y,o.z,o.w].map(v=>+v.toFixed(4));}));
 for(const b of logs){b.resetForces(false);b.resetTorques(false);const o=b.rotation(),p=b.translation(),v=b.linvel(),a=b.angvel();
  // axis of the log = its y axis turned
  const ax={x:2*(o.x*o.y-o.w*o.z),y:1-2*(o.x*o.x+o.z*o.z),z:2*(o.y*o.z+o.w*o.x)};
  for(const s of [-.4,-.13,.13,.4]){const d={x:ax.x*L*s,y:ax.y*L*s,z:ax.z*L*s},P={x:p.x+d.x,y:p.y+d.y,z:p.z+d.z},V={x:v.x+a.y*d.z-a.z*d.y,y:v.y+a.z*d.x-a.x*d.z,z:v.z+a.x*d.y-a.y*d.x},u=flow(P);
   const wave=WATER+.006*Math.sin(P.x*9-i/240*5),sub=Math.min(1,Math.max(0,(wave-(P.y-r))/(2*r))),vol=Math.PI*r*r*L/4;
   b.addForceAtPoint({x:(u.x-V.x)*2.3*sub,y:vol*1000*9.4*sub-V.y*2.6*sub,z:(u.z-V.z)*2.3*sub},P,true);}}
 w.step();}
const e=out[0],l=out.at(-1);console.log('start',e.map(x=>x.slice(0,3).join()),'end',l.map(x=>x.slice(0,3).join()));for(const t of [.5,1,1.5,2,3])console.log(t,out[t*30].map(x=>x[0].toFixed(2)+','+x[2].toFixed(2)).join('  '));
fs.writeFileSync(new URL('../../js/friends/boards/boom.js',import.meta.url),'/* The log boom swinging open, 30 pictures a second, four logs each (x, y, z, quaternion): calculated by tools/scenes/boom.mjs. */\nexport const FPS='+FPS+',BOOM='+JSON.stringify(out)+';\n');
