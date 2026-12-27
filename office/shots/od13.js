/* SHOT 13 - rich Mani relaxes in the back seat of the kit luxury sedan; Beach Road, city and sea slide past the windows. */
import {act,rest} from './nandu/index.js';
import {COSTUME,card,tone,noise,horn,clamp,ease,lerp} from './od_common.js';
export const size=[1080,1920],fps=24,seconds=6,parts=['01_roads','02_vehicles','03_small_things','04_houses','05_city','07_nature'];
const bump=t=>Math.sin(t*11.3)*.004+Math.sin(t*23.7)*.0025;
export const camera=t=>{const k=ease(t/seconds);return[lerp(.27,.18,k),1.37+bump(t)*.6,lerp(.05,-.03,k),-1.1,.9+bump(t)*.6,0,lerp(68,62,k)]};
export const lens=()=>({focus:1.15,amount:.035});export const mood=()=>[.3,.3];export const shadowAt=()=>({at:[0,0,0],half:14});
export function caption(){}export function post(){}
export function sounds(A){noise(A,0,6,{f:160,f1:150,v:.16,type:'lowpass',att:.4});noise(A,0,6,{f:900,f1:1100,q:.5,v:.025,att:.6});
  horn(A,1.1,.025);for(const t of[2.6,2.95])noise(A,t,.22,{f:2600,f1:1700,q:3,v:.05});noise(A,3.3,.8,{f:700,f1:300,v:.05,att:.3});
  for(const[t,f]of[[4.6,880],[4.82,1108],[5.04,1318]])tone(A,t,f,f,.7,.06)}
export async function build(LIB,world){const T=LIB.T;
  const car=LIB.make('Luxury sedan');LIB.place(car,world,0,0,0,0);
  const put=(n,x,y,z,deg=0,sc=1,p=world)=>{const a=LIB.make(n);LIB.place(a,p,x,y,z,deg);a.group.scale.setScalar(sc);return a};
  /* cabin things, all from the kit */
  put('Newspaper',-.82,.625,.52,18,.8);{const ph=put('Smartphone',-.78,.635,-.36,0);ph.group.rotation.set(-Math.PI/2,0,.7)}put('Water bottle',-.88,.62,-.6,0);
  put('Coconut',-.8,.62,.3,0,.8);put('Fruit basket',-1.7,1.1,-.45,0,.55);put('Gift box',-1.72,1.1,.5,25,.8);
  const lamp=new T.PointLight('#ffd9a8',.7,3.5,1.6);lamp.position.set(.1,1.15,.45);world.add(lamp);
  /* the world outside slides backwards: repeated every 48 m so it loops without a seam */
  const out=new T.Group();out.position.y=-.1;world.add(out);
  const once=new Map(),copy=(n,x,y,z,deg=0,sc=1,o={},v)=>{const key=n+JSON.stringify(o)+JSON.stringify(v||{});let a=once.get(key);if(!a){a=LIB.make(n,o,v);once.set(key,a)}const g=a.group.clone(true);g.position.set(x,y,z);g.rotation.y=deg*Math.PI/180;g.scale.setScalar(sc);out.add(g);return g};
  for(let x=-96;x<=48;x+=24)copy('Main road with divider',x,0,-4.7);
  const houses=['House with shop','Old city house','Rental portions','Independent house'];
  for(let p=-2;p<=1;p++){const X=p*48;
    for(let i=0;i<4;i++){const g=copy(houses[i],0,0,0,180,1,{},{variant:i+1});g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g);g.position.x+=X+i*12-(b.min.x+b.max.x)/2;g.position.z+=6.2-b.min.z}
    for(const i of[0,1,2,3])copy('Coconut tree',X+i*12+3,0,-15.6-(i%2),i*90);
    copy('Neem tree',X+6,0,4.9,40,.6);copy('Neem tree',X+30,0,4.9,200,.6);copy('Street lamp - double arm',X+18,0,-4.7,90);
    copy('Passenger auto',X+9,.1,-9.4,180);copy('City bus',X+33,.1,-7,180)}
  for(let p=-2;p<=1;p++){const g=copy('Sea with rolling waves',p*48,-.05,-42);g.scale.set(2,1,1)}
  /* Mani */
  const man=card(T,world,'mani',COSTUME[13],1.16,{px:2048});
  const Y=.62-600/2400*1.16;
  return t=>{out.position.x=-((t*7)%48);
    let pose;
    if(t<2.2){const k=ease((t-.4)/.6)-ease((t-1.7)/.5);pose=rest({face:'smile',yaw:-.45*k,px:-k,tilt:.05*k,wL:[-500,-800],bendL:1,gL:'open',wR:[470,-760],bendR:-1})}
    else if(t<4.2){const u=ease((t-2.2)/.5)-ease((t-3.6)/.5);pose=rest({prop:'tea',wL:[-500,-800],bendL:1,wR:[lerp(470,130,u),lerp(-820,-1240,u)],bendR:1,gR:'fist',tilt:-.08*u,face:u>.85?'sleep':'smile'})}
    else{const u=ease((t-4.2)/.7);pose=rest({face:u>.5?'sleep':'smile',tilt:.14*u,nod:-14*u,lean:.02*u,wL:[lerp(-500,-240,u),lerp(-800,-900,u)],bendL:1,gL:'open',wR:[lerp(470,240,u),lerp(-820,-860,u)],bendR:-1})}
    pose.dy=(pose.dy||0)+Math.sin(t*2.1)*6;
    man.draw(pose,t);man.at(-.9,Y+bump(t),0,3,0)}}
