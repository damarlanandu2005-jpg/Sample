/* BUS STOP - test scene. Library assets + Mani cast; wind grass built here; originals untouched. */
import {drawMani,wear,act} from './nandu/index.js';
export const size=[1080,1920],fps=24,seconds=10,parts=['01_roads','02_vehicles','03_small_things','04_houses','05_city','07_nature'];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,t)=>{const u=cl((t-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u;
/* 10 s cut: story time W(t) skips the long waits; wind and idle motion stay on real time */
const K=[[0,1.5],[1.5,3],[1.5,7],[4,11.5],[5,13],[8,16.6],[8,16.8],[10,18.5]];
const W=t=>{let i=K.length-2;while(i>0&&t<K[i][0])i--;const[a,x]=K[i],[b,y]=K[i+1];return b>a?x+(y-x)*cl((t-a)/(b-a)):y};
/* bus eases to a halt with its front door at x=0 */
const STOP=-4.5,busX=t=>t<11?STOP-44*Math.pow(cl((11-t)/8),1.8):t<17.5?STOP:STOP+2.4*(t-17.5)*(t-17.5);
/* kit grass only (TR-021 tufts, TR-023 weeds, NT-018 fields), placed thick; the wind leans each placed copy, assets untouched */
function grass(LIB,world){const T=LIB.T;
  let n=11;const r=(a=0,b=1)=>a+(b-a)*((n=(n*16807)%2147483647)/2147483647);
  const G=new T.Group(),F=new T.Group();world.add(G,F);
  const clear=(x,z,w)=>Math.abs(z)<5.1+w||(x>-8.8-w&&x<1.6+w&&z<0&&z>-7.4-w);
  const patch=(code,into,x0,x1,z0,z1,step,s0,s1,variant)=>{const a=[];for(let x=x0;x<x1;x+=step)for(let z=z0;z<z1;z+=step*.62){const px=x+r(-.5,.5)*step,pz=z+r(-.3,.3)*step,k=r(s0,s1);
      const near=Math.hypot(px-7,pz+10.5),q=k*(near<6?.5+near*.083:1);if(clear(px,pz,q*.7))continue;a.push([px,0,pz,r(-35,35)+(r()<.5?180:0),q])}LIB.crowd(code,into,a,{variant})};
  patch('TR-021',G,-16,14,-16,-5.4,1.05,1.0,1.5,0);patch('TR-021',G,-15.4,14.6,-15.6,-5.2,1.7,.9,1.35,1);
  patch('TR-021',G,-16,14,5.6,14,1.4,1.7,2.4,1);
  patch('TR-021',G,-42,-16,-14,14,2.2,2.1,2.8,0);
  patch('TR-023',G,-18,12,-13,-6,5.5,.9,1.3,0);
  patch('TR-021',G,2.4,16,-7.6,-5.2,.9,.45,.75,0);
  /* fields of the kit around the grass */
  for(const[x,z,crop]of[[-30,-22,'ripe paddy'],[-13,-23,'ripe paddy'],[4,-22,'young paddy'],[21,-16,'ripe paddy'],[-47,-18,'sugarcane'],[-30,20,'ripe paddy'],[-13,21,'sugarcane'],[4,20,'ripe paddy'],[-48,17,'young paddy'],[21,18,'ripe paddy']]){
    const f=LIB.make('NT-018',{crop,width:16,depth:12,scare:x===-13&&z<0},{far:false});LIB.place(f,F,x,0,z,0)}
  const M=[];G.traverse(o=>{if(o.isMesh){o.castShadow=false;if(o.isInstancedMesh){o.frustumCulled=false;const b=[];for(let i=0;i<o.count;i++){const m=new T.Matrix4();o.getMatrixAt(i,m);b.push(m)}M.push([o,b])}}});
  F.traverse(o=>{if(o.isMesh)o.castShadow=false});
  console.log('BUS grass meshes',M.length,M.reduce((a,[o])=>a+o.count*(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3,0));
  const S=new T.Matrix4(),m=new T.Matrix4(),W=new T.Matrix4();
  return t=>{for(const[o,b]of M){o.updateWorldMatrix(true,false);for(let i=0;i<b.length;i++){const e=b[i].elements,x=e[12],z=e[14];
        const gust=Math.sin(t*1.9-x*.33-z*.21)*.6+Math.sin(t*3.3-x*.9+z*.6)*.25+.5*sm(.2,1,Math.sin(t*.8-x*.12));
        S.set(1,.06+.17*gust,0,0, 0,1-.04*Math.abs(gust),0,0, 0,.04*Math.sin(t*2.4+x*1.7+z),1,0, 0,0,0,1);o.setMatrixAt(i,m.multiplyMatrices(S,b[i]))}o.instanceMatrix.needsUpdate=true}}}
export function build(LIB,world){const T=LIB.T;
  const put=(code,x,z,deg=0,y=0,s={},o={})=>LIB.place(LIB.make(code,s,o),world,x,y,z,deg);
  for(let x=-120;x<=108;x+=12)put('RD-003',x,0);
  for(let x=-150;x<=90;x+=60)LIB.crowd('NT-020',world,[[x,-.02,-36],[x,-.02,36],[x,-.03,-96],[x,-.03,96]]);
  const wind=grass(LIB,world);
  const tuft=LIB.make('TR-021');
  put('CT-006',-5.8,-6.45,0,0,{length:5});put('PL-033',-9,-4.3,-90);put('PL-034',7,5.6,-90);
  for(const x of[-44,-26,-8,10,28])put('PL-006',x,6.2,0);
  /* trees, fields and hills far off so the horizon is never empty */
  let n=5;const r=(a,b)=>a+(b-a)*((n=(n*16807)%2147483647)/2147483647);
  const row=(code,x0,x1,step,z,jz,k=0)=>{const a=[];for(let x=x0;x<x1;x+=step)a.push([x+r(-step*.35,step*.35),0,z+r(-jz,jz),r(0,360),r(.8,1.15)]);LIB.crowd(code,world,a,{variant:k})};
  row('TR-007',-130,50,9,15,4);row('TR-007',-130,50,8,-24,4,1);row('TR-009',-140,40,13,26,5);row('TR-003',-140,50,12,34,4);row('TR-005',-150,50,10,-34,3,1);row('TR-001',-150,30,26,48,5);row('TR-002',-150,30,24,-50,5);
  row('TR-011',-60,24,7,9,1.6);row('TR-012',-60,24,13,-10,1,1);row('NT-003',-50,20,11,7,1);
  [[-210,-60],[-200,55],[-170,-140],[-175,130],[-90,-175],[-80,175],[40,-160],[40,160]].forEach(([x,z],i)=>put('NT-006',x,z,i*67));
  const bus=put('VH-003',STOP,-1.75,0,.1);console.log('BUS',JSON.stringify(bus.opens),String(bus.setOpen));
  /* the door-side banner overlaps the middle doorway: shift it on this placed copy only (asset file untouched) */
  let banner=0;bus.group.updateMatrixWorld(true);bus.group.traverse(o=>{if(!o.isMesh||!o.material.map)return;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,w=b.max.x-b.min.x;
    if(Math.abs(w-2.7)<.05&&Math.abs(o.position.y-1.1)<.05&&o.position.z<-1.25){o.scale.x=2.3/2.7;o.position.x=1.65;banner++}});console.log('BUS banner moved',banner);
  /* our man: a card that turns to the lens */
  const cv=document.createElement('canvas');cv.width=cv.height=1024;const g=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const k=.34,h=1.8,side=1024/k*h/2400,man=new T.Mesh(new T.PlaneGeometry(side,side),new T.MeshBasicMaterial({map:tex,alphaTest:.5,toneMapped:false,side:T.DoubleSide}));man.castShadow=true;
  man.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.5});world.add(man);
  const person=(who,parent,tall,px=512)=>{const c=document.createElement('canvas');c.width=c.height=px;const q=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
    const sd=px/(px*.34/1024)*tall/2400*(px/1024)*1024/px,w=1024/.34*tall/2400,m=new T.Mesh(new T.PlaneGeometry(w,w),new T.MeshBasicMaterial({map:tx,alphaTest:.5,toneMapped:false,side:T.DoubleSide}));parent.add(m);
    const draw=(t,a,extra)=>{q.clearRect(0,0,px,px);q.save();q.scale(px/1024,px/1024);q.translate(512,984);q.scale(.34,.34);drawMani(q,wear(who),act(a,t,extra),t);q.restore();tx.needsUpdate=true};
    return{m,draw,lift:(512-40)/1024*w}};
  const waiting=[['amma',-4.7,-5.0,'idle',1.66,.25],['vijay',-3.55,-4.55,'think',1.78,.45],['pushpa',-2.5,-5.15,'idle',1.68,.35],['chintu',-1.7,-4.55,'wave',1.18,.4]].map(([who,x,z,a,h,yaw],i)=>{const p=person(who,world,h);p.m.castShadow=true;p.m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:p.m.material.map,alphaTest:.5});return{...p,x,z,a:i===3?'idle':a,yaw,o:i*1.7}});
  const riders=[['babai',3.43],['lakshmi',2.41],['satish',1.39],['nanna',-1.67],['bujji',-2.69],['sharma',-3.71],['rangarao',-4.73]].map(([who,x],i)=>{const p=person(who,bus.group,who==='bujji'?1.3:1.62);p.m.position.set(x,.82+p.lift,-1.23);p.m.rotation.y=Math.PI;return{...p,o:i*2.3}});
  const driver=person('auto',bus.group,1.55);driver.m.position.set(4.75,.6+driver.lift,.55);driver.m.rotation.y=2.3;
  const seated=person('mani',bus.group,1.62);seated.m.position.set(3.43,.86+seated.lift,-1.23);seated.m.rotation.y=Math.PI;
  /* luggage: library suitcase and a cloth bag */
  const caseA=put('ST-062',.55,-4.35,15,.1);caseA.group.scale.setScalar(1.15);
  const bag=new T.Group(),cloth=new T.MeshStandardMaterial({color:'#c2452d',roughness:.8}),strap=new T.MeshStandardMaterial({color:'#3b2a1d',roughness:.7});
  const body=new T.Mesh(new T.CapsuleGeometry(.17,.3,8,20),cloth);body.rotation.z=Math.PI/2;body.position.y=.17;body.scale.z=.85;bag.add(body);
  const hd=new T.Mesh(new T.TorusGeometry(.13,.018,8,24,Math.PI),strap);hd.position.y=.3;bag.add(hd);for(const x of[-.12,.12]){const b=new T.Mesh(new T.TorusGeometry(.172,.016,8,28),strap);b.rotation.y=Math.PI/2;b.position.set(x,.17,0);bag.add(b)}
  bag.traverse(o=>{o.castShadow=o.receiveShadow=true});world.add(bag);
  let doorState=-1;
  return rt=>{const t=W(rt);wind(rt);tuft.update(rt);const x=busX(t),moving=t<11||t>17.5;
    bus.group.position.set(x,.1+(moving?.012*Math.sin(t*31):0),-1.75);bus.roll&&bus.roll(x-STOP);
    bus.group.rotation.z=t>10.6&&t<13?-.016*Math.exp(-3*Math.max(0,t-11))*Math.cos(9*(t-11)):0;
    const open=sm(11.5,12.4,t)*(1-sm(16.75,17.45,t));if(open!==doorState){doorState=open;bus.setOpen(open,'Doors ▲')}
    bus.update&&bus.update(t);
    const walk=sm(13,16.2,t),mx=mix(-.55,0,walk),mz=mix(-4.5,-2.45,walk),my=.1+1.02*sm(.66,.98,walk),walking=t>13&&t<16.2,cm=camera(rt);
    man.visible=t<16.6;man.scale.setScalar(1-.08*sm(.6,.9,walk));
    const pose=t>13?Object.assign(act('walk',t),{back:true,yaw:0}):t<6?act(t>2.6&&t<4.4?'think':'idle',t,{yaw:.5,face:'neutral'}):act(t<11.6?'wave':'idle',t,{yaw:.35,face:'grin'});
    const camPos=camera(rt);for(const p of waiting){p.draw(t+p.o,p.a,{yaw:p.yaw,face:t>11?'smile':'neutral'});p.m.position.set(p.x,.1+p.lift,p.z);p.m.rotation.y=Math.atan2(camPos[0]-p.x,camPos[2]-p.z)}
    for(const p of riders)p.draw(t+p.o,'idle',{yaw:.3*Math.sin(p.o),face:p.o%2?'smile':'neutral'});
    driver.draw(t,'idle',{yaw:0,face:'neutral'});seated.m.visible=t>16.8;riders[0].m.visible=t<=16.8;seated.draw(t,'wave',{face:'grin'});
    g.clearRect(0,0,1024,1024);g.save();g.translate(512,984);g.scale(k,k);drawMani(g,wear('mani'),pose,t);g.restore();tex.needsUpdate=true;
    man.position.set(mx,my+(512-40)/1024*side*man.scale.y,mz);const face=Math.atan2(cm[0]-mx,cm[2]-mz);man.rotation.y=mix(face,face>0?Math.PI:-Math.PI,sm(.45,.75,walk));
    const hop=walking?Math.abs(Math.sin(t*7))*.04:0;
    if(walking||t>=16.2){const off=sm(.35,.65,walk);caseA.group.position.set(mx+mix(.52,.23,off),my+.02+hop,mz+mix(.04,.08,off));bag.position.set(mx-mix(.42,.27,off),my+.12+hop,mz+.05);caseA.group.visible=bag.visible=man.visible}
    else{caseA.group.position.set(.1,.1,-4.5);bag.position.set(-1.05,.1,-4.6);caseA.group.visible=bag.visible=true}}}
const C=[
 [0,  [13,3.4,-13.5, -3,1.0,-2.6,50,0],   [11.5,3.0,-12.5, -2.6,1.0,-2.9,49,0], .5],
 [3.5,[5.2,1.7,-9.2, -.4,1.15,-3.8,42,0],  [4.6,1.6,-8.6, -.3,1.15,-3.9,40,0],  1.0],
 [6.5,[11,2.6,-10.5, -7,1.35,-2.8,48,0],  [10.5,2.4,-10, -4,1.35,-3.2,47,0],    .5],
 [11.5,[6.5,2.2,-12, -1.6,1.35,-2.9,48,0], [5.6,2.0,-11, -.9,1.3,-3.0,47,0],    .5],
 [14.5,[3.4,1.8,-9, -.3,1.35,-3.0,44,0],   [2.8,1.7,-8.2, -.2,1.35,-3.0,43,0],  .8],
 [17.5,[5.5,2.7,-10.5, -2.6,1.75,-2.4,40,0], [12,5.5,-15, 3,1.3,-2,50,0],      .4]];
const shot=t=>{let i=C.length-1;while(t<C[i][0])i--;const end=i+1<C.length?C[i+1][0]:18.5,u=cl((t-C[i][0])/(end-C[i][0]));return{i,v:C[i][1].map((q,j)=>mix(q,C[i][2][j],u*u*(3-2*u)*.5+u*.5))}};
export const camera=t=>shot(W(t)).v;
export const lens=t=>{const{i,v}=shot(W(t));return{focus:Math.hypot(v[3]-v[0],v[4]-v[1],v[5]-v[2]),amount:C[i][3]*.42}};
export const mood=t=>[.5,0];
export const shadowAt=t=>({at:[-2,0,-3],half:18});
export function caption(){}
export function post(){}
/* made sounds: wind, bus engine, brake hiss, doors, steps (video seconds) */
export function sounds(A){const sr=A.sampleRate,n=sr*seconds;let q=7;const rnd=()=>(q=(q*16807)%2147483647)/2147483647*2-1;
  const buf=A.createBuffer(1,n,sr),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=rnd();
  const noise=(t0,dur,type,f0,f1,v,att=.05,rel=.2)=>{const s=A.createBufferSource();s.buffer=buf;const f=A.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,t0);f.frequency.linearRampToValueAtTime(f1,t0+dur);const g=A.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+att);g.gain.setValueAtTime(v,t0+dur-rel);g.gain.linearRampToValueAtTime(0,t0+dur);s.connect(f).connect(g).connect(A.destination);s.start(t0,0,dur)};
  noise(0,10,'lowpass',420,520,.22,.6,.8);noise(1,2.5,'bandpass',600,900,.08,1,1);noise(5,3,'bandpass',800,550,.07,1,1);
  const engine=(t0,dur,h0,h1,v0,v1)=>{const o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(h0,t0);o.frequency.linearRampToValueAtTime(h1,t0+dur);f.type='lowpass';f.frequency.value=260;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v0,t0+.3);g.gain.linearRampToValueAtTime(v1,t0+dur-.1);g.gain.linearRampToValueAtTime(0,t0+dur);o.connect(f).connect(g).connect(A.destination);o.start(t0);o.stop(t0+dur)};
  engine(0,4,70,42,.04,.3);engine(3.9,4.6,38,38,.12,.12);engine(8.4,1.6,40,95,.12,.26);
  noise(3.5,.6,'highpass',2600,3400,.12,.03,.25);noise(4.0,.5,'highpass',1800,900,.2,.02,.25);noise(8.1,.5,'highpass',900,1800,.18,.02,.2);
  for(let t=5.15;t<7.9;t+=.42)noise(t,.09,'lowpass',900,300,.35,.005,.07);}
