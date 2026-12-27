/* SHOT 4 - yawns, eyes droop, dozes off. 5 s */
import {ease,clamp,lerp,tone,noise} from './od_common.js';
import {rest} from './nandu/rig.js';
import {office,mani,cam,parts as PT,base} from './od_office.js';
export const size=[1080,1920],fps=24,seconds=5,parts=PT;
export const camera=t=>{const k=ease(t/5);return cam([lerp(-.05,.34,k),.02,1.5],[3,0,lerp(1.08,.95,k)],lerp(58,53,k))};
export const lens=()=>({focus:1.8,amount:.3});export const mood=base.mood,shadowAt=base.shadowAt;export function post(){}
export async function build(LIB,S){const O=await office(LIB,S),me=mani(O,4);
  return t=>{const eye=camera(t),y=ease((t-.5)/.5)*(1-ease((t-2.6)/.5)),doze=ease((t-3.1)/1.3),bob=Math.sin((t-3.1)*3.4)*doze;
    const face=t<.6?'tired':t<2.75?'yawn':t<3.7?'tired':'sleep';
    me(rest({face,talk:t>=.6&&t<2.75?1.35*y:0,dy:150+doze*55+bob*8,nod:lerp(0,-14,y)+doze*105+bob*22,tilt:-.09*y+.2*doze,fL:[-230,-78],fR:[230,-78],
      wL:[lerp(-330,-215,y),lerp(-850,-1385,y)],bendL:-1,gL:y>.4?'fist':'open',wR:[150,-850],bendR:-1,gR:'open',blink:(t>.1&&t<.25)?1:0}),t,eye)}}
export function caption(o,W,H,t){const k=t-3.7;if(k<=0)return;o.save();o.fillStyle='#fff';o.strokeStyle='#14101a';o.lineWidth=W*.012;o.lineJoin='round';o.textAlign='center';for(let i=0;i<3;i++){const u=k*1.4-i*.35;if(u<=0)continue;o.font=`bold ${W*(.055+.022*i)}px sans-serif`;const x=W*(.68+.07*i)+Math.sin(u*4)*W*.012,y=H*(.4-.055*i)-u*H*.012;o.strokeText('Z',x,y);o.fillText('Z',x,y)}o.restore()}
export function sounds(A){noise(A,0,5,{f:300,v:.022,att:.4});tone(A,.7,260,430,.8,.1,'triangle');tone(A,1.5,430,170,1.1,.1,'triangle');noise(A,.7,1.9,{f:700,f1:350,v:.06,att:.6});for(const t0 of[3.6,4.45]){noise(A,t0,.55,{f:180,f1:320,v:.14,att:.3,q:3});tone(A,t0+.55,520,760,.25,.025)}}
