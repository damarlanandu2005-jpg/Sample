/* Beach set and helpers shared by od05..od08. Library assets only; every change is to this shot's own copies. */
import {drawMani,wear,rest} from './nandu/index.js';
import {solve} from './nandu/rig.js';
import {noise,tone,clamp,ease,lerp} from './od_common.js';
export const PARTS=['01_roads','02_vehicles','03_small_things','04_houses','05_city','07_nature'];
const SKIN='#cd8a6d',INK='#14101a';
/* bare foot painted over the rig's shoe: side = 'L' / 'R' */
export function barefoot(g,J,side,yaw=0){const[x,y]=J['foot'+side];g.save();g.translate(x,y+78);if(yaw<-.2)g.scale(-1,1);g.fillStyle=SKIN;g.strokeStyle=INK;g.lineWidth=16;g.lineJoin=g.lineCap='round';
  g.beginPath();g.moveTo(-148,3);g.bezierCurveTo(-146,-72,-92,-94,-15,-91);g.bezierCurveTo(92,-78,153,-42,153,3);g.closePath();g.fill();g.stroke();g.lineWidth=9;for(const k of[55,92,122]){g.beginPath();g.moveTo(k,0);g.quadraticCurveTo(k+4,-20,k-6,-32);g.stroke()}g.restore()}
/* Mani card: draw(pose,t,{under,over,bare:['L','R']}) */
export function mani(T,S,outfit,h,px=1024){const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=16;
  const w=1024/.34*h/2400,m=new T.Mesh(new T.PlaneGeometry(w,w),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.3,side:2}));m.castShadow=true;m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tx,alphaTest:.5});S.add(m);const sp=wear('mani',outfit);
  return{mesh:m,w,h,sp,draw(pose,t,{under,over,bare=[]}={}){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,px,px);g.scale(px/1024,px/1024);g.translate(512,984);g.scale(.34,.34);if(under)under(g,sp);drawMani(g,sp,pose,t,{ground:false});const J=solve(pose);for(const s of bare)barefoot(g,J,s,pose.yaw);if(over)over(g,J);tx.needsUpdate=true;return J},
    at(x,y,z,cx=x,cz=z+1){m.position.set(x,y+(512-40)/1024*w,z);m.rotation.set(0,Math.atan2(cx-x,cz-z),0)}}}
/* sand, sea, far coast. recede(r) draws the water r metres back and shows the sea bed. */
export function beach(LIB,S,{trees=true,coast=true,boat=true,hillX=34}={}){const T=LIB.T;
  const place=(name,x,y,z,deg=0,sc=[1,1,1],o={},v)=>{const a=LIB.make(name,o,v);LIB.place(a,S,x,y,z,deg);a.group.scale.set(...sc);return a};
  const SEA={width:80,depth:200,sand:30,wave:1.6};
  const sea=place('Sea with rolling waves',0,0,-92,180,[1,1,1],SEA);let water;sea.group.traverse(o=>{if(o.isMesh&&o.geometry.attributes.aF)water=o});const wz=water.position.z;
  /* sea bed for the pull-back: the sand of a second copy, flattened */
  const bed=place('Sea with rolling waves',0,-.04,-108,180,[1,.12,1],SEA);bed.group.traverse(o=>{if(o.isMesh&&o.geometry.attributes.aF)o.visible=false});bed.group.visible=false;
  /* dry sand carries on to both sides so wide shots have no edge */
  for(const x of[-78,78]){const a=place('Sea with rolling waves',x,-.012,-92,180,[1,1,1],SEA);sea['side'+x]=a}
  if(coast){const hill=place('Green hill',hillX,-2,-160,0,[.8,.6,.6],{height:20});S.updateMatrixWorld(true);
    const r=new T.Raycaster(new T.Vector3(hillX-11,60,-158),new T.Vector3(0,-1,0)),h=r.intersectObject(hill.group,true)[0];place('Old lighthouse Beach Road',hillX-11,(h?h.point.y:5)-1.2,-158);
    [['Lift apartment',hillX-22,-190,.3],['Glass office tower',hillX-4,-215,.28],['Lift apartment',hillX+18,-200,.34],['High-rise tower',hillX+32,-205,.22]].forEach(([n,x,z,k])=>place(n,x,0,z,0,[k,k,k]))}
  if(boat){const a=place('Boat',3.4,0,-5.2,70,[.55,.55,.55]);a.group.updateMatrixWorld(true);a.group.traverse(o=>{if(!o.isMesh)return;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(b.max.x-b.min.x>30||b.max.z-b.min.z>30)o.visible=false})}
  if(trees)for(const[x,z,d,k]of[[-3.9,-2.6,20,.8],[-5.6,-5.5,150,.75],[5.0,-2,250,.8]])place('Coconut tree',x,0,z,d,[k,k,k]);
  S.updateMatrixWorld(true);const ray=new T.Raycaster(),ground=(x,z)=>{ray.set(new T.Vector3(x,20,z),new T.Vector3(0,-1,0));const h=ray.intersectObject(sea.group,true).find(i=>!i.object.geometry.attributes.aF);return h?h.point.y:.12};
  /* one kit shoe each: a copy of the library pair with the other shoe hidden */
  const shoe=(k,scale=2.3)=>{const a=LIB.make('Shoes pair');const ms=[];a.group.traverse(o=>{if(o.isMesh)ms.push(o)});
    const cl=a.colours?.()||[];cl.forEach((c,i)=>a.paint(c,i?'#2a2d36':'#17181d'));
    a.group.updateMatrixWorld(true);const all=new T.Box3().setFromObject(a.group),mid=(all.min.x+all.max.x)/2,v=new T.Vector3();
    for(const o of ms){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),P=g.attributes.position,n=P.count;const keep=[];
      for(let i=0;i<n;i+=3){let cx=0;for(let j=0;j<3;j++)cx+=v.fromBufferAttribute(P,i+j).applyMatrix4(o.matrixWorld).x/3;if((cx<mid)===(k===0))keep.push(i,i+1,i+2)}
      for(const[key,at]of Object.entries(g.attributes)){const s=at.itemSize,arr=new at.array.constructor(keep.length*s);keep.forEach((src,d)=>{for(let c=0;c<s;c++)arr[d*s+c]=at.array[src*s+c]});g.setAttribute(key,new T.BufferAttribute(arr,s,at.normalized))}
      g.clearGroups();g.computeBoundingBox();g.computeBoundingSphere();o.geometry=g;if(Array.isArray(o.material))o.material=o.material[0]}
    const b=new T.Box3().setFromObject(a.group),c=b.getCenter(new T.Vector3()),holder=new T.Group(),inner=new T.Group();a.group.position.sub(c);inner.add(a.group);inner.scale.setScalar(scale);holder.add(inner);S.add(holder);holder.userData.half=(b.max.y-b.min.y)*scale/2;return holder};
  const update=t=>{sea.update(t);for(const x of[-78,78])sea['side'+x].update(t)};
  const recede=r=>{water.position.z=wz+r;for(const x of[-78,78])sea['side'+x].group.traverse(o=>{if(o.isMesh&&o.geometry.attributes.aF)o.position.z=r});bed.group.visible=r>.05};
  return{water,place,sea,ground,shoe,update,recede}}
/* storm sky, light and the big wave (more copies of the kit sea, stretched upwards), k = 0..1 darkness */
export function storm(LIB,S,camPos){const T=LIB.T;
  const c=document.createElement('canvas');c.width=16;c.height=512;const q=c.getContext('2d'),gr=q.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#050914');gr.addColorStop(.36,'#111f38');gr.addColorStop(.49,'#2a4560');gr.addColorStop(1,'#2a4560');q.fillStyle=gr;q.fillRect(0,0,16,512);const sky=new T.CanvasTexture(c);sky.colorSpace=T.SRGBColorSpace;
  const dome=new T.Mesh(new T.SphereGeometry(300,32,16),new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false,depthWrite:false,transparent:true,opacity:0}));dome.position.set(...camPos);dome.renderOrder=-1;S.add(dome);
  /* seed and moment picked so the crest runs unbroken, high on the left and falling right, with no stray spike */
  const env=x=>x<-12?1:x<0?1-.15*(x+12)/12:Math.max(0,.85-(x/6)*.85),TOP=21;let best=null;
  for(let seed=1;seed<=9;seed++){const a=LIB.make('Sea with rolling waves',{width:40,depth:60,sand:0,wave:1.6,seed});let m;a.group.traverse(o=>{if(o.isMesh&&o.geometry.attributes.aF)m=o});
    for(let t=0;t<7;t+=.5){a.update(t);const P=m.geometry.attributes.position,H={};for(let i=0;i<P.count;i++){const wx=Math.round(-6-P.getX(i));if(wx<-12||wx>14)continue;const y=P.getY(i)*17-1.8;if(!(H[wx]>y))H[wx]=y}
      let e=0;for(let x=-12;x<=14;x++){const d=(H[x]||0)-env(x)*TOP*.8;e+=d<0?d*d:d*d*(x>6?1.5:.35)}if(!best||e<best.e)best={e,seed,t}}}
  const big=LIB.make('Sea with rolling waves',{width:40,depth:60,sand:0,wave:1.6,seed:best.seed});LIB.place(big,S,-6,0,-50,180);
  let base=null,fog0=null;
  return{big,
    /* sy = height stretch, z = where the wave stands, t = water time */
    wave(sy,z,t){big.group.visible=sy>.3;big.group.scale.set(1,Math.max(.3,sy),1);big.group.position.set(-6,.34-.13*sy,z);big.update(best.t+t)},
    dark(k){const sc=S.parent;dome.material.opacity=k;if(!sc)return;if(!base){base=sc.children.filter(o=>o.isMesh);fog0=sc.fog?.color.clone();for(const o of sc.children)if(o.isDirectionalLight)o.userData.i0=o.intensity}
      for(const o of base)o.visible=k<.45;for(const o of sc.children)if(o.isDirectionalLight)o.intensity=lerp(o.userData.i0,1.9,k);if(fog0)sc.fog.color.copy(fog0).lerp(new T.Color('#2a4560'),k)}}}
/* sounds */
export function surf(A,dur,v=.14){for(let t=0;t<dur;t+=1.75)noise(A,t,Math.min(2.2,dur-t),{f:700,f1:2200,q:.4,v,att:.9,type:'lowpass'})}
export function gull(A,t,v=.05){tone(A,t,1500,2100,.12,v,'triangle');tone(A,t+.14,2100,1200,.3,v,'triangle')}
export function rumble(A,t,d,v=.5){noise(A,t,d,{f:60,f1:260,q:.5,v,att:d*.85,type:'lowpass'});noise(A,t,d,{f:500,f1:2600,q:.4,v:v*.35,att:d*.9,type:'lowpass'})}
export {drawMani,rest,solve,clamp,ease,lerp};
