/* An old iron lantern: a foot and a roof, four posts, glass and a candle whose flame moves a little. Fuchs carries one in
   the cave (cave-life.js), and one hangs in Dachs' sett and in Biber's lodge (burrow.js). One mesh; its middle is at the
   origin and its ring 23 cm above; metres. `time`: a uniform {value: seconds}. */
import {THREE} from '../../../scene/materials.js';
import {TAU} from '../noise.js';

const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function ironLantern(time) {
  const pos = [], nor = [], glass = [], idx = [], add = (g, k = 0) => { const p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); glass.push(k); } for (const i of g.index.array) idx.push(base + i); g.dispose(); };
  const turned = (pts, k) => add(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 24), k);
  turned([[0, -.135], [.088, -.135], [.092, -.128], [.092, -.116], [.078, -.108], [.074, -.1], [0, -.1]]); turned([[.066, -.1], [.071, -.06], [.071, .05], [.066, .085]], 1);
  turned([[.09, .08], [.095, .086], [.088, .096], [.05, .13], [.034, .138], [.034, .156], [.042, .16], [.026, .176], [0, .182]]);
  for (let k = 0; k < 4; k++) { const a = (k + .5) * TAU / 4; add(new THREE.CylinderGeometry(.0052, .0052, .19, 6).translate(Math.cos(a) * .078, -.012, Math.sin(a) * .078)); }
  add(new THREE.TorusGeometry(.075, .0032, 5, 26).rotateX(Math.PI / 2).translate(0, -.01, 0)); add(new THREE.TorusGeometry(.052, .0042, 6, 22).translate(0, .232, 0));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('glass', new THREE.Float32BufferAttribute(glass, 1)); g.setIndex(idx);
  const lantern = new THREE.Mesh(g, new THREE.ShaderMaterial({side: THREE.DoubleSide, uniforms: {uTime: time, uK: {value: 1}}, vertexShader: 'attribute float glass;varying vec3 vP,vN,vE;varying float vG;void main(){vP=position;vN=normal;vG=glass;vE=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uTime,uK;varying vec3 vP,vN,vE;varying float vG;
      void main(){float flick=.94+.06*sin(uTime*7.3)*sin(uTime*3.1+1.);vec3 d=normalize(vP-vE),n=normalize(vN);if(dot(n,d)>0.)n=-n;vec3 c;
        if(vG>.5){float t=dot(-vE.xz,d.xz)/max(1e-4,dot(d.xz,d.xz));vec3 q=vE+d*t;float sway=sin(uTime*5.)*.003,y=(q.y+.005)/.034,r=length(q.xz-vec2(sway*y*y,0.))/.0135,shape=(1.-smoothstep(-.1,1.05,y))*smoothstep(-1.,-.35,y),fl=smoothstep(1.05,.5,r/max(.02,shape))*smoothstep(.02,.12,shape),wax=smoothstep(.0225,.021,length(q.xz))*smoothstep(-.036,-.038,q.y);
          c=vec3(.62,.3,.095)*(.35+.65*smoothstep(.14,.0,length(q-vec3(0.,.0,0.))));c=mix(c,vec3(1.05,.72,.4)*(.42+.5*smoothstep(-.1,-.04,q.y)),wax);c=mix(c,mix(vec3(2.6,1.3,.35),vec3(3.4,2.7,1.5),smoothstep(.75,.2,r/max(.02,shape))),fl);c+=vec3(.5,.42,.3)*pow(1.-abs(dot(n,d)),4.)*.4;}
        else{vec3 l=normalize(vec3(0.,-.01,0.)-vP);c=vec3(.052,.045,.04)*(.6+.5*n.y)+vec3(.24,.13,.055)*max(dot(n,l),0.)+vec3(.12,.1,.08)*pow(1.-abs(dot(n,d)),3.);}
        gl_FragColor=vec4(c*flick*uK,1.);${END}}`}));
  lantern.name = 'iron lantern'; lantern.frustumCulled = false; return lantern;
}
