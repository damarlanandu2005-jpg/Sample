/* SHOT 3 - office: Mani types, Vicky chats beside his desk. 5 s */
import {ease,clamp,lerp,tone,noise,step} from './od_common.js';
import {act} from './nandu/actions.js';
import {rest} from './nandu/rig.js';
import {office,actor,mani,cam,P,parts as PT,base} from './od_office.js';
export const size=[1080,1920],fps=24,seconds=5,parts=PT;
export const camera=t=>{const k=ease(t/5);return cam([lerp(-.5,-.2,k),lerp(.26,.18,k),1.6],[2,lerp(.2,.16,k),1.05],64)};
export const lens=()=>({focus:2.4,amount:.18});export const mood=base.mood,shadowAt=base.shadowAt;export function caption(){}export function post(){}
export async function build(LIB,S){const O=await office(LIB,S),me=mani(O,3),pal=actor(O,'vicky','white_shirt',1.72);
  return t=>{const eye=camera(t),look=t>1.6&&t<3.8;const j=Math.sin(t*17),talk=act('talk',t);
    me(rest({dy:150,face:look?'smile':'neutral',yaw:look?.25:0,tilt:look?.06:0,px:look?1:0,py:look?0:1,nod:look?0:18,fL:[-230,-78],fR:[230,-78],wL:[-190,-850+(look?0:Math.max(0,j)*30)],wR:[150,-850+(look?0:Math.max(0,-j)*30)],gL:'open',gR:'open',blink:(t%2.7)<.12?1:0}),t,eye);
    pal.set({...talk,yaw:-.45,face:t>3.8?'laugh':talk.face},t,1.88,.76,eye)}}
export function sounds(A){noise(A,0,5,{f:300,v:.025,att:.4});for(const t0 of[.1,.25,.4,.62,.8,1.0,1.18,1.35,4.0,4.15,4.35,4.5,4.72])noise(A,t0,.035,{f:2600,v:.12,att:.003});for(const[t0,f]of[[1.7,330],[1.9,390],[2.12,350],[2.5,300],[2.75,360],[3.0,320]])tone(A,t0,f,f*.85,.15,.06,'triangle');step(A,.05,.1)}
