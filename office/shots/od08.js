/* SHOT 8 - he kneels, eyes shut, hands on his head; the wave looms. Cut before it lands. */
import {COSTUME} from './od_common.js';
import {PARTS,beach,storm,mani,rest,ease,lerp,clamp,rumble,surf} from './od_beach.js';
export const size=[1080,1920],fps=24,seconds=4,parts=PARTS;
const H=2.0,MZ=0;
export const camera=t=>{const k=ease(t/seconds),j=.006+.04*Math.pow(t/seconds,2.5);return[Math.sin(t*41)*j,3+Math.sin(t*53)*j,lerp(8.2,6.7,k),0,lerp(2.3,2.75,k),0,55]};
export const lens=t=>({focus:camera(t)[2]-MZ,amount:.03});export const mood=()=>[0,0];export const shadowAt=()=>({at:[0,0,0],half:14});
export function caption(){}export function post(){}
export function sounds(A){rumble(A,0,4,.75);surf(A,2,.08)}
export async function build(LIB,S){const B=beach(LIB,S,{trees:false,boat:false,hillX:44}),W=storm(LIB,S,[0,3,7.6]),gy=B.ground(0,MZ),m=mani(LIB.T,S,COSTUME[8],H,2048);
  [[0,-.34,1.55,-22],[1,.36,1.45,14]].forEach(([k,x,z,a])=>{const o=B.shoe(k);o.position.set(x,B.ground(x,z)+o.userData.half,z);o.rotation.y=a*Math.PI/180});
  /* kneeling legs: thighs to the knees on the sand, shins folded out to the sides */
  const legs=(g,sp)=>{g.save();g.lineCap=g.lineJoin='round';const limb=(x0,y0,x1,y1,w)=>{for(const[lw,col]of[[w+30,'#14101a'],[w,sp.outfit.leg]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}};
    const sh=g.createRadialGradient(0,0,20,0,0,620);sh.addColorStop(0,'rgba(40,20,30,.4)');sh.addColorStop(1,'rgba(40,20,30,0)');g.save();g.scale(1,.18);g.fillStyle=sh;g.beginPath();g.arc(0,0,620,0,7);g.fill();g.restore();
    for(const d of[-1,1]){limb(d*185,-95,d*455,-78,100);g.fillStyle='#cd8a6d';g.strokeStyle='#14101a';g.lineWidth=15;g.beginPath();g.ellipse(d*505,-66,80,52,d*.25,0,7);g.fill();g.stroke();limb(d*105,-330,d*190,-95,155)}g.restore()};
  return t=>{B.update(t);B.recede(15);W.dark(1);W.wave(lerp(16,21,ease(t/seconds)),lerp(-52,-40,Math.pow(t/seconds,1.6)),t*.6);
    const hunch=ease(t/1.4),sh=Math.sin(t*34)*(4+9*t/seconds);
    const p=rest({dy:130+40*hunch,face:'cry',nod:5+22*hunch,tilt:-.07+.008*Math.sin(t*23),dx:sh,fL:[-90,-330],fR:[90,-330],wL:[-420+25*hunch,-1575+45*hunch],wR:[420-25*hunch,-1575+45*hunch],bendL:-1,bendR:1,gL:'open',gR:'open'});
    /* the rig's own lower legs are hidden under the jacket; kneeling legs are painted first */
    m.draw(p,.4+t,{under:legs});m.at(0,gy,MZ)}}
