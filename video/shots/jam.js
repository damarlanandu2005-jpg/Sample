/* TRAFFIC JAM, VILLAGE STYLE - 35 s. Library assets + Mani cast only; originals untouched. */
import {drawMani,wear,act} from './nandu/index.js';
import * as KIT from '../00_core/ricks_style_kit.js';
import fxlib from './fxlib.js';
/* EFFECTS: [name, start s, length s, position(t) , options, turn] - tuned here for this video only */
let FXL=[];
const CUES=[
 ['Running dust trail',0,6.4,t=>[autoX(t)-1.35,.1,-1.75],{strength:.75,color:'#f3d3a6',speed:3.2}],
 ['Landing dust puff',2.05,.9,()=>[autoX(2.05)-.9,.1,-1.75],{strength:.5,color:'#f3d3a6'}],
 ['Landing dust puff',4.35,.9,()=>[autoX(4.35)-.9,.1,-1.75],{strength:.45,color:'#f3d3a6'}],
 ['Tyre skid smoke',6.0,2.6,()=>[STOP-.9,.09,-1.75],{strength:1.35,length:3.4}],
 ['Shock lines',8.5,1.5,null,{at:[19.0,1.72,-1.55],scale:.4}],
 ['Sweat drop',16.2,1.8,null,{at:[18.95,1.66,-1.4],scale:.28}],
 ['Landing dust puff',23.3,1.3,()=>[14,.1,-1.75],{strength:1.1,color:'#f3d3a6'}],
 ...[28.2,29.1,29.95,30.8,31.65,32.5].map(a=>['Landing dust puff',a,1.3,()=>[eleX(a)-.4,.1,-1.5],{strength:.85,color:'#f3d3a6'}]),
 ['Dizzy stars',7.6,.85,()=>[18.95,1.85,-1.5],{scale:.3}],
 ['Question mark',9.3,1.6,()=>[21.7,2.25,-2.7],{scale:.4}],
 ['Anger mark',10.6,1.5,()=>[18.95,1.85,-1.45],{scale:.3}],
 ['Exclamation',29.0,1.2,()=>[21.6,2.3,-2.4],{scale:.45}],
 ['Music notes',30.1,1.3,t=>[eleX(t)-1.6,3.6,-1.5],{scale:.6}],
 ['Hearts',15.2,1.6,()=>[23.1,1.5,-1.4],{scale:.35}],
 ['Word pop',30,1,null,{at:[27.6,4.2,-1.4],scale:.6,text:'ఘీం!'}],
 ['Running dust trail',30.9,1.5,t=>[COWX+.3,.1,-1.6-sm(30.8,33.2,t)*6.4+1.2],{strength:.7,color:'#f3d3a6',speed:2.4},90],
 ['Sweat drop',32.7,2.3,null,{at:[18.95,1.66,-1.4],scale:.28}]];
export function sounds(ac){for(const e of FXL)e.fx.sound&&e.fx.sound(ac,ac.destination,e.a)}
export function post(cam,t){for(const e of FXL){const u=t-e.a;if(e.fx.camera&&u>=0&&u<e.d&&!/Skid/.test(e.n))e.fx.camera(cam,u)}}
export const size=[1080,1920],fps=24,seconds=35,parts=['02_vehicles','04_houses','05_city','07_nature','08_animals'];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,t)=>{const u=cl((t-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u;
const V=5.2,STOP=18.6,COWX=21.8;
/* auto: full speed to x=12 at 5 s, brakes to a stop, leaves nothing to chance */
const eleX=t=>mix(36,25.4,sm(28,33.6,t));
const autoX=t=>t<5?-14+V*t:t<7.53?12+V*(t-5)-V*(t-5)*(t-5)/(2*2.53):STOP;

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
/* the elephant has no leg bones: this copy's mesh is bent here, the original stays as it is */
function elephantRig(T,a){const parts=[];a.group.traverse(o=>{if(o.isSkinnedMesh){o.geometry=o.geometry.clone();o.frustumCulled=false;parts.push([o.geometry.attributes.position,o.geometry.attributes.position.array.slice()])}});
  const legs=[[.84,.5,.25],[.84,-.5,.75],[-1.08,.5,0],[-1.08,-.5,.5]],b=bones(a);
  return(t,dist,speed,lift)=>{const ph=dist/1.7,A=cl(speed/1.2),sw=legs.map(l=>[Math.sin(6.2832*(ph+l[2]))*.27*A,Math.max(0,Math.cos(6.2832*(ph+l[2])))*.17*A]);
    for(const[P,B]of parts){const v=P.array;for(let i=0;i<v.length;i+=3){let x=B[i],y=B[i+1];const z=B[i+2];
      if(y<1.6&&Math.abs(z)>.18){const hind=x<-.1,cx=hind?-1.08:.84;if(Math.abs(x-cx)<.45){const k=(hind?2:0)+(z>0?0:1),w=cl((1.6-y)/.7),th=sw[k][0]*w;x+=(1.7-y)*Math.sin(th);y+=sw[k][1]*w*cl((1.4-y)/1.0)}}
      else if(B[i]>2.1&&B[i+1]<2.42&&Math.abs(z)<.27){const k=cl((2.42-B[i+1])/1.9),an=lift*1.45*k+Math.sin(t*2.3+k*2.5)*.13*k,dx=x-2.1,dy=y-2.35;x=2.1+dx*Math.cos(an)-dy*Math.sin(an);y=2.35+dx*Math.sin(an)+dy*Math.cos(an)}
      v[i]=x;v[i+1]=y}P.needsUpdate=true}
    const e=Math.sin(t*3.1);if(b.earL){b.earL.rotation.y=.12+.34*e;b.earR.rotation.y=-.12-.34*e}
    if(b.tail)b.tail.rotation.x=.45*Math.sin(t*2.2);if(b.head)b.head.rotation.z=.05*Math.sin(6.2832*ph*2)*A+lift*.22;if(b.neck)b.neck.rotation.y=.06*Math.sin(t*.9)}}
/* villagers: your own characters as flat cards that turn to the lens */
function villager(T,world,who,x,z,h=1.7){const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const k=.150,size=512/k/2400*h/1,pl=new T.Mesh(new T.PlaneGeometry(512/k*h/2400,512/k*h/2400),new T.MeshBasicMaterial({map:tex,alphaTest:.5,toneMapped:false,side:T.DoubleSide}));
  pl.position.set(x,.1+(512/2-30)/k*h/2400,z);pl.castShadow=true;pl.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.5});world.add(pl);
  return(t,cam,action,extra={})=>{pl.rotation.y=Math.atan2(cam[0]-x,cam[2]-z);const dx=cam[0]-x,dz=cam[2]-z;g.clearRect(0,0,512,512);g.save();g.translate(256,482);g.scale(k,k);drawMani(g,wear(who),act(action,t,extra),t);g.restore();tex.needsUpdate=true}}
export function build(LIB,world){fillWorld(LIB,world);const T=LIB.T;
  const put=(code,x,z,deg=0,y=0,s={},o={})=>LIB.place(LIB.make(code,s,o),world,x,y,z,deg);
  for(let x=-60;x<=108;x+=12)put('RD-003',x,0);
  [['HS-006',-30,-13],['HS-003',-17,-12],['HS-004',-3,-13],['HS-001',10,-11],['HS-002',-44,-13],['HS-006',23,-13],['HS-003',37,-12],['HS-004',51,-13],['HS-001',64,-11]].forEach(([c,x,z])=>put(c,x,z));
  [[-24,-8],[-10,-7.5],[4,-9],[17,-7.5],[-37,-8],[-52,-9],[-20,11],[-42,10],[-32,-20],[-8,-21],[29,-8],[44,-7.5],[58,-9],[38,13],[47,11],[14,14],[-2,13],[72,-8]].forEach(([x,z],i)=>put('TR-007',x,z,i*71,0,{},{variant:i%3}));
  for(let i=0;i<38;i++){const x=-55+i*3.4;put(['TR-011','TR-012'][i%2],x,-6.3-(i%3)*.5,i*47,0,{},{variant:i%3});if(i%2)put('TR-011',x+1.4,7+(i%3)*.6,i*31)}
  const auto=put('VH-002',-14,-1.75,0,.1),lorry=put('VH-013',-40,-1.75,0,.1),bus=put('VH-003',-60,-1.75,0,.1);
  const cow=put('AN-001',COWX,-1.6,90,.1),cow2=put('AN-001',COWX,3.2,90,.1,{pose:'walking'}),cb=bones(cow),wb=bones(cow2);
  const goats=[0,1,2].map(i=>put('AN-003',0,0,0,.1,{pose:'walking'},{variant:i})),hens=[0,1].map(i=>put('AN-007',0,0,0,.1));
  const goats2=[0,1,2].map(i=>put('AN-003',0,0,0,.1,{pose:i===1?'grazing':'standing'},{variant:i}));
  const ele=put('AN-008',60,-1.6,180,.1);ele.group.visible=false;const rig=elephantRig(T,ele);
  /* a living street: people, dog, birds, carts, traffic waiting far up the other lane */
  const carts=[put('VH-058',15.2,-6.3,0,0),put('VH-040',13.6,6.4,180,0)];const idlers=['VH-014','VH-004','VH-009'];put('CT-003',6,-7.9,0,0);
  const queue=[put(idlers[0],37,1.75,180,.1),put(idlers[1],43,1.75,180,.1),put(idlers[2],34.6,2.4,180,.1)];put('VH-006',2,6.1,0,0);
  const dog=put('AN-004',17.2,-4.6,-40,0,{pose:'standing'}),dogSit=put('AN-004',24.4,5.6,120,0,{pose:'sitting'});
  const pig=put('AN-005',9,.9,0,.1),birds=put('AN-006',20,-9,0,0);
  const folk=[['raju',15.2,-4.55,'wave','point'],['lakshmi',11.5,-4.7,'idle','shrug'],['thatha',30.2,-4.5,'idle','point'],['chintu',31.8,-4.45,'wave','cheer'],['bujji',18.2,4.9,'idle','jumpshock'],['constable',28.6,4.8,'idle','hips'],['babai',12.4,5.1,'talk','laugh']]
    .map(([w,x,z,a,b],i)=>({f:villager(T,world,w,x,z,w==='chintu'||w==='bujji'?1.25:1.7),a,b,i}));
  /* Seenu */
  const cv=document.createElement('canvas');cv.width=cv.height=1024;const c=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const S=.00062,PX=.4,card=new T.Mesh(new T.PlaneGeometry(1024/PX*S,1024/PX*S),new T.MeshBasicMaterial({map:tex,alphaTest:.5,toneMapped:false,fog:false,color:'#ffffff',side:T.DoubleSide}));
  card.position.set(.22,.34+(512-24)/PX*S,0);card.rotation.y=.75;auto.group.add(card);
  const mood=t=>t<6?'grin':t<9.5?'shock':t<12?'angry':t<16?'think':t<20?'tired':t<28?'shout':t<31.5?'smug':'shock';
  /* goats come from both verges */
  const G=[[20.6,-6.5,20.4,-.2,12.2],[23.4,4.5,23.0,-2.9,13.4],[24.6,-6.8,23.6,.4,14.6]],H=[[19.6,3.6,20.4,.9,15.6],[25,-5,24.2,-2.4,16.8]];
  const walk=(a,[x0,z0,x1,z1,at],t,dur)=>{const u=cl((t-at)/dur),f=sm(31.4,33.4,t);const x=mix(x0,x1,u),z=mix(z0,z1,u);const away=z1<-1.6?-7:7;
    a.group.visible=t>=at;a.group.position.set(x+f*1.5,.1,mix(z,away,f));a.group.rotation.y=f>0&&f<1?-Math.atan2(away-z,1.5):-Math.atan2(z1-z0,x1-x0);a.update(u<1||f>0&&f<1?t:at+dur)};
  const K={...KIT},F=fxlib(K);
  FXL=CUES.map(([n,a,d,at,o,turn=0])=>{const emo=at&&at.length>=0&&/mark|stars|Exclamation|Hearts|notes/.test(n);const fx=F.makeFx(n,emo?{...o,at:[0,0,0]}:o);if(turn)fx.group.rotation.y=turn*Math.PI/180;world.add(fx.group);return{n,a,d,at,fx}});
  return t=>{for(const e of FXL){const u=t-e.a,on=u>=0&&u<e.d;e.fx.group.visible=on;if(on){if(e.at)e.fx.group.position.set(...e.at(t));e.fx.update(u)}}
    const x=autoX(t),moving=t<7.53;
    /* auto: road ripple, two potholes, then a hard brake that dips the nose and rocks back */
    const hop=.085*bump(t,1.85)+.07*bump(t,4.15),rz=-dive(t,5.05,7.53,.085)+.04*(bump(t,1.95)-bump(t,4.25));
    const honk=t>20&&t<28?Math.max(0,Math.sin(t*9))*.012:0;
    auto.group.position.set(x,.1+hop+Math.max(0,-rz)*.95+(moving?Math.abs(Math.sin(t*17))*.012:Math.abs(Math.sin(t*31))*.004)+honk,-1.75);auto.group.rotation.z=rz;auto.roll(x+14);
    const lx=mix(-12,STOP-7.2,sm(19.2,23.6,t)),bx=mix(-34,STOP-18.6,sm(20.6,26.6,t));
    lorry.group.position.x=lx;lorry.roll(lx);bus.group.position.x=bx;bus.roll(bx);lorry.group.visible=bus.group.visible=t>19;
    lorry.group.rotation.z=-dive(t,22.4,23.4,.022);bus.group.rotation.z=-dive(t,25.4,26.4,.018);
    /* cow: ambles in, stops mid-lane, looks at Seenu, moos, shakes her head, later bolts */
    const inz=mix(3.2,-1.6,cl(t/6.6)),f=sm(30.8,33.2,t),walking=t<6.6||f>0;
    cow.group.visible=!walking;cow2.group.visible=walking;cow.update(t);
    if(walking){const z=f>0?-1.6-f*6.4:inz,dist=f>0?f*6.4*1.4:3.2-inz;cow2.group.position.set(COWX+f*.8,.1,z);cow2.update(dist/.70)}
    else{const look=sm(8.6,9.4,t)*(1-sm(14,15,t))+sm(28.3,28.9,t),moo=bump(t,10.3,1.1)+bump(t,15.1,1)+bump(t,30.2,.7);
      if(cb.neck){cb.neck.rotation.y+=.38*look;cb.head.rotation.y+=.45*look;cb.head.rotation.z+=.32*moo;if(cb.jaw)cb.jaw.rotation.z-=.42*moo;cb.head.rotation.x+=.22*Math.sin(t*19)*bump(t,12.1,.9)}}
    /* goats trot in from the verges, hop, then stand and graze; all flee the elephant */
    goats.forEach((g,i)=>{const[x0,z0,x1,z1,at]=G[i],len=Math.hypot(x1-x0,z1-z0),dur=len/1.5,u=cl((t-at)/dur),fl=sm(31.2,33.4,t),away=z1<-1.6?-7:7,on=t>=at,move=u<1||fl>0&&fl<1;
      const px=mix(x0,x1,u)+fl*1.5,pz=mix(mix(z0,z1,u),away,fl),ry=fl>0?-Math.atan2(away-z1,1.5):-Math.atan2(z1-z0,x1-x0),d=u*len+fl*Math.abs(away-z1);
      for(const[o,v]of[[g,on&&move],[goats2[i],on&&!move]]){o.group.visible=v;o.group.position.set(px,.1+(move?.07*Math.abs(Math.sin(d*4.5)):0),pz);o.group.rotation.y=ry}
      g.update(d/.61);goats2[i].update(t+i*2)});
    hens.forEach((h,i)=>{walk(h,H[i],t,3);h.group.position.y+=.22*(bump(t,20.9+i*.15,.45)+bump(t,28.9+i*.2,.5));h.update(t)});
    /* elephant: heavy walk, ears flapping, trunk up to trumpet */
    ele.group.visible=t>=28;const ex=eleX(t),sp=(eleX(t-.05)-eleX(t+.05))/.1,lift=sm(29.7,30.2,t)*(1-sm(31.2,31.9,t));
    ele.group.position.set(ex,.1+.045*Math.abs(Math.sin(6.2832*(36-ex)/1.7))*cl(sp),-1.5);rig(t,36-ex,sp,lift);
    /* dog runs from the horns, pigeons burst up when the auto arrives, birds cross the sky */
    dog.update(t);dogSit.update(t);const dr=sm(29,30.6,t);dog.group.position.set(17.2-dr*4,.1*bump(t,8.0,.4)+.09*bump(t,20.9,.4),-4.6-dr*1.5);
    const fly=sm(5.8,7.4,t);pig.update(t);pig.group.position.set(9+fly*6,.1+fly*fly*7,.9+fly*5);pig.group.visible=fly<1;
    birds.group.position.set(-25+t*2.4,0,-9);birds.update(t);
    /* every heavy thing reacts: engines idling, the ground jumping under the elephant */
    const stomp=t>28.1&&t<33.6?Math.pow(Math.abs(Math.cos(6.2832*(36-eleX(t))/1.7)),10):0;
    queue.forEach((v,i)=>{v.group.position.y=.1+.005*Math.sin(t*38+i)+.035*stomp});
    carts.forEach((c,i)=>{c.group.position.y=.05*stomp;c.group.rotation.z=.025*stomp*(i?-1:1)});
    if(t>20){lorry.group.position.y=.1+.006*Math.sin(t*41)+.05*bump(t,23.4,.3)+.03*stomp;bus.group.position.y=.1+.006*Math.sin(t*36)+.045*bump(t,26.4,.3)+.03*stomp}
    if(t>28.1){auto.group.position.y+=.06*stomp;cow2.group.position.y+=.03*stomp}
    for(const h of hens)h.group.position.y+=.09*stomp;
    const cm=camera(t);for(const p of folk){const react=t>7.4&&t<10||t>28.6;p.f(t+p.i*.7,cm,react?p.b:p.a)}
    const pose=act('sit',t,{yaw:.55,face:mood(t),wL:[60,-880],wR:[470,-900],gL:'grip',gR:'grip',lean:.06});
    if(t>=16&&t<20)Object.assign(pose,{wR:[120,-1330],gR:'open',nod:60});
    if(t>=21&&t<28)Object.assign(pose,{wR:[560+Math.sin(t*12)*60,-1330],gR:'fist'});
    const jolt=Math.max(-.6,dive(t,5.3,7.53,1));card.position.x=.22+.11*jolt+.03*bump(t,1.9);pose.nod=(pose.nod||0)+170*jolt;pose.lean=.06+.16*jolt;card.rotation.y=cl(Math.atan2(cm[0]-(x+.22),cm[2]+1.75),.15,.95);c.clearRect(0,0,1024,1024);c.save();c.translate(512,1000);c.scale(PX,PX);drawMani(c,wear('auto'),pose,t);c.restore();tex.needsUpdate=true}}
/* DIRECTION, after studying the reference channel: a cut every ~2 s, the lens never rests,
   detail inserts, one crane reveal, a top view, tilted angles on shocks, face-filling reactions.
   [start, from, to] with [camx,camy,camz, lookx,looky,lookz, fov, roll] ; a function follows the auto */
const trk=(dx,y,z,lx,ly,lz,f,r=0)=>t=>{const x=autoX(t);return[x+dx,y,z,x+lx,ly,lz,f,r]};
const C=[
 [0,    trk(2.7,1.35,1.5,.25,1.3,-1.75,44,-.06), trk(1.85,1.34,.85,.25,1.3,-1.75,40,-.03), 1.3],
 [1.6,  trk(1.3,.35,2.1,.3,.8,-1.75,52,.07),      trk(.9,.45,1.6,.25,.95,-1.75,46,.03),       .9],
 [3,    trk(-5,1.6,1.2,2,1,-1.75,56),            trk(-8,6.8,3.5,7,.2,-1.75,54),            .4],
 [5,    [25.8,2.5,1.2, 18,.9,-1.8,48,0],   [24.6,2.1,.2, 19,1.05,-1.8,40,0],   .7],
 [6.5,  [21.8,.35,3.6, 18,.85,-1.75,56,-.09], [20.8,.5,2.4, 18.4,.95,-1.75,48,-.04], .7],
 [8.3,  [21.6,1.5,2.6, 18.85,1.3,-1.75,46,.08], [19.9,1.4,.3, 18.85,1.36,-1.75,32,.04], 1.5],
 [9.9,  [14.6,4.4,.9, 21.6,1,-2,46,0],   [16.4,3.8,.2, 21.7,1.2,-2.2,36,0],   .8],
 [11,   [24.6,1.25,-5.2, 21.7,1.35,-2.3,46,-.05], [23.2,1.45,-4.3, 21.7,1.5,-2.6,36,0], 1.3],
 [12.4, [27.6,.45,3.4, 21.8,.7,-1.2,52,.05],  [25.4,.6,1.6, 21.6,.75,-1.6,46,0],  .8],
 [14.5, [21,9,1.5, 20.8,0,-1.7,50,0],      [21,15,.4, 20.8,0,-1.75,48,0],      .25],
 [16,   [20.9,1.55,1.8, 18.85,1.28,-1.75,42,-.05], [20,1.4,.5, 18.85,1.32,-1.75,33,0], 1.4],
 [17.8, [29,3.2,8.5, 20,.9,-1.6,48,0],     [25,2.6,7.5, 19,.9,-1.6,46,0],      .5],
 [20,   [19,.4,2.8, 9,1.7,-1.8,60,.06],    [17.8,.75,1.4, 13,1.7,-1.8,50,.02], .7],
 [22.4, [15.4,1.0,1.9, 13.2,.8,-1,50,-.05],[16,1.35,3.2, 13.6,1.3,-1.6,52,0],  .8],
 [24,   [21,2.6,3, 13,1.3,-1.75,50,0],     [30,10,8, 10,.5,-1.75,50,0],        .35],
 [28,   t=>[22.6,.35,2.4, eleX(t),2.2,-1.5,56,.09], t=>[22.9,.5,1.9, eleX(t),2.4,-1.5,50,.05], .8],
 [29.8, t=>[eleX(t)-6,1.2,.6, eleX(t),2.3,-1.5,46,-.04], t=>[eleX(t)-4.6,1.5,-.1, eleX(t),2.5,-1.5,42,0], 1.1],
 [31,   [27.6,1.9,3.6, 22,1.1,-2.6,48,0],  [26.4,1.8,2.6, 22.4,1.1,-5,44,0],   .8],
 [32.4, [20.9,1.42,1.7, 18.85,1.3,-1.75,40,.05], [19.75,1.4,.2, 18.87,1.42,-1.75,29,-.03], 1.6]];
const shot=t=>{let i=C.length-1;while(t<C[i][0])i--;const end=i+1<C.length?C[i+1][0]:35,u=cl((t-C[i][0])/(end-C[i][0])),e=u*.55+(1-Math.pow(1-u,3))*.45;
  const A=typeof C[i][1]==='function'?C[i][1](t):C[i][1],B=typeof C[i][2]==='function'?C[i][2](t):C[i][2];return{i,v:A.map((q,j)=>mix(q,B[j],e))}};
export const camera=t=>{const{i,v}=shot(t),k=[8.3,16,32.4].includes(C[i][0])?1.22:[9.9,14.5,20,24].includes(C[i][0])?1.12:1.3;
  const o=[v[3]+(v[0]-v[3])*k,v[4]+(v[1]-v[4])*k,v[5]+(v[2]-v[5])*k,v[3],v[4],v[5],Math.min(66,v[6]+3),v[7]||0];
  const q=.09*(t>7.45?Math.exp(-6*(t-7.45)):0)+(t>28.1&&t<33.4?.035*Math.pow(Math.abs(Math.cos(6.2832*(36-eleX(t))/1.7)),8):0);
  o[1]=Math.max(.3,o[1]);o[0]+=q*Math.sin(t*67);o[1]+=q*Math.cos(t*83);o[4]+=q*.6*Math.sin(t*59);return o};
export const lens=t=>{const{i}=shot(t),v=camera(t);return{focus:Math.hypot(v[3]-v[0],v[4]-v[1],v[5]-v[2]),amount:C[i][3]*.85}};
/* light follows the mood: clear morning -> hot noon while stuck -> golden evening at the end */
export const mood=t=>[sm(12,20,t),sm(24,33,t)];
/* one or two words at a time, on the beat */
const WORDS=[[0,'Seenu'],[.6,'was late.'],[1.7,'Very'],[2.3,'late.'],[3.1,'The road'],[4,'looked clear.'],[5,'Until'],[5.8,'it wasn\'t.'],[6.6,'BRAKE!'],[8.4,'A cow.'],[9.9,'Just'],[10.5,'standing'],[11.2,'there.'],[12.5,'Then'],[13.2,'her friends'],[14.5,'joined.'],[16.1,'Seenu'],[16.8,'gave up.'],[18,'Nobody'],[18.8,'moved.'],[20.1,'Then'],[20.8,'a lorry.'],[23.3,'Then'],[24.1,'a bus.'],[25.8,'Still'],[26.7,'nobody moved.'],[28.1,'Until'],[29.8,'HIM.'],[31,'The cow'],[31.6,'moved.'],[32.5,'Seenu'],[33.4,'did not.']];
export function caption(g,W,H,t){let i=WORDS.length-1;while(i>=0&&t<WORDS[i][0])i--;if(i<0)return;const k=1+.16*(1-cl((t-WORDS[i][0])/.14)),px=W*.082*k;
  g.font=`900 ${px}px "Arial Black","Montserrat","DejaVu Sans",sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';
  g.lineWidth=px*.2;g.strokeStyle='#111';g.strokeText(WORDS[i][1],W/2,H*.73);g.fillStyle=/BRAKE|HIM/.test(WORDS[i][1])?'#ffd21f':'#fff';g.fillText(WORDS[i][1],W/2,H*.73)}
export const shadowAt=t=>({at:[t<5?autoX(t):t>20&&t<28?16:21,0,-2],half:t<3?10:t<5?22:t>20&&t<28?22:t>8.3&&t<9.9||t>32.4||t>16&&t<17.8||t>11&&t<12.4?9:18});
