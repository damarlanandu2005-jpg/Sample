/* TRAFFIC JAM, VILLAGE STYLE - 35 s. Library assets + Mani cast only; originals untouched. */
import {drawMani,wear,act} from './nandu/index.js';
import * as KIT from '../00_core/ricks_style_kit.js';
import fxlib from './fxlib.js';
/* EFFECTS: [name, start s, length s, position(t) , options, turn] - tuned here for this video only */
let FXL=[];
const CUES=[
 ['Running dust trail',0,6.4,t=>[autoX(t)-1.35,.1,-1.75],{strength:.62,color:'#f3d3a6',speed:3.2}],
 ['Tyre skid smoke',6.0,2.6,()=>[STOP-.9,.09,-1.75],{strength:1.35,length:3.4}],
 ['Word pop',6.2,1.4,null,{at:[18.3,2.75,-1.6],scale:.62,text:'కీచ్!'}],
 ['Exclamation',7.55,1.5,null,{at:[19.25,2.0,-1.3],scale:.5}],
 ['Word pop',8.0,1.3,null,{at:[22.0,2.35,-1.4],scale:.55,text:'అంబా!',color:'#2f7a3a'}],
 ['Shock lines',8.7,1.4,null,{at:[19.0,1.78,-1.55],scale:.55}],
 ['Anger mark',10.0,1.9,null,{at:[19.0,1.8,-1.4],scale:.5}],
 ['Sweat drop',16.4,2.6,null,{at:[18.95,1.75,-1.3],scale:.75}],
 ['Landing dust puff',23.3,1.3,()=>[11.4+2.6,.1,-1.75],{strength:1.1,color:'#f3d3a6'}],
 ['Word pop',23.7,1.5,null,{at:[13.6,3.9,-1.2],scale:.95,text:'పోం పోం!'}],
 ['Word pop',26.2,1.4,null,{at:[6.5,4.3,-.8],scale:1.15,text:'పీ పీ పీ!',color:'#2f7fd6'}],
 ...[28.4,29.25,30.1,30.95,31.8,32.65,33.4].map(a=>['Landing dust puff',a,1.3,()=>[eleX(a)-.4,.1,-1.5],{strength:1.25,color:'#f3d3a6'}]),
 ['Word pop',29.9,1.5,null,{at:[26.6,4.4,-1.4],scale:1.0,text:'ఘీం!'}],
 ['Running dust trail',30.9,2.4,t=>[COWX+.3,.1,-1.6-sm(30.8,33.2,t)*6.4+1.2],{strength:.7,color:'#f3d3a6',speed:2.4},90],
 ['Sweat drop',32.2,2.8,null,{at:[18.95,1.75,-1.3],scale:.8}]];
export function sounds(ac){for(const e of FXL)e.fx.sound&&e.fx.sound(ac,ac.destination,e.a)}
export function post(cam,t){for(const e of FXL){const u=t-e.a;if(e.fx.camera&&u>=0&&u<e.d&&!/Skid/.test(e.n))e.fx.camera(cam,u)}}
export const size=[1080,1920],fps=24,seconds=35,parts=['02_vehicles','04_houses','07_nature','08_animals'];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,t)=>{const u=cl((t-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u;
const V=5.2,STOP=18.6,COWX=21.8;
/* auto: full speed to x=12 at 5 s, brakes to a stop, leaves nothing to chance */
const eleX=t=>mix(36,25.4,sm(28,33.6,t));
const autoX=t=>t<5?-14+V*t:t<7.53?12+V*(t-5)-V*(t-5)*(t-5)/(2*2.53):STOP;
export function build(LIB,world){const T=LIB.T;
  const put=(code,x,z,deg=0,y=0,s={},o={})=>LIB.place(LIB.make(code,s,o),world,x,y,z,deg);
  for(let x=-60;x<=108;x+=12)put('RD-003',x,0);
  [['HS-006',-30,-13],['HS-003',-17,-12],['HS-004',-3,-13],['HS-001',10,-11],['HS-002',-44,-13],['HS-006',23,-13],['HS-003',37,-12],['HS-004',51,-13],['HS-001',64,-11]].forEach(([c,x,z])=>put(c,x,z));
  [[-24,-8],[-10,-7.5],[4,-9],[17,-7.5],[-37,-8],[-52,-9],[-20,11],[-42,10],[-32,-20],[-8,-21],[29,-8],[44,-7.5],[58,-9],[31,10],[47,11],[14,14],[-2,13],[72,-8]].forEach(([x,z],i)=>put('TR-007',x,z,i*71,0,{},{variant:i%3}));
  for(let i=0;i<38;i++){const x=-55+i*3.4;put(['TR-011','TR-012'][i%2],x,-6.3-(i%3)*.5,i*47,0,{},{variant:i%3});if(i%2)put('TR-011',x+1.4,7+(i%3)*.6,i*31)}
  const auto=put('VH-002',-14,-1.75,0,.1),lorry=put('VH-013',-40,-1.75,0,.1),bus=put('VH-003',-60,-1.75,0,.1);
  const cow=put('AN-001',COWX,-1.6,90,.1);
  const cow2=LIB.make('AN-001',{pose:'walking'});LIB.place(cow2,world,COWX,.1,-1.6,-90);cow2.group.visible=false;
  const goats=[0,1,2].map(i=>put('AN-003',0,0,0,.1,{pose:'walking'},{variant:i})),hens=[0,1].map(i=>put('AN-007',0,0,0,.1));
  const ele=put('AN-008',60,-1.6,180,.1);ele.group.visible=false;
  /* Seenu */
  const cv=document.createElement('canvas');cv.width=cv.height=1024;const c=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const S=.00062,PX=.4,card=new T.Mesh(new T.PlaneGeometry(1024/PX*S,1024/PX*S),new T.MeshBasicMaterial({map:tex,alphaTest:.5,toneMapped:false,fog:false,color:'#eee4da',side:T.DoubleSide}));
  card.position.set(.22,.34+(512-24)/PX*S,0);card.rotation.y=.75;auto.group.add(card);
  const mood=t=>t<6?'grin':t<9.5?'shock':t<12?'angry':t<16?'think':t<20?'tired':t<28?'shout':t<31.5?'smug':'shock';
  /* goats come from both verges */
  const G=[[20.6,-6.5,20.4,-.2,12.2],[23.4,4.5,23.0,-2.9,13.4],[24.6,-6.8,23.6,.4,14.6]],H=[[19.6,3.6,20.4,.9,15.6],[25,-5,24.2,-2.4,16.8]];
  const walk=(a,[x0,z0,x1,z1,at],t,dur)=>{const u=cl((t-at)/dur),f=sm(31.4,33.4,t);const x=mix(x0,x1,u),z=mix(z0,z1,u);const away=z1<-1.6?-7:7;
    a.group.visible=t>=at;a.group.position.set(x+f*1.5,.1,mix(z,away,f));a.group.rotation.y=f>0&&f<1?-Math.atan2(away-z,1.5):-Math.atan2(z1-z0,x1-x0);a.update(u<1||f>0&&f<1?t:at+dur)};
  const K={...KIT},F=fxlib(K);
  FXL=CUES.map(([n,a,d,at,o,turn=0])=>{const fx=F.makeFx(n,o);if(turn)fx.group.rotation.y=turn*Math.PI/180;world.add(fx.group);return{n,a,d,at,fx}});
  return t=>{for(const e of FXL){const u=t-e.a,on=u>=0&&u<e.d;e.fx.group.visible=on;if(on){if(e.at)e.fx.group.position.set(...e.at(t));e.fx.update(u)}}
    const x=autoX(t),moving=t<7.53;
    const dive=t>5.6&&t<8.2?Math.sin(cl((t-5.6)/2.6)*Math.PI)*.04:0,honk=t>20&&t<28?Math.max(0,Math.sin(t*9))*.012:0;
    auto.group.position.set(x,.1+(moving?Math.abs(Math.sin(t*17))*.012:Math.abs(Math.sin(t*31))*.004)+honk,-1.75);auto.group.rotation.z=-dive;auto.roll(x+14);
    const lx=mix(-12,STOP-7.2,sm(19.2,23.6,t)),bx=mix(-34,STOP-18.6,sm(20.6,26.6,t));
    lorry.group.position.x=lx;lorry.roll(lx);bus.group.position.x=bx;bus.roll(bx);lorry.group.visible=bus.group.visible=t>19;
    const gone=t>=30.8;cow.group.visible=!gone;cow.update(t);cow2.group.visible=gone;
    const f=sm(30.8,33.2,t);cow2.group.position.set(COWX+f*.8,.1,-1.6-f*6.4);cow2.group.rotation.y=Math.PI/2;cow2.update(t*2.2);
    goats.forEach((g,i)=>walk(g,G[i],t,3.2));hens.forEach((h,i)=>walk(h,H[i],t,3));
    ele.group.visible=t>=28;const ex=eleX(t);ele.group.position.set(ex,.1,-1.5);ele.update(t<33.6?t:33.6);
    const pose=act('sit',t,{yaw:.55,face:mood(t),wL:[60,-880],wR:[470,-900],gL:'grip',gR:'grip',lean:.06});
    if(t>=16&&t<20)Object.assign(pose,{wR:[120,-1330],gR:'open',nod:60});
    if(t>=21&&t<28)Object.assign(pose,{wR:[560+Math.sin(t*12)*60,-1330],gR:'fist'});
    c.clearRect(0,0,1024,1024);c.save();c.translate(512,1000);c.scale(PX,PX);drawMani(c,wear('auto'),pose,t);c.restore();tex.needsUpdate=true}}
/* one camera per shot: [start, from pos+look+fov, to pos+look+fov] */
const C=[
 [0,  null],
 [5,  [26.4,3.1,8.2, 19.2,1.0,-1.7,36], [25.8,2.8,7.4, 19.7,1.0,-1.7,34]],
 [8.5,[20.9,1.55,1.9, 18.8,1.15,-1.75,40], [20.6,1.5,1.3, 18.8,1.2,-1.75,36]],
 [12, [27.5,.8,4.6, 21.6,.8,-1.4,46], [27,.9,4.2, 21.6,.85,-1.4,44]],
 [16, [28.5,4.2,8, 20.8,.7,-1.4,42], [27.5,4.8,9, 20.8,.7,-1.4,42]],
 [20, [26,3.4,7, 15.5,1.3,-1.75,45], [28,4.8,9, 13,1.3,-1.75,48]],
 [28, [13.5,2.2,4.6, 28,1.8,-1.8,52], [14,1.9,4.2, 26,1.9,-1.8,50]],
 [31.5,[29,2.4,11, 21.5,1.6,-2.2,46], [31,3.6,13.5, 21,1.5,-2.2,46]]];
export const camera=t=>{let i=C.length-1;while(t<C[i][0])i--;const end=i+1<C.length?C[i+1][0]:35,u=sm(C[i][0],end,t);
  if(i===0){const x=autoX(t),k=t/5;return[x+5.6-1.2*k,1.35+.25*k,4.6-.6*k,x+.25,1.05,-1.75,44]}
  return C[i][1].map((v,j)=>mix(v,C[i][2][j],u))};
export const shadowAt=t=>({at:[t<5?autoX(t):20,0,-2],half:t<5?18:24});
