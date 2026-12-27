/* SHOT 11 - Mani lands in a village haystack; the cow stares; a plane passes overhead. */
import {solve,rest} from './nandu/rig.js';
import {COSTUME,card,ease,clamp,lerp,tone,noise} from './od_common.js';
import {marks,drop,fx} from './od_temple.js';
export const size=[1080,1920],fps=24,seconds=6,parts=['01_roads','02_vehicles','03_small_things','04_houses','07_nature','08_animals'];
const LAND=.75,SY=.95,MH=1.75;
export const camera=t=>{const up=ease((t-2.9)/1.0),j=t>LAND&&t<LAND+.35?Math.sin(t*80)*.05*(1-(t-LAND)/.35):0;return[0,2.0+j,6.5-.3*ease(t/6),0,lerp(1.2,2.85,up)+j,0,52]};
export const lens=()=>({focus:6,amount:.045});export const mood=()=>[.3,.2];export const shadowAt=()=>({at:[0,0,-2],half:18});
export function caption(){}export function post(){}
export function sounds(A){noise(A,.05,.7,{f:2500,f1:500,v:.15,att:.4});tone(A,.05,1500,300,.68,.1);noise(A,LAND,.55,{f:1800,f1:500,v:.45,att:.005});tone(A,LAND,140,60,.3,.3);
  for(const[t,d]of[[2.15,.8],[5.05,.55]]){tone(A,t,135,190,d*.4,.14,'sawtooth');tone(A,t+d*.38,190,105,d*.62,.14,'sawtooth')}
  for(const t of[1.5,1.75,2.0])tone(A,t,2400,3200,.09,.05);noise(A,3.0,2.9,{f:130,f1:320,q:1.4,v:.55,att:1.4});tone(A,3.0,82,108,2.9,.07,'sawtooth')}
let n=5;const r=(a=0,b=1)=>a+(b-a)*((n=(n*16807)%2147483647)/2147483647);
export async function build(LIB,S){const T=LIB.T;
  const cache=new Map();const put=(name,x,y,z,deg=0,sc=1,o={},v)=>{const key=name+JSON.stringify(o)+(v||0);let a=cache.get(key),g;if(!a){a=LIB.make(name,o,v?{variant:v}:{});cache.set(key,a);g=a.group}else g=a.group.clone(true);const h=new T.Group();h.add(g);h.position.set(x,y,z);h.rotation.y=deg*Math.PI/180;h.scale.setScalar(sc);S.add(h);return{a,h}};
  for(const z of[-12,-72])put('Grass ground',.0,-.02,z);for(const x of[-60,60])put('Grass ground',x,-.03,-30);
  put('Farm field',-9,0,-22,0,1.2);put('Farm field',11,0,-24,0,1.2);
  put('Village house',-9.5,0,-15,25,.8);put('Hut',8,0,-12,-30,.75);put('Hut',2,0,-33,10,.8);
  for(let i=0;i<16;i++)put('Coconut tree',-30+i*4+r(-1,1),0,-40-r(0,14),r(0,360),r(.8,1.1),{},1+i%3);
  put('Neem tree',-7.5,0,-8,40,.7);put('Neem tree',11,0,-22,100,.9);put('Bullock cart',5.2,0,-7,200);
  for(const[x,z]of[[-2.7,-2.4],[-3.1,-2.1],[-2.85,-1.8]])put('Clay water pot',x,0,z,r(0,360),1.4);
  put('Hen and chicks',-1.55,0,2.0,-20,.9);
  for(let i=0;i<26;i++)put('Grass tufts',r(-7,7),0,r(-6,3.4),r(0,360),r(.35,.6));
  for(const[x,z]of[[-1.9,3.6],[1.9,3.3]])put('Grass tufts',x,0,z,r(0,360),.7);
  for(const[x,z,d]of[[-1.35,3.0,30],[1.3,2.7,200],[.15,3.5,90]])put('Flower plants - marigold',x,0,z,d,.7);
  for(let i=0;i<30;i++)put('Grass tufts',r(-2.6,2.6),0,r(1.7,4.4),r(0,360),r(.3,.5));
  const cow=LIB.make('Cow',{pose:'standing'});LIB.place(cow,S,1.55,0,.55,180+22);cow.group.scale.setScalar(.92);
  /* haystack: the library has none, so it is a mound of the kit's grass tufts, dyed straw on these copies */
  const straw=new T.Color('#e3b546'),dyed=new Map(),dye=g=>g.traverse(o=>{if(!o.isMesh)return;let m=dyed.get(o.material);if(!m){m=o.material.clone();const vc=m.vertexColors;m.onBeforeCompile=o.material.onBeforeCompile;m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n{float l=dot(gl_FragColor.rgb,vec3(.33,.5,.17));gl_FragColor.rgb=vec3(1.45,1.08,.38)*(l*1.05+.05);}')};m.customProgramCacheKey=()=>'straw';dyed.set(o.material,m)}o.material=m;if(o.isInstancedMesh&&o.instanceColor)o.instanceColor=null});
  const tuft=LIB.make('Grass tufts'),hay=new T.Group();S.add(hay);
  {const core=new T.Mesh(new T.SphereGeometry(1,40,24,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:'#d2a13c',roughness:1}));core.scale.set(1.15,SY+.02,.85);core.castShadow=core.receiveShadow=true;hay.add(core);
    const up=new T.Vector3(0,1,0);for(let i=0;i<120;i++){const k=(i+.5)/120,th=Math.acos(1-k*.93),ph=i*2.39996,nx=Math.sin(th)*Math.cos(ph),ny=Math.cos(th),nz=Math.sin(th)*Math.sin(ph);const g=tuft.group.clone(true);dye(g);const h=new T.Group();h.add(g);h.position.set(nx*1.1,Math.max(0,ny*SY-.06),nz*.8);h.quaternion.setFromUnitVectors(up,new T.Vector3(nx,ny+.75,nz).normalize());h.rotateY(r(0,6.28));h.scale.setScalar(r(.34,.5));hay.add(h)}}
  /* front fringe hides the legs: he is sunk into the straw */
  for(let i=0;i<13;i++){const g=tuft.group.clone(true);dye(g);const h=new T.Group();h.add(g);h.position.set(-.75+i*.125,SY*.62+r(-.06,.06),.72+r(-.03,.08));h.rotation.set(r(.05,.3),r(0,6.28),(i-6)*-.05);h.scale.setScalar(r(.34,.46));hay.add(h)}
  const plane=LIB.make('Aeroplane');/* in flight: the parked roll-up stairs of this copy are hidden */
  {plane.group.updateMatrixWorld(true);plane.group.traverse(o=>{if(o.isMesh||o===plane.group)return;const b=new T.Box3().setFromObject(o);if(!b.isEmpty()&&b.min.x>19)o.visible=false})}
  const P=new T.Group();P.add(plane.group);S.add(P);
  const G=new T.Group();S.add(G);const mn=card(T,G,'mani',COSTUME[11],MH,{px:1536});mn.mesh.position.set(0,472/1024*mn.w,0);
  /* flying straw */
  const bits=[],bm=new T.MeshStandardMaterial({color:'#efc65a',roughness:.9});for(let i=0;i<70;i++){const o=new T.Mesh(new T.BoxGeometry(r(.12,.3),.014,.014),bm);S.add(o);bits.push({o,vx:r(-2.6,2.6),vy:r(1.6,4.6),vz:r(-.3,1.4),a:r(0,6),w:r(-9,9)})}
  const dizzy=fx(T,S,.95,.35);
  const ms=MH/2400,base=SY*.62;
  return t=>{cow.update?.(t);tuft.update?.(0);
    const u=t-LAND,fall=clamp(t/LAND);let p,y,x=-.25,rz=0;
    if(u<0){const f=Math.sin(t*25);p=rest({face:'scared',wL:[-640,-1500+f*200],wR:[640,-1500-f*200],bendL:-1,bendR:1,gL:'open',gR:'open',fL:[-330,-300+f*120],fR:[330,-300-f*120]});y=lerp(5.6,base-.55,fall*fall);rz=(1-fall)*2.6}
    else{const sink=Math.exp(-u*3.2)*Math.cos(u*13),sit=ease((u-.5)/.6),look=ease((t-3.2)/.5),pt=ease((t-3.9)/.35);y=base-.42-.2*sink+.06*sit;
      const face=u<.45?'shock':t<2.1?'sleep':t<3.2?'shy':t<4.3?'shock':'grin';
      p=rest({face,dy:20*sink,tilt:t<2.2?Math.sin(t*5)*.14:-.12*look,nod:-55*look,py:-look,px:t>2.1&&t<3?1:look*-.3,yaw:t>2.1&&t<3?.35:0,
        wL:[lerp(-620,-430,sit),lerp(-1150,-760,sit)],wR:[lerp(lerp(620,430,sit),640,pt),lerp(lerp(-1150,-760,sit),-1750,pt)],bendL:-1,bendR:1,gL:'open',gR:pt>.5?'point':'open'})}
    mn.draw(p,t,g=>{const J=solve(p),h=J.head;if(u>.05){g.lineCap='round';for(let i=0;i<12;i++){const a=i*2.39,x0=h[0]+Math.cos(a)*(120+i*17),y0=h[1]-300+Math.sin(a)*90;for(const[w,c]of[[30,'#14101a'],[16,'#f2c85a']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x0-70,y0+Math.sin(i*5)*55);g.lineTo(x0+70,y0-Math.sin(i*5)*55);g.stroke()}}}
      if(t>4.0&&t<4.9)marks(g,h[0]-430,h[1]-330,-.4)});
    G.position.set(x,y,.42);G.rotation.z=rz;
    dizzy.mesh.visible=u>.35&&t<2.15;dizzy.draw((g,w,h)=>{for(let i=0;i<4;i++){const a=t*5+i*Math.PI/2,cx=w/2+Math.cos(a)*w*.38,cy=h/2+Math.sin(a)*h*.27,R=h*.16;g.beginPath();for(let k=0;k<10;k++){const q=k*Math.PI/5-Math.PI/2,rr=k%2?R*.45:R;g.lineTo(cx+Math.cos(q)*rr,cy+Math.sin(q)*rr)}g.closePath();g.fillStyle='#ffd21e';g.fill();g.lineWidth=R*.18;g.strokeStyle='#14101a';g.stroke()}});dizzy.mesh.position.set(x,y+1.72,.55);
    hay.scale.set(u>0?1+.1*Math.exp(-u*4)*Math.cos(u*13):1,u>0?1-.14*Math.exp(-u*4)*Math.cos(u*13):1,1);
    for(const b of bits){b.o.visible=u>0&&u<2.2;if(!b.o.visible)continue;const k=(1-Math.exp(-u*2))/2;b.o.position.set(x+b.vx*k,Math.max(.02,base+b.vy*k-1.5*u*u),.6+b.vz*k);b.o.rotation.set(b.a+b.w*k,b.a,b.a+b.w*k*.7)}
    /* plane crossing, right to left, far above the palms */
    const v=clamp((t-2.9)/3.1);P.visible=t>2.9;P.position.set(lerp(21,-19,v),lerp(16.5,18,v),-42);P.scale.setScalar(.3);P.rotation.set(0,Math.PI,-.05)}}
