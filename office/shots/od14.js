/* SHOT 14 - back in the office: Vicky shakes the sleeping Mani. 4 s */
import {ease,clamp,lerp,tone,noise,bubble} from './od_common.js';
import {rest} from './nandu/rig.js';
import {office,actor,mani,cam,parts as PT,base} from './od_office.js';
export const size=[1080,1920],fps=24,seconds=4,parts=PT;
export const camera=t=>{const k=ease(t/4),sh=t>.6?Math.sin(t*19)*.004:0;return cam([lerp(.08,.2,k),.26+sh,1.55],[2,.24+sh,.98],60)};
export const lens=()=>({focus:2,amount:.24});export const mood=base.mood,shadowAt=base.shadowAt;export function post(){}
const shake=t=>t<.6?0:Math.sin(t*19)*(1-ease((t-3.4)/.5));
export async function build(LIB,S){const O=await office(LIB,S),me=mani(O,14),pal=actor(O,'vicky','white_shirt',1.72),reach=actor(O,'vicky','white_shirt',1.72);
  return t=>{const eye=camera(t),q=shake(t),go=ease(t/.6),open=t>3.45;
    me(rest({face:open?'tired':'sleep',dy:205+q*10,nod:92+q*16,tilt:.2+q*.07,dx:q*35,fL:[-230,-78],fR:[230,-78],wL:[-260,-850],wR:[150,-850],bendL:-1,bendR:-1,gL:'open',gR:'open'}),t,eye);
    const vp=rest({yaw:-.6,lean:-.1*go,face:t<.6?'think':'shout',talk:t>.7&&t<3?.3+.6*Math.abs(Math.sin(t*9)):0,wL:[lerp(-432,-700,go)+q*80,lerp(-740,-1130,go)+q*30],gL:go>.5?'open':'rest',wR:[360,-830],tilt:-.08*go,px:-1,py:.6});pal.set({...vp,skipArm:'L'},t,1.84,lerp(.8,.6,go),eye);reach.set({...vp,onlyArm:'L'},t,1.84,lerp(.8,.6,go),eye,{k:.84})}}
export function caption(o,W,H,t){if(t>.8&&t<3.8)bubble(o,W,H,'లేరా! లే!',.68,.19,.76,.34,(t-.8)*1.4)}
export function sounds(A){noise(A,0,4,{f:300,v:.022,att:.3});noise(A,.05,.5,{f:180,f1:320,v:.12,att:.3,q:3});for(let x=.65;x<3.4;x+=.165)noise(A,x,.11,{f:900,f1:450,v:.14,att:.01});for(let x=.8;x<3;x+=.66){tone(A,x,360,300,.16,.14,'square');tone(A,x+.25,400,280,.22,.14,'square')}tone(A,3.45,200,320,.3,.08,'triangle')}
