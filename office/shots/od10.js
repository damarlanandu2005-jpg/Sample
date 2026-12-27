/* SHOT 10 - the angry priest chases Mani through the temple hall; Mani slips on the wet footprints and flies off. */
import {act} from './nandu/actions.js';
import {solve,rest} from './nandu/rig.js';
import {COSTUME,card,ease,clamp,lerp,tone,noise,step,bell} from './od_common.js';
import {temple,Y,plate,marks,drop,fx} from './od_temple.js';
export const size=[1080,1920],fps=24,seconds=7,parts=['01_roads','03_small_things','04_houses','05_city','07_nature'];
const Z=3.8,PH=1.75,MH=1.85,SLIP=4.1,OFF=6.1;
/* paths along the hall, metres */
const manX=t=>t<.55?-.35:t<SLIP?lerp(-.35,.62,(t-.55)/(SLIP-.55)):t<5?lerp(.62,.8,ease((t-SLIP)/.9)):lerp(.8,1.1,ease((t-5)/1.6));
const priX=t=>t<.9?-1.15:t<SLIP?lerp(-1.15,-.55,(t-.9)/(SLIP-.9)):lerp(-.55,-.3,ease((t-SLIP)/.6));
/* the hall's front pillars stand close to the lens, so the camera stays near the middle */
export const camera=t=>{const x=clamp((manX(t)+priX(t))*.2,-.12,.12),up=ease((t-5.1)/.9),j=t>SLIP&&t<SLIP+.3?Math.sin(t*90)*.035*(1-(t-SLIP)/.3):0;return[x,Y+1.85+j,Z+4.9,x,Y+.95+.6*up+j,Z,54]};
export const lens=()=>({focus:4.9,amount:.05});export const mood=()=>[.35,.1];export const shadowAt=()=>({at:[0,0,0],half:16});
export function caption(){}export function post(){}
export function sounds(A){tone(A,.05,200,420,.3,.16,'sawtooth');tone(A,.38,170,120,.35,.14,'sawtooth');for(let t=.7;t<SLIP;t+=.19)step(A,t,.2);for(let t=1.05;t<SLIP;t+=.29)step(A,t,.28);for(const t of[1.4,2.5,3.4]){tone(A,t,260,330,.16,.13,'sawtooth');tone(A,t+.17,300,180,.24,.13,'sawtooth')}
  noise(A,SLIP,.5,{f:900,f1:3500,v:.3,att:.01});tone(A,SLIP,500,1600,.55,.14);noise(A,5.1,1.5,{f:400,f1:2600,v:.18,att:.4});tone(A,5.2,400,1800,1.2,.1);bell(A,6.0,.08);tone(A,6.3,220,140,.5,.13,'sawtooth')}
export async function build(LIB,S){const T=LIB.T;await temple(LIB,S,{prints:false});
  const wm=new T.MeshStandardMaterial({color:'#5aa9d8',roughness:.05,metalness:.35,transparent:true,opacity:.75});
  /* wet footprints (not in the library), running along his way */
  for(let i=0,x=-.25;x<1.0;i++,x+=.2){const z=Z+(i%2?.12:-.1);for(const[dx,r,sx,sy]of[[0,.075,1.5,.75],[.15,.035,1,1]]){const o=new T.Mesh(new T.CircleGeometry(r,24),wm);o.rotation.x=-Math.PI/2;o.position.set(x+dx,Y+.012,z);o.scale.set(sx,sy,1);o.receiveShadow=true;S.add(o)}}
  const G=new T.Group(),H=new T.Group();S.add(G,H);
  const pr=card(T,H,'sharma',undefined,PH,{px:1536}),mn=card(T,G,'mani',COSTUME[10],MH,{px:1536});
  const lift=c=>c.mesh.position.set(0,472/1024*c.w,0);lift(pr);lift(mn);
  const splash=fx(T,S,1.0,.5);const lines=fx(T,S,.8,.8),lines2=fx(T,S,.8,.8);
  const speed=(g,w,h)=>{g.lineCap='round';for(const[y,l]of[[.25,.85],[.52,.6],[.78,.95]])for(const[lw,c]of[[.055,'#14101a'],[.028,'#ffffff']]){g.strokeStyle=c;g.lineWidth=w*lw;g.beginPath();g.moveTo(w*(.95-l*.85),h*y);g.lineTo(w*.93,h*y);g.stroke()}};lines.draw(speed);lines2.draw(speed);
  splash.draw((g,w,h)=>{g.strokeStyle='#14101a';g.lineWidth=5;g.fillStyle='#9fdcff';g.beginPath();g.ellipse(w/2,h*.86,w*.33,h*.08,0,0,7);g.fill();g.stroke();for(const[x,y,a]of[[.14,.55,-.9],[.3,.33,-.4],[.7,.3,.4],[.87,.58,.9],[.5,.2,0]])drop(g,w*x,h*y,w*.035,a)});
  const yell={brow:1.7,mouth:'frown',up:-24};
  return t=>{
    /* priest: stamps and yells, then runs, always angry */
    const run=t>.9&&t<SLIP,stop=ease((t-SLIP)/.5),sh=Math.sin(t*17),shout=Math.abs(Math.sin(t*9))*.55+.25;
    const P=run?Object.assign(act('run',t),{face:yell,talk:shout,blink:0,yaw:.6,lean:.24,wL:[-520+sh*90,-1560+sh*60],bendL:-1,gL:'fist',wR:[640,-1010],bendR:1,gR:'open'})
      :rest({yaw:.45,face:yell,talk:t<.25?0:shout,lean:.08,dy:t<.9?-Math.abs(Math.sin(t*11))*45:Math.sin(t*5)*10,fR:t<.9?[122,-78-Math.max(0,Math.sin(t*11))*140]:[122,-78],wL:[-520+sh*100,-1520+sh*70],bendL:-1,gL:'fist',wR:[620,-1000],bendR:1,gR:'open'});
    pr.draw(P,t,g=>{const J=solve(P);plate(g,J.handR,t,false,t<2?.6:0);const x=J.head[0]+380,y=J.head[1]-480,k=1+.14*Math.sin(t*15);g.save();g.translate(x,y);g.scale(k,k);g.lineCap='round';for(const[w,col]of[[58,'#14101a'],[32,'#e8332e']]){g.lineWidth=w;g.strokeStyle=col;for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){g.beginPath();g.moveTo(a*35,b*135);g.quadraticCurveTo(a*35,b*35,a*135,b*35);g.stroke()}}g.restore()});
    H.position.set(priX(t),Y,Z-.08);
    /* Mani: startles, runs, slips, flips up and away */
    let M,rz=0,y=Y,x=manX(t);
    if(t<.55)M=Object.assign(act('jumpshock',t),{yaw:-.4});
    else if(t<SLIP)M=Object.assign(act('run',t+.2),{face:(t%1.4)<.45?'scared':'shock',px:(t%1.4)<.45?-1:0,yaw:(t%1.4)<.45?.35:.65});
    else{const u=t-SLIP,flail=Math.sin(u*19);M=rest({yaw:.3,face:u<1?'shock':'scared',dy:30,tilt:-.1,wL:[-640+flail*130,-1250-flail*330],wR:[620-flail*130,-1250+flail*330],bendL:-1,bendR:1,gL:'open',gR:'open',fL:[420+flail*150,-430-flail*150],fR:[500-flail*120,-200+flail*120]});
      const up=ease((t-5.05)/(OFF-5.05));rz=.62*ease(u/.35)+up*3.6;y=Y+.28*Math.sin(clamp(u/.95)*Math.PI)+up*up*3.6}
    mn.draw(M,t,g=>{const J=solve(M);if(t<1.3||t>SLIP&&t<5.1)marks(g,J.head[0]+430,J.head[1]-330,.4);if(t>.55&&t<SLIP)for(const o of[0,.5]){const v=(t*1.6+o)%1;drop(g,J.head[0]-420-v*260,J.head[1]-260+v*200,44,-1)}});
    /* turn about the middle of the body when he flips */
    const c=.55*ease((t-5)/.4);G.rotation.z=rz;G.position.set(x-Math.sin(rz)*-c,y+c-Math.cos(rz)*c,Z+.04);
    lines.mesh.visible=run;lines.mesh.position.set(priX(t)-.95,Y+.85,Z-.14);
    lines2.mesh.visible=t>.7&&t<SLIP;lines2.mesh.position.set(manX(t)-.95,Y+.8,Z-.2);
    const s=clamp((t-SLIP)/.45);splash.mesh.visible=t>SLIP&&t<SLIP+.6;splash.mesh.scale.setScalar(.5+.8*s);splash.mesh.position.set(.7,Y+.2,Z+.12)}}
