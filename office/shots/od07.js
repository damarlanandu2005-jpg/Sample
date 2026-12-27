/* SHOT 7 - the sea pulls back, the sky darkens, the wave rises. Mani stands barefoot and stares. */
import {COSTUME,noise} from './od_common.js';
import {PARTS,beach,storm,mani,rest,ease,lerp,clamp,surf,rumble} from './od_beach.js';
export const size=[1080,1920],fps=24,seconds=4,parts=PARTS;
const MZ=1.2,MX=.5,H=2.1;
export const camera=t=>{const k=ease(t/seconds),j=Math.max(0,t-2.2)*.014;return[Math.sin(t*37)*j,3.6+Math.sin(t*47)*j,lerp(9.6,10.4,k),0,lerp(1.2,4.2,ease((t-1)/2.8)),-10,57]};
export const lens=t=>({focus:camera(t)[2]-MZ,amount:.025});export const mood=t=>[.25*(1-ease(t/3)),0];export const shadowAt=()=>({at:[0,0,0],half:14});
export function caption(){}export function post(){}
export function sounds(A){surf(A,1.2,.14);noise(A,.4,2.0,{f:2600,f1:180,q:.6,v:.22,att:.7});rumble(A,1.3,2.7,.55)}
export async function build(LIB,S){const B=beach(LIB,S,{boat:true}),W=storm(LIB,S,camera(0).slice(0,3)),gy=B.ground(MX,MZ),m=mani(LIB.T,S,COSTUME[7],H,2048);
  [[0,1.9,1.9,40],[1,2.5,1.4,-25]].forEach(([k,x,z,a])=>{const o=B.shoe(k);o.position.set(x,B.ground(x,z)+o.userData.half,z);o.rotation.y=a*Math.PI/180});
  return t=>{B.update(t);const r=ease((t-.25)/2.1)*15;B.recede(r);
    const rise=ease((t-1.1)/2.6);W.wave(lerp(.3,18,rise),-45,t*.55);W.dark(ease((t-.5)/2.2));
    const sh=ease((t-1.75)/.3),step=ease((t-2.9)/.5);
    const p=rest({back:true,face:'neutral',dy:-40*Math.sin(Math.PI*clamp((t-1.75)/.4)),tilt:.12*ease((t-.7)/.4)*(1-sh)-.02*sh,
      wL:[lerp(-430,-820,sh),lerp(-760,-1300,sh)],wR:[lerp(430,820,sh),lerp(-760,-1300,sh)],gL:sh>.5?'open':'rest',gR:sh>.5?'open':'rest',
      fL:[-165-70*sh,-78],fR:[165+70*sh,-78]});
    m.draw(p,t,{bare:['L','R']});m.at(MX,gy,MZ+step*.35,camera(t)[0],camera(t)[2])}}
