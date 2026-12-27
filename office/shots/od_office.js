/* Office set shared by od03, od04, od14, od15, od16 (built from ref4.js). Library assets for set and props; cast cards on top. */
import {card,COSTUME,ease,clamp,lerp} from './od_common.js';
import {EXPR} from './nandu/draw.js';
EXPR.yawn={eyes:'half',brow:-.8,up:10,mouth:'o'};
export const parts=['03_small_things','04_houses','05_city','07_nature'];
const Y=44*Math.PI/180,C=[-.2,1.5,2.3],F=[Math.sin(Y),-Math.cos(Y)],R=[Math.cos(Y),Math.sin(Y)];
export const P=(d,s,y)=>[C[0]+F[0]*d+R[0]*s,y,C[2]+F[1]*d+R[1]*s];
/* camera from [d,s,y] looking at [d,s,y] */
export const cam=(from,to,fov)=>[...P(...from),...P(...to),fov];
export async function office(LIB,S){const T=LIB.T,face=-Y*180/Math.PI;
  const room=LIB.make('Room - office',{width:6,depth:5,colour:'cream',style:'modern',lit:true,seed:11});LIB.place(room,S,0,0,0,0);
  const put=(name,p,deg=0,sc=1,o={},v)=>{const a=LIB.make(name,o,v);LIB.place(a,S,p[0],p[1],p[2],deg,sc);return a};
  const sea=put('Beach',[56,-.3,-30],90,1,{width:60,sand:6,boats:0,trees:false,umbrella:false});sea.group.scale.set(5,.8,5);
  sea.group.traverse(o=>{const m=o.material;if(m?.customProgramCacheKey?.()==='wat'){m.envMapIntensity=.08;m.roughness=.6;m.color.set('#1467a8')}});put('Green hill',[105,-6,-100],0,1,{height:26});put('Kailasagiri Shiva-Parvati statue',[105,21,-100],-60,1);
  const desk=put('Dining table',P(1.34,0,0),face,1);
  {const keep=desk.group.rotation.y,pos=desk.group.position.clone();desk.group.rotation.y=0;desk.group.position.set(0,0,0);desk.group.updateMatrixWorld(true);
    desk.group.traverse(o=>{if(!o.isMesh)return;const b=new T.Box3().setFromObject(o);if(b.min.y>.765||(Math.abs((b.min.x+b.max.x)/2)>.7&&b.max.z<.16&&b.min.z>-.16))o.visible=false});
    desk.group.rotation.y=keep;desk.group.position.copy(pos)}
  const top=.772;
  put('Desktop computer',P(1.22,-.45,top),face+180+18,.7);
  put('Stack of books',P(1.27,.5,top),face+14,1.25,{},{variant:4});
  put('Notebook and pen',P(1.02,.06,top),face-20,.9,{},{variant:2});
  put('Pot - terracotta with plant',P(1.03,-.17,top),face,.17);
  const fan=put('Ceiling fan',P(3.1,-.05,2.3),20,1.05);
  put('Office chair',P(2.12,0,0),face,1).group.scale.set(1.45,1.27,1.25);
  put('Office chair',P(4.25,-.74,0),face+180,1);
  const extra=card(T,S,'satish','white_shirt',1.65,{px:512});extra.draw((await import('./nandu/rig.js')).rest({back:true,dy:150}),0);{const p=P(4.18,-.74,0);extra.at(...p,C[0],C[2])}
  return{T,S,put}}
/* a cast card placed at (d,s) that follows the camera. k<1 pulls it toward the lens without changing its place on screen (hand resting on the desk). */
export function actor(O,who,outfit,h,{px=1024}={}){const c=card(O.T,O.S,who,outfit,h,{px});
  return{c,set(pose,t,d,s,eye,{k=1,y=0,over}={}){c.draw(pose,t,over);const p=P(d,s,y);c.at(p[0],p[1],p[2],eye[0],eye[2]);const m=c.mesh;m.scale.setScalar(k);if(k!==1)m.position.set(eye[0]+(m.position.x-eye[0])*k,eye[1]+(m.position.y-eye[1])*k,eye[2]+(m.position.z-eye[2])*k)},hide(){c.mesh.visible=false},show(){c.mesh.visible=true}}}
/* Mani in his chair: body card behind the desk plus, when rest=true, the right arm pulled forward to lie on the desk */
export function mani(O,shot){const body=actor(O,'mani',COSTUME[shot],1.9,{px:2048}),arm=actor(O,'mani',COSTUME[shot],1.9,{px:1024});
  return(pose,t,eye,{onDesk=true,y=0,s=0,over}={})=>{if(onDesk){body.set({...pose,skipArm:'R'},t,1.9,s,eye,{y,over});arm.show();arm.set({...pose,onlyArm:'R'},t,1.9,s,eye,{k:.68,y})}else{arm.hide();body.set(pose,t,1.9,s,eye,{y,over})}}}
/* little drawn extras in pose units */
export const drops=(g,x,y,n,t)=>{g.fillStyle='#8fd3f4';g.strokeStyle='#14101a';g.lineWidth=12;for(let i=0;i<n;i++){const k=(t*1.3+i*.37)%1,px=x+(i%2?1:-1)*(440+i*25),py=y-250+i*90+k*180;g.beginPath();g.moveTo(px,py-70);g.quadraticCurveTo(px+55,py+10,px,py+35);g.quadraticCurveTo(px-55,py+10,px,py-70);g.fill();g.stroke()}};
export const base={caption(){},post(){},lens:()=>({focus:2,amount:.22}),mood:()=>[.3,0],shadowAt:()=>({at:[1,0,.5],half:6})};
