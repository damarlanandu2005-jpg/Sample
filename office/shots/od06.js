/* SHOT 6 - top view: Mani lies on the sand, hands behind his head, barefoot. The foam washes in above him. */
import {COSTUME} from './od_common.js';
import {PARTS,beach,mani,rest,ease,lerp,surf,gull} from './od_beach.js';
export const size=[1080,1920],fps=24,seconds=5,parts=PARTS;
const Z=-3.9,H=2.7;
export const camera=t=>{const k=ease(t/seconds);return[0,lerp(9.6,8.2,k),Z+1.5,0,0,Z-.35,55]};
export const lens=t=>({focus:camera(t)[1],amount:.015});export const mood=()=>[.35,0];export const shadowAt=()=>({at:[0,0,Z],half:9});
export function caption(){}export function post(){}
export function sounds(A){surf(A,5,.2);gull(A,1.2,.035);gull(A,3.6,.025)}
export async function build(LIB,S){const T=LIB.T,B=beach(LIB,S,{trees:false,coast:false,boat:false}),gy=B.ground(0,Z),m=mani(T,S,COSTUME[6],H,2048);
  /* soft shadow under him, since a flat card casts none */
  const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),g=q.createRadialGradient(128,128,10,128,128,126);g.addColorStop(0,'rgba(70,40,20,.5)');g.addColorStop(.7,'rgba(70,40,20,.28)');g.addColorStop(1,'rgba(70,40,20,0)');q.fillStyle=g;q.fillRect(0,0,256,256);
  const sh=new T.Mesh(new T.PlaneGeometry(2.3,H*1.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(.08,gy+.04,Z+.05);S.add(sh);
  m.mesh.castShadow=false;m.mesh.rotation.set(-Math.PI/2,0,0);m.mesh.position.set(0,gy+.09,Z-((512-40)/1024*m.w-H/2)-.0);
  /* kicked-off shoes beside him */
  [[0,1.45,1.0,40],[1,1.85,.55,-15]].forEach(([k,x,dz,a])=>{const o=B.shoe(k);o.position.set(x,B.ground(x,Z+dz)+o.userData.half,Z+dz);o.rotation.y=a*Math.PI/180});
  S.updateMatrixWorld(true);
  B.water.position.y=-.085; /* keeps the sheet's straight near edge under the sand in the top view */
  return t=>{B.update(t);B.recede(.9-.9*Math.sin(t*1.25));
    const br=Math.sin(t*2.1),p=rest({face:t>.8&&t<4.2?'sleep':'happy',yaw:0,dy:br*5,tilt:.06+.015*br,
      wL:[-370,-1660],wR:[370,-1660],bendL:-1,bendR:1,gL:'open',gR:'open',
      fL:[-270,-95],fR:[230,-95-ease((t-2.6)/.5)*(1-ease((t-3.6)/.5))*110]});
    m.draw(p,t,{bare:['L','R']})}}
