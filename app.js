import * as T from 'three';
import {drawMani,wear,act} from './mani/index.js';
const $=id=>document.getElementById(id),fail=e=>{$('load').style.display='grid';$('load').textContent='Could not start: '+(e.message||e)};
addEventListener('error',e=>fail(e));addEventListener('unhandledrejection',e=>fail(e.reason));
/* distances in metres */
const Q={load:1100,drop:1500,prop:260,near:80,lmNear:420,lmFar:5000};
const renderer=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
let ratio=Math.min(devicePixelRatio,1.5);renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false);
const scene=new T.Scene(),SKY=new T.Color('#a8d4f2');scene.background=SKY;scene.fog=new T.Fog(SKY,2500,14000);
const cam=new T.PerspectiveCamera(50,innerWidth/innerHeight,1,30000);
scene.add(new T.HemisphereLight('#eaf4ff','#a8957a',1.7));const sun=new T.DirectionalLight('#fff0d8',1.6);sun.position.set(.5,1,.35);scene.add(sun);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});

/* ---------- smooth change between detail levels: dithered fade ---------- */
const eye={value:new T.Vector3()};
const DITHER='float dith=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));';
const swap={value:0},cut={value:0},cutY={value:0}; /* walk mode: hide what stands between the camera and Mani */
function cityMat(uni,far){const m=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:far?T.DoubleSide:T.FrontSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni,{uEye:eye,uSwap:swap,uCut:cut,uCutY:cutY});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 win;attribute vec3 bc;uniform vec3 uEye;varying vec2 vWin;varying float vDist,vR,vZ,vY;').replace('#include <project_vertex>','#include <project_vertex>\nvWin=win;vDist=length(mvPosition.xyz);vZ=-mvPosition.z;vY=(modelMatrix*vec4(transformed,1.)).y;vR=(bc.y>1e8||bc==vec3(0.))?1e9:distance(bc,uEye);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uFade,uSwap,uCut,uCutY;varying vec2 vWin;varying float vDist,vR,vZ,vY;')
    .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+DITHER+(far?'if(dith<uFade)discard;':'if(dith>=uFade)discard;if(vR<9e8&&dith>=smoothstep(uSwap*.85,uSwap*1.15,vR))discard;'))
    .replace('#include <color_fragment>',`#include <color_fragment>
      if(vWin.x>=0.){float k=1.-smoothstep(220.,420.,vDist);
        vec2 f=fract(vec2(vWin.x/2.6,vWin.y/3.2));
        float w=step(.28,f.x)*step(f.x,.72)*step(.32,f.y)*step(f.y,.78)*step(.5,vWin.y);
        float frame=step(.22,f.x)*step(f.x,.78)*step(.26,f.y)*step(f.y,.84)*step(.5,vWin.y);
        float band=step(.94,f.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.72,band*k);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85),(frame-w)*k);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.09,.16),w*k);}`)};
  m.customProgramCacheKey=()=>'city'+(far?1:0);return m}
/* copies of one model: each copy fades by its own distance from the eye */
function propMat(range){const u={uCut:cut,uEye:eye,uRange:range.isVector2?{value:range}:{value:new T.Vector2(...range)}};const m=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uEye;varying float vD,vZ;').replace('#include <project_vertex>',`#include <project_vertex>
      vZ=-mvPosition.z;
      #ifdef USE_INSTANCING
      vD=distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz,uEye);
      #else
      vD=distance((modelMatrix*vec4(0.,0.,0.,1.)).xyz,uEye);
      #endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 uRange;uniform float uCut;varying float vD,vZ;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      ${DITHER}
      float inA=smoothstep(uRange.x*.85,uRange.x*1.15,vD),outA=smoothstep(uRange.y*.85,uRange.y*1.15,vD);
      if(vZ<uCut)discard;
      if(uRange.x>0.&&dith>=inA)discard; if(dith<outA)discard;`)};
  m.customProgramCacheKey=()=>'prop';return m}

/* ---------- data ---------- */
const base=await(await fetch('data/base.json')).json(),G=base.terrain;
const H=new Int16Array(await(await fetch('data/terrain.bin')).arrayBuffer());
const models=await(await fetch('data/models.json')).json();
function ground(x,z){let u=(x-G.x0)/G.step,v=(z-G.z0)/G.step;u=Math.max(0,Math.min(G.cols-1.001,u));v=Math.max(0,Math.min(G.rows-1.001,v));
  const i=u|0,j=v|0,a=u-i,b=v-j,h=(i,j)=>H[j*G.cols+i]/10;
  return a+b<=1?h(i,j)+(h(i+1,j)-h(i,j))*a+(h(i,j+1)-h(i,j))*b:h(i+1,j+1)+(h(i,j+1)-h(i+1,j+1))*(1-a)+(h(i+1,j)-h(i+1,j+1))*(1-b)}
const floor=(x,z)=>Math.max(ground(x,z),.6);

const time={value:0};
function noisy(m,water){m.onBeforeCompile=s=>{s.uniforms.uT=time;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    uniform float uT;varying vec3 vW;
    float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}`)
   .replace('#include <color_fragment>','#include <color_fragment>\n'+(water?
    `float a=vn(vW.xz*.09+vec2(uT*.35,uT*.2)),b=vn(vW.xz*.31-vec2(uT*.5,-uT*.3)),far=clamp(length(vW-cameraPosition)/900.,0.,1.);
     float w=mix(a*.6+b*.4,.5,far);diffuseColor.rgb*=.78+.45*w;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.93,.95),smoothstep(.72,.85,w)*.55*(1.-far));`:
    `float a=vn(vW.xz*.045),b=vn(vW.xz*.6),c=vn(vW.xz*3.),near=1.-clamp(length(vW-cameraPosition)/160.,0.,1.);
     diffuseColor.rgb*=.9+.2*a+(b-.5)*.22*near+(c-.5)*.2*near;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,1.08,.72),smoothstep(.55,.75,vn(vW.xz*.11))*step(1.6,vW.y)*.7);`))};
  m.customProgramCacheKey=()=>water?'water':'land';return m}

/* terrain in squares, so squares out of view are not drawn */
{const mat=noisy(new T.MeshLambertMaterial({vertexColors:true})),c=new T.Color(),sand=new T.Color('#e6d39c'),low=new T.Color('#bdb58a'),green=new T.Color('#6f9a55'),rock=new T.Color('#8d7f68'),N=32;
 for(let j0=0;j0<G.rows-1;j0+=N)for(let i0=0;i0<G.cols-1;i0+=N){const w=Math.min(N,G.cols-1-i0),d=Math.min(N,G.rows-1-j0),P=[],C=[],I=[];
  for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){const h=H[(j0+j)*G.cols+i0+i]/10;P.push(G.x0+(i0+i)*G.step,h,G.z0+(j0+j)*G.step);
    if(h<1.5)c.copy(sand);else if(h<45)c.copy(low).lerp(green,Math.max(0,(h-20)/25));else c.copy(green).lerp(rock,Math.min(1,(h-120)/220>0?(h-120)/220:0));C.push(c.r,c.g,c.b)}
  for(let j=0;j<d;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i,b=a+1,e=a+w+1,f=e+1;I.push(a,e,b,b,e,f)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();scene.add(new T.Mesh(g,mat))}}
/* sea, lakes, beaches, parks */
{const style={sea:['#2f86b5',.35,true],water:['#3f93bd',.4],lake:['#3f93bd',.4],beach:['#f0d999',.15],sand:['#e9d9a6',.12],park:['#6ea84e',.1],woodland:['#4f8a45',.08],sports:['#88b862',.12],cemetery:['#9aa283',.08]};
 for(const a of base.areas){const s=style[a.type];if(!s)continue;const pts=a.p.map(p=>new T.Vector2(p[0],p[1]));let tris=T.ShapeUtils.triangulateShape(pts,[]);const P=[];
  for(const f of tris){let t=f.map(i=>[pts[i].x,pts[i].y]);
    const up=(t[1][1]-t[0][1])*(t[2][0]-t[0][0])-(t[1][0]-t[0][0])*(t[2][1]-t[0][1]);if(up<0)t=[t[0],t[2],t[1]];
    const split=(t,depth)=>{const L=Math.max(...[0,1,2].map(k=>Math.hypot(t[k][0]-t[(k+1)%3][0],t[k][1]-t[(k+1)%3][1])));
      if(!s[2]&&L>50&&depth<5){const m=k=>[(t[k][0]+t[(k+1)%3][0])/2,(t[k][1]+t[(k+1)%3][1])/2],a=m(0),b=m(1),c=m(2);for(const q of[[t[0],a,c],[a,t[1],b],[c,b,t[2]],[a,b,c]])split(q,depth+1);return}
      for(const p of t)P.push(p[0],s[2]?s[1]:floor(p[0],p[1])+s[1]-.45,p[1])};split(t,0)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();
  scene.add(new T.Mesh(g,noisy(new T.MeshLambertMaterial({color:s[0],side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),!!s[1]&&/sea|water|lake/.test(a.type))))}}

/* ---------- light models made from the library ---------- */
const cache=new Map();
function model(name,lv){const key=name+'_'+lv;let p=cache.get(key);if(p)return p;
  const[pack,off,len]=models[name].at[lv];let f=cache.get(pack);if(!f)cache.set(pack,f=fetch(`data/p_${pack}.bin`).then(r=>r.arrayBuffer()));
  p=f.then(all=>{const b=all.slice(off,off+len);const[nv,ni]=new Uint32Array(b,0,2),g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(b,8,nv*3),3));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(b,8+nv*12,nv*3),3,true));
    const C=g.attributes.color.array,lin=new Float32Array(C.length),t=new T.Color();for(let i=0;i<C.length;i+=3){t.setRGB(C[i]/255,C[i+1]/255,C[i+2]/255,T.SRGBColorSpace);lin.set([t.r,t.g,t.b],i)}
    g.setAttribute('color',new T.BufferAttribute(lin,3));g.setIndex(new T.BufferAttribute(new Uint32Array(b,8+nv*12+((nv*3+3)&~3),ni),1));g.computeBoundingSphere();return g});
  cache.set(key,p);return p}
const DUMMY=new T.Object3D();
async function pool(name,cap){const mk=async(lv,range,n)=>{const m=new T.InstancedMesh(await model(name,lv),propMat(range),n);m.count=0;m.frustumCulled=false;scene.add(m);return m};
  return{near:await mk(0,[0,Q.near],Math.ceil(cap/2)),far:await mk(1,[Q.near,Q.prop],cap)}}
const POOL={};for(const[n,cap]of[['auto',20],['car',20],['bus',10],['scooty',20],['lorry',10],['taxi',8],['shareauto',8],['minibus',6],['jeep',6],['ambulance',4],['police',4],['garbage',4],['tanker',4],['bullockcart',4]])POOL[n]=await pool(n,cap);

/* landmarks: full model near, light model far, fade between */
const landmarks=[];const holes=[];
for(const l of base.landmarks){if(!models[l.id])continue;const[x,z]=l.position,s=models[l.id].size;holes.push([x,z,Math.min(45,Math.max(s[0],s[2])*.42)]);
  const ry=(l.rot!=null?-l.rot:180-(l.view_bearing_deg||0))*Math.PI/180;
  landmarks.push({l,x,z,y:l.id==='tenneti_ship'?0:floor(x,z),ry,lv:[null,null],want:[false,false]})}
function updateLandmarks(){for(const m of landmarks){const d=Math.hypot(cam.position.x-m.x,cam.position.y-m.y,cam.position.z-m.z),need=[d<Q.lmNear*1.2,d>Q.lmNear*.8&&d<Q.lmFar];
  need.forEach((n,i)=>{if(n&&!m.want[i]){m.want[i]=true;model(m.l.id,i).then(g=>{const o=new T.Mesh(g,propMat(i?[Q.lmNear,1e6]:[0,Q.lmNear]));o.position.set(m.x,m.y,m.z);o.rotation.y=m.ry;scene.add(o);m.lv[i]=o})}
    if(m.lv[i])m.lv[i].visible=n})}}

/* ---------- tiles: built by workers, loaded near you, thrown away far from you ---------- */
const CATALOG=Object.entries(models).map(([name,v])=>({name:/^(HS|HC|AP|OC|CT-00[12457]|CT-01[89]|PB|PT-00[56])/.test(v.code)?v.code:name,key:name,size:v.size,c:v.c,code:v.code}));
const workers=[],waiting=new Map();let seq=0,turn=0;
for(let i=0;i<Math.max(2,Math.min(4,(navigator.hardwareConcurrency||4)-2));i++){const w=new Worker('worker.js',{type:'module'});
  w.onmessage=({data})=>{const f=waiting.get(data.id);waiting.delete(data.id);data.error?f[1](Error(data.error)):f[0](data.out)};w.onerror=e=>fail(e.message||'worker failed');
  w.postMessage({cmd:'init',grid:G,heights:H.slice().buffer,holes,cat:CATALOG,areas:base.areas});workers.push(w)}
const ask=msg=>new Promise((ok,no)=>{const id=++seq;waiting.set(id,[ok,no]);workers[turn++%workers.length].postMessage({...msg,id})});
function toMesh(d,uni,far){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(d.p,3));
  const lin=new Float32Array(d.c.length);for(let i=0;i<d.c.length;i++){const v=d.c[i]/255;lin[i]=v<.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
  g.setAttribute('color',new T.BufferAttribute(lin,3));g.setAttribute('win',new T.BufferAttribute(d.w,2));g.setAttribute('bc',new T.BufferAttribute(d.b,3));g.computeBoundingSphere();return new T.Mesh(g,cityMat(uni,far))}
const tiles=new Map();
for(const t of await ask({cmd:'over'})){const uni={uFade:{value:0}},mesh=toMesh(t.mesh,uni,true);scene.add(mesh);tiles.set(t.ix+','+t.iz,{ix:t.ix,iz:t.iz,uni,over:mesh,state:0})}
const dist=(t,p)=>Math.hypot(Math.max(t.ix*1000-p.x,0,p.x-t.ix*1000-1000),Math.max(t.iz*1000-p.z,0,p.z-t.iz*1000-1000));
let busy=0;
function updateTiles(dt){const f=focus(),high=Math.max(0,cam.position.y-floor(f.x,f.z));
  const reach=high>2200?-1:Q.load*(high>900?.6:1),want=[];
  for(const t of tiles.values()){const d=dist(t,f);t.d=d;
    if(t.state===0&&d<=reach)want.push(t);
    if(t.state===2){const on=d<=Math.max(reach,0)+(Q.drop-Q.load)&&reach>=0;t.uni.uFade.value=Math.max(0,Math.min(1,t.uni.uFade.value+(on?dt:-dt)*1.6));
      t.over.visible=t.uni.uFade.value<1;t.near.visible=t.uni.uFade.value>0;
      if(!on&&t.uni.uFade.value===0&&d>Q.drop){scene.remove(t.near);t.near.geometry.dispose();t.near.material.dispose();t.near=t.roads=t.inst=t.solid=null;t.state=0;dirty=true}}}
  want.sort((a,b)=>a.d-b.d);
  for(const t of want){if(busy>=3)break;t.state=1;busy++;ask({cmd:'tile',ix:t.ix,iz:t.iz,at:base.where[t.ix+','+t.iz]}).then(o=>{t.near=toMesh(o.mesh,t.uni,false);t.roads=o.roads;t.inst=o.inst;t.solid=o.solid;scene.add(t.near);t.state=2;dirty=true},e=>{t.state=0;console.warn(e)}).finally(()=>busy--)}}

/* ---------- every object around you: full model near, light model farther, nothing outside the view ---------- */
let dirty=true;const last=new T.Vector3(1e9,0,0),lastDir=new T.Vector3(),movers=[];
const rnd=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
const catOf=c=>/^RP/.test(c)?4:/^(HS|HC|AP|PB|OC|PT-00[56]|CT-00[12457]|CT-01[89])/.test(c)?0:/^(TR|NT-0(17|22))/.test(c)?1:/^(VH|AN)/.test(c)?3:2;
/* how many of each kind may be drawn: [full, total, farthest full, farthest light] */
const CAPS=[[24,300,90,320],[36,320,70,240],[70,320,45,120],[24,160,60,180],[60,420,35,110]];
const RANGE=CAPS.map(()=>({near:new T.Vector2(0,30),far:new T.Vector2(30,100)}));
const CATS=CATALOG.map(c=>catOf(c.code)),objects=new Map;
async function meshFor(i,lv){const key=i*2+lv;if(objects.has(key))return;const slot={mesh:null};objects.set(key,slot);
  const geo=await model(CATALOG[i].key,lv),k=CATS[i];slot.geo=geo;slot.mat=propMat(lv?RANGE[k].far:RANGE[k].near);dirty=true}
function fill(i,lv,list,data){const slot=objects.get(i*2+lv);if(!slot){meshFor(i,lv);return}if(!slot.geo)return;
  if(!slot.mesh||slot.mesh.instanceMatrix.count<list.length){if(slot.mesh){scene.remove(slot.mesh);slot.mesh.dispose()}slot.mesh=new T.InstancedMesh(slot.geo,slot.mat,Math.ceil(list.length*1.4)+4);slot.mesh.frustumCulled=false;scene.add(slot.mesh)}
  let n=0;for(const[t,o]of list){const D=data[t];DUMMY.position.set(D[o+1],D[o+2],D[o+3]);DUMMY.rotation.set(0,D[o+4],D[o+8],'YZX');DUMMY.scale.set(D[o+5],D[o+6],D[o+7]);DUMMY.updateMatrix();slot.mesh.setMatrixAt(n++,DUMMY.matrix)}
  slot.mesh.count=n;slot.mesh.instanceMatrix.needsUpdate=true}
const look=new T.Vector3();
function updateProps(){cam.getWorldDirection(look);if(!dirty&&cam.position.distanceTo(last)<8&&look.dot(lastDir)>.97)return;dirty=false;last.copy(cam.position);lastDir.copy(look);
  const found=[[],[],[],[],[]],data=[],e=cam.position,reach=400;
  for(const t of tiles.values()){if(t.state!==2||dist(t,e)>reach)continue;const D=t.inst,ti=data.push(D)-1;
    for(let o=0;o<D.length;o+=9){const k=CATS[D[o]],max=CAPS[k][3]*1.15,dx=D[o+1]-e.x,dz=D[o+3]-e.z;if(Math.abs(dx)>max||Math.abs(dz)>max)continue;const dy=D[o+2]-e.y,d=Math.hypot(dx,dy,dz);if(d>max)continue;
      /* behind you or far to the side: not drawn at all */
      if(d>45&&(dx*look.x+dy*look.y+dz*look.z)/d<.35)continue;found[k].push([d,ti,o])}}
  const lists=new Map;
  found.forEach((l,k)=>{const[cn,ct,rn,rf]=CAPS[k];l.sort((a,b)=>a[0]-b[0]);
    const R0=Math.min(rn,l.length>cn?l[cn][0]/1.15:rn),R1=Math.max(R0+1,Math.min(rf,l.length>ct?l[ct][0]/1.15:rf));
    RANGE[k].near.set(0,R0);RANGE[k].far.set(R0,R1);if(k===0)swap.value=R1;
    for(const[d,t,o]of l){if(d>R1*1.15)break;const i=data[t][o];for(const lv of[0,1]){if(lv===0?d>R0*1.15:d<R0*.85)continue;const key=i*2+lv;let a=lists.get(key);if(!a)lists.set(key,a=[]);a.push([t,o])}}});
  for(const[key,slot]of objects)if(!lists.has(key)&&slot.mesh)slot.mesh.count=0;
  for(const[key,l]of lists)fill(key>>1,key&1,l,data);
  const f=focus();movers.length=0;
  for(const t of tiles.values()){if(t.state!==2||dist(t,f)>250)continue;for(const r of t.roads){if(!(r.type===2||r.type===4))continue;
    for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<30||Math.hypot(a[0]-f.x,a[1]-f.z)>250||movers.length>=40||rnd(a[0],a[1])>.75)continue;
      const ux=dx/L,uz=dz/L,k=rnd(a[1],a[0]);movers.push({name:['auto','car','bus','scooty','auto','car','lorry','taxi','shareauto','minibus','jeep','ambulance','police','garbage','tanker','bullockcart'][k*16|0],a,ux,uz,nx:-uz,nz:ux,L,ry:Math.atan2(-uz,ux),off:r.width*.25,s:k*L,v:6+k*5,lift:.3+r.type*.02})}}}}
function moveTraffic(dt){for(const n in POOL)for(const lv of['near','far'])POOL[n][lv].count=0;
  for(const v of movers){v.s=(v.s+v.v*dt)%v.L;const x=v.a[0]+v.ux*v.s-v.nx*v.off,z=v.a[1]+v.uz*v.s-v.nz*v.off,d=Math.hypot(x-cam.position.x,z-cam.position.z);
    DUMMY.position.set(x,floor(x,z)+v.lift,z);DUMMY.rotation.set(0,v.ry,0);DUMMY.scale.set(1,1,1);DUMMY.updateMatrix();
    for(const lv of['near','far']){if(lv==='near'?d>Q.near*1.15:d<Q.near*.85)continue;const m=POOL[v.name][lv];if(m.count<m.instanceMatrix.count){m.setMatrixAt(m.count++,DUMMY.matrix);m.instanceMatrix.needsUpdate=true}}}}

/* ---------- Mani, the 2D person ---------- */
const mc=document.createElement('canvas');mc.width=384;mc.height=576;const mx=mc.getContext('2d'),tex=new T.CanvasTexture(mc);tex.colorSpace=T.SRGBColorSpace;
const mani=new T.Mesh(new T.PlaneGeometry(1.29,1.94).translate(0,.9,0),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.1,side:T.DoubleSide,fog:false}));mani.visible=false;scene.add(mani);
let drawn=0,facing={yaw:0,back:false,flip:false};const who=wear('mani');
function drawPerson(t,moving){if(t-drawn<1/20)return;drawn=t;mx.clearRect(0,0,384,576);mx.save();mx.translate(192,550);mx.scale(facing.flip?-.21:.21,.21);
  drawMani(mx,who,{...act(moving?'walk':'idle',t),yaw:facing.yaw,back:facing.back},t);mx.restore();tex.needsUpdate=true}

/* ---------- camera and touch ---------- */
let walking=false;const me=new T.Vector3(-20,0,40),orbit={target:new T.Vector3(0,3,-40),dist:240,yaw:.25,pitch:.42},joy={x:0,y:0},keys={};
const focus=()=>walking?me:orbit.target;
/* is there a building on this square metre? Mani cannot walk through one, and the camera stays out of it */
const solid=(x,z)=>{const ix=Math.floor(x/1000),iz=Math.floor(z/1000),t=tiles.get(ix+','+iz);return!!(t&&t.solid&&t.solid[Math.floor(z-iz*1000)*1000+Math.floor(x-ix*1000)])};
const pointers=new Map();let pinch=0,mid=null,flight=null;
const cv=$('c');
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;mid=null;flight=null};
cv.onpointerup=cv.onpointercancel=e=>{pointers.delete(e.pointerId);pinch=0;mid=null};
cv.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pointers.size===1){orbit.yaw-=dx*.006;orbit.pitch=Math.max(.03,Math.min(1.5,orbit.pitch+dy*.005))}
  else if(pointers.size===2){const[a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),c=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pinch)zoom(pinch/d);
    if(mid&&!walking){const k=orbit.dist*.0016,s=Math.sin(orbit.yaw),co=Math.cos(orbit.yaw),mx_=c[0]-mid[0],my=c[1]-mid[1];orbit.target.x-=(mx_*co+my*s)*k;orbit.target.z-=(-mx_*s+my*co)*k}pinch=d;mid=c}};
const zoom=f=>orbit.dist=walking?Math.max(3,Math.min(40,orbit.dist*f)):Math.max(25,Math.min(12000,orbit.dist*f));
cv.onwheel=e=>zoom(Math.exp(e.deltaY*.001));
addEventListener('keydown',e=>keys[e.key.toLowerCase()]=1);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
const J=$('joy'),K=$('knob');let jid=null;
const stick=e=>{const r=J.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;K.style.transform=`translate(${x*36}px,${y*36}px)`};
J.onpointerdown=e=>{jid=e.pointerId;J.setPointerCapture(jid);stick(e)};J.onpointermove=e=>{if(e.pointerId===jid)stick(e)};J.onpointerup=J.onpointercancel=()=>{jid=null;joy.x=joy.y=0;K.style.transform=''};
$('mode').onclick=()=>{walking=!walking;flight=null;mani.visible=walking;J.style.display=walking?'block':'none';$('mode').textContent=walking?'Fly mode':'Walk with Mani';$('mode').className=walking?'on':'';
  if(walking){let best=null,bd=600;for(const t of tiles.values())if(t.roads)for(const r of t.roads)for(const q of r.pts){const d=Math.hypot(q[0]-orbit.target.x,q[1]-orbit.target.z)+(r.type===2||r.type===4?0:60);if(d<bd&&!holes.some(h=>Math.hypot(q[0]-h[0],q[1]-h[1])<h[2]+12)){bd=d;best=[r,q]}}
    if(best){const[r,q]=best,i=r.pts.indexOf(q),a=r.pts[Math.max(0,i-1)],b=r.pts[Math.min(r.pts.length-1,i+1)];const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,off=r.width*.27;me.set(q[0]+dz/L*off,0,q[1]-dx/L*off);orbit.yaw=Math.atan2(-dx,-dz)}else me.set(orbit.target.x,0,orbit.target.z);me.y=floor(me.x,me.z);orbit.dist=9;orbit.pitch=.22}else{orbit.target.set(me.x,me.y+2,me.z);orbit.dist=180;orbit.pitch=.45}dirty=true};
const PLACES=[['Whole city',{t:[-2500,0,-800],d:11000,p:.95,y:0}],['Submarine',{id:'ins_kursura',d:120}],['TU-142',{id:'tu142',d:110}],['War memorial',{id:'victory_at_sea',d:80}],['RK Beach',{t:[-600,2,440],d:220,p:.3}],
  ['Jagadamba',{t:[-2869,25,538],d:260,p:.55}],['Station',{id:'station',d:150}],['Kailasagiri',{id:'kailasagiri',d:75}],['Tenneti ship',{id:'tenneti_ship',d:150}],['Simhachalam',{id:'simhachalam',d:140}],['Lighthouse',{id:'dolphins_nose_lighthouse',d:90}],['Rushikonda',{t:[5930,2,-7050],d:420,p:.35}]];
for(const[name,v]of PLACES){const b=document.createElement('button');b.textContent=name;b.onclick=()=>{if(walking)$('mode').onclick();let t,d=v.d,y=v.y,p=v.p??.3;
    if(v.id){const m=landmarks.find(a=>a.l.id===v.id);t=[m.x,m.y+6,m.z];y=(180-(m.l.view_bearing_deg||0))*Math.PI/180+Math.PI}else{t=v.t;y??=.3}
    orbit.target.set(...t);orbit.dist=d;orbit.pitch=p;orbit.yaw=y;dirty=true;for(const q of $('places').children)q.className='';b.className='on'};$('places').appendChild(b)}

/* ---------- sky: drifting clouds and circling birds ---------- */
const clouds=(()=>{const g=new T.IcosahedronGeometry(1,1),m=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:'#ffffff',emissive:'#8a97a6',flatShading:true,fog:false,transparent:true,opacity:.92}),140);
  for(let i=0;i<28;i++){const cx=(rnd(i,1)-.5)*9000,cz=(rnd(i,2)-.5)*9000,cy=650+rnd(i,3)*250;
    for(let k=0;k<5;k++){DUMMY.position.set(cx+(k-2)*55+rnd(k,i)*20,cy+rnd(i,k)*18,cz+(rnd(k+9,i)-.5)*60);DUMMY.rotation.set(0,rnd(i,k+4)*3,0);const s=75-Math.abs(k-2)*17;DUMMY.scale.set(s,s*.42,s*.75);DUMMY.updateMatrix();m.setMatrixAt(i*5+k,DUMMY.matrix)}}
  m.frustumCulled=false;scene.add(m);return m})();
const flocks=[];if(models.flock)model('flock',0).then(g=>{for(let i=0;i<5;i++){const o=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}));o.frustumCulled=false;scene.add(o);flocks.push(o)}});
function sky(){const f=focus();clouds.position.set(f.x*.6+(t*6)%3000-1500,0,f.z*.6);
  flocks.forEach((o,i)=>{const r=35+i*28,a=t*(6+i)/r+i*1.7,x=f.x+Math.cos(a)*r+(i-2)*40,z=f.z+Math.sin(a)*r;o.position.set(x,floor(x,z)+14+i*6,z);o.rotation.y=-a-Math.PI/2})}

/* ---------- loop ---------- */
const clock=new T.Clock();let t=0,frames=0,since=0,fps=60,tris=0;
function step(dt){t+=dt;time.value=t;
  if(walking){let ix=joy.x+((keys.d||0)-(keys.a||0)),iy=joy.y+((keys.s||0)-(keys.w||0));const l=Math.hypot(ix,iy),moving=l>.12;
    if(moving){const speed=Math.min(1,l)*(l>.93?7:2.2),s=Math.sin(orbit.yaw),c=Math.cos(orbit.yaw),vx=(ix*c+iy*s)/l,vz=(-ix*s+iy*c)/l,nx=me.x+vx*speed*dt,nz=me.z+vz*speed*dt;
      if(ground(nx,nz)>-.5){if(solid(me.x,me.z)){me.x=nx;me.z=nz}else{if(!solid(nx,me.z))me.x=nx;if(!solid(me.x,nz))me.z=nz}}
      const side=ix/l,toward=iy/l;facing={yaw:Math.abs(side)>.85?1:Math.abs(side)>.35?.55:0,back:toward<-.35,flip:side<-.35}}else facing={yaw:0,back:false,flip:false};
    me.y=floor(me.x,me.z)+.5;mani.position.copy(me);orbit.target.set(me.x,me.y+1.3,me.z);drawPerson(t,moving)}
  const cp=Math.cos(orbit.pitch);let reach=orbit.dist;
  if(walking)for(let d=1;d<orbit.dist;d+=.5)if(solid(me.x+Math.sin(orbit.yaw)*cp*d,me.z+Math.cos(orbit.yaw)*cp*d)){reach=Math.max(3,d-1);break}
  cam.position.set(orbit.target.x+Math.sin(orbit.yaw)*cp*reach,orbit.target.y+Math.sin(orbit.pitch)*reach,orbit.target.z+Math.cos(orbit.yaw)*cp*reach);
  cam.position.y=Math.max(cam.position.y,floor(cam.position.x,cam.position.z)+1.6);cam.lookAt(orbit.target);eye.value.copy(cam.position);cut.value=walking?cam.position.distanceTo(orbit.target)-1.2:0;cutY.value=walking?me.y+1:0;
  if(walking)mani.rotation.y=Math.atan2(cam.position.x-me.x,cam.position.z-me.z);
  const high=cam.position.y;scene.fog.near=1200+high;scene.fog.far=7000+high*5;
  updateTiles(dt);updateProps();moveTraffic(dt);updateLandmarks();sky();renderer.render(scene,cam)}
function frame(){const dt=Math.min(clock.getDelta(),.05);step(dt);frames++;since+=dt;
  if(since>1){fps=Math.round(frames/since);frames=0;since=0;
    /* sharpness follows speed, to keep movement smooth */
    const next=fps<40?Math.max(.8,ratio-.15):fps>56?Math.min(devicePixelRatio,1.75,ratio+.1):ratio;if(next!==ratio){ratio=next;renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)}
    $('stat').innerHTML=`<b>Vizag Live</b><br>${fps} fps · ${(renderer.info.render.triangles/1e6).toFixed(2)}M triangles<br>${[...tiles.values()].filter(t=>t.state===2).length} of ${tiles.size} blocks in full detail`}
  requestAnimationFrame(frame)}
$('load').style.display='none';
window.VZ={step,orbit,me,tiles,renderer,get busy(){return busy},stop:false};
if(!location.hash.includes('test'))frame();
