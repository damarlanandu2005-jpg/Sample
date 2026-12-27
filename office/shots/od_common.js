/* Office Dream - shared helpers for od01..od16. Characters are redrawn every frame; speech is bubbles only; all sound is effects. */
import {drawMani,wear} from './nandu/index.js';
/* Mani's costume by shot: the single place to change it */
export const COSTUME={1:'navy_suit',2:'navy_suit',3:'navy_suit',4:'navy_suit',5:'mani_check',6:'mani_check',7:'mani_check',8:'mani_check',9:'festival_m',10:'festival_m',11:'night',12:'maroon_blazer',13:'wedding_m',14:'navy_suit',15:'navy_suit',16:'navy_suit'};
export const FPS=24,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},lerp=(a,b,k)=>a+(b-a)*k;
/* animated character card. h = height in metres; feet at (x,y,z). draw(pose,t,over) redraws it; turns to face (cx,cz). */
export function card(T,scene,who,outfit,h,{px=1024}={}){const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=16;
  const w=1024/.34*h/2400,m=new T.Mesh(new T.PlaneGeometry(w,w),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.3,side:2}));m.castShadow=true;m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tx,alphaTest:.5});scene.add(m);const sp=wear(who,outfit);
  return{mesh:m,w,draw(pose,t,over){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,px,px);g.scale(px/1024,px/1024);g.translate(512,984);g.scale(.34,.34);drawMani(g,sp,pose,t,{ground:false});if(over)over(g,pose);tx.needsUpdate=true},
    at(x,y,z,cx=0,cz=0){m.position.set(x,y+(512-40)/1024*w,z);m.rotation.y=Math.atan2(cx-x,cz-z)}}}
/* speech bubble, drawn on the finished frame. x,y = bubble centre, tx,ty = tail tip, all as fractions of the frame. */
export function bubble(o,W,H,text,x,y,tx,ty,k=1){if(k<=0)return;const s=ease(k*4),f=W*.062;o.save();o.translate(x*W,y*H);o.scale(s,s);o.font=`bold ${f}px "Noto Sans Telugu",sans-serif`;const lines=text.split('\n'),bw=Math.max(...lines.map(l=>o.measureText(l).width))+f*1.3,bh=lines.length*f*1.4+f*.8;
  o.fillStyle='#fff';o.strokeStyle='#14101a';o.lineWidth=W*.007;o.lineJoin='round';o.beginPath();o.roundRect(-bw/2,-bh/2,bw,bh,f*.7);o.stroke();o.fill();
  const dx=tx*W-x*W,dy=ty*H-y*H,by=dy>0?bh/2:-bh/2,bx=clamp(dx*.3,-bw*.3,bw*.3);o.beginPath();o.moveTo(bx-f*.45,by*.96);o.lineTo(dx,dy);o.lineTo(bx+f*.45,by*.96);o.stroke();o.fill();
  o.fillStyle='#14101a';o.textAlign='center';o.textBaseline='middle';lines.forEach((l,i)=>o.fillText(l,0,(i-(lines.length-1)/2)*f*1.4));o.restore()}
/* sound effects on an OfflineAudioContext A; times in seconds from the start of the shot */
export function tone(A,t,f0,f1,d,v=.2,type='sine'){const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(A.destination);o.start(t);o.stop(t+d+.02)}
export function noise(A,t,d,{f=1000,f1=f,q=.7,v=.2,type='bandpass',att=.05}={}){const n=Math.ceil(d*A.sampleRate),b=A.createBuffer(1,n,A.sampleRate),a=b.getChannelData(0);let s=12345;for(let i=0;i<n;i++)a[i]=((s=(s*16807)%2147483647)/2147483647)*2-1;const src=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain();src.buffer=b;fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(att,d/2));g.gain.exponentialRampToValueAtTime(.001,t+d);src.connect(fl).connect(g).connect(A.destination);src.start(t)}
export const horn=(A,t,v=.12)=>{tone(A,t,420,418,.22,v,'square');tone(A,t,525,522,.22,v*.7,'square')};
export const step=(A,t,v=.18)=>noise(A,t,.09,{f:500,f1:200,v,att:.005});
export const bell=(A,t,v=.2)=>{for(const[f,k]of[[880,1],[2350,.5],[3900,.25]])tone(A,t,f,f*.995,1.6,v*k)};
export const giggle=(A,t,base=620,v=.1)=>{for(let i=0;i<6;i++)tone(A,t+i*.13,base*(1+.08*(i%2)),base*.8,.09,v,'triangle')};
