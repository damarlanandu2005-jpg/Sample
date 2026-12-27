/* temple set shared by od09/od10 (same set as ref10) + the harathi plate and small comic effects */
export const Y=.75;
export async function temple(LIB,S,{prints=true}={}){const T=LIB.T;
  const put=(name,x,y,z,deg=0,sc=1,o={})=>{const a=LIB.make(name,o);LIB.place(a,S,x,y,z,deg);a.group.scale.setScalar(sc);return a};
  put('Temple',0,0,0);
  /* find the sanctum wall, then stand the kit arch just in front of it */
  S.updateMatrixWorld(true);const ray=new T.Raycaster(new T.Vector3(.4,Y+1,2),new T.Vector3(0,0,-1)),hit=ray.intersectObject(S,true)[0],wz=hit?hit.point.z:-3.7;void('wall',wz.toFixed(2),[.4,1.2,2.5].map(x=>{ray.set(new T.Vector3(x,Y+1,2),new T.Vector3(0,0,-1));return ray.intersectObject(S,true)[0]?.point.z.toFixed(2)}).join(' '));
  {const a=put('Arches',0,Y,wz+.66,0,.9,{number:1,width:2.4,arch:'cusped',column:'stone'})}
  for(const x of[-2.05,2.05])put('Flower plants - tulsi and jasmine',x,Y,-3.25,0,.9);
  put('Gopuram',-7,0,-19,20,.62);
  for(const[x,z]of[[-15,-4],[-20,4],[16,-8]])put('Neem tree',x,0,z,x*9,.8);
  put('Pot - terracotta with plant',-1.08,Y,5.9,0,.6);
  put('Flower plants - marigold',.95,Y,5.9,20,.55);
  /* soft fill so the hall is not murky */
  for(const[x,z,i]of[[0,3,10],[0,-1.5,9],[0,6.8,7]]){const L=new T.PointLight('#ffd8a0',i,11,1.6);L.position.set(x,3.6,z);S.add(L)}
  const floor=(o,x,z,y=Y+.012)=>{o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;S.add(o);return o};
  /* wet footprints (not in the library): priest's side to the man's foot */
  const wm=new T.MeshStandardMaterial({color:'#5aa9d8',roughness:.05,metalness:.35,transparent:true,opacity:.7});
  if(prints)[[-1.3,4.15],[-1.0,3.92],[-.72,4.13],[-.42,3.9],[-.14,4.1],[.14,3.9]].forEach(([x,z])=>{const a=floor(new T.Mesh(new T.CircleGeometry(.075,24),wm),x,z);a.scale.set(1.5,.75,1);floor(new T.Mesh(new T.CircleGeometry(.035,16),wm),x+.15,z)});
}
const INK='#14101a';
const blob=(c,col,f,lw=10)=>{c.beginPath();f(c);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=lw;c.strokeStyle=INK;c.stroke()};
/* harathi plate held on the hand at [x,y]; flame only while lit (the kit prop cannot be put out, so it is drawn here) */
export function plate(c,[x,y],t,lit,smoke=0){c.save();c.translate(x,y-45);c.scale(1.3,1.3);c.lineJoin='round';
  blob(c,'#e3b23c',k=>k.ellipse(0,-20,190,62,0,0,7));blob(c,'#c8771e',k=>k.ellipse(0,-55,62,34,0,0,7),11);
  if(lit){const f=Math.sin(t*19)*14;blob(c,'#ffb020',k=>{k.moveTo(f,-235);k.quadraticCurveTo(75,-105,0,-75);k.quadraticCurveTo(-75,-105,f,-235)});c.fillStyle='#fff3a0';c.beginPath();c.ellipse(0,-108,22,36,0,0,7);c.fill()}
  else{c.fillStyle=INK;c.fillRect(-7,-105,14,28)}
  if(smoke>0){c.lineCap='round';for(const[w,col]of[[30,'rgba(70,70,80,.75)'],[16,'rgba(225,225,232,.95)']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();const h=420*smoke;for(let i=0;i<=16;i++){const v=i/16,px=Math.sin(v*7-t*6)*55*v,py=-105-v*h;i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke()}}
  c.restore()}
export function marks(c,x,y,dir,k=1){c.save();c.lineCap='round';for(let i=0;i<3;i++){const a=-Math.PI/2+dir*(.25+i*.4);for(const[w,col]of[[58,INK],[34,'#ffd21e']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x+Math.cos(a)*120,y+Math.sin(a)*120);c.lineTo(x+Math.cos(a)*(120+150*k),y+Math.sin(a)*(120+150*k));c.stroke()}}c.restore()}
export const drop=(c,x,y,r,a=0)=>{c.save();c.translate(x,y);c.rotate(a);blob(c,'#7fd0ff',k=>{k.moveTo(0,-r*1.8);k.quadraticCurveTo(r*1.25,r*.25,0,r);k.quadraticCurveTo(-r*1.25,r*.25,0,-r*1.8)},r*.22);c.restore()};
/* a flat effect card in the world */
export function fx(T,S,w,h,px=512){const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);const g=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));S.add(m);
  return{mesh:m,draw(f){g.clearRect(0,0,c.width,c.height);f(g,c.width,c.height);tx.needsUpdate=true}}}
