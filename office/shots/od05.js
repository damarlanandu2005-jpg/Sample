/* SHOT 5 - wide beach: Mani breathes in, kicks off one shoe, then the other. */
import {COSTUME,step,noise} from './od_common.js';
import {PARTS,beach,mani,rest,ease,lerp,clamp,surf,gull} from './od_beach.js';
export const size=[1080,1920],fps=24,seconds=5,parts=PARTS;
const H=2.4,MZ=.6,K1=1.35,K2=2.75,FLY=.75;
export const camera=t=>{const k=ease(t/seconds);return[0,lerp(3.3,2.8,k),lerp(9.4,8.1,k),0,1.2,-3,49]};
export const lens=t=>({focus:camera(t)[2]-MZ,amount:.03});export const mood=()=>[.25,0];export const shadowAt=()=>({at:[0,0,-1],half:16});
export function caption(){}export function post(){}
export function sounds(A){surf(A,5,.12);gull(A,.3);gull(A,3.9,.035);noise(A,.25,.9,{f:400,f1:900,v:.05,att:.6,type:'lowpass'});
  for(const t of[K1,K2]){noise(A,t,.4,{f:700,f1:2400,v:.16,att:.15});step(A,t+FLY,.3)}}
export async function build(LIB,S){const B=beach(LIB,S,{}),gy=B.ground(0,MZ),m=mani(LIB.T,S,COSTUME[5],H,2048);
  /* shoe that flies: [shoe, time, start, land, spin] */
  const u=H/2400,kicks=[[B.shoe(1),K1,[.35,.55],[1.25,1.9],-24],[B.shoe(0),K2,[-.35,.55],[-1.2,1.75],28]].map(([o,t0,[fx,fy],[x,z],yaw])=>({o,t0,fx,fy,x,z,yaw,land:B.ground(x,z)+o.userData.half}));
  return t=>{B.update(t);
    const kick=(t0)=>{const a=t-t0+.28;return a<0||a>.75?0:a<.28?-ease(a/.28)*.35:a<.4?lerp(-.35,1,ease((a-.28)/.12)):1-ease((a-.4)/.35)};
    const r=kick(K1),l=kick(K2),after=ease((t-K2-.5)/.6),breathe=ease(t/.5)*(1-ease((t-K1+.45)/.3));
    const bal=Math.max(Math.abs(r),Math.abs(l));
    const open=Math.max(breathe,after);
    const p=rest({face:t>K2+.5?'happy':t>K1-.2?'grin':'happy',dy:-18*breathe-Math.abs(Math.sin(t*9))*18*after,yaw:.12,tilt:.05*Math.sin(t*2.4)+.09*(l-r),lean:.05*(l-r),
      nod:after?-8*after:0,blink:t>.45&&t<1?1:0,
      wL:[lerp(-430,-760,Math.max(open,bal*.7)),lerp(-760,-1240,Math.max(open,bal*.7))],wR:[lerp(430,760,Math.max(open,bal*.7)),lerp(-760,-1240,Math.max(open,bal*.7))],gL:'open',gR:'open',
      fR:[165+Math.max(0,r)*330-Math.max(0,-r)*60,-78-Math.abs(r)*330],fL:[-165-Math.max(0,l)*330+Math.max(0,-l)*60,-78-Math.abs(l)*330]});
    m.draw(p,t,{bare:[...(t>=K1?['R']:[]),...(t>=K2?['L']:[])]});m.at(0,gy,MZ,0,camera(t)[2]);
    for(const k of kicks){const a=(t-k.t0)/FLY;k.o.visible=a>=0;if(a<0)continue;const c=clamp(a);
      const y0=gy+k.fy,bounce=a>1&&a<1.35?Math.sin((a-1)/.35*Math.PI)*.12:0;
      k.o.position.set(lerp(k.fx,k.x,c),lerp(y0,k.land,c)+Math.sin(c*Math.PI)*1.5+bounce,lerp(MZ+.05,k.z,c));
      k.o.rotation.set(c<1?c*Math.PI*2:0,k.yaw*Math.PI/180+(1-c)*1.5,c<1?Math.sin(c*6)*.5:0)}}}
