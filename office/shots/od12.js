/* SHOT 12 - rich Mani steps down from a jet onto a red carpet at sunset (animated). Kit aeroplane + its stairs, road, sea, hill, palms, houses.
   Not in the kit (drawn here): red carpet, sunglasses, briefcase, sunset sky. The jet is the kit airliner scaled down in this shot only. */
import {rest} from './nandu/rig.js';
import {solve} from './nandu/rig.js';
import {COSTUME,card,tone,noise,step,ease,lerp,clamp} from './od_common.js';
export const size=[1080,1920],fps=24,seconds=6,parts=['01_roads','02_vehicles','03_small_things','04_houses','05_city','07_nature'];
export const camera=t=>{const k=ease(t/seconds);return[lerp(.5,0,k),lerp(4.35,4.05,k),lerp(-10.9,-9.6,k),0,lerp(4.35,4.05,k),0,lerp(56,53,k)]};
export const lens=t=>({focus:lerp(7.2,5.9,ease(t/seconds)),amount:.05});export const mood=()=>[.35,.45];export const shadowAt=()=>({at:[0,0,-2],half:16});
export function caption(){}
/* step times: Mani comes down from tread 6 to tread 11 */
const T0=.9,DT=.66,N=5;
export function sounds(A){noise(A,0,6,{f:2400,f1:380,q:1.2,v:.09,att:.3});noise(A,0,6,{f:300,f1:260,v:.08,type:'lowpass',att:.5});
  for(let i=0;i<N;i++){const t=T0+DT*(i+.85);step(A,t,.3);tone(A,t,240,180,.12,.07,'triangle')}
  for(const t of[4.5,4.72])noise(A,t,.06,{f:4200,v:.12,att:.004});
  for(const[t,f]of[[5.0,1318],[5.14,1760],[5.28,2637]])tone(A,t,f,f,.8,.08)}
/* lens shift: level camera, horizon 28% from the top */
export function post(cam){const h=1920,w=1080;cam.setViewOffset(w,h,0,.27*h,w,h)}
export async function build(LIB,world){const T=LIB.T,S=.6,K=1.75;
  const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o});
  const box=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;world.add(o);return o};
  const put=(n,x,y,z,deg=0,sc=1,o={},v)=>{const a=LIB.make(n,o,v);LIB.place(a,world,x,y,z,deg);a.group.scale.setScalar(sc);return a};
  /* apron: kit cement road tiles, laid so the slab of one covers the soil shoulder of the next */
  {const a=LIB.make('Cement road');a.group.updateMatrixWorld(true);const ray=new T.Raycaster(new T.Vector3(1.3,20,1),new T.Vector3(0,-1,0)),top=ray.intersectObject(a.group,true)[0].point.y;console.log('BUS road top',top);
    /* slabs run towards the camera, so no grassy shoulder crosses the carpet */
    let k=0;for(let x=-34.5;x<=34.5;x+=6.9)for(let z=-23.96;z<=12;z+=11.98){const g=a.group.clone(true);g.rotation.y=Math.PI/2;g.position.set(x,-top-((k++)%2)*.002,z);world.add(g)}}
  /* jet: kit aeroplane, stairs rolled to the front door, door open */
  const jet=LIB.make('Aeroplane');jet.setOpen(1,'Stairs in');jet.setOpen(1,'Doors ▲');
  {jet.group.updateMatrixWorld(true);let st=null;jet.group.traverse(o=>{if(st||o.isMesh||o===jet.group)return;const b=new T.Box3().setFromObject(o);if(!b.isEmpty()&&b.max.z<-1.5&&b.min.x>12&&b.max.x<15&&b.min.z<-5)st=o});
    console.log('BUS stairs',!!st,st&&st.position.x);if(st){st.scale.x=K;st.position.x+=(1-K)*22.4}}
  /* the airline name board would be cut to one letter at this framing, so it is hidden in this copy */
  jet.group.updateMatrixWorld(true);jet.group.traverse(o=>{if(!o.isMesh||!o.material.map)return;o.geometry.computeBoundingBox();const q=o.geometry.boundingBox;if(q.max.x-q.min.x>8&&q.max.y-q.min.y<1.2)o.visible=false});
  {const m=new T.Mesh(new T.PlaneGeometry(1400,500),new T.MeshBasicMaterial({color:'#8fb7c4'}));m.rotation.x=-Math.PI/2;m.position.set(0,-.05,480);world.add(m)}
  LIB.place(jet,world,-13.4*S,0,0,0);jet.group.scale.setScalar(S);
  const top=3.9-.68-.04,stepY=i=>(top-i*(top-.45)/12)*S,stepZ=i=>(-2.35-i*.3)*S,sw=1.1*S*K;
  /* red carpet with gold edges: on the treads and along the apron */
  const red=M('#c3141c',{roughness:1,envMapIntensity:.2}),gold=M('#e8b21e',{roughness:.6});
  {const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#c3141c';g.fillRect(0,0,256,256);let n=7;for(let i=0;i<5000;i++){n=(n*16807)%2147483647;const x=n%256;n=(n*16807)%2147483647;g.fillStyle=i%2?'rgba(255,90,90,.25)':'rgba(70,0,0,.25)';g.fillRect(x,n%256,2,2)}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,14);red.map=t;red.color.set('#ffffff')}
  for(let i=0;i<12;i++){const y=stepY(i)+.028,z=stepZ(i);box(sw*.9,.02,.34*S+.01,red,0,y,z);for(const k of[-1,1])box(.05,.024,.34*S+.01,gold,k*sw*.45,y,z);
    box(sw*.9,stepY(i)-stepY(i+1),.015,red,0,(stepY(i)+stepY(i+1))/2,z-.17*S)}
  /* two more carpeted steps so the stair foot meets the ground */
  for(let k=0;k<2;k++){const y=stepY(11)*(2-k)/3,z=stepZ(11)-.2-k*.24;box(sw*.95,y,.24,M('#e8e8ee'),0,y/2,z);box(sw*.9,.016,.25,red,0,y+.008,z);for(const q of[-1,1])box(.05,.02,.25,gold,q*sw*.45,y+.01,z)}
  {const z0=stepZ(11)-.55,len=12;box(sw*1.15,.02,len,red,0,.012,z0-len/2);for(const k of[-1,1])box(.07,.026,len,gold,k*sw*.6,.014,z0-len/2)}
  for(const x of[-3.2,3.2])box(.1,.012,9,gold,x,.008,-7.5);
  /* sea, headland with houses and palms */
  put('Sea with rolling waves',0,-.02,125,0,1,{width:300,depth:200,sand:30});
  put('Green hill',17,-2,58,0,.6,{height:30});put('Green hill',34,-3,66,80,.7,{height:30});
  {const g=LIB.make('Green hill',{height:30});}
  for(const[x,z]of[[6.5,50],[9.5,54],[13,48],[17,52],[21,50],[25,56],[4,58]]){const ray=new T.Raycaster(new T.Vector3(x,80,z),new T.Vector3(0,-1,0));world.updateMatrixWorld(true);const h=ray.intersectObjects(world.children,true)[0];if(h&&h.point.y>1)put('Coconut tree',x,h.point.y-.3,z,x*40,.55)}
  for(const[x,z]of[[11,49],[19,47],[5,53],[14,44],[8,45],[23,52]]){world.updateMatrixWorld(true);const h=new T.Raycaster(new T.Vector3(x,80,z),new T.Vector3(0,-1,0)).intersectObjects(world.children,true)[0];if(h&&h.point.y>1)put('Hill cottage',x,h.point.y-.5,z,180,.14)}
  /* the kit boat carries a 188 m water patch; only the boat is kept in this copy */
  {const b=put('Boat',-12,.1,62,20,.9);b.group.updateMatrixWorld(true);b.group.traverse(o=>{if(!o.isMesh)return;o.geometry.computeBoundingBox();const q=o.geometry.boundingBox;if(q.max.x-q.min.x>40||q.max.z-q.min.z>40)o.visible=false})}
  /* warm cabin wall and lights behind the open door (drawn here) */
  box(.56,1.12,.04,M('#8a5530',{emissive:'#5a2e10'}),0,3.4*S+.54,0);for(const x of[-.2,.2])box(.1,.04,.05,new T.MeshBasicMaterial({color:'#ffe9a8'}),x,3.4*S+1.0,-.04);
  world.traverse(o=>{if(o.isMesh&&o.parent&&o.geometry){o.geometry.computeBoundingBox()}});
  /* Mani: rich, sunglasses, briefcase, stepping down */
  const ink='#14101a';
  const extras=shine=>(c,p)=>{const J=solve(p);c.save();c.lineJoin=c.lineCap='round';c.strokeStyle=ink;
    const[x,y]=J.handR;c.fillStyle='#33353d';c.lineWidth=18;c.beginPath();c.roundRect(x-235,y+80,470,330,45);c.fill();c.stroke();c.lineWidth=9;c.beginPath();c.moveTo(x-235,y+170);c.lineTo(x+235,y+170);c.stroke();c.fillStyle='#d9a93a';c.beginPath();c.roundRect(x-40,y+145,80,62,10);c.fill();c.stroke();
    for(const[lw,col]of[[52,ink],[24,'#565a66']]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(x-110,y+85);c.quadraticCurveTo(x-112,y+12,x-60,y+12);c.lineTo(x+60,y+12);c.quadraticCurveTo(x+112,y+12,x+110,y+85);c.stroke()}
    c.strokeStyle=ink;c.lineWidth=10;c.fillStyle='#cd8a6d';for(let i=0;i<4;i++){c.beginPath();c.roundRect(x-74+i*37,y-32,37,88,18);c.fill();c.stroke()}
    {const[hx,hy]=J.head,ey=hy-95;c.translate(hx,ey);c.rotate(p.tilt||0);c.translate(-hx,-ey);c.strokeStyle='#05050a';c.lineWidth=30;c.beginPath();c.moveTo(hx-45,ey-35);c.lineTo(hx+75,ey-35);c.moveTo(hx-255,ey-35);c.lineTo(hx-370,ey-75);c.moveTo(hx+285,ey-35);c.lineTo(hx+385,ey-75);c.stroke();
      for(const gx of[hx-150,hx+180]){c.fillStyle='#14141c';c.strokeStyle='#05050a';c.lineWidth=20;c.beginPath();c.roundRect(gx-115,ey-115,230,205,[30,30,85,85]);c.fill();c.stroke();const d=shine*150-75;c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=22;c.beginPath();c.moveTo(gx-55+d*.5,ey+35);c.lineTo(gx+15+d*.5,ey-45);c.stroke()}
      if(shine>0&&shine<1){const k=Math.sin(shine*Math.PI)*120,gx=hx+250,gy=ey-90;c.fillStyle='#fff';c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?k*.18:k;c[i?'lineTo':'moveTo'](gx+Math.cos(a)*r,gy+Math.sin(a)*r)}c.fill()}}
    c.restore()};
  const man=card(T,world,'mani',COSTUME[12],2.3,{px:2048});
  /* sunset sky: added only once the stage holds the world, so it does not change the stage's framing */
  let done=false;const addSky=()=>{const sc=world.parent;if(!sc||done)return;done=true;
    const k=document.createElement('canvas');k.width=64;k.height=1024;const q=k.getContext('2d'),gr=q.createLinearGradient(0,0,0,1024);
    [[0,'#8f96d8'],[.3,'#a99ad6'],[.39,'#e8a9b4'],[.45,'#ffb877'],[.5,'#ffc752'],[1,'#ffc752']].forEach(([a,col])=>gr.addColorStop(a,col));q.fillStyle=gr;q.fillRect(0,0,64,1024);
    const st=new T.CanvasTexture(k);st.colorSpace=T.SRGBColorSpace;world.add(new T.Mesh(new T.SphereGeometry(700,48,64),new T.MeshBasicMaterial({map:st,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false})));
    const sun=new T.Mesh(new T.CircleGeometry(11,64),new T.MeshBasicMaterial({color:'#ffe23a',fog:false,toneMapped:false}));sun.position.set(-62,31,300);sun.rotation.y=Math.PI;world.add(sun);
    sc.traverse(o=>{if(o.isHemisphereLight){o.color.set('#e8c4e0');o.groundColor.set('#a8603c')}if(o.isDirectionalLight){o.color.set('#ffc58a');o.shadow.normalBias=.02}})};
  return t=>{addSky();
    const u=clamp((t-T0)/(DT*N),0,N/N),p=u*N,i=Math.min(N-1,Math.floor(p)),f=p>=N?1:p-i,moving=t>T0&&p<N;
    /* each tread: the free foot lifts, the body moves down and forward, then lands */
    const m=ease((f-.15)/.7),lift=moving?Math.sin(clamp(f)*Math.PI):0,left=i%2===0,pos=6+(p>=N?N:i+m);
    const w=ease((t-4.3)/.5),shine=clamp((t-4.9)/.8);
    const pose=rest({face:t<4.6?'smile':'grin',yaw:t<T0?Math.sin(t*4)*.35:0,tilt:.05+Math.sin(t*2)*.02,nod:-8,blink:0,
      fL:[-130,-70-(left?lift*330:0)],fR:[130,-70-(!left?lift*330:0)],
      wL:[lerp(-520,-300,w),lerp(-820+(moving?Math.sin(p*Math.PI)*60:0),-1500,w)],bendL:1,gL:'fist',wR:[500,-820-(moving?lift*40:0)],bendR:-1,gR:'hold',dy:moving?-lift*35:Math.sin(t*2.2)*6});
    man.draw(pose,.2,extras(shine));
    const i0=Math.floor(pos),fr=pos-i0,y=lerp(stepY(i0),stepY(i0+1),fr)+.09+(moving?lift*.05:0),z=lerp(stepZ(i0),stepZ(i0+1),fr)-.1;
    man.at(0,y,z,0,-10)}}
