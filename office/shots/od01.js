/* OFFICE DREAM shot 1 (4 s) - high wide of morning traffic on Vizag Beach Road, moving. Kit vehicles, trees and lamps; our Mani; clean street set built here. */
import {drawMani,wear,act} from './nandu/index.js';
import {solve,rest} from './nandu/rig.js';
import {card,COSTUME,ease,lerp,noise,tone,horn} from './od_common.js';
export const size=[1080,1920],fps=24,seconds=4,parts=['01_roads','02_vehicles','03_small_things','04_houses','05_city','07_nature'];
export const camera=t=>{const k=ease(t/seconds);return[lerp(2,2.3,k),lerp(17,15.8,k),lerp(8,5,k),6,3,lerp(-40,-42,k),60]};export const lens=()=>({focus:30,amount:.02});export const mood=()=>[.25,0];export const shadowAt=()=>({at:[6,0,-45],half:60});
export function caption(){}export function post(){}
export function sounds(A){noise(A,0,seconds,{f:220,f1:260,v:.16,type:'lowpass',att:.4});noise(A,0,seconds,{f:1500,v:.03,att:.5});horn(A,.5,.07);horn(A,.8,.07);horn(A,2.6,.05);
  noise(A,1.2,1.3,{f:300,f1:900,v:.12,att:.6});for(const t of[.3,1.7,2.2,3.3])tone(A,t,2600+t*150,3400,.09,.035);tone(A,3.0,610,600,.18,.05,'square')}
let n=11;const r=(a=0,b=1)=>a+(b-a)*((n=(n*16807)%2147483647)/2147483647);
const speed=x=>x<4?6.6:x<6.5?6.6:x<9?6.4:x<13.5?6.8:x<15.8?6:7.2;
export async function build(LIB,S){const T=LIB.T;
  const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=16;return t};
  const M=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.8,...o});
  const add=(geo,m,x,y,z,cast=true)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;S.add(o);return o};
  const box=(w,h,d,c,x,y,z,cast=true)=>add(new T.BoxGeometry(w,h,d),typeof c==='string'?M(c):c,x,y,z,cast);
  const flat=(x0,x1,z0,z1,m,y)=>{const o=add(new T.PlaneGeometry(x1-x0,z1-z0),m,(x0+x1)/2,y,(z0+z1)/2,false);o.rotation.x=-Math.PI/2;return o};
  /* ground: every piece is a library asset; repeats are per-shot clones of one kit model */
  const gc=new Map();const kit=(name,x,y,z,deg=90,sc=1,hide=[])=>{let a=gc.get(name);if(!a){a=LIB.make(name);gc.set(name,a)}const g=a.group.clone(true);hide.forEach(i=>{if(g.children[i])g.children[i].visible=false});g.position.set(x,y,z);g.rotation.y=deg*Math.PI/180;g.scale.setScalar(sc);S.add(g);return g};
  for(let k=0;k<10;k++)kit('Main road with divider',10,-.24,12-24*k);
  for(let z=18;z>-168;z-=12)for(const x of [-1.0, -2.8, -4.6, -6.4])kit('Footpath - paver blocks',x,-.24,z,90,1,[2,14,15]);
  for(let z=6;z>-190;z-=6)kit('Railing - footpath',20.05,0,z);
  for(let k=0;k<11;k++)kit('Beach',31,-.24,2-25.5*k);
  for(let k=0;k<6;k++)kit('Sea with rolling waves',66,-.22,8-72*k);
  for(let k=0;k<5;k++)kit('Sea with rolling waves',204,-.3,100-285*k,90,4,[0]);
  kit('Sea with rolling waves',650,-.12,-600,90,1,[0]).scale.set(14,1,14);
  kit('Sea with rolling waves',1600,-.05,-900,90,1,[0]).scale.set(24,1,24);
  for(const[x,z]of[[-12,-60],[0,-360],[0,-600]])kit('Grass ground',x,-.75,z,0,x<-1?1:4);
  for(const[x,z]of[[-130,-300],[-130,-540],[-130,-60]])kit('Grass ground',x,-.42,z,0,4);
  /* moving traffic: every vehicle keeps its lane speed, so gaps never close; wheels turn by the distance driven */
  const movers=[],qz=new T.Quaternion(),Z=new T.Vector3(0,0,1);
  const drive=(a,g,holder,deg)=>{const list=(a.wheels||[]).map(w=>{const path=[];let o=w.g;while(o&&o!==a.group){path.unshift(o.parent.children.indexOf(o));o=o.parent}let k=g;for(const i of path)k=k.children[i];return{k,q0:k.quaternion.clone(),r:w.r||.3}});
    if(!list.length)return;const x=holder.position.x,dir=deg>0?-1:1;movers.push({h:holder,x,z0:holder.position.z,y0:holder.position.y,v:dir*speed(x),list,riders:[],ph:movers.length*1.7})};
  const attach=meshes=>{for(const m of meshes){let best=null,d=1e9;for(const v of movers){v.h.updateMatrixWorld(true);const b=v.box||(v.box=new T.Box3().setFromObject(v.h));const dx=Math.max(0,b.min.x-m.position.x,m.position.x-b.max.x),dz=Math.max(0,b.min.z-m.position.z,m.position.z-b.max.z),k=dx*2+dz+Math.abs(m.position.x-v.x)*.01;if(k<d){d=k;best=v}}best.riders.push({m,z0:m.position.z,y0:m.position.y})}};
  const moveTraffic=(t,cx,cz)=>{for(const v of movers){const d=v.v*t,bob=.004*(Math.sin(t*11+v.ph)-Math.sin(v.ph));v.h.position.z=v.z0+d;v.h.position.y=v.y0+bob;const roll=Math.abs(d);for(const w of v.list)w.k.quaternion.copy(w.q0).premultiply(qz.setFromAxisAngle(Z,-roll/w.r));
    for(const r of v.riders){r.m.position.z=r.z0+d;r.m.position.y=r.y0+bob;r.m.rotation.y=Math.atan2(cx-r.m.position.x,cz-r.m.position.z)}}};
  const checkTraffic=()=>{const hits=new Set();for(let t=0;t<=seconds;t+=.25){moveTraffic(t,0,0);const bs=movers.map(v=>{v.h.updateMatrixWorld(true);return new T.Box3().setFromObject(v.h)});for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],b=bs[j];if(Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x)>.15&&Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z)>.15)hits.add(`x${movers[i].x} z${movers[i].z0} with x${movers[j].x} z${movers[j].z0} at t${t}`)}}console.log('BUS traffic overlaps',hits.size,[...hits].slice(0,12).join(' | '));moveTraffic(0,0,0)};
  const checkPeople=list=>{const hits=[];for(let t=0;t<=seconds;t+=.25){const ps=list.map(p=>p.pos(t));for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)if(Math.abs(ps[i][0]-ps[j][0])<.5&&Math.abs(ps[i][1]-ps[j][1])<.45){const k=list[i].id+'/'+list[j].id;if(!hits.some(h=>h.startsWith(k+' ')))hits.push(k+' t'+t)}}console.log('BUS people overlaps',hits.length,hits.slice(0,12).join(' | '))};
  const cache=new Map();
  /* repeats share one kit model: geometry and materials are not rebuilt, so memory stays low and quality is unchanged */
  const stamp=(name,o={},v)=>{const key=name+JSON.stringify(o)+JSON.stringify(v||{});let a=cache.get(key);if(!a){a=LIB.make(name,o,v);cache.set(key,a)}return{a,g:a.group.clone(true)}};
  const put=(name,x,z,deg=0,y=((x>1.5&&x<8.8)||(x>11.2&&x<18.2)?-.14:0),sc=1,o={})=>{const{a,g}=stamp(name,o);const h=new T.Group();h.add(g);h.position.set(x,y,z);h.rotation.y=deg*Math.PI/180;h.scale.setScalar(sc);S.add(h);if(name!=='Boat')drive(a,g,h,deg);return{group:h}};
  /* shop row and city behind */
  {const names=['House with shop','Old city house','Rental portions','House with shop','Independent house','Old city house','House with shop','Rental portions'];let z=6;
    for(let i=0;i<22&&z>-175;i++){const g=put(names[i%names.length],0,0,90,0,1,{}).group;g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g);g.position.x+=-6-b.max.x;g.position.z+=z-b.max.z;z-=(b.max.z-b.min.z)+.3}
    for(const[nm,x,zz]of[['Glass office tower',-24,-48],['High-rise tower',-26,-85],['Lift apartment',-20,-112],['Glass office tower',-22,-150],['High-rise tower',-10,-190],['Lift apartment',-30,-200],['Lift apartment',-2,-215],['High-rise tower',-44,-170],['Glass office tower',-28,-30],['Lift apartment',-30,-66],['Lift apartment',10,-222]])put(nm,x,zz,0,0)}
  /* hill, Kailasagiri statue, ropeway (built here), lighthouse, boats */
  put('Green hill',34,-262,0,-2,1.7,{height:34});put('Green hill',-30,-300,70,-6,1.6);put('Green hill',72,-300,30,-8,1.1);
  put('Kailasagiri Shiva-Parvati statue',34,-252,0,44,2);
  {const A=new T.Vector3(46,43,-250),B=new T.Vector3(72,12,-215);const d=B.clone().sub(A),m=add(new T.CylinderGeometry(.12,.12,d.length(),6),M('#3a3d44'),(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2,false);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
    for(const k of[.2,.45,.72]){const p=A.clone().lerp(B,k);box(2.2,1.8,1.8,'#e0483a',p.x,p.y-1.8,p.z,false);box(2.25,.6,1.85,'#cfe8f5',p.x,p.y-1.5,p.z,false);box(.14,1.2,.14,'#3a3d44',p.x,p.y-.6,p.z,false)}
    for(const p of[A,B]){box(.6,9,.6,'#8a8f99',p.x,p.y-4,p.z,false);box(2.4,.4,.6,'#8a8f99',p.x,p.y+.3,p.z,false)}}
  put('Old lighthouse Beach Road',26,-150,0,-.11);
  /* the kit boat comes with its own 188 m water patch; only the boat is kept in this per-shot copy */
  for(const[x,z,d,k]of[[62,-210,20,3],[95,-280,-15,3.5],[52,-85,75,1.2]]){const g=put('Boat',x,z,d,0,k).group;g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh)return;o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox;if(bb.max.x-bb.min.x>40||bb.max.z-bb.min.z>40)o.visible=false})}
  /* green: median, street trees, palms, lamps, planters */
  for(let z=-12;z>-150;z-=16)put('Street lamp - double arm',10,z,90,0);
  for(let z=-9;z>-190;z-=11)put('Coconut tree',23+r(-1,1),z,r(0,360),-.11);
  [[.5,-24],[.6,-48],[.4,-66],[.5,-86],[.4,-108],[.4,-132]].forEach(([x,z],i)=>put('Neem tree',x,z,i*67,0,.55));
  for(let z=-16;z>-130;z-=9){put('Pot - cement planter',-5.3,z,0,0,.8);put('Bush',-5.3,z,z*20,.65,.65);}
  /* traffic: left road goes away from us, right road comes towards us */
  const sed=(x,z,deg,col)=>{const key='sed'+col;let a=cache.get(key);if(!a){a=LIB.make('Sedan');const k=a.colours?.();if(k&&k.length&&col)a.paint(k[0],col);cache.set(key,a)}const h=new T.Group(),g=a.group.clone(true);h.add(g);h.position.set(x,-.14,z);h.rotation.y=deg*Math.PI/180;S.add(h);drive(a,g,h,deg)};
  put('Passenger auto',3.3,-23,90);put('Passenger auto',5.5,-58,90);put('Passenger auto',3.2,-82,90);put('Passenger auto',7.6,-120,90);
  put('City bus',5.5,-39,90);put('Hatchback car',7.6,-28,90);sed(7.6,-52,90,'#2f6fd0');sed(3.2,-49,90,'#f4f6f8');put('Big SUV',5.5,-76,90);put('Hatchback car',3.2,-104,90);put('Lorry',5.5,-135,90);put('Family van',7.6,-92,90);
  put('City bus',16.8,-42,-90);sed(12.6,-27,-90,'#f4f6f8');put('Hatchback car',12.6,-62,-90);put('Passenger auto',14.8,-74,-90);put('Big SUV',12.6,-96,-90);put('Passenger auto',16.8,-108,-90);sed(14.8,-130,-90,'#c8332c');put('City bus',12.6,-155,-90);
  put('Passenger auto',3.2,2,90);put('Hatchback car',7.6,-4,90);sed(5.5,0,90,'#2f6fd0');sed(3.2,12,90,'#c8332c');put('Big SUV',7.6,10,90);
  put('Hatchback car',16.8,-72,-90);sed(12.6,-44,-90,'#2f6fd0');
  const bikes=[[7.6,-19,90,'vijay'],[5.2,-27.5,90,'raju'],[4.6,-66,90,'satish'],[7,-101,90,'vicky'],[14.8,-34,-90,'nanna'],[13,-84,-90,'babai'],[16.8,-68,-90,'sharma']];
  bikes.forEach(([x,z,deg])=>put('Commuter bike',x,z,deg));
  /* people: every one is a card of our cast, turned to the lens */
  const person=(who,pose,x,y,z,h,{outfit,over,t=.3,px=1024}={})=>{const c=document.createElement('canvas');c.width=c.height=px;const q=c.getContext('2d');q.scale(px/1024,px/1024);q.translate(512,984);q.scale(.34,.34);
    const sp=wear(who,outfit);if(pose.back&&pose.armsBehind){const xf=q.getTransform(),layer=o=>{const k=document.createElement('canvas');k.width=k.height=px;const g2=k.getContext('2d');g2.setTransform(xf);drawMani(g2,sp,{...pose,...o},t,{ground:false});return k};q.save();q.setTransform(1,0,0,1,0,0);for(const S of['L','R'])q.drawImage(layer({onlyArm:S}),0,0);q.drawImage(layer({skipArm:'L'}),0,0,px/2,px,0,0,px/2,px);q.drawImage(layer({skipArm:'R'}),px/2,0,px/2,px,px/2,0,px/2,px);q.restore()}else drawMani(q,sp,pose,t,{ground:y<.2});if(over)over(q,pose);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=16;
    const w=1024/.34*h/2400,m=add(new T.PlaneGeometry(w,w),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.3,side:2}),x,y+(512-40)/1024*w,z);m.rotation.y=Math.atan2(-x,-z);
    m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tx,alphaTest:.5});m.receiveShadow=false;return m};
  const walk=(t,back,yaw=.25)=>Object.assign(act('walk',t),{back,yaw:back?0:yaw,face:'smile',...(back?{}:{fL:[-165+Math.sin(t*6.2)*60,-78-Math.max(0,Math.cos(t*6.2))*90],fR:[165-Math.sin(t*6.2)*60,-78-Math.max(0,-Math.cos(t*6.2))*90]})});
  const walkers=[];const walker=(w,x,z,h,back,yaw,{outfit,px=512,v=.8,ph=0}={})=>{const c=card(T,S,w,outfit,h,{px});const dz=(back?-1:1)*v;const o={id:w+walkers.length,c,pos:t=>[x,z+dz*t],tick(t,cx,cz){const k=t+ph;c.draw(walk(k,back,yaw),k);c.at(x,0,z+dz*t,cx,cz)}};walkers.push(o);return o};
  const who=['vijay','pushpa','raju','lakshmi','sharma','amma','nanna','babai','thatha','rangarao','satish','bujji','doctor','chintu'];
  let k=0;for(let z=-11;z>-100;z-=2.6){const w=who[k%who.length],x=[-3.2,-1,-2.4,-3.9,-.7][k%5];let zz=z+r(-1,1);if((x===-1||x===-2.4)&&zz<-13&&zz>-22){k++;continue}walker(w,x,zz,w==='bujji'||w==='chintu'?1.25:1.7,k%2===0,k%3?.3:-.3,{ph:(k*.17)%1});k++}
  for(const[w,x,z,b]of[['thatha',19.4,-24,0],['bujji',18.8,-33,1],['doctor',19.4,-47,0],['lakshmi',19,-60,1],['rangarao',19.3,-76,0]])walker(w,x,z,w==='bujji'?1.25:1.7,!!b,.25,{ph:x%1});
  walker('mani',-1.9,-18,1.95,false,-.25,{outfit:COSTUME[1],px:1024,v:.75,ph:.27});
  const helmet=(col,back)=>(q,p)=>{const h=solve(p).head,y=h[1]-(back?40:265),rx=470,ry=back?610:400;q.fillStyle=col;q.strokeStyle='#14101a';q.lineWidth=20;q.beginPath();q.ellipse(h[0],y,rx,ry,0,Math.PI,Math.PI*2);q.closePath();q.fill();q.stroke();q.beginPath();q.roundRect(h[0]-rx,y-30,rx*2,60,28);q.fill();q.stroke();q.fillStyle='rgba(255,255,255,.45)';q.beginPath();q.ellipse(h[0]-180,y-ry*.72,90,40,-.5,0,7);q.fill()};
  const riding=(back,o={})=>rest({back,dy:110,fL:[-190,-260],fR:[190,-260],wL:[-250,-900],wR:[250,-900],gL:'fist',gR:'fist',face:'neutral',...o});
  const riders=[];const seat=m=>{riders.push(m);return m};
  const cols=['#d8413a','#2f6fb4','#222831','#3f9a4a'];
  bikes.forEach(([x,z,deg,w],i)=>{const back=deg>0;seat(person(w,riding(back,back?{wL:[-560,-1150],wR:[540,-1150],armsBehind:true}:{}),x,.37,z+(back?.25:-.25),1.55,{over:helmet(cols[i%4],back),px:512}))});
  for(const[x,z]of[[3.3,-23.5],[5.5,-58.5]])seat(person('auto',rest({back:true}),x,.19,z,1.5,{px:512}));
  for(const[x,z]of[[14.8,-73.6],[16.8,-107.6]])seat(person('auto',rest({face:'neutral'}),x,.17,z,1.5,{px:512}));
  attach(riders);if(globalThis.OD_CHECK!==false){checkTraffic();checkPeople(walkers)}
  /* memory: shadows are only computed where the lens can read them; flat water and sand cast none */
  S.updateMatrixWorld(true);{const v=new T.Vector3();S.traverse(o=>{if(!o.isMesh||!o.castShadow)return;o.getWorldPosition(v);if(v.z<-85||v.x>24||v.x<-9)o.castShadow=false})}
  return t=>{S.parent?.children.forEach(o=>{if(o.isMesh&&Math.abs(o.position.y+.4)<1e-6)o.visible=false});const c=camera(t);moveTraffic(t,c[0],c[2]);for(const w of walkers)w.tick(t,c[0],c[2])}}
