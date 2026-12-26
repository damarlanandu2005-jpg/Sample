/* WHY IS AMBULANCE WRITTEN BACKWARDS - 40 s. Library assets + Mani cast only; originals untouched. */
import {drawMani,wear,act} from './nandu/index.js';
import * as KIT from '../00_core/ricks_style_kit.js';
import fxlib from './fxlib.js';
import {RoundedBoxGeometry as RB} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const size=[1080,1920],fps=24,seconds=40,parts=['02_vehicles','03_small_things','04_houses','05_city','07_nature','08_animals'];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,t)=>{const u=cl((t-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u;
/* BACKGROUND: layers of library assets, near to far. Background casts no shadow (cheaper, same look). */
function fillWorld(LIB,world){const T=LIB.T,bg=new T.Group();world.add(bg);
  let n=7;const r=(a,b)=>a+(b-a)*((n=(n*16807)%2147483647)/2147483647);
  const one=(code,x,z,deg=0,s={},o={})=>LIB.place(LIB.make(code,s,o),bg,x,0,z,deg);
  const many=(code,spots,variant=0)=>LIB.crowd(code,bg,spots,{variant});
  const row=(x0,x1,step,z,jz,s0=1,s1=1)=>{const a=[];for(let x=x0;x<x1;x+=step)a.push([x+r(-step*.3,step*.3),0,z+r(-jz,jz),r(0,360),r(s0,s1)]);return a};
  /* grass over the bare soil */
  for(let x=-120;x<=160;x+=60){many('NT-020',[[x,-.02,-36],[x,-.02,36],[x,-.03,-96],[x,-.03,96]])}
  /* second row of homes, then apartments behind */
  const H=['HS-006','HS-003','HS-002','HS-001'];
  for(let x=-70,i=0;x<=110;x+=15,i++)one(H[(i+1)%4],x+4,-29,0,{},{far:true});
  for(let x=-84,i=0;x<=124;x+=27,i++)one(['AP-001','AP-005','HC-006','AP-001'][i%4],x,-52,0,{},{far:true});
  /* other side of the road: homes set back so they never block the lens */
  for(let x=-64,i=0;x<=108;x+=17,i++)one(H[i%4],x,22+(i%2)*2,180,{},{far:true});
  /* tree belts */
  [['TR-003',-22,9],['TR-005',-40,11],['TR-007',-20,7],['TR-001',-66,16],['TR-002',-70,23]].forEach(([c,z,st],k)=>many(c,row(-100,140,st,z,2.5,.8,1.15),k%2));
  [['TR-007',17,8],['TR-005',31,12],['TR-003',36,11],['TR-007',44,9],['TR-001',56,18]].forEach(([c,z,st],k)=>many(c,row(-90,130,st,z,2,.85,1.15),k%3));
  many('TR-010',row(-48,76,5.5,-8.6,.6,.7,1));many('TR-010',row(-48,76,9,12.5,1,.7,1),1);
  /* roadside planting, both verges */
  many('TR-021',row(-48,80,1.7,-5.7,.3,.8,1.3));many('TR-023',row(-48,80,4.3,-6.0,.4,.6,1));many('TR-021',row(-48,80,1.5,5.9,.4,.8,1.3));many('TR-014',row(-48,80,6.5,6.6,.5,.8,1));many('TR-023',row(-48,80,3.6,8,1.2,.6,1.1),1);
  many('NT-003',row(-48,80,8,6.9,1,.25,.45));many('TR-012',row(-60,90,7,14,2,.8,1.2),1);many('TR-011',row(-60,90,5,11,1.5,.7,1.2));
  /* village life along the far verge */
  for(const x of[-37,-12,13,38,63])one('PL-006',x,-5.6,0);
  one('PL-033',9,-5.5,-90);one('PL-034',26.5,-5.4,-90);one('PL-028',-6,-5.5,-90);
  one('VH-006',24.6,-7.2,20);one('VH-019',28.5,-8.2,0);one('VH-009',7,-7.4,-30);
  [[-8,-7],[15,-6.8],[21,-7.4],[33,-7]].forEach(([x,z],i)=>{one('ST-094',x,z,i*40);one('ST-088',x+2,z-.3);one('ST-027',x-2.2,z-.4,i*70);one('TR-019',x+3.6,z)});
  /* hills all round, so no empty horizon */
  [[-150,-170],[10,-200],[170,-175],[-190,-20],[215,10],[-140,170],[40,205],[190,160]].forEach(([x,z],i)=>one('NT-006',x,z,i*67));
  bg.traverse(o=>{if(o.isMesh){o.castShadow=false}})}
const bones=a=>{const b={};a.group.traverse(o=>{if(o.isSkinnedMesh&&!b.body)for(const q of o.skeleton.bones)b[q.name]=q});return b};
/* damped nose-dive: builds while braking, then the springs rock it back */
const dive=(t,from,stop,amp)=>{if(t<from)return 0;if(t<stop)return amp*sm(from,from+.35,t);const u=t-stop;return amp*Math.exp(-3.2*u)*Math.cos(12.5*u)};
const bump=(t,at,len=.26)=>{const u=(t-at)/len;return u>0&&u<1?Math.sin(Math.PI*u):u>=1&&u<2?.3*Math.sin(Math.PI*(u-1)):0};
/* villagers: your own characters as flat cards that turn to the lens */
function villager(T,world,who,x,z,h=1.7){const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const k=.150,size=512/k/2400*h/1,pl=new T.Mesh(new T.PlaneGeometry(512/k*h/2400,512/k*h/2400),new T.MeshBasicMaterial({map:tex,alphaTest:.5,toneMapped:false,side:T.DoubleSide}));
  pl.position.set(x,.1+(512/2-30)/k*h/2400,z);pl.castShadow=true;pl.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.5});world.add(pl);
  return(t,cam,action,extra={})=>{pl.rotation.y=Math.atan2(cam[0]-x,cam[2]-z);const dx=cam[0]-x,dz=cam[2]-z;g.clearRect(0,0,512,512);g.save();g.translate(256,482);g.scale(k,k);drawMani(g,wear(who),act(action,t,extra),t);g.restore();tex.needsUpdate=true}}
const autoX=t=>t<8.2?22:t<11?22+.7*(t-8.2)*(t-8.2):t<23?40:t<36?40+2.2*(Math.min(t,32)-23):59.8+2.2*sm(36,37.6,t)*2;
const ambX=t=>t<19?13.5:t<23?-2+9*(t-19):t<32?mix(26,50,sm(23,31.6,t)):t<36?mix(50,53,sm(32,33,t)):t<38.4?53+Math.pow(t-36,1.6)*7:24;
const autoZ=t=>t<36?-1.75:t<38.4?mix(-1.75,-3.25,sm(36,37.1,t)):-1.75;
const INX=400;
let FXL=[];
const CUES=[
 ['Question mark',.3,3.2,()=>[17.4,1.55,-1.42],{scale:.3}],
 ['Music notes',8.6,2.2,t=>[autoX(t)+.2,2.3,-1.4],{scale:.45}],
 ['Running dust trail',8.3,2.7,t=>[autoX(t)-1.35,.1,-1.75],{strength:.6,color:'#f3d3a6',speed:2.5}],
 ['Running dust trail',19,4,t=>[ambX(t)-2.8,.1,-1.75],{strength:1,color:'#f3d3a6',speed:4}],
 ['Music notes',23.1,3.6,t=>[autoX(t)+.1,2.25,-1.3],{scale:.45}],
 ['Shock lines',26.3,.7,t=>[autoX(t)+.25,1.72,-1.55],{scale:.4}],
 ['Sweat drop',31.1,1,t=>[autoX(t)+.4,1.66,-1.4],{scale:.28}],
 ['Tyre skid smoke',36.9,1.1,null,null],
 ['Running dust trail',36,2.4,t=>[ambX(t)-2.8,.1,-1.6],{strength:.6,color:'#f3d3a6',speed:5}],
 ['Exclamation',36,.95,t=>[autoX(t)+.2,2.3,autoZ(t)+.3],{scale:.4}]].map(c=>c[0]==='Tyre skid smoke'?[c[0],c[1],c[2],()=>[61.5,.09,-2.9],{strength:.6,length:1.8}]:c);
/* ---------- the patient room, built by hand: every surface has something on it ---------- */
function interior(T,LIB,world,villager){const R=new T.Group();R.position.set(INX,0,0);world.add(R);
  const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.55,metalness:0,envMapIntensity:.5,...o});
  const steel=M('#cfd8e2',{metalness:.85,roughness:.28,envMapIntensity:1});
  const add=(g,m,x,y,z,p=R)=>{const o=new T.Mesh(g,typeof m==='string'?M(m):m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=false;p.add(o);return o};
  const box=(c,x,y,z,w,h,d,r=.02,p)=>add(new RB(w,h,d,2,Math.min(r,w/2-.001,h/2-.001,d/2-.001)),c,x,y,z,p);
  const cyl=(c,x,y,z,r,h,p,r2=r)=>add(new T.CylinderGeometry(r2,r,h,20),c,x,y,z,p);
  const tube=(c,pts,r,p)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),pts.length*10,r,8),c,0,0,0,p);
  const canvasMat=(w,h,draw)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;draw&&draw(g);return{g,tx,m:new T.MeshBasicMaterial({map:tx,toneMapped:false})}};
  /* shell: floor, far wall with two windows, end walls, ceiling */
  box('#8d99a8',0,-.05,.9,8,.1,5);for(let i=-9;i<=9;i++)box('#7f8b9a',i*.3,.003,.9,.008,.004,4.8);
  box('#eef2f7',0,.55,-1.18,5,1.1,.08);box('#eef2f7',0,2.25,-1.18,5,.5,.08);for(const x of[-2.25,-.1,2.2])box('#eef2f7',x,1.55,-1.18,x===-.1?.9:.9,.95,.08);
  box('#d8262f',0,.98,-1.13,5,.09,.012);
  const street=canvasMat(1024,256);for(const x of[-1.15,1.05]){const w=add(new T.PlaneGeometry(1.35,.95),street.m,x,1.55,-1.17);for(const[dx,dy,ww,hh]of[[0,.49,1.45,.05],[0,-.49,1.45,.05],[-.69,0,.05,1],[.69,0,.05,1],[0,0,.03,.95]])box(steel,x+dx,1.55+dy,-1.13,ww,hh,.03,.008)}
  box('#e4eaf2',-2.5,1.2,0,.08,2.5,2.45);box('#e4eaf2',2.5,1.2,0,.08,2.5,2.45);box(M('#f4f7fb',{emissive:'#9aa4b2'}),0,2.52,-.35,5,.06,1.7);
  for(const x of[-1.3,.2,1.6]){box(new T.MeshBasicMaterial({color:'#fffdf0',toneMapped:false}),x,2.48,-.55,.7,.02,.2,.008);box(steel,x,2.47,-.55,.76,.015,.26)}
  /* grab rails */
  for(const z of[-.95,.25]){tube(steel,[[-2.3,2.3,z],[0,2.3,z],[2.3,2.3,z]],.022);for(const x of[-1.9,0,1.9])cyl(steel,x,2.4,z,.014,.2)}
  /* high cabinets full of bottles and boxes, along the far wall */
  const col=['#e8503a','#2f80d8','#f2b32a','#3fa86a','#8a5fd0','#f4f6f8','#e87aa0'];let n=3;const rnd=()=>(n=n*16807%2147483647)/2147483647;
  const loose=[];for(const y of[2.08,2.3]){box(steel,0,y-.1,-1.02,4.6,.025,.26);for(let x=-2.2;x<2.25;x+=.13){const c=col[(rnd()*col.length)|0],h=.09+rnd()*.08;const o=rnd()<.5?cyl(c,x,y-.09+h/2,-1.02,.035+rnd()*.015,h):box(c,x,y-.09+h/2,-1.02,.09,h,.1,.012);if(rnd()<.5)cyl('#f4f6f8',x,y-.09+h+.012,-1.02,.02,.025);loose.push([o,o.position.x,rnd()*6])}}
  /* counter with drawers under the windows */
  box('#dfe6ee',1.25,.45,-.92,1.9,.86,.42,.03);box(steel,1.25,.9,-.9,1.96,.04,.48);for(let i=0;i<4;i++)for(let j=0;j<3;j++){box('#eef2f7',.5+i*.5,.22+j*.24,-.705,.45,.21,.015);box(steel,.5+i*.5,.28+j*.24,-.69,.16,.022,.018,.006)}
  /* on the counter: defibrillator, suction jars, sterile trays */
  box('#f2b32a',.62,1.06,-.9,.4,.28,.26,.05);box('#22242c',.62,1.08,-.765,.2,.13,.01);for(const d of[-.14,.14]){cyl('#d8262f',.62+d,1.23,-.9,.04,.05);tube('#22242c',[[.62+d,1.23,-.9],[.62+d*1.7,1.14,-.75],[.62+d,1.0,-.76]],.008)}
  for(const x of[1.12,1.33]){cyl(M('#cfeaf6',{transparent:true,opacity:.55,roughness:.1}),x,1.06,-.9,.075,.27);cyl('#2f80d8',x,1.21,-.9,.08,.035);cyl('#c9e4a0',x,.98,-.9,.068,.09);tube('#cfe6f2',[[x,1.23,-.9],[x+.08,1.34,-.82],[x+.14,.93,-.72]],.01)}
  for(const x of[1.66,2.02]){box(steel,x,.94,-.86,.3,.03,.24);for(let i=0;i<5;i++)box(i%2?'#2f80d8':'#f4f6f8',x-.1+i*.05,.97,-.86,.022,.02,.18,.006)}
  /* wall: glove boxes, red-cross poster, clock, extinguisher, sharps bin */
  for(let i=0;i<3;i++){box(['#7fb8e8','#a8d8b0','#f4c2c2'][i],2.05+0,1.25+i*.17,-1.09,.34,.14,.1);box('#f4f6f8',2.05,1.25+i*.17,-1.035,.14,.05,.012,.02)}
  {const s=canvasMat(256,320,g=>{g.fillStyle='#fff';g.fillRect(0,0,256,320);g.fillStyle='#d8262f';g.fillRect(98,30,60,170);g.fillRect(43,85,170,60);g.fillStyle='#22242c';g.font='900 46px Arial Black,DejaVu Sans';g.textAlign='center';g.fillText('108',128,262)});add(new T.PlaneGeometry(.3,.38),s.m,-.1,1.55,-1.135)}
  const clock=canvasMat(256,256);add(new T.CircleGeometry(.14,40),clock.m,-.1,1.98,-1.13);add(new T.TorusGeometry(.145,.018,8,40),steel,-.1,1.98,-1.125);
  cyl('#d8262f',2.3,.45,-.85,.11,.6);cyl('#22242c',2.3,.8,-.85,.035,.1);tube('#22242c',[[2.3,.82,-.85],[2.18,.8,-.75],[2.2,.55,-.73]],.012);
  box('#f2c12a',-2.2,1.2,-1.02,.26,.34,.18,.04);box('#d8262f',-2.2,1.39,-1.02,.28,.04,.2);
  /* oxygen cylinders, strapped */
  for(const x of[-2.28,-2.05]){cyl('#2b6fd0',x,.55,-.95,.1,.95);add(new T.SphereGeometry(.1,20,12),'#2b6fd0',x,1.02,-.95);cyl(steel,x,1.16,-.95,.022,.1);cyl('#f4f6f8',x,1.15,-.86,.045,.025).rotation.x=Math.PI/2;box('#22242c',x,.7,-.9,.22,.05,.14)}
  /* monitor with a live heartbeat */
  const ecg=canvasMat(512,384);box('#2b2d36',-1.15,1.72,-1.0,.62,.46,.12,.04);add(new T.PlaneGeometry(.55,.39),ecg.m,-1.15,1.72,-.93);for(let i=0;i<4;i++)cyl(['#46e08a','#f2b32a','#d8262f','#f4f6f8'][i],-1.32+i*.11,1.45,-.97,.022,.03).rotation.x=Math.PI/2;
  /* stretcher with mattress, blanket, pillow, straps, wheels */
  for(const z of[-.42,.22]){tube(steel,[[-1.95,.62,z],[0,.62,z],[.55,.62,z]],.028);for(const x of[-1.7,.1]){tube(steel,[[x,.62,z],[x+.35,.12,z]],.022);tube(steel,[[x+.35,.62,z],[x,.12,z]],.022);for(const xx of[x,x+.35]){const w=cyl('#22242c',xx,.09,z,.09,.06);w.rotation.x=Math.PI/2;cyl(steel,xx,.09,z,.04,.07).rotation.x=Math.PI/2}}tube(steel,[[-1.8,.8,z],[-.9,.86,z],[0,.8,z]],.018)}
  box('#e8761c',-.7,.67,-.1,2.55,.08,.72,.035);box('#f4f6f8',-.7,.76,-.1,2.45,.12,.66,.06);
  const patient=new T.Group();R.add(patient);box(steel,-1.5,.92,-.1,.86,.05,.68,.02,patient).rotation.z=-.55;box('#f4f6f8',-1.47,.99,-.1,.84,.11,.62,.05,patient).rotation.z=-.55;box('#dbe7f5',-1.64,1.16,-.1,.4,.12,.54,.055,patient).rotation.z=-.55;box('#5fa8d8',-1.14,.98,-.1,.36,.17,.68,.08,patient).rotation.z=-.35;box('#f4f6f8',-1.25,1.065,-.1,.1,.05,.69,.02,patient).rotation.z=-.35;
  const blanket=box('#5fa8d8',-.28,.9,-.1,1.62,.2,.68,.1,patient);for(let i=0;i<5;i++)box('#4c92c2',-.95+i*.34,1.005,-.1,.03,.012,.66,.005,patient);box('#f4f6f8',-1.06,.99,-.1,.16,.04,.69,.018,patient);for(const x of[-.55,.25])box('#2b2d36',x,1.012,-.1,.09,.018,.71,.006,patient);
  const hv=document.createElement('canvas');hv.width=hv.height=512;const hg=hv.getContext('2d'),htx=new T.CanvasTexture(hv);htx.colorSpace=T.SRGBColorSpace;
  const hp=add(new T.PlaneGeometry(.64,.64),new T.MeshBasicMaterial({map:htx,alphaTest:.5,toneMapped:false,side:T.DoubleSide}),-1.47,1.37,.23,patient);hp.rotation.z=.5;
  {const limb=(c,a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=add(new T.CapsuleGeometry(r,d.length(),6,14),c,0,0,0,patient);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())};
   limb('#f1ead8',[-1.2,1.1,-.3],[-1.2,1.1,.14],.1);limb('#f1ead8',[-1.14,1.08,.19],[-.92,1.04,.25],.05);limb('#c98a5e',[-.9,1.035,.25],[-.76,1.03,.18],.036);
   const h=add(new T.SphereGeometry(.06,16,12),'#c98a5e',-.72,1.03,.15,patient);h.scale.set(1.15,.7,1);box('#f4f6f8',-.77,1.075,.17,.06,.015,.08,.006,patient)}
  const head=(t,face)=>{hg.clearRect(0,0,512,512);hg.save();hg.beginPath();hg.rect(0,0,512,410);hg.clip();hg.translate(256,250);hg.scale(.42,.42);hg.translate(0,1800);drawMani(hg,wear('thatha'),act('idle',t,{face}),t);hg.restore();htx.needsUpdate=true};
  /* drip stand with swinging bag */
  cyl(steel,-1.78,1.1,-.62,.018,2.2);const bag=new T.Group();bag.position.set(-1.62,2.14,-.6);R.add(bag);box(M('#d8f0fa',{transparent:true,opacity:.72,roughness:.1}),0,-.16,0,.16,.26,.06,.03,bag);box('#f4f6f8',0,-.14,.033,.11,.09,.004,.001,bag);cyl(steel,0,0,0,.008,.08,bag);tube(steel,[[-1.78,2.18,-.62],[-1.62,2.18,-.6]],.01);
  tube('#cfe6f2',[[-1.62,1.85,-.6],[-1.45,1.3,-.45],[-1.0,1.15,-.25],[-.8,1.02,-.05]],.007);tube('#46e08a',[[-1.15,1.5,-.95],[-1.0,1.2,-.6],[-.9,1.02,-.3]],.006);tube('#d8262f',[[-1.3,1.5,-.95],[-1.25,1.15,-.55],[-1.1,1.02,-.25]],.006);
  /* bench seat, medic bag, stool, blanket stack, water, bin */
  box('#2f62a8',1.15,.5,-.35,1.3,.14,.42,.06);box('#55525c',1.15,.22,-.35,1.26,.42,.36);box('#d8262f',1.95,.72,-.3,.34,.3,.3,.08);box('#f4f6f8',1.95,.72,-.14,.14,.045,.012,.003);box('#f4f6f8',1.95,.72,-.14,.045,.14,.012,.003);
  for(let i=0;i<3;i++)box(i%2?'#f4f6f8':'#e8a0a0',-2.15,.1+i*.09,.3,.42,.08,.5,.035);
  cyl('#3fa86a',2.2,.2,.45,.13,.4);cyl('#22242c',2.2,.41,.45,.14,.03);cyl(M('#bfe4f8',{transparent:true,opacity:.6}),1.62,.69,-.25,.045,.24);cyl('#2f80d8',1.62,.82,-.25,.02,.03);
  const doc=villager(T,R,'doctor',-.5,-.6,1.78),wife=villager(T,R,'pushpa',.16,.36,1.52);
  /* header above the cabinets, so no sky shows */
  box('#cbd6e4',0,3.45,-1.2,5.2,1.9,.08);for(const x of[-1.6,0,1.6]){box('#aab8ca',x,3.0,-1.14,1.3,.42,.03);for(let i=0;i<6;i++)box('#6f7f94',x,2.85+i*.06,-1.115,1.15,.022,.012,.003)}
  box('#d8262f',0,2.65,-1.14,5,.06,.014);
  {const sign=(w,h,x,y,bg,fg,txt)=>{const s=canvasMat(512,Math.round(512*h/w),g=>{const H=g.canvas.height;g.fillStyle=bg;g.fillRect(0,0,512,H);g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(10,10,492,H-20);g.fillStyle=fg;g.font=`900 ${Math.round(H*.46)}px Arial Black,DejaVu Sans`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,H/2+4,460)});add(new T.PlaneGeometry(w,h),s.m,x,y,-1.09)};
   sign(1.25,.34,-.45,2.84,'#d8262f','#ffffff','EMERGENCY 108');sign(.9,.3,.85,2.83,'#1f9d55','#ffffff','OXYGEN  O2');sign(.8,.3,-1.75,2.83,'#f4f7fb','#d8262f','FIRST AID');
   for(const x of[-1.8,-.9,0,.9,1.8]){box('#eef2f7',x,3.42,-1.12,.8,.6,.06,.03);box(steel,x,3.2,-1.08,.3,.03,.02,.008)}}
  /* open first-aid kit and spare things on the floor */
  box('#d8262f',.45,.09,.85,.5,.16,.34,.04);box('#f4f6f8',.45,.175,.85,.44,.02,.28,.008);for(let i=0;i<6;i++)cyl(col[i%6],.29+i*.065,.22,.85,.024,.11);box('#d8262f',.45,.27,.68,.5,.3,.03,.012);
  for(let i=0;i<4;i++){const g=cyl('#f4f6f8',-1.95+i*.1,.06,.55+((i%2)*.08),.045,.12);g.rotation.z=i*.5}
  const scope=new T.Group();R.add(scope);
  return(t,cam)=>{const jolt=Math.sin(t*23)*.004+.035*Math.max(0,Math.sin(t*2.9))**16;
    const c=[cam[0]-INX,cam[1],cam[2]];
    doc(t,c,t<14.5?'idle':t<16.5?'point':'thumbsup',{face:t<15.5?'think':'smug'});wife(t+1,c,t<15?'idle':'namaste',{face:t<16.8?'cry':'grin'});head(t*.4,t<17?'tired':'grin');
    patient.position.y=jolt;bag.rotation.z=.16*Math.sin(t*4.3)+jolt*2;for(const[o,x,p]of loose)o.position.x=x+.006*Math.sin(t*19+p);
    {const g=ecg.g;g.fillStyle='#06180f';g.fillRect(0,0,512,384);g.strokeStyle='#123c28';g.lineWidth=2;for(let x=0;x<512;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,384);g.stroke()}for(let y=0;y<384;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke()}
      const beat=u=>{const p=((u%1)+1)%1;return p<.1?0:p<.14?-18:p<.18?110:p<.23?-45:p<.4?0:p<.5?28*Math.sin((p-.4)*31):0};g.strokeStyle='#46ff9a';g.lineWidth=7;g.lineJoin='round';g.beginPath();for(let x=0;x<=512;x+=3){const y=170-beat(x/190-t*1.25);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
      g.fillStyle='#46ff9a';g.font='900 64px Arial Black,DejaVu Sans';g.fillText(String(Math.round(t<16?122-sm(14,16,t)*30:92)),30,330);g.fillStyle='#4ac8ff';g.fillText('98%',300,330);ecg.tx.needsUpdate=true}
    {const g=clock.g;g.fillStyle='#fff';g.fillRect(0,0,256,256);g.strokeStyle='#22242c';g.lineCap='round';for(let i=0;i<12;i++){const a=i*Math.PI/6;g.lineWidth=8;g.beginPath();g.moveTo(128+Math.sin(a)*100,128-Math.cos(a)*100);g.lineTo(128+Math.sin(a)*118,128-Math.cos(a)*118);g.stroke()}for(const[a,l,w,cc]of[[1.9,62,13,'#22242c'],[t*.02,92,9,'#22242c'],[t*1.6,100,4,'#d8262f']]){g.strokeStyle=cc;g.lineWidth=w;g.beginPath();g.moveTo(128,128);g.lineTo(128+Math.sin(a)*l,128-Math.cos(a)*l);g.stroke()}clock.tx.needsUpdate=true}
    {const g=street.g,o=(t*620)%1024;const sk=g.createLinearGradient(0,0,0,256);sk.addColorStop(0,'#6fb2ee');sk.addColorStop(1,'#d8ecf8');g.fillStyle=sk;g.fillRect(0,0,1024,256);
      for(let k=-1;k<2;k++)for(let i=0;i<8;i++){const x=k*1024+i*128+o,h=70+(i*53%80);g.fillStyle=['#e8a064','#d8645a','#efe0b8','#7fb8a0'][i%4];g.fillRect(x,215-h,86,h);g.fillStyle='#8a4a34';g.fillRect(x-6,208-h,98,14);g.fillStyle='#35506a';for(let w=0;w<2;w++)g.fillRect(x+14+w*38,232-h,20,24);g.fillStyle='#6a4a2a';g.fillRect(x+100,120,9,95);g.fillStyle=i%2?'#2f8a3f':'#4aa84a';g.beginPath();g.arc(x+104,112,34,0,7);g.fill()}
      g.fillStyle='#4a4752';g.fillRect(0,215,1024,41);street.tx.needsUpdate=true}}}
export function build(LIB,world){fillWorld(LIB,world);const T=LIB.T;
  const put=(code,x,z,deg=0,y=0,s={},o={})=>LIB.place(LIB.make(code,s,o),world,x,y,z,deg);
  for(let x=-60;x<=108;x+=12)put('RD-003',x,0);
  [['HS-006',-30,-13],['HS-003',-17,-12],['HS-004',-3,-13],['HS-001',10,-11],['HS-006',23,-13],['HS-003',37,-12],['HS-004',51,-13],['HS-001',64,-11],['HS-002',78,-13]].forEach(([c,x,z])=>put(c,x,z));
  [[-24,-8],[-10,-7.5],[4,-9],[17,-7.5],[-20,11],[29,-8],[44,-7.5],[58,-9],[31,10],[47,11],[14,14],[-2,13],[72,-8],[62,9]].forEach(([x,z],i)=>put('TR-007',x,z,i*71,0,{},{variant:i%3}));
  for(let i=0;i<44;i++){const x=-55+i*3.2;put(['TR-011','TR-012'][i%2],x,-6.4-(i%3)*.5,i*47,0,{},{variant:i%3});if(i%2)put('TR-011',x+1.4,7+(i%3)*.6,i*31)}
  put('VH-058',17.5,-5.9);put('VH-040',42,5.6,180);put('CT-003',33,-7.6);put('VH-059',57,-5.8);put('CT-003',60,7.8,180);put('VH-006',24,5.6);put('VH-009',48,-5.3,20);
  const auto=put('VH-002',20,-1.75,0,.1),amb=put('VH-017',13.5,-1.75,0,.1);
  const cow=put('AN-001',46,5.2,70,0,{pose:'grazing'}),dog=put('AN-004',18.8,-4.4,-30),dog2=put('AN-004',52,4.6,140,0,{pose:'sitting'}),goat=put('AN-003',63,-4.8,30,0,{pose:'grazing'});
  const pig=put('AN-005',22,-4.3),hen=put('AN-007',55,4.5),birds=put('AN-006',0,-10);
  const folk=[['raju',17.5,-4.7,'wave','point'],['lakshmi',31,-4.6,'idle','jumpshock'],['chintu',22.6,4.6,'wave','point'],['constable',40,4.5,'hips','point'],['babai',50,-4.6,'talk','jumpshock'],['bujji',57.5,4.8,'idle','cheer'],['amma',66,-4.5,'idle','namaste'],['vijay',12,4.9,'talk','point']]
    .map(([w,x,z,a,b],i)=>({f:villager(T,world,w,x,z,w==='chintu'||w==='bujji'?1.25:1.7),a,b,i,x}));
  /* big mirrored word across the nose, added to this copy only */
  {const cv=document.createElement('canvas');cv.width=1024;cv.height=160;const g=cv.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,1024,160);g.translate(1024,0);g.scale(-1,1);g.fillStyle='#d8262f';g.font='900 130px "Arial Black","Montserrat","DejaVu Sans"';g.textAlign='center';g.textBaseline='middle';g.fillText('AMBULANCE',512,86,980);
    const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const pl=new T.Mesh(new T.PlaneGeometry(1.62,.27),new T.MeshStandardMaterial({map:tx,roughness:.5,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:.22}));pl.position.set(2.46,1.1,0);pl.rotation.y=Math.PI/2;amb.group.add(pl)}
  /* flashing beacons */
  const beac=[[1,'#ff2030',.44],[-1,'#2a6aff',-.44]].map(([d,c,z])=>{const m=new T.Mesh(new T.SphereGeometry(.13,16,10),new T.MeshBasicMaterial({color:c,toneMapped:false}));m.scale.set(1,.7,1.1);m.position.set(1.15,2.68,z);amb.group.add(m);const l=new T.PointLight(c,0,9,1.6);l.position.set(1.3,2.95,z);amb.group.add(l);return{m,l,d}});
  /* sight line for the explanation: off the mirror, to the word */
  const dash=Array.from({length:26},()=>{const m=new T.Mesh(new T.SphereGeometry(.07,10,8),new T.MeshBasicMaterial({color:'#ffd21f',toneMapped:false}));world.add(m);return m});
  const room=interior(T,LIB,world,villager);
  /* Seenu */
  const cv=document.createElement('canvas');cv.width=cv.height=1024;const c=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const S=.00062,PX=.4,card=new T.Mesh(new T.PlaneGeometry(1024/PX*S,1024/PX*S),new T.MeshBasicMaterial({map:tex,alphaTest:.5,toneMapped:false,fog:false,side:T.DoubleSide}));
  card.position.set(.22,.34+(512-24)/PX*S,0);auto.group.add(card);
  const mood=t=>t<3.6?'think':t<8.2?'grin':t<28.5?'smug':t<36?'shock':t<38.4?'shout':'smug';
  const F=fxlib({...KIT});
  FXL=CUES.map(([n,a,d,at,o])=>{const emo=at&&/mark|stars|Exclamation|Hearts|notes|Sweat|Shock|Idea/.test(n);const fx=F.makeFx(n,emo?{...o,at:[0,0,0]}:o);world.add(fx.group);return{n,a,d,at,fx}});
  return t=>{for(const e of FXL){const u=t-e.a,on=u>=0&&u<e.d;e.fx.group.visible=on;if(on){if(e.at)e.fx.group.position.set(...e.at(t));e.fx.update(u)}}
    const cm=camera(t),x=autoX(t),az=autoZ(t),amoving=t>8.2&&t<11||t>23&&t<32||t>36&&t<37.6;
    const rz=-dive(t,31.4,32.2,.05)-dive(t,37.0,37.6,.07)+.02*bump(t,25.4);
    auto.group.position.set(x,.1+(amoving?Math.abs(Math.sin(t*17))*.012:Math.abs(Math.sin(t*31))*.004)+.06*bump(t,25.4)+Math.max(0,-rz)*.95,az);auto.group.rotation.set(t>36&&t<37.6?-.07*Math.sin((t-36)/1.6*Math.PI):0,t>36&&t<37.1?.2*Math.sin((t-36)/1.1*Math.PI):0,rz);auto.roll(x);
    const ax=ambX(t),v=(ambX(t+.04)-ambX(t-.04))/.08,drive=Math.abs(v)<60?cl(Math.abs(v)/6):0,siren=t>19&&t<38.4;
    amb.group.position.set(ax,.1+drive*.022*Math.abs(Math.sin(t*14))+.004*Math.sin(t*33),-1.75+(t>36.6&&t<38.4?.35*sm(36.6,37.4,t):0));amb.group.rotation.set(.012*drive*Math.sin(t*9),0,-dive(t,31,31.9,.025)+.012*drive*Math.sin(t*11));amb.roll(ax);
    beac.forEach(b=>{const on=siren&&Math.sin(t*15)*b.d>0;b.m.visible=on;b.l.intensity=on?14:0});
    dash.forEach((m,i)=>{const u=i/25,on=t>32.3&&t<36&&u<(t-32.3)/1.6,a=new T.Vector3(ax+2.55,1.15,-1.75),mir=new T.Vector3(x+.95,1.6,az+.8),eye=new T.Vector3(x+.22,1.45,az);
      m.visible=on;const k=(u*1.0)%1;m.position.copy(k<.75?a.clone().lerp(mir,k/.75):mir.clone().lerp(eye,(k-.75)/.25));m.scale.setScalar(1+.35*Math.sin(t*9-i*.7))});
    for(const a of[cow,dog,dog2,goat,pig,hen]){a.update(t)}
    const run=sm(19.6,21,t)*(1-sm(22.5,23,t));dog.group.position.x=18.8+run*2.4;dog.group.position.y=.12*bump(t,19.8,.4)+.1*bump(t,36.9,.4);hen.group.position.y=.25*bump(t,36.8,.5);
    pig.group.visible=true;const fly=sm(9,10.4,t)*(t<12?1:0);pig.group.position.set(22+fly*4,fly*fly*5,-4.3-fly*2);
    birds.group.position.set(-20+t*2.3,0,-10);birds.update(t);
    for(const p of folk){const react=t>19&&t<23&&Math.abs(p.x-ax)<9||t>36;p.f(t+p.i*.7,cm,react?p.b:p.a)}
    room(t,cm);
    const pose=act('sit',t,{yaw:.55,face:mood(t),wL:[60,-880],wR:[470,-900],gL:'grip',gR:'grip',lean:.06});
    if(t<3.6)Object.assign(pose,{wR:[520,-1300],gR:'point',yaw:.7});
    if(t>4.6&&t<8.2)Object.assign(pose,{wR:[520+Math.sin(t*11)*50,-1250],gR:'open',nod:-80});
    if(t>23&&t<27)pose.nod=90*Math.sin(t*7);
    const jolt=Math.max(-.6,dive(t,37,37.6,1)+dive(t,31.4,32.2,.6));card.position.x=.22+.11*jolt;pose.nod=(pose.nod||0)+170*jolt;pose.lean=.06+.16*jolt;
    card.rotation.y=cl(Math.atan2(cm[0]-(x+.22),cm[2]-az),.15,.95);c.clearRect(0,0,1024,1024);c.save();c.translate(512,1000);c.scale(PX,PX);drawMani(c,wear('auto'),pose,t);c.restore();tex.needsUpdate=true}}
/* [start, from, to, blur] : [camx,camy,camz, lookx,looky,lookz, fov, roll] */
const am=(dx,y,z,lx,ly,lz,f,r=0)=>t=>{const x=ambX(t);return[x+dx,y,z,x+lx,ly,lz,f,r]};
const au=(dx,y,z,lx,ly,lz,f,r=0)=>t=>{const x=autoX(t),a=autoZ(t);return[x+dx,y,a+z,x+lx,ly,a+lz,f,r]};
const C=[
 [0,   [20.5,.95,-1.3, 15.96,1.12,-1.75,44,-.04], [19.6,1.08,-1.6, 15.96,1.12,-1.75,42,0], .6],
 [2,   [26.4,2.0,2.6, 19,1.1,-1.75,48,.03],      [27,1.8,1.8, 19.4,1.2,-1.75,46,0],      .7],
 [3.8, au(2.1,1.45,3.6,.25,1.3,0,42,-.05),          au(1.6,1.4,2.8,.25,1.32,0,38,0),           1.3],
 [6,   [16.6,1.9,2.4, 20.6,1.15,-1.75,50,.05],      [15.6,2.3,3.0, 21,1.1,-1.75,50,0],         .7],
 [8.2, au(-1,.45,4.6,.6,.95,0,48,.05),             au(-3.6,1.9,5.2,.5,.9,0,48,0),             .5],
 [11,  [INX-.15,1.8,5.0, INX-.44,1.3,-.45,55,0],    [INX-.3,1.72,4.4, INX-.46,1.26,-.45,54,0],   .35],
 [13.2,[INX-.5,1.9,.9, INX-1.15,1.7,-.95,42,-.04],  [INX-.75,1.82,.6, INX-1.18,1.7,-.95,40,0],  .9],
 [14.8,[INX-.9,1.8,3.4, INX-.12,1.28,-.1,46,.04],      [INX-.6,1.68,2.95, INX-.08,1.3,-.1,45,0],  .8],
 [16.6,[INX-2.0,1.9,2.4, INX-1.1,1.15,-.15,46,-.05],[INX-1.6,1.75,2.1, INX-1.25,1.18,-.1,42,0], 1.0],
 [19,  am(9,.55,.9,.5,1.3,-1.75,50,.07),              am(6.5,.9,.3,.5,1.4,-1.75,50,.02),               .5],
 [21,  am(-8,3.4,1.6,3,1,-1.75,50,0),                   am(-6,4.8,2.4,4,.8,-1.75,52,0),                .3],
 [23,  au(2.4,1.35,3.8,-.2,1.2,0,46,-.04),             au(1.8,1.35,3.0,.1,1.3,0,42,0),               1.0],
 [25,  au(3.6,2.9,3.2,-3,1,0,52,0),                 au(4.6,3.4,3.8,-4,1,0,52,0),               .4],
 [27,  au(-1.75,1.72,0,-12,1.12,0,50,0),             au(-1.75,1.7,0,-12,1.12,0,45,0),            .2],
 [30,  au(-1.75,1.68,0,-10,1.1,0,52,0),              au(-1.75,1.68,0,-10,1.1,0,49,0),               .2],
 [32,  au(8,11.5,2.2,-1.8,0,0,47,0),                au(6.8,13.5,1.0,-2.2,0,0,46,0),               .15],
 [36,  au(7,.6,3.4,-1,1.2,.6,61,-.08),              au(6,1.1,3.8,-1,1.2,.6,58,-.02),           .5],
 [38.4,[31,1.0,-1.0, 26.45,1.12,-1.75,46,.04],   [30,1.1,-1.75, 26.45,1.11,-1.75,42,0],   .6]];
const shot=t=>{let i=C.length-1;while(t<C[i][0])i--;const end=i+1<C.length?C[i+1][0]:40,u=cl((t-C[i][0])/(end-C[i][0])),e=u*.55+(1-Math.pow(1-u,3))*.45;
  const A=typeof C[i][1]==='function'?C[i][1](t):C[i][1],B=typeof C[i][2]==='function'?C[i][2](t):C[i][2];return{i,v:A.map((q,j)=>mix(q,B[j],e))}};
export const camera=t=>{const v=shot(t).v.slice();const q=(t>11&&t<19?.012:0)+(t>19&&t<23?.025:0)+.09*(t>37.5?Math.exp(-5*(t-37.5)):0);v[0]+=q*Math.sin(t*47);v[1]+=q*Math.cos(t*61);return v};
export const lens=t=>{const{i}=shot(t),v=camera(t);return{focus:Math.hypot(v[3]-v[0],v[4]-v[1],v[5]-v[2]),amount:C[i][3]*.85}};
export const mood=t=>[t>11&&t<19?.6:sm(30,36,t)*.4,sm(36,40,t)*.7];
export const shadowAt=t=>({at:[t>11&&t<19?INX:t>19&&t<23?ambX(t):t<23?18:autoX(t)-3,0,-1.5],half:t>11&&t<19?5:t>32&&t<36?16:t<6?7:14});
const WORDS=[[0,'Why is this'],[1.3,'word'],[2,'BACKWARDS?'],[3.8,'Seenu'],[4.8,'laughed.'],[6,'"Painter\'s'],[7,'mistake!"'],[8.3,'So he'],[9.2,'drove off.'],[11,'Inside,'],[12,'every second'],[13.4,'counts.'],[14.9,'But one'],[15.8,'slow auto'],[16.8,'can steal'],[17.8,'minutes.'],[19,'Siren on.'],[20.4,'Road,'],[21.3,'please.'],[23,'Seenu'],[23.8,'heard'],[24.5,'nothing.'],[25.6,'Then he'],[26.4,'looked'],[27,'in his mirror.'],[28.4,'AMBULANCE.'],[30,'Now it reads'],[31,'perfectly.'],[32.2,'It was never'],[33.3,'written for'],[34,'your eyes.'],[34.8,'It was for'],[35.4,'your MIRROR.'],[36.1,'MOVE!'],[37.6,'Now'],[38.6,'you know.']];
export function caption(g,W,H,t){
  if(t>=27&&t<32){/* the rear-view mirror: the view behind, flipped left to right, exactly what a mirror does */
    const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;tmp.getContext('2d').drawImage(g.canvas,0,0);
    g.save();g.filter=`blur(${W*.012}px) brightness(.45)`;g.drawImage(tmp,-W*.04,-H*.04,W*1.08,H*1.08);g.restore();
    const k=sm(27,27.45,t),mw=W*.95*(.9+.1*k),mh=H*.46*(.9+.1*k),mx=(W-mw)/2,my=H*.17,path=p=>{g.beginPath();g.roundRect(mx-p,my-p,mw+2*p,mh+2*p,W*.13+p)};
    g.save();g.strokeStyle='#14131a';g.lineWidth=W*.05;g.lineCap='round';g.beginPath();g.moveTo(W*.5,my+mh);g.quadraticCurveTo(W*.56,my+mh+H*.09,W*.95,my+mh+H*.14);g.stroke();g.restore();
    path(W*.028);g.fillStyle='#14131a';g.fill();path(W*.012);g.fillStyle='#9aa6b4';g.fill();
    g.save();path(0);g.clip();g.translate(W,0);g.scale(-1,1);const z=1.12,sw=mw/z,sh=mh/z;g.drawImage(tmp,(W-sw)/2,H*.5-sh/2,sw,sh,W-mx-mw,my,mw,mh);g.restore();
    g.save();path(0);g.clip();const gr=g.createLinearGradient(mx,my,mx+mw,my+mh);gr.addColorStop(0,'rgba(255,255,255,.28)');gr.addColorStop(.3,'rgba(255,255,255,0)');gr.addColorStop(.7,'rgba(140,200,255,0)');gr.addColorStop(1,'rgba(140,200,255,.2)');g.fillStyle=gr;g.fillRect(mx,my,mw,mh);g.restore();
    const sc=H*.175/830*(1+.05*bump(t,28.4,.3));g.save();g.translate(W*.3,H*.818+1800*sc+H*.2*(1-k));g.scale(sc,sc);drawMani(g,wear('auto'),act('idle',t,{face:t<28.4?'think':t<30?'shock':'shout'}),t);g.restore()}
  let i=WORDS.length-1;while(i>=0&&t<WORDS[i][0])i--;if(i<0)return;const k=1+.16*(1-cl((t-WORDS[i][0])/.14));let px=W*.082*k;
  g.font=`900 ${px}px "Arial Black","Montserrat","DejaVu Sans",sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';
  g.lineWidth=px*.2;g.strokeStyle='#111';g.strokeText(WORDS[i][1],W/2,H*.73,W*.94);g.fillStyle=/BACKWARDS|AMBULANCE|MOVE|MIRROR/.test(WORDS[i][1])?'#ffd21f':'#fff';g.fillText(WORDS[i][1],W/2,H*.73,W*.94)}
export function post(cam,t){for(const e of FXL){const u=t-e.a;if(e.fx.camera&&u>=0&&u<e.d)e.fx.camera(cam,u)}}
export function sounds(ac){for(const e of FXL)e.fx.sound&&e.fx.sound(ac,ac.destination,e.a);
  const tone=(a,d,f,vol,type='sine',f2)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,a);if(f2)o.frequency.linearRampToValueAtTime(f2,a+d);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(vol,a+.02);g.gain.setValueAtTime(vol,a+d-.04);g.gain.linearRampToValueAtTime(0,a+d);o.connect(g).connect(ac.destination);o.start(a);o.stop(a+d)};
  for(let a=11;a<19;a+=.8){tone(a,.11,990,.16)}
  const siren=(from,to,v0,v1)=>{for(let a=from,i=0;a<to;a+=.5,i++)tone(a,Math.min(.5,to-a),i%2?760:960,mix(v0,v1,(a-from)/(to-from)),'triangle')};
  siren(19,23,.22,.22);siren(23,27,.03,.1);siren(27,32,.12,.22);siren(36,38.4,.3,.2);
  for(const[a,d]of[[0,8],[8.2,2.8],[23,9],[36,1.8]])tone(a,d,62,.05,'sawtooth',a===8.2?110:66);
  for(const a of[31.0,31.35])tone(a,.25,392,.14,'square')}
