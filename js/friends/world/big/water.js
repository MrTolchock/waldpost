/* All water of the forest in one shader: running brooks and still pools. What makes it look like water:
   - the surface: three layers of small waves (world/waves.js) that drift across each other, ruffled by gusts that wander
     over the pool; in a brook they run with the current;
   - the mirror: the wood, the lodge and the friends stand upside down in it, bent by the waves (big/mirror.js). Where
     there is no mirror (slow devices, water at another height) the leaves above are only hinted at;
   - the depth: clear at the bank, where the bed and the net of light on it show, then green, then dark;
   - the sun: it glitters on the waves that happen to face it;
   - the swamp: brown bog water, nearly still, with duckweed at its banks; it hardly mirrors and does not glitter;
   - rings where someone steps in, a fish rises or rain falls, and foam at stones and rapids.
   Costs stay small: everything rare (rings, stones, rain) is skipped while there is none of it. */
import {THREE} from '../../../scene/materials.js';
import {ringsAt, stonesAt} from '../textures.js';

const C = h => new THREE.Color(h);
/** Shared with the mirror: its picture, how to look a place up in it, and [how much of it shows, the height it is for]. */
export const mirrorAt = {map: {value: null}, matrix: {value: new THREE.Matrix4()}, on: {value: new THREE.Vector2(0, 0)}};
/** [how many of the rings and stones are in use, rain 0…1, evening 0…1]. */
export const waterNow = {value: new THREE.Vector4(0, 0, 0, 0)};
/** Goes up by one whenever water was really drawn: without water in the picture the mirror rests. */
export const waterSeen = {count: 0};

export function waterMaterial(look, fog) {
  if (look.M.water) return look.M.water;
  return look.M.water = new THREE.ShaderMaterial({
    name: 'water', transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
    uniforms: {uTime: {value: 3.7}, uNoise: {value: look.T.noise}, uWaves: {value: look.T.waves}, uShallow: {value: C('#6fb39c')}, uMid: {value: C('#1c6f72')}, uDeep: {value: C('#08303c')}, uFoam: {value: C('#f4faf4')}, uPeat: {value: C('#57512b')}, uBog: {value: C('#26281a')}, uWeed: {value: C('#5d7430')}, uSky: {value: C('#dcefe6')}, uLeaf: {value: C('#2d5a35')}, uSun: {value: C('#fff1c8')}, uDay: {value: C('#ffffff')}, uSunDir: {value: fog.sunDir},
      uMirror: mirrorAt.map, uMirrorM: mirrorAt.matrix, uMirrorOn: mirrorAt.on, uNow: waterNow, uRings: ringsAt, uStones: stonesAt, uOpen: {value: new THREE.Vector3(0, 0, 0)}, fogColor: {value: fog.color}, fogNear: {value: fog.near}, fogFar: {value: fog.far}},
    vertexShader: 'attribute vec3 wa;varying vec2 vUv;varying vec3 vW,vA;varying float vFog;void main(){vUv=uv;vA=wa;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vFog=-mv.z;gl_Position=projectionMatrix*mv;}',
    // wa = (1 for a stream, up to 2 where it is still a thread of water / 0 for still water, depth 0…1 of still water / how steeply a stream falls, fade: a stream's
    // loose ends and where a pool gives way to its brook); in a stream uv = (0…1 across it, metres downstream)
    fragmentShader: `uniform float uTime;uniform sampler2D uNoise,uWaves,uMirror;uniform mat4 uMirrorM;uniform vec2 uMirrorOn;uniform vec4 uNow;uniform vec3 uShallow,uMid,uDeep,uPeat,uBog,uWeed,uFoam,uSky,uLeaf,uSun,uDay,uSunDir,fogColor;uniform vec4 uRings[6],uStones[8];uniform vec3 uOpen;uniform float fogNear,fogFar;varying vec2 vUv;varying vec3 vW,vA;varying float vFog;
    float drops(vec2 p,float t){vec2 c=floor(p),f=fract(p)-.5;float h=fract(sin(dot(c,vec2(12.99,78.23)))*43758.5),k=fract(t*.9+h),r=length(f-(vec2(fract(h*17.),fract(h*31.))-.5)*.4)-k*.42;return sin(r*42.)*exp(-r*r*260.)*(1.-k)*(1.-k);}
    void main(){
      float flow=min(vA.x,1.),young=max(vA.x-1.,0.),t=uTime;vec2 p=vW.xz;
      float bog=mix(smoothstep(55.,63.,p.y),smoothstep(64.,73.,p.y),flow)*smoothstep(-55.,-51.,p.x);   // the swamp lies in the south; the brook darkens on its last metres
      float pool=1.-smoothstep(-55.,-51.,p.x);   // the newts' pool west of it is small and clear: one looks down to the bed
      // the waves: long, middle and small ones; a gust ruffles the small ones as it wanders over the water
      float gust=smoothstep(.34,.66,texture2D(uNoise,p*.017-vec2(t*.013,t*.008)).r);
      vec2 q=vec2(vUv.x*1.5*(1.-.7*young),vUv.y);
      vec4 w1=texture2D(uWaves,mix(p*.075+t*vec2(.031,.017),vec2(q.x*.33,q.y*.13-t*.13),flow));
      vec4 w2=texture2D(uWaves,mix(vec2(p.y,-p.x)*.19+t*vec2(-.049,.043),vec2(q.x*.5+.31,q.y*.27-t*.33),flow));
      vec4 w3=texture2D(uWaves,mix(p*.52+t*vec2(.1,-.083),vec2(q.x*.85+.6,q.y*.55-t*.8),flow));
      vec2 a=w1.rg-.5,b=mix(vec2(-(w2.g-.5),w2.r-.5),w2.rg-.5,flow),c=w3.rg-.5;
      float rough=mix(.45+.9*gust,1.25+vA.y*1.2*flow,flow);
      vec2 s=(a*.42+b*.5*rough+c*.42*rough)*(1.-.4*bog*(1.-flow*.5))*(1.-.72*pool);
      float high=(w1.b-.5)*1.1+(w2.b-.5)*.8,crest=0.,collar=0.;
      for(int i=0;i<6;i++){if(float(i)>=uNow.x)break;vec4 g=uRings[i];if(g.w>0.){vec2 d=p-g.xy;float l=length(d)+.001,o=l-g.z*.95,w=sin(o*15.)*exp(-o*o*9.)*g.w*max(0.,1.-g.z/2.2);s+=d/l*w*.5;crest+=max(0.,w);}}
      if(uNow.z>.01){float r=drops(p*2.1,t)+drops(p*2.9+7.3,t+.4);s+=vec2(r,r*.6)*.55*uNow.z;}
      for(int i=0;i<8;i++){if(float(i)>=uNow.y)break;vec4 g=uStones[i];float l=length(p-g.xy)-g.z;collar=max(collar,1.-smoothstep(.02,.34,l+(w2.b-.5)*.5+.05*sin(t*2.3+l*9.)));}
      vec3 V=normalize(cameraPosition-vW),N=normalize(vec3(-s.x,1.,-s.y));
      // the depth: the water laps at its bank
      float across=mix(1.-smoothstep(0.,.5,vA.y),abs(vUv.x-.5)*2.,flow),depth=mix(vA.y+high*.05,(1.-across*across)*mix(.62,.34,young),flow);
      vec3 body=mix(uShallow,uMid,smoothstep(.0,.36,depth));body=mix(body,uDeep,smoothstep(.22,.95,depth)*.92*(1.-.6*pool));
      body+=uMid*max(0.,high)*.55*(1.-bog);body=mix(body,mix(uPeat,uBog,smoothstep(.02,.4,depth)),max(bog,.75*pool));
      float thick=mix(1.-exp(-max(depth,0.)*mix(4.6,11.,bog)*(1.-.92*pool)),.78-.42*smoothstep(.45,1.,across)-.12*young,flow);
      // duckweed: a dull green film of small leaves, thick at the bank, in loose islands farther out (uOpen: x, z and how far round it something has pushed it aside)
      float weed=0.,lod=max(0.,log2(vFog*.1));
      if(bog>.01&&flow<.5){float w=textureLod(uNoise,p*.06+a*.015+vec2(t*.0012,0.),0.).r,n=textureLod(uNoise,p*1.3,lod*.7).r,e=textureLod(uNoise,p*.42+.3,0.).r;
        weed=bog*smoothstep(.53,.68,w+.19*(1.-smoothstep(.03,.34,depth))+(e-.5)*.3+(n-.5)*.42)*smoothstep(.0,.06,depth)*.85;if(uOpen.z>0.)weed*=smoothstep(uOpen.z-.1,uOpen.z+.12,length(p-uOpen.xy)+(n-.5)*.5+(e-.5)*.3);body=mix(body,uWeed*(.4+.9*n),weed);thick=max(thick,weed);}
      body*=uDay;
      // the net of light on the bed, where the water is clear enough to see it
      // (textures inside a branch are looked up with their sharpness given: phones cannot work it out there)
      vec3 bed=vec3(0.);float clear=smoothstep(.0,.08,depth)*(1.-smoothstep(.2,.62,depth*(1.-.6*pool)));
      if(clear>.01){float light=min(textureLod(uWaves,p*.23+a*.12+t*vec2(.021,.013),lod).a,textureLod(uWaves,p*.19-a*.12+vec2(.4-t*.017,t*.02),lod).a);bed=uSun*uDay*light*1.5*clear*(1.-uNow.w*.8)*(1.-uNow.z)*(1.-bog)*(1.-.7*pool);}
      // foam: a thin line that comes and goes at the bank, collars round stones, white water where a brook falls
      float bank=mix(1.-smoothstep(.0,.07,depth+(w2.b-.5)*.1),smoothstep(.82,.98,across+(w2.b-.5)*.3),flow);
      float foam=max(bank*smoothstep(.45,.68,w3.b*.6+w1.b*.4+.1*sin(t*.9+w1.b*9.))*mix(.5,.75,flow),collar*smoothstep(.36,.6,w3.b)*.9);
      foam=max(foam,flow*smoothstep(.62-vA.y*.5,.86-vA.y*.42,w3.b*.55+w2.b*.5)*(.25+.75*smoothstep(.05,.5,vA.y))*(1.-.45*young))*(1.-.85*bog);
      body=mix(body,uFoam*uDay,clamp(foam,0.,1.));thick=max(thick,foam*.92);
      gl_FragColor=vec4(body,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec3 B=gl_FragColor.rgb;
      // what lies on the surface: the mirrored wood, or a hint of leaves with sky between them
      float cosV=max(dot(V,N),0.),F=.05+.95*pow(1.-cosV,2.6);
      float near=uMirrorOn.x*(1.-smoothstep(.35,1.5,abs(vW.y-uMirrorOn.y)));vec3 M=vec3(0.);
      if(near<.997){
        vec3 r=reflect(-V,normalize(vec3(N.x*.25,1.,N.z*.25)));
        float leaf=smoothstep(.42,.58,textureLod(uNoise,(p+r.xz/max(r.y,.3)*6.)*vec2(.05,.032)+s*.05,0.).r);
        gl_FragColor=vec4(mix(uSky,uLeaf,leaf*.92)*mix(vec3(1.),uDay,.6),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        M=gl_FragColor.rgb;
      }
      if(near>.003){vec4 m=uMirrorM*vec4(vW,1.);vec2 u=m.xy/m.w+vec2(s.x*.16,-abs(s.y)*.1+s.y*.22)*(1./(1.+vFog*.022));M=mix(M,textureLod(uMirror,clamp(u,.004,.996),0.).rgb,near);}
      M*=mix(vec3(1.),vec3(1.2,.97,.84),uNow.w);   // the evening lies warm on the water
      M*=mix(vec3(1.),vec3(.74,.75,.56),bog);
      F=clamp(F*mix(1.15,1.,flow)*(1.-.12*bog)+.06*(1.-bog*.5),0.,.92)*(1.-foam)*(1.-weed*.9)*(1.-.93*pool)*smoothstep(-.01,.12,mix(depth,.2,flow))*(1.-.5*young);
      // the sun: a glitter on the small waves that face it
      vec3 H=normalize(uSunDir+V),G=normalize(vec3(-s.x*1.5,1.,-s.y*1.5));
      float spark=pow(max(dot(G,H),0.),420.)*2.6+pow(max(dot(G,H),0.),60.)*.1;spark*=smoothstep(.4,.64,w3.b)*1.35*(1.-uNow.z)*(1.-foam)*(1.-.88*bog)*(1.-.85*pool);
      vec3 S=(uSun*spark+uSun*crest*.22)*mix(vec3(1.),uDay,.5);
      float shore=mix(smoothstep(-.02,.05,depth),1.,flow)*vA.z,A=thick*(1.-F)+F;
      vec3 K=B*thick*(1.-F)+M*F+bed*(1.-thick)*(1.-F)+S;
      gl_FragColor=linearToOutputTexel(vec4(fogColor,1.));   // like three.js' own fog: no tone mapping, or water shows pale in the haze
      float haze=smoothstep(fogNear,fogFar,vFog);
      gl_FragColor=vec4(mix(K,gl_FragColor.rgb,haze)*shore,mix(A,1.,haze)*shore);
    }`,
  });
}
/** A piece of water: tells the mirror when it is in the picture. */
export function waterMesh(geometry, look, fog) {
  const m = new THREE.Mesh(geometry, waterMaterial(look, fog)); m.name = 'water'; m.renderOrder = 2; m.onBeforeRender = () => { waterSeen.count++; }; return m;
}
