/* SHOT 15 - wakes with a jolt; Vicky warns him; the boss stands behind with folded arms. 8 s */
import {ease,clamp,lerp,tone,noise,bubble,step} from './od_common.js';
import {act} from './nandu/actions.js';
import {rest} from './nandu/rig.js';
import {office,actor,mani,cam,drops,parts as PT,base} from './od_office.js';
export const size=[1080,1920],fps=24,seconds=8,parts=PT;
/* close on the jolt, then cut to the wide with the boss, then a slow push toward him */
export const camera=t=>{if(t<1.9){const k=ease(t/1.9);return cam([lerp(.12,.22,k),.03,1.5],[3,0,1.05],54)}const k=ease((t-1.9)/6.1);return cam([lerp(-.55,-.3,k),lerp(-.08,-.14,k),1.62],[2.3,lerp(-.1,-.2,k),1.12],66)};
export const lens=t=>({focus:t<1.9?1.8:2.5,amount:.2});export const mood=base.mood,shadowAt=base.shadowAt;export function post(){}
export async function build(LIB,S){const O=await office(LIB,S),me=mani(O,15),pal=actor(O,'vicky','white_shirt',1.72),boss=actor(O,'rangarao',undefined,1.82);
  return t=>{const eye=camera(t),up=ease((t-.2)/.22),hop=t>.2&&t<.75?Math.sin((t-.2)/.55*Math.PI)*.07:0,see=t>4.2,sc=see?Math.sin(t*38)*7:0;
    const pose=t<.2?rest({face:'sleep',dy:205,nod:92,tilt:.2,wL:[-260,-850],wR:[150,-850],bendL:-1,bendR:-1,gL:'open',gR:'open'})
      :rest({face:see?'scared':'shock',dy:lerp(205,120,up),nod:lerp(92,see?16:0,up),tilt:see?-.07:0,dx:sc,yaw:see?-.3:0,px:see?-1:0,wL:t<2.6?[-520,-1230]:[-260,-860],wR:t<2.6?[520,-1230]:[170,-860],bendL:-1,bendR:t<2.6?1:-1,gL:'open',gR:'open'});
    pose.fL=[-230,-78];pose.fR=[230,-78];
    me(pose,t,eye,{onDesk:t>=2.6,y:hop,over:see?(g)=>drops(g,0,-1650,3,t):undefined});
    pal.set(rest({yaw:-.55,face:'scared',talk:t>2.2&&t<4.4?.2+.7*Math.abs(Math.sin(t*10)):0,wL:[-300,-1100],wR:t>2.4?[640,-1190]:[360,-830],bendL:1,gL:'open',gR:t>2.4?'point':'rest',px:-.6}),t,2.0,.7,eye);
    const stomp=t>5&&t<6.2?Math.abs(Math.sin(t*9))*60:0;
    boss.set({...act('folded',t),face:'angry',tilt:.02,fR:[150,-78-stomp],yaw:.25,px:.7,dy:t>6.4?Math.sin(t*30)*5:0},t,2.5,-.77,eye);if(t<1.9)boss.hide();else boss.show()}}
export function caption(o,W,H,t){if(t>2.3&&t<5.6)bubble(o,W,H,'బాస్ కోపంగా\nఉన్నాడు!',.66,.18,.76,.32,(t-2.3)*1.4);
  if(t>5.6){const x=W*.2,y=H*.27,r=W*.04*(1+.15*Math.sin(t*14));o.save();o.translate(x,y);o.strokeStyle='#e22';o.lineWidth=W*.012;o.lineCap='round';for(let i=0;i<4;i++){o.rotate(Math.PI/2);o.beginPath();o.moveTo(r*.3,r);o.quadraticCurveTo(r*.3,r*.3,r,r*.3);o.stroke()}o.restore()}}
export function sounds(A){noise(A,0,8,{f:300,v:.022,att:.3});tone(A,.2,240,900,.28,.22,'triangle');noise(A,.25,.25,{f:1500,f1:600,v:.2,att:.005});noise(A,.72,.18,{f:250,f1:90,v:.3,att:.005});tone(A,1.9,90,55,.9,.35);for(const x of[2.4,2.65,3.0,3.25,3.7,4.0])tone(A,x,380,310,.14,.07,'triangle');tone(A,4.3,700,500,.5,.07,'sine');for(const x of[5.05,5.4,5.75,6.1])step(A,x,.35);noise(A,6.4,1.3,{f:140,f1:90,v:.3,att:.3,q:2});tone(A,6.4,110,70,1.2,.12,'sawtooth')}
