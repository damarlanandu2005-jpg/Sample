/* SHOT 9 - temple close: a water drop from Mani's hair puts out the priest's harathi. */
import {solve,rest} from './nandu/rig.js';
import {COSTUME,card,ease,clamp,lerp,tone,noise,bell} from './od_common.js';
import {temple,Y,plate,marks,drop,fx} from './od_temple.js';
export const size=[1080,1920],fps=24,seconds=4,parts=['01_roads','03_small_things','04_houses','05_city','07_nature'];
const Z=4.1,PX=-.62,PH=1.72,MH=1.85,HIT=2.2;
const zoom=t=>ease((t-.9)/.8)*(1-ease((t-2.45)/.55));
export const camera=t=>{const k=zoom(t);return[lerp(0,.0,k),Y+1.35,Z+4.7,lerp(0,-.05,k),Y+lerp(.95,1.05,k),Z,lerp(40,29,k)]};
export const lens=()=>({focus:4.7,amount:.07});export const mood=t=>[.35-.15*ease((t-HIT)/.3),.1];export const shadowAt=()=>({at:[0,0,0],half:16});
export function caption(){}export function post(){}
export function sounds(A){bell(A,.05,.14);bell(A,.85,.09);tone(A,1.25,900,1500,.18,.06);tone(A,1.85,1700,700,.32,.07);tone(A,HIT,1400,500,.09,.25);noise(A,HIT+.03,.75,{f:5200,f1:1800,type:'highpass',v:.22,att:.01});tone(A,2.75,240,90,.5,.18,'sawtooth');tone(A,3.15,110,95,.75,.1,'sawtooth')}
export async function build(LIB,S){const T=LIB.T;await temple(LIB,S,{prints:false});
  const pr=card(T,S,'sharma',undefined,PH,{px:1536}),mn=card(T,S,'mani',COSTUME[9],MH,{px:1536}),ps=PH/2400,ms=MH/2400;
  const glow=new T.PointLight('#ffb040',2.2,2.5,1.6);S.add(glow);
  const water=fx(T,S,.16,.27,128);water.draw((g,w,h)=>drop(g,w/2,h*.62,w*.33));
  const sweat=rest({yaw:.25});
  const priest=t=>{const out=ease((t-HIT)/.12),mad=ease((t-2.65)/.25),c=(1-ease((t-1.3)/.4)),sh=mad*Math.sin(t*55)*14;
    const face=t<HIT?'sleep':t<2.65?'shock':{brow:1.6,mouth:'frown',up:-22};
    const p=rest({yaw:.45,lean:.04+.05*mad,dx:sh,face,nod:t<HIT?18:t<2.65?60:-10,py:t>HIT&&t<2.65?1:0,px:mad,
      wR:[560+Math.cos(t*3.4)*55*c,-930+Math.sin(t*3.4)*60*c],bendR:1,gR:'open',wL:mad>.5?[-470,-820]:[-120,-800],bendL:1,gL:mad>.5?'fist':'open'});return{p,out}};
  const still=priest(HIT-.01).p,J0=solve(still),flameX=PX+J0.handR[0]*ps,flameY=Y-(J0.handR[1]-45-195)*ps;
  const mani=t=>{const come=ease(t/1.1),back=ease((t-HIT-.05)/.3),nerv=ease((t-2.9)/.3);
    const face=t<1.15?'smile':t<HIT?'sleep':t<2.9?'shock':'scared';
    return rest({yaw:-.35,lean:lerp(-.05,-.3,come)+.34*back,tilt:-.16*come+.2*back,nod:lerp(0,75,come)-75*back,face,dx:nerv*Math.sin(t*42)*9,
      wL:[lerp(-432,-500,come)+200*back,lerp(-740,-800,come)-200*back],wR:[lerp(432,90,come)+200*back,lerp(-740,-830,come)-200*back],bendL:1,bendR:-1,gL:'open',gR:'open'})};
  const tipOf=p=>{const h=solve(p).head;return[h[0]-250,h[1]-170]};
  const d=tipOf(mani(1.6)),MX=flameX-d[0]*ms,tipY=Y-d[1]*ms;
  S.updateMatrixWorld(true);
  return t=>{const{p,out}=priest(t),m=mani(t),lit=t<HIT;
    pr.draw(p,t,g=>{const J=solve(p);plate(g,J.handR,t,lit,lit?0:clamp((t-HIT)/1.2)*(1-.4*ease((t-3.2)/.8)));
      if(t>HIT+.05&&t<2.65)marks(g,J.head[0]-420,J.head[1]-360,-.5,ease((t-HIT)/.2));
      if(t>2.7){const x=J.head[0]+300,y=J.head[1]-470,k=1+.12*Math.sin(t*14);g.save();g.translate(x,y);g.scale(k,k);g.lineCap='round';for(const[w,col]of[[56,'#14101a'],[30,'#e8332e']]){g.lineWidth=w;g.strokeStyle=col;for(const[sx,sy]of[[1,1],[1,-1],[-1,1],[-1,-1]]){g.beginPath();g.moveTo(sx*35,sy*130);g.quadraticCurveTo(sx*35,sy*35,sx*130,sy*35);g.stroke()}}g.restore()}});
    pr.at(PX,Y,Z+.07,0,Z+9);
    mn.draw(m,t,g=>{const J=solve(m);if(t>HIT+.1)marks(g,J.head[0]+430,J.head[1]-330,.4,ease((t-HIT-.1)/.2));
      if(t>2.95)for(const[dx,dy,o]of[[430,-150,0],[520,120,.35]]){const v=((t*1.3+o)%1);drop(g,J.head[0]+dx,J.head[1]+dy+v*130,42,-.3)}
      /* wet hair that the drop comes from */
      if(t<HIT)for(const[dx,dy]of[[-120,-290],[90,-330]])drop(g,J.head[0]+dx,J.head[1]+dy,30)});
    mn.at(MX,Y,Z,MX,Z+9);
    const grow=clamp((t-1.2)/.6),fall=clamp((t-1.8)/(HIT-1.8));water.mesh.visible=t>1.2&&t<HIT;water.mesh.scale.setScalar(.35+.8*grow);
    water.mesh.position.set(lerp(MX+d[0]*ms,flameX,fall),lerp(tipY-.05*grow,flameY,fall*fall),Z+.14);
    glow.position.set(flameX,flameY+.05,Z+.25);glow.intensity=lit?2.2+.4*Math.sin(t*23):0;
  }}
