/* OFFICE DREAM shot 2 (6 s) - Mani walks to work on Vizag Beach Road and checks his watch. Kit vehicles, trees and lamps; our Mani; clean street set built here. */
import {drawMani,wear,act} from './nandu/index.js';
import {solve,rest} from './nandu/rig.js';
import {card,COSTUME,ease,lerp,clamp,noise,tone,horn,step} from './od_common.js';
export const size=[1080,1920],fps=24,seconds=6,parts=['01_roads','02_vehicles','03_small_things','04_houses','05_city','07_nature'];
export const camera=t=>{const k=ease(t/seconds);return[0,2.15,lerp(0,.9,k),.3,1.42,lerp(-10,-9.3,k),55]};export const lens=()=>({focus:7,amount:.06});export const mood=()=>[.25,0];export const shadowAt=()=>({at:[0,0,-18],half:30});
export function caption(){}export function post(){}
export function sounds(A){noise(A,0,seconds,{f:240,f1:280,v:.11,type:'lowpass',att:.4});noise(A,0,seconds,{f:1700,v:.022,att:.5});
  for(let t=.25;t<seconds;t+=.507)step(A,t,.16);for(let t=2.1;t<4.1;t+=.5){tone(A,t,2100,2000,.04,.09,'square');tone(A,t+.25,1600,1500,.04,.07,'square')}
  tone(A,3.7,520,880,.22,.14,'triangle');horn(A,1.0,.06);horn(A,4.9,.05);for(const t of[.5,4.4,5.3])tone(A,t,2700,3500,.09,.03)}
let n=11;const r=(a=0,b=1)=>a+(b-a)*((n=(n*16807)%2147483647)/2147483647);
const speed=x=>x<5?3.2:x<10?4:x<14.5?5:4.4;
export async function build(LIB,S){const T=LIB.T;
  const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=16;return t};
  const M=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.8,...o});
  const add=(geo,m,x,y,z,cast=true)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;S.add(o);return o};
  const box=(w,h,d,c,x,y,z,cast=true)=>add(new T.BoxGeometry(w,h,d),typeof c==='string'?M(c):c,x,y,z,cast);
  const flat=(x0,x1,z0,z1,m,y)=>{const o=add(new T.PlaneGeometry(x1-x0,z1-z0),m,(x0+x1)/2,y,(z0+z1)/2,false);o.rotation.x=-Math.PI/2;return o};
  /* ground: every piece is a library asset; repeats are per-shot clones of one kit model */
  const gc=new Map();const kit=(name,x,y,z,deg=90,sc=1,hide=[])=>{let a=gc.get(name);if(!a){a=LIB.make(name);gc.set(name,a)}const g=a.group.clone(true);hide.forEach(i=>{if(g.children[i])g.children[i].visible=false});g.position.set(x,y,z);g.rotation.y=deg*Math.PI/180;g.scale.setScalar(sc);S.add(g);return g};
  for(let k=0;k<10;k++)kit('Main road with divider',9.7,-.24,0-24*k);
  for(let z=6;z>-168;z-=12)for(const x of [-1.3, -3.1, -4.9])kit('Footpath - paver blocks',x,-.24,z,90,1,[2,14,15]);
  for(let z=6;z>-190;z-=6)kit('Railing - footpath',19.75,0,z);
  for(let k=0;k<11;k++)kit('Beach',31,-.24,2-25.5*k);
  for(let k=0;k<6;k++)kit('Sea with rolling waves',66,-.22,8-72*k);
  for(let k=0;k<5;k++)kit('Sea with rolling waves',204,-.3,100-285*k,90,4,[0]);
  kit('Sea with rolling waves',650,-.12,-600,90,1,[0]).scale.set(14,1,14);
  kit('Sea with rolling waves',1600,-.05,-900,90,1,[0]).scale.set(24,1,24);
  for(const[x,z]of[[-12,-60],[0,-360],[0,-600]])kit('Grass ground',x,-.75,z,0,x<-1?1:4);
  for(const[x,z]of[[-130,-300],[-130,-540],[-130,-60]])kit('Grass ground',x,-.42,z,0,4);
  /* shop row: kit buildings turned to the road */
  {const names=['House with shop','Old city house','House with shop','Rental portions','House with shop','Independent house','Old city house','House with shop','Old city house','House with shop'];let z=-3;
    names.forEach((nm,i)=>{const a=LIB.make(nm,{},{variant:i+1});LIB.place(a,S,0,0,0,90);const b=new T.Box3().setFromObject(a.group);a.group.position.x+=-3.9-b.max.x;a.group.position.z+=z-b.max.z;z-=(b.max.z-b.min.z)+.3});
    for(const[nm,x,zz]of[['Glass office tower',-22,-150],['High-rise tower',-6,-175],['Lift apartment',-40,-130]])LIB.place(LIB.make(nm),S,x,0,zz,0)}
  /* coffee sign and road sign */
  const cup=tex(256,256,(g)=>{g.fillStyle='#8a4b2a';g.beginPath();g.roundRect(4,4,248,248,26);g.fill();g.strokeStyle='#fff';g.lineWidth=12;g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(60,110);g.lineTo(170,110);g.quadraticCurveTo(165,190,115,190);g.quadraticCurveTo(65,190,60,110);g.fill();g.beginPath();g.arc(178,138,26,-1.4,1.6);g.stroke();g.fillRect(48,202,140,12);for(const x of[88,115,142]){g.beginPath();g.moveTo(x,92);g.bezierCurveTo(x-18,72,x+18,66,x,44);g.stroke()}});
  add(new T.PlaneGeometry(.75,.75),new T.MeshBasicMaterial({map:cup,transparent:true}),-1.95,3.05,-10);box(3.95,.07,.07,'#5a3a28',-3.62,3.5,-10.05);for(const x of[-2.2,-1.7])box(.03,.09,.03,'#5a3a28',x,3.45,-10.02);
  const road=tex(1024,384,(g)=>{g.fillStyle='#1556b8';g.beginPath();g.roundRect(0,0,1024,384,34);g.fill();g.strokeStyle='#fff';g.lineWidth=14;g.beginPath();g.roundRect(20,20,984,344,24);g.stroke();g.fillStyle='#fff';g.textAlign='center';g.font='bold 108px sans-serif';g.fillText('Visakhapatnam',430,170);g.fillText('Beach Road',430,300);g.fillRect(886,150,32,160);g.beginPath();g.moveTo(848,170);g.lineTo(902,84);g.lineTo(956,170);g.fill()});
  add(new T.PlaneGeometry(2.1,.8),new T.MeshBasicMaterial({map:road}),.1,3.75,-11);add(new T.CylinderGeometry(.08,.1,4.2,16),M('#6d7480'),-1.65,2.1,-11.05);box(.8,.08,.08,'#6d7480',-1.28,3.75,-11.05);
  /* kit hill with Kailasagiri statue across the bay */
  {const at=(nm,x,y,z,deg=0,sc=1,o={})=>{const a=LIB.make(nm,o);LIB.place(a,S,x,y,z,deg);a.group.scale.setScalar(sc);return a};
    at('Green hill',30,-2,-235,0,1.15,{height:34});at('Green hill',-20,-6,-270,70,1.1);at('Kailasagiri Shiva-Parvati statue',30,28,-231,0,1);at('Old lighthouse Beach Road',24,-.11,-170)}
  /* moving traffic: every vehicle keeps its lane speed, so gaps never close; wheels turn by the distance driven */
  const movers=[],qz=new T.Quaternion(),Z=new T.Vector3(0,0,1);
  const drive=(a,g,holder,deg)=>{const list=(a.wheels||[]).map(w=>{const path=[];let o=w.g;while(o&&o!==a.group){path.unshift(o.parent.children.indexOf(o));o=o.parent}let k=g;for(const i of path)k=k.children[i];return{k,q0:k.quaternion.clone(),r:w.r||.3}});
    if(!list.length)return;const x=holder.position.x,dir=deg>0?-1:1;movers.push({h:holder,x,z0:holder.position.z,y0:holder.position.y,v:dir*speed(x),list,riders:[],ph:movers.length*1.7})};
  const attach=meshes=>{for(const m of meshes){let best=null,d=1e9;for(const v of movers){v.h.updateMatrixWorld(true);const b=v.box||(v.box=new T.Box3().setFromObject(v.h));const dx=Math.max(0,b.min.x-m.position.x,m.position.x-b.max.x),dz=Math.max(0,b.min.z-m.position.z,m.position.z-b.max.z),k=dx*2+dz+Math.abs(m.position.x-v.x)*.01;if(k<d){d=k;best=v}}best.riders.push({m,z0:m.position.z,y0:m.position.y})}};
  const moveTraffic=(t,cx,cz)=>{for(const v of movers){const d=v.v*t,bob=.004*(Math.sin(t*11+v.ph)-Math.sin(v.ph));v.h.position.z=v.z0+d;v.h.position.y=v.y0+bob;const roll=Math.abs(d);for(const w of v.list)w.k.quaternion.copy(w.q0).premultiply(qz.setFromAxisAngle(Z,-roll/w.r));
    for(const r of v.riders){r.m.position.z=r.z0+d;r.m.position.y=r.y0+bob;r.m.rotation.y=Math.atan2(cx-r.m.position.x,cz-r.m.position.z)}}};
  const checkTraffic=()=>{const hits=new Set();for(let t=0;t<=seconds;t+=.25){moveTraffic(t,0,0);const bs=movers.map(v=>{v.h.updateMatrixWorld(true);return new T.Box3().setFromObject(v.h)});for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],b=bs[j];if(Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x)>.15&&Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z)>.15)hits.add(`x${movers[i].x} z${movers[i].z0} with x${movers[j].x} z${movers[j].z0} at t${t}`)}}console.log('BUS traffic overlaps',hits.size,[...hits].slice(0,12).join(' | '));moveTraffic(0,0,0)};
  const checkPeople=list=>{const hits=[];for(let t=0;t<=seconds;t+=.25){const ps=list.map(p=>p.pos(t));for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)if(Math.abs(ps[i][0]-ps[j][0])<.5&&Math.abs(ps[i][1]-ps[j][1])<.45){const k=list[i].id+'/'+list[j].id;if(!hits.some(h=>h.startsWith(k+' ')))hits.push(k+' t'+t)}}console.log('BUS people overlaps',hits.length,hits.slice(0,12).join(' | '))};
  /* kit: vehicles, palms, lamps, street trees */
  const put=(name,x,z,deg=0,y=((x>1.5&&x<8.5)||(x>10.9&&x<17.9)?-.14:0),sc=1,o={})=>{const a=LIB.make(name,{},o);LIB.place(a,S,x,y,z,deg);a.group.scale.setScalar(sc);drive(a,a.group,a.group,deg);return a};
  {const a=put('Sedan',3.25,-12.6,90),k=a.colours?.();console.log('BUS sedan',JSON.stringify(k));if(k&&k.length)a.paint(k[0],'#f4f6f8')}const bus=put('City bus',3.4,-31,90);
  put('Hatchback car',6.6,-42,90);put('Passenger auto',6.5,-64,90);put('Commuter bike',3,-52,90);put('Big SUV',13,-55,-90);
  for(let zz=-78;zz>-150;zz-=11)put('Coconut tree',22+r(-.8,.8),zz,r(0,360),-.11);
  for(let zz=-20;zz>-110;zz-=18)put('Street lamp - double arm',9.7,zz,90,0);
  for(const zz of[-34,-52,-70])put('Neem tree',-3,zz,r(0,360));put('Neem tree',-3.25,-6.2,40);
  const auto1=put('Passenger auto',3.3,-17.5,90);
  put('Passenger auto',6.7,-27,90);put('Hatchback car',6.9,-50,90);put('Commuter bike',6.3,-21,90);put('Scooty',2.35,-8.9,90);
  /* more traffic that drives into the frame during the shot */
  put('Passenger auto',3.3,3,90);put('Hatchback car',3.3,11,90);put('Big SUV',6.7,4,90);put('Passenger auto',6.7,-8,90);
  put('City bus',13,-92,-90);put('Passenger auto',16,-38,-90);put('Hatchback car',13,-28,-90);put('Commuter bike',16,-70,-90);
  /* people: every one is a card of our cast, turned to the lens */
  const person=(who,pose,x,y,z,h,{outfit,over,t=.3,px=1024}={})=>{const c=document.createElement('canvas');c.width=c.height=px;const q=c.getContext('2d');q.scale(px/1024,px/1024);q.translate(512,984);q.scale(.34,.34);
    const sp=wear(who,outfit);if(pose.back&&pose.armsBehind){const xf=q.getTransform(),layer=o=>{const k=document.createElement('canvas');k.width=k.height=px;const g2=k.getContext('2d');g2.setTransform(xf);drawMani(g2,sp,{...pose,...o},t,{ground:false});return k};q.save();q.setTransform(1,0,0,1,0,0);for(const S of['L','R'])q.drawImage(layer({onlyArm:S}),0,0);q.drawImage(layer({skipArm:'L'}),0,0,px/2,px,0,0,px/2,px);q.drawImage(layer({skipArm:'R'}),px/2,0,px/2,px,px/2,0,px/2,px);q.restore()}else drawMani(q,sp,pose,t,{ground:y<.2});if(over)over(q,pose);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=16;
    const w=1024/.34*h/2400,m=add(new T.PlaneGeometry(w,w),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.3,side:2}),x,y+(512-40)/1024*w,z);m.rotation.y=Math.atan2(-x,-z);
    m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tx,alphaTest:.5});m.receiveShadow=false;return m};
  const walk=(t,back,yaw=.25)=>Object.assign(act('walk',t),{back,yaw:back?0:yaw,face:'smile'});
  const walkers=[];const walker=(w,x,z,h,back,yaw,{v=.75,ph=0}={})=>{const c=card(T,S,w,undefined,h,{px:512});const dz=(back?-1:1)*v;walkers.push({id:w,pos:t=>[x,z+dz*t],tick(t,cx,cz){const k=t+ph,p=walk(k,back,yaw);if(!back){const a=k*6.2;p.fL=[-165+Math.sin(a)*60,-78-Math.max(0,Math.cos(a))*90];p.fR=[165-Math.sin(a)*60,-78-Math.max(0,-Math.cos(a))*90]}c.draw(p,k);c.at(x,0,z+dz*t,cx,cz)}})};
  [['vijay',.55,-13,1.75,1,.4],['raju',-.7,-16,1.7,0,.7],['lakshmi',.3,-20,1.65,1,.2],['chintu',-.55,-22.5,1.2,1,.55],['sharma',-1.9,-27,1.72,0,.3],['amma',.7,-31,1.65,0,.8],['nanna',-.6,-36,1.75,1,.15],['babai',-1.8,-44,1.7,0,.5],['thatha',.3,-52,1.65,0,.9],['rangarao',-1,-66,1.7,1,.35]]
    .forEach(([w,x,z,h,b,t],i)=>walker(w,x,z,h,!!b,i%2?-.3:.3,{ph:t}));
  [['satish',18.8,-24],['bujji',19.3,-33],['doctor',18.7,-43],['constable',19.2,-54]].forEach(([w,x,z],i)=>walker(w,x,z,w==='bujji'?1.25:1.7,i%2===0,.25,{ph:.2*i}));
  person('constable',rest({face:'neutral',yaw:.35}),1.2,.01,-23,1.75,{px:512});
  /* riders and drivers */
  const helmet=(col,back)=>(q,p)=>{const h=solve(p).head,y=h[1]-(back?40:265),rx=470,ry=back?610:400;q.fillStyle=col;q.strokeStyle='#14101a';q.lineWidth=20;q.beginPath();q.ellipse(h[0],y,rx,ry,0,Math.PI,Math.PI*2);q.closePath();q.fill();q.stroke();q.beginPath();q.roundRect(h[0]-rx,y-30,rx*2,60,28);q.fill();q.stroke();q.fillStyle='rgba(255,255,255,.45)';q.beginPath();q.ellipse(h[0]-180,y-ry*.72,90,40,-.5,0,7);q.fill()};
  const riding=(back,o={})=>rest({back,dy:110,fL:[-190,-260],fR:[190,-260],wL:[-250,-900],wR:[250,-900],gL:'fist',gR:'fist',face:'neutral',...o});
  const riders=[];const seat=m=>{riders.push(m);return m};
  seat(person('vijay',riding(true,{wL:[-560,-1150],wR:[540,-1150],gL:"fist",gR:"fist",armsBehind:true}),2.28,.37,-8.75,1.55,{over:helmet('#d8413a',true)}));
  seat(person('raju',riding(true,{wL:[-560,-1150],wR:[540,-1150],gL:'fist',gR:'fist',armsBehind:true}),6.3,.43,-20.75,1.55,{over:helmet('#2f6fb4',true),px:512}));
  seat(person('auto',rest({back:true}),6.7,.17,-27.4,1.5,{px:512}));seat(person('auto',rest({back:true}),3.3,.19,-18,1.5,{px:512}));
  seat(person('satish',rest({face:'neutral',yaw:.2}),3.62,.17,-12.9,1.35,{px:512}));seat(person('lakshmi',rest({face:'smile',yaw:-.5}),2.85,.17,-11.9,1.3,{px:512}));
  seat(person('mani',rest({back:true}),6.9,.17,-50.4,1.35,{outfit:'white_shirt',px:512}));
  bus.group.updateMatrixWorld(true);
  [['babai',3.4],['lakshmi',2.4],['sharma',1.4],['amma',-1.7],['nanna',-2.7],['raju',-3.7],['rangarao',-4.7]].forEach(([w,x],i)=>{const v=new T.Vector3(x,.82,-1.2).applyMatrix4(bus.group.matrixWorld);seat(person(w,rest({face:i%2?'smile':'neutral',yaw:.2}),v.x+.32,v.y,v.z,1.55,{px:512}))});
  for(const[x,w]of[[-.55,'vijay'],[.55,'pushpa']]){const v=new T.Vector3(-5.55,.95,x).applyMatrix4(bus.group.matrixWorld);seat(person(w,rest({face:'smile'}),v.x,v.y,v.z,1.45,{px:512}))}

  put('Pot - cement planter',-1.05,-3.7,0);put('Flower plants - hibiscus',-1.05,-3.7,30,.45,.6);
  for(const zz of[-8,-13.5,-19,-27]){put('Pot - cement planter',-3.2,zz,0,0,.6);put('Bush',-3.2,zz,zz*20,.5,.5)}
  /* our man: Mani in navy suit, walking and checking his watch, with a briefcase */
  const ink='#14101a';
  const over=(c,J)=>{c.save();c.lineJoin=c.lineCap='round';c.strokeStyle=ink;
    {const[x,y]=J.handL;c.fillStyle='#33353d';c.lineWidth=18;c.beginPath();c.roundRect(x-235,y+80,470,330,45);c.fill();c.stroke();c.lineWidth=9;c.beginPath();c.moveTo(x-235,y+170);c.lineTo(x+235,y+170);c.stroke();c.fillStyle='#d9a93a';c.beginPath();c.roundRect(x-40,y+145,80,62,10);c.fill();c.stroke();
      for(const[lw,col]of[[52,ink],[24,'#565a66']]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(x-110,y+85);c.quadraticCurveTo(x-112,y+12,x-60,y+12);c.lineTo(x+60,y+12);c.quadraticCurveTo(x+112,y+12,x+110,y+85);c.stroke()}
      c.strokeStyle=ink;c.lineWidth=10;c.fillStyle='#cd8a6d';for(let i=0;i<4;i++){c.beginPath();c.roundRect(x-74+i*37,y-32,37,88,18);c.fill();c.stroke()}}
    {const w=J.wristR,e=J.elbowR,a=Math.atan2(w[1]-e[1],w[0]-e[0]);c.translate(w[0]-Math.cos(a)*38,w[1]-Math.sin(a)*38);c.rotate(a);c.fillStyle='#4a2c1c';c.lineWidth=12;c.beginPath();c.roundRect(-32,-72,64,144,16);c.fill();c.stroke();c.rotate(-a);c.fillStyle='#d9a93a';c.beginPath();c.arc(0,0,70,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.lineWidth=8;c.beginPath();c.arc(0,0,52,0,7);c.fill();c.stroke();c.lineWidth=11;c.beginPath();c.moveTo(0,-38);c.lineTo(0,0);c.lineTo(28,12);c.stroke()}
    c.restore()};
  const man=card(T,S,'mani',COSTUME[2],2.1,{px:2048});
  /* beats: walk in, raise the wrist, read the time, start (he is late), lower the arm and hurry on */
  const manPos=t=>-7.3+.42*t+.1*Math.max(0,t-4.4)**2;
  const manPose=t=>{const up=ease((t-1.4)/.6)*(1-ease((t-4.3)/.5)),hurry=ease((t-4.4)/.6),a=Math.PI*2*(t*.99+hurry*(t-4.4)*.35),sn=Math.sin(a),cs=Math.cos(a),late=t>3.6&&t<4.7;
    const p=act('walk',t);return Object.assign(p,{yaw:-.3,lean:-.03,dy:-Math.abs(cs)*30,face:late?'shock':'neutral',nod:45*up,tilt:-.07*up+(1-up)*sn*.02,px:-up,py:up,
      fL:[-185+sn*55,-78-Math.max(0,cs)*85],fR:[170-sn*55,-78-Math.max(0,-cs)*85],
      wR:[lerp(430+sn*90,-130,up),lerp(-750-Math.abs(sn)*30,-950,up)],bendR:up>.5?-1:p.bendR??1,gR:up>.5?'fist':'rest',wL:[-480+sn*25,-720-Math.abs(cs)*14],bendL:1,gL:'hold',over})};
  attach(riders);if(globalThis.OD_CHECK!==false){checkTraffic();checkPeople([...walkers,{id:'MANI',pos:t=>[.25,manPos(t)]},{id:'const',pos:()=>[1.2,-23]}])}
  return t=>{S.parent?.children.forEach(o=>{if(o.isMesh&&Math.abs(o.position.y+.4)<1e-6)o.visible=false});const c=camera(t);moveTraffic(t,c[0],c[2]);for(const w of walkers)w.tick(t,c[0],c[2]);
    man.draw(manPose(t),t);man.at(.25,0,manPos(t),c[0],c[2])}}
