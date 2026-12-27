/* SHOT 16 - nervous giggle; Vicky giggles too. 5 s */
import {ease,clamp,lerp,noise,giggle,bubble} from './od_common.js';
import {rest} from './nandu/rig.js';
import {office,actor,mani,cam,drops,parts as PT,base} from './od_office.js';
export const size=[1080,1920],fps=24,seconds=5,parts=PT;
export const camera=t=>{const k=ease((t-.5)/4);return cam([lerp(0,.3,k),lerp(.34,.26,k),1.52],[2,lerp(.32,.24,k),1.03],lerp(63,60,k))};
export const lens=()=>({focus:1.95,amount:.26});export const mood=base.mood,shadowAt=base.shadowAt;export function post(){}
export async function build(LIB,S){const O=await office(LIB,S),me=mani(O,16),pal=actor(O,'vicky','white_shirt',1.72);
  return t=>{const eye=camera(t),h=Math.abs(Math.sin(t*9)),on=t>.8?1:0,g2=t>2?Math.abs(Math.sin(t*10+1)):0;
    me(rest({face:t<.8?'scared':'grin',talk:on*h*.2,dy:150-on*h*18,tilt:on*Math.sin(t*4.5)*.07,px:t<.8?-1:0,fL:[-230,-78],fR:[230,-78],wL:on?[-190,-1330-h*25]:[-260,-860],bendL:-1,gL:on?'open':'fist',wR:[150,-850],bendR:-1,gR:'open',blink:(t%2.3)<.12?1:0}),t,eye,{over:(g)=>drops(g,0,-1650,2,t)});
    pal.set(rest({yaw:-.4,face:t>2?'laugh':'smile',dy:-g2*26,tilt:t>2?-.08+Math.sin(t*5)*.04:0,wL:t>2?[-120,-1330+g2*20]:[-432,-740],bendL:1,gL:t>2?'fist':'rest',px:-.8,frontArms:t>2}),t,2.0,.66,eye)}}
export function caption(){}
export function sounds(A){noise(A,0,5,{f:300,v:.022,att:.3});giggle(A,.9,540,.13);giggle(A,2.1,720,.1);giggle(A,2.7,560,.11);giggle(A,3.6,760,.1);giggle(A,3.9,580,.1)}
