/* built from Ricks_effects_files (unchanged) - tuning happens in jam.js */
export default function(K){const T=K.T;
/* RICKS FX v1 - common rule for every effect (uses K = the Ricks style kit).
   fx('Name','Category', opts => ({
       group,                      // T.Group, effect origin = (0,0,0) on the ground / on the object; caller moves it
       duration, loop,             // seconds; loop=true for continuous effects (rain, fire)
       update(t),                  // PURE function of t: any t, any order gives the same picture (video needs this). No state, no Math.random
       overlay?(g,w,h,t),          // 2D screen drawing on a canvas context (speed lines, words, fades). Canvas is already clear
       camera?(cam,t),             // offset the camera AFTER the director placed it (shake, zoom punch)
       sound?(ac,out,t0)           // optional WebAudio synthesis starting at time t0, works in OfflineAudioContext
   }), defaults)
   opts (all optional): {scale:1, strength:1, color, seed:1, text}. K.makeFx(name,opts) builds one. */
const FX=[];
const fx=(name,category,make,defaults={})=>FX.push({name,category,make,defaults});
const makeFx=(name,opts={})=>{const f=FX.find(x=>x.name===name);if(!f)throw new Error('no effect '+name);return f.make({scale:1,strength:1,seed:1,...f.defaults,...opts})};
/* pure helpers */
const hash=(i,k=0,seed=1)=>{const x=Math.sin(i*127.1+k*311.7+seed*74.7)*43758.5453;return x-Math.floor(x)};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k;
const pop=x=>{x=clamp(x);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)}; /* overshoot 0..1 */
const dot=(inner,outer,hard=.5)=>K.tex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,62);r.addColorStop(0,inner);r.addColorStop(hard,inner);r.addColorStop(1,outer);g.fillStyle=r;g.fillRect(0,0,128,128)});
const cloudTex=()=>K.tex(256,256,g=>{for(const[x,y,r]of[[128,140,80],[78,148,52],[180,144,56],[118,92,58],[164,104,46]]){const k=g.createRadialGradient(x-r*.25,y-r*.3,r*.1,x,y,r);k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(.7,'rgba(228,228,236,.8)');k.addColorStop(1,'rgba(220,220,230,0)');g.fillStyle=k;g.fillRect(0,0,256,256)}});
/* n camera-facing sprites; set(i,x,y,z,size,alpha,rotation) inside update */
function sprites(parent,n,map,{color='#ffffff',add=false,toneMapped=true}={}){const list=[];for(let i=0;i<n;i++){const s=new K.T.Sprite(new K.T.SpriteMaterial({map,color,transparent:true,depthWrite:false,toneMapped,blending:add?K.T.AdditiveBlending:K.T.NormalBlending}));parent.add(s);list.push(s)}
  return{list,set(i,x,y,z,size,alpha=1,rot=0){const s=list[i];s.visible=alpha>.004&&size>0;s.position.set(x,y,z);s.scale.set(size,size,1);s.material.opacity=clamp(alpha);s.material.rotation=rot}}}
/* sound helpers */
const noiseBuf=(ac,d,seed=1)=>{const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate),a=b.getChannelData(0);let s=seed*9301+49297;for(let i=0;i<a.length;i++){s=(s*16807)%2147483647;a[i]=s/1073741823-1}return b};
function hiss(ac,out,t0,d,{type='lowpass',freq=1000,q=.7,gain=.4,attack=.01,release=d*.6,seed=1}={}){const n=ac.createBufferSource();n.buffer=noiseBuf(ac,d,seed);const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=ac.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(gain,t0+attack);g.gain.setValueAtTime(gain,t0+Math.max(attack,d-release));g.gain.linearRampToValueAtTime(0,t0+d);n.connect(f).connect(g).connect(out);n.start(t0)}
function tone(ac,out,t0,d,f0,f1=f0,{type='sine',gain=.3}={}){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+d);const g=ac.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(gain,t0+.008);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g).connect(out);o.start(t0);o.stop(t0+d+.02)}
{
/* shared helpers for the impact + motion set (on K._c) */
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
/* closed-form ballistic with floor bounces. tau>=0. h = start height above floor.
   returns y (above floor), s = effective horizontal seconds, land = time of first hit, rest = settled time */
function flight(tau,h,vy,{g=9.8,rest=.35,fric=.55}={}){
  if(tau<=0)return{y:h,s:0,land:(vy+Math.sqrt(vy*vy+2*g*h))/g,n:0};
  let d=(vy+Math.sqrt(vy*vy+2*g*h))/g;const land=d;
  if(tau<d)return{y:h+vy*tau-g*tau*tau/2,s:tau,land,n:0};
  let t=tau-d,s=d,v=Math.sqrt(vy*vy+2*g*h),k=1;
  for(let i=1;i<6;i++){v*=rest;k*=fric;if(v<.35)break;d=2*v/g;if(t<d)return{y:v*t-g*t*t/2,s:s+t*k,land,n:i};t-=d;s+=d*k}
  const tail=.18;return{y:0,s:s+k*tail*(1-Math.exp(-t/tail)),land,n:9};
}
/* cartoon puff: clustered balls, warm lit top, blue-violet belly */
const puffTex=(lit='#fff3dc',mid='#e8c9a4',shade='#a88c9e')=>K.tex(256,256,g=>{
  const B=[[128,142,74],[70,158,48],[188,154,52],[112,98,54],[168,100,44],[130,174,56]];
  g.fillStyle=shade;for(const[x,y,r]of B){g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  g.globalCompositeOperation='source-atop';
  const soft=(x,y,r,c,a=1)=>{const k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,c);k.addColorStop(.55,c);k.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1};
  soft(112,108,128,mid);for(const[x,y,r]of B)soft(x-r*.22,y-r*.36,r*.72,lit,.75);});
const puffs=(parent,n,cols,color)=>sprites(parent,n,puffTex(...(cols||[])),{toneMapped:false,color:color||'#ffffff'});
/* instanced chunks; hide with scale 0 */
function chunks(parent,n,geo,mat,colors,seed=1){const m=new T.InstancedMesh(geo,mat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;parent.add(m);
  const M=new T.Matrix4(),q=new T.Quaternion(),s=V(),p=V(),c=new T.Color();
  if(colors)for(let i=0;i<n;i++)m.setColorAt(i,c.set(colors[Math.floor(hash(i,91,seed)*colors.length)]));
  return{mesh:m,set(i,x,y,z,quat,sx,sy=sx,sz=sx){M.compose(p.set(x,y,z),quat||q,s.set(sx,sy,sz));m.setMatrixAt(i,M);m.instanceMatrix.needsUpdate=true}}}
/* a rigid piece that sits, breaks loose at t0, tumbles, bounces and ends flat.
   p0 Vector3, q0 Quaternion, v [x,y,z], axis Vector3, w rad/s, qEnd Quaternion, floor = centre height at rest */
const _qa=new T.Quaternion();
function piece(t,{p0,q0,v,axis,w,qEnd,floor,t0,rest=.3},outQ){
  const tau=t-t0;if(tau<=0){outQ.copy(q0);return p0}
  const f=flight(tau,Math.max(0,p0.y-floor),v[1],{rest});
  outQ.copy(q0).premultiply(_qa.setFromAxisAngle(axis,w*f.s));
  const k=ease((tau-f.land*.8)/(f.land*.2+.35));if(k>0)outQ.slerp(qEnd,k);
  return V(p0.x+v[0]*f.s,floor+f.y,p0.z+v[2]*f.s);
}
const flatQ=(yaw,flip=0)=>new T.Quaternion().setFromEuler(new T.Euler(flip,yaw,0,'YXZ'));
const kick=(cam,t,t0,amp=.12,d=.45)=>{const a=t-t0;if(a<0||a>d)return;const k=amp*Math.pow(1-a/d,2);cam.position.x+=Math.sin(a*71)*k;cam.position.y+=Math.sin(a*97+1.3)*k*.8};
const thud=(ac,out,t0,g=.5,f=130)=>{tone(ac,out,t0,.28,f,38,{gain:g});hiss(ac,out,t0,.18,{freq:700,gain:g*.5,attack:.003,release:.15})};
const click=(ac,out,t0,f,g=.12,d=.07)=>tone(ac,out,t0,d,f,f*.8,{type:'triangle',gain:g});
/* flat ground strip builder: pts [[x,z,width]] -> quads in order (use setDrawRange to reveal) */
function strip(parts,y=.012){const a=[];for(let i=0;i<parts.length;i++){const[x0,z0,w0,x1,z1,w1]=parts[i];const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;
  const A=[x0+nx*w0/2,y,z0+nz*w0/2],B=[x0-nx*w0/2,y,z0-nz*w0/2],C=[x1+nx*w1/2,y,z1+nz*w1/2],D=[x1-nx*w1/2,y,z1-nz*w1/2];a.push(...A,...C,...B,...B,...C,...D)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();return g}
const decal=(parent,geo,color,opacity=1)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.frustumCulled=false;parent.add(m);return m};
const group=o=>{const g=new T.Group();g.scale.setScalar(o.scale);return g};
K._c={V,flight,puffTex,puffs,chunks,piece,flatQ,kick,thud,click,strip,decal,group};

}
{
const {V,flight,puffs,chunks,kick,thud,group,strip,decal}=K._c;

fx('Landing dust puff','Impact',o=>{const g=group(o),S=o.strength,n=18,P=puffs(g,n+8,null,o.color),
  C=chunks(g,14,new T.DodecahedronGeometry(.06),K.mat.matte('#8a6a58'));
  const ring=decal(g,new T.RingGeometry(.72,1,48),'#fff1d8');ring.rotation.x=-Math.PI/2;ring.position.y=.02;
  return{group:g,duration:1.3,update(t){const q=clamp(t/1.2),out=1-Math.pow(1-clamp(t/.9),3);
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+hash(i,1,o.seed)*.3,r=.25+out*(1.1+hash(i,2,o.seed)*.6)*S,s=(.45+hash(i,3,o.seed)*.4)*S*pop(t/.18)*(1+q*.35);
      P.set(i,Math.cos(a)*r,s*.34+out*.18*hash(i,4,o.seed),Math.sin(a)*r*.75,s,1-ease((t-.45-hash(i,5,o.seed)*.2)/.6))}
    for(let i=0;i<8;i++){const a=hash(i,6,o.seed)*7,r=out*.5,s=(.7+hash(i,7,o.seed)*.4)*S*pop(t/.22);P.set(n+i,Math.cos(a)*r,s*.3+out*(.2+hash(i,8,o.seed)*.55),Math.sin(a)*r*.6,s*(1-q*.3),.95*(1-ease((t-.25)/.55)))}
    for(let i=0;i<14;i++){const a=hash(i,9,o.seed)*7,sp=(1.2+hash(i,10,o.seed)*1.8)*S,f=flight(t,0,2+hash(i,11,o.seed)*2.2);C.set(i,Math.cos(a)*sp*f.s,f.y+.03,Math.sin(a)*sp*f.s*.7,null,1-ease((t-.9)/.35))}
    ring.scale.setScalar(.2+out*2.3*S);ring.material.opacity=.8*(1-clamp(t/.5));
  },camera(c,t){kick(c,t,0,.09*S,.35)},
  sound(ac,out,t0){thud(ac,out,t0,.55,110);hiss(ac,out,t0,.8,{freq:900,gain:.22,attack:.03,release:.7,seed:o.seed})}}});

fx('Running dust trail','Motion',o=>{const g=group(o),n=22,period=.066,life=n*period,P=puffs(g,n,null,o.color),
  C=chunks(g,10,new T.DodecahedronGeometry(.045),K.mat.matte('#8a6a58'));const sp=o.speed;
  return{group:g,duration:life*2,loop:true,update(t){
    for(let i=0;i<n;i++){const age=((t-i*period)%life+life)%life,id=Math.floor((t-age)/period+.5),a=age/life,s=(.36+a*.85+hash(id,1,o.seed)*.25)*o.strength*pop(age/.1);
      P.set(i,-.1-age*sp,s*.34+a*.3*hash(id,2,o.seed),(hash(id,3,o.seed)-.5)*(.15+a*.7),s,(1-ease((a-.4)/.6))*.95,hash(id,4,o.seed)*.6-.3)}
    for(let i=0;i<10;i++){const L=.6,age=((t-i*.06)%L+L)%L,id=Math.floor((t-age)/.06+.5),f=flight(age,0,1.4+hash(id,5,o.seed)*1.6);
      C.set(i,-f.s*(sp*.5+hash(id,6,o.seed)*1.5),f.y+.03,(hash(id,7,o.seed)-.5)*.9*f.s*2,null,1-age/L)}
  },sound(ac,out,t0){for(let i=0;i<7;i++){thud(ac,out,t0+i*.2,.2,150);hiss(ac,out,t0+i*.2,.14,{type:'bandpass',freq:1400,gain:.3,seed:i+1})}}}},{speed:2.8});

fx('Tyre skid smoke','Motion',o=>{const g=group(o),L=o.length,D=.9,N=60,track=.55;
  /* car travels +x and stops at the origin */
  const X=k=>-L+L*(1-(1-k)*(1-k)),Z=(x)=>Math.sin((x+L)*1.1)*.16*(-x/L);
  const marks=[-1,1].map(side=>{const a=[];for(let i=0;i<N;i++){const x0=-L+L*i/N,x1=-L+L*(i+1)/N,w=i<4?.05+i*.04:.21;a.push([x0,Z(x0)+side*track,w,x1,Z(x1)+side*track,w])}
    const tread=[];for(const off of[-.062,0,.062])for(const p of a)tread.push([p[0],p[1]+off,p[2]*.24,p[3],p[4]+off,p[5]*.24]);
    return[decal(g,strip(a,.011),'#231d26',.6),decal(g,strip(a,.013),'#0d0a10',0),...[-.062,0,.062].map((off,j)=>decal(g,strip(a.map(p=>[p[0],p[1]+off,p[2]*.22,p[3],p[4]+off,p[5]*.22]),.015),'#0d0a10',.75))]}).flat();
  const n=36,P=puffs(g,n,['#ffffff','#dfdbe6','#9a93ad'],o.color);
  return{group:g,duration:2.2,update(t){const k=clamp(t/D),frac=1-(1-k)*(1-k);for(const m of marks)m.geometry.setDrawRange(0,Math.floor(frac*N)*6);
    for(let i=0;i<n;i++){const born=i/n*D,age=t-born,x=X(born/D),side=i%2?1:-1,a=age/1.1,s=(.24+a*.72+hash(i,1,o.seed)*.2)*o.strength;
      if(age<0){P.set(i,0,0,0,0,0);continue}
      P.set(i,x-.15-a*.25+(hash(i,2,o.seed)-.5)*.3,s*.3+a*.55,Z(x)+side*(track+a*.3),s,.72*(1-ease((age-.3)/.75))*clamp(age/.05),hash(i,3,o.seed)-.5)}
  },camera(c,t){if(t<D)kick(c,t%.15,0,.025*o.strength,.15)},
  sound(ac,out,t0){tone(ac,out,t0,D,1500,900,{type:'sawtooth',gain:.09});tone(ac,out,t0,D,1580,940,{type:'square',gain:.05});hiss(ac,out,t0,D+.3,{type:'bandpass',freq:1900,q:3,gain:.45,attack:.04,release:.35,seed:o.seed})}}},{length:3.4});

}
{
const {V,flight,puffs,chunks,kick,thud,click,group,strip,decal}=K._c;

const burstTex=(fill,edge,pts,inner,seed,line=12)=>K.tex(512,512,g=>{g.translate(256,256);g.lineJoin='round';
  const path=k=>{g.beginPath();for(let i=0;i<pts*2;i++){const a=i/(pts*2)*Math.PI*2,r=(i%2?inner:1)*(i%2?1:.82+hash(i,1,seed)*.18)*236*k;g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}g.closePath()};
  path(1);g.fillStyle=fill;g.fill();if(line){g.strokeStyle=edge;g.lineWidth=line;g.stroke()}});
const flat=(parent,map,order)=>{const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));s.renderOrder=order;parent.add(s);return s};

fx('Impact star hit','Impact',o=>{const g=group(o);
  const a=flat(g,burstTex('#e8251f','#2a1220',13,.66,o.seed),10),b=flat(g,burstTex(o.color||'#ffd21f','#2a1220',11,.62,o.seed+3),11),c=flat(g,burstTex('#ffffff','#fff3a0',9,.5,o.seed+5,0),12);
  const word=o.text?flat(g,K.tex(512,256,x=>{x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';let s=150;x.font=`900 ${s}px "Noto Sans Telugu"`;const w=x.measureText(o.text).width;if(w>440)x.font=`900 ${s*440/w}px "Noto Sans Telugu"`;
    x.lineWidth=30;x.strokeStyle='#2a1220';x.strokeText(o.text,256,128);x.fillStyle='#e8251f';x.fillText(o.text,256,128)}),13):null;
  const star=burstTex('#ffe14a','#2a1220',5,.45,9,30),stars=[...Array(7)].map(()=>flat(g,star,14));
  const rays=chunks(g,14,new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:'#fff6c8',toneMapped:false,depthTest:false,transparent:true}));rays.mesh.renderOrder=9;
  const q=new T.Quaternion(),Z=V(0,0,1);
  return{group:g,duration:1.1,update(t){const k=pop(t/.16),out=1-ease((t-.75)/.25),S=o.strength*out,wob=1+Math.sin(t*38)*.05*(1-clamp(t/.7));
    const set=(s,size,rot)=>{s.visible=size>.01;s.scale.set(size,size,1);s.material.rotation=rot};
    set(a,2.5*k*S*wob,.15+t*.5);set(b,1.95*pop((t-.03)/.16)*S/wob,-.2-t*.3);set(c,1.25*pop(t/.1)*(1-ease((t-.12)/.3))*o.strength,t*2);
    if(word){const s=pop((t-.07)/.18)*S;word.visible=s>.01;word.scale.set(1.9*s,.95*s,1);word.material.rotation=.12+Math.sin(t*30)*.04*(1-clamp(t/.6))}
    for(let i=0;i<14;i++){const an=i/14*Math.PI*2+hash(i,2,o.seed)*.25,p=clamp(t/.4),r=.9+p*1.3*o.strength+hash(i,3,o.seed)*.2,len=.34*(1-p)*clamp(t/.05);
      q.setFromAxisAngle(Z,an);rays.set(i,Math.cos(an)*r,Math.sin(an)*r,0,q,len,len*.12,len*.12)}
    stars.forEach((s,i)=>{const an=i/7*Math.PI*2+.4,p=1-Math.pow(1-clamp((t-.05)/.8),2),r=(.5+p*(1+hash(i,4,o.seed)*.5))*o.strength;s.position.set(Math.cos(an)*r,Math.sin(an)*r*.85-p*p*.3,0);
      set(s,(.24+hash(i,5,o.seed)*.18)*pop(t/.2)*(1-ease((t-.7)/.3)),t*(i%2?6:-6))});
  },camera(c,t){kick(c,t,0,.13*o.strength,.4)},
  sound(ac,out,t0){thud(ac,out,t0,.5,190);tone(ac,out,t0,.16,900,200,{type:'square',gain:.12});for(let i=0;i<3;i++)click(ac,out,t0+.18+i*.11,1500+i*400,.1,.12)}}},{text:'ధడ్!'});

fx('Debris burst','Impact',o=>{const g=group(o),S=o.strength,n=60,t0=.05;
  const C=chunks(g,n,new T.DodecahedronGeometry(1),K.mat.matte('#ffffff',{flatShading:true}),o.color?[o.color]:['#b98d63','#c77a62','#8d8894','#d9b48a','#6f5a52'],o.seed);
  const P=puffs(g,16),fl=sprites(g,1,dot('rgba(255,255,230,1)','rgba(255,190,60,0)',.25),{add:true,toneMapped:false});fl.list[0].material.depthTest=false;
  const q=new T.Quaternion(),ax=V();
  return{group:g,duration:1.9,update(t){const tau=t-t0;
    for(let i=0;i<n;i++){const h=k=>hash(i,k,o.seed),a=h(1)*7,sp=(.4+h(2)*2)*S,f=flight(Math.max(0,tau),.15,2.5+h(3)*4.5*S,{rest:.4}),s=(.04+Math.pow(h(4),3)*.17)*(tau<0?0:1-ease((t-1.55)/.3));
      ax.set(h(5)-.5,h(6)-.5,h(7)-.5).normalize();q.setFromAxisAngle(ax,f.s*(6+h(8)*9));
      C.set(i,Math.cos(a)*sp*f.s,f.y+s*.8,Math.sin(a)*sp*f.s*.7,q,s*(1+h(9)*.5),s*.8,s)}
    for(let i=0;i<16;i++){const a=hash(i,11,o.seed)*7,out=1-Math.pow(1-clamp(tau/.7),3),r=out*(.3+hash(i,12,o.seed)*1.1)*S,s=(.55+hash(i,13,o.seed)*.6)*S*pop(tau/.15);
      P.set(i,Math.cos(a)*r,s*.3+out*hash(i,14,o.seed)*.8,Math.sin(a)*r*.6,tau<0?0:s,1-ease((tau-.3)/.8))}
    fl.set(0,0,.5,.2,3.5*S*pop(tau/.08),tau<0?0:1-tau/.22);
  },camera(c,t){kick(c,t,t0,.18*S)},
  sound(ac,out,s){thud(ac,out,s+t0,.6,120);hiss(ac,out,s+t0,.7,{freq:2200,gain:.3,attack:.005,release:.6,seed:o.seed});for(let i=0;i<9;i++)click(ac,out,s+.6+hash(i,1,o.seed)*.8,220+hash(i,2,o.seed)*500,.12)}}});

fx('Ground shockwave crack','Impact',o=>{const g=group(o),S=o.strength,R=2.6*S;
  /* branching cracks, sorted by distance from centre so they can grow */
  const segs=[];let id=0;
  const walk=(x,z,a,len,w,d,depth)=>{while(len>0){const l=.14+hash(id,1,o.seed)*.16;a+=(hash(id,2,o.seed)-.5)*1.1;id++;const x1=x+Math.cos(a)*l,z1=z+Math.sin(a)*l,w1=w*.82;
    segs.push({d,p:[x,z,w,x1,z1,w1]});if(depth<2&&hash(id,3,o.seed)<.28)walk(x1,z1,a+(hash(id,4,o.seed)<.5?-1:1)*(.6+hash(id,5,o.seed)*.6),len*.45,w1*.7,d+l,depth+1);x=x1;z=z1;w=w1;d+=l;len-=l}};
  for(let i=0;i<9;i++)walk(0,0,i/9*Math.PI*2+hash(i,8,o.seed)*.4,(1+hash(i,9,o.seed))*S,.13*S,0,0);
  segs.sort((a,b)=>a.d-b.d);
  const hi=decal(g,strip(segs.map(s=>{const[a,b,c,d,e,f]=s.p;return[a+.012,b+.035,c*1.25,d+.012,e+.035,f*1.25]}),.01),'#d6c4c2',.85);hi.renderOrder=1;
  const cr=decal(g,strip(segs.map(s=>[s.p[0],s.p[1],s.p[2]*1.05,s.p[3],s.p[4],s.p[5]*1.05]),.016),'#2a1b26');cr.renderOrder=2;
  const hole=decal(g,new T.CircleGeometry(.16*S,7),'#2a1b26');hole.rotation.x=-Math.PI/2;hole.position.y=.018;hole.renderOrder=3;
  const ringTex=K.tex(256,256,x=>{const k=x.createRadialGradient(128,128,60,128,128,127);k.addColorStop(0,'rgba(255,255,255,0)');k.addColorStop(.7,'rgba(255,214,120,.5)');k.addColorStop(.88,'rgba(255,255,240,1)');k.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=k;x.fillRect(0,0,256,256)});
  const rings=[0,1].map(()=>{const m=decal(g,new T.PlaneGeometry(2,2),o.color||'#ffffff');m.material.map=ringTex;m.material.toneMapped=false;m.rotation.x=-Math.PI/2;m.position.y=.05;return m});
  const P=puffs(g,26),C=chunks(g,30,new T.DodecahedronGeometry(1),K.mat.matte('#57525e',{flatShading:true}));const q=new T.Quaternion(),ax=V(1,.4,.3).normalize(),t0=.04;
  return{group:g,duration:1.8,update(t){const tau=t-t0,front=tau<0?0:(1-Math.pow(1-clamp(tau/.45),3))*R*1.4;
    let c=0;while(c<segs.length&&segs[c].d<front)c++;cr.geometry.setDrawRange(0,c*6);hi.geometry.setDrawRange(0,c*6);hole.visible=tau>0;
    rings.forEach((m,i)=>{const a=clamp((tau-i*.14)/.55);m.scale.setScalar(.01+(1-Math.pow(1-a,2))*R*(i?.8:1.25));m.material.opacity=a>0?(1-a)*1.2:0});
    for(let i=0;i<26;i++){const a=i/26*Math.PI*2,out=1-Math.pow(1-clamp(tau/.7),3),r=.2+out*R*.82,s=(.3+hash(i,12,o.seed)*.35)*pop(tau/.15);P.set(i,Math.cos(a)*r,s*.3,Math.sin(a)*r*.8,tau<0?0:s,.9*(1-ease((tau-.25)/.65)))}
    for(let i=0;i<30;i++){const h=k=>hash(i,k+20,o.seed),a=h(1)*7,r=.15+h(2)*.9*S,f=flight(Math.max(0,tau-r*.08),0,1.5+h(3)*3.5),s=(.035+h(4)*.09)*(tau<0?0:1-ease((t-1.45)/.3));
      q.setFromAxisAngle(ax,f.s*9+h(5)*6);C.set(i,Math.cos(a)*(r+f.s*h(6)),f.y+s*.7,Math.sin(a)*(r+f.s*h(6))*.8,q,s,s*.7,s)}
  },camera(c,t){kick(c,t,t0,.22*S,.6)},
  sound(ac,out,s){thud(ac,out,s,.4,90);tone(ac,out,s,.9,70,30,{gain:.16});hiss(ac,out,s,.5,{type:'highpass',freq:2500,gain:.2,attack:.003,release:.45,seed:o.seed});hiss(ac,out,s,1.1,{freq:300,gain:.2,release:.9,seed:o.seed+1})}}});

}
{
const {V,flight,puffs,chunks,kick,thud,click,group}=K._c;
/* ---- K.motion: animate ANY model, pure in t. First call records the original pose. ---- */
function base(obj){const u=obj.userData;if(u._m0)return u._m0;
  obj.updateWorldMatrix(true,true);const inv=obj.parent?obj.parent.matrixWorld.clone().invert():new T.Matrix4(),box=new T.Box3(),b=new T.Box3(),M=new T.Matrix4();
  obj.traverse(c=>{if(!c.isMesh||!c.visible)return;if(c.isInstancedMesh){c.computeBoundingBox();b.copy(c.boundingBox)}else{c.geometry.computeBoundingBox();b.copy(c.geometry.boundingBox)}box.union(b.applyMatrix4(M.multiplyMatrices(inv,c.matrixWorld)))});
  if(box.isEmpty())box.setFromCenterAndSize(obj.position,V(1,1,1));
  return u._m0={p:obj.position.clone(),q:obj.quaternion.clone(),s:obj.scale.clone(),c:box.getCenter(V()),h:box.getSize(V()).multiplyScalar(.5),minY:box.min.y}}
const reset=obj=>{const m=base(obj);obj.position.copy(m.p);obj.quaternion.copy(m.q);obj.scale.copy(m.s);return m};
/* rotate about a pivot (parent coords) from the current pose */
const turn=(obj,pivot,R)=>{obj.position.sub(pivot).applyQuaternion(R).add(pivot);obj.quaternion.premultiply(R)};
const fallTime=(m,o={})=>o.time||.5*Math.sqrt(Math.max(.3,m.h.y*2))+.15;
/* tip over about the bottom edge and settle. opts {delay,dir: heading in radians (0 = +x, PI/2 = +z), angle, time, bounce} */
function fall(obj,t,o={}){const m=reset(obj),tau=t-(o.delay||0);if(tau<=0)return;const a=o.dir||0,d=V(Math.cos(a),0,Math.sin(a)),end=o.angle??Math.PI/2,Tf=fallTime(m,o);
  let th;if(tau<Tf){const k=tau/Tf;th=end*(.12*k*k+.88*k*k*k)}else{let x=tau-Tf,amp=(o.bounce??.16),len=.3;th=end;for(let i=0;i<3;i++){if(x<len){th=end-amp*Math.sin(Math.PI*x/len);break}x-=len;amp*=.35;len*=.65}}
  const reach=Math.abs(d.x)*m.h.x+Math.abs(d.z)*m.h.z,P=V(m.c.x,m.minY,m.c.z).addScaledVector(d,reach);
  turn(obj,P,new T.Quaternion().setFromAxisAngle(V(0,1,0).cross(d),th))}
/* car bounce over a speed-breaker: hop, nose rock, squash. opts {delay,height,pitch,axis:'z'|'x'} */
function bump(obj,t,o={}){const m=reset(obj),tau=t-(o.delay||0);if(tau<=0)return;const H=o.height??.35,g=14;
  let y=0,land=-1,x=tau,h=H,idx=0,since=0,amp=0;for(let i=0;i<3;i++){const d=2*Math.sqrt(2*h/g);if(x<d){y=Math.sqrt(2*g*h)*x-g*x*x/2;since=x;amp=i?Math.pow(.32,i-1):0;break}x-=d;h*=.28;if(i===2){since=x;amp=.1}}
  const sq=amp*Math.exp(-since*14)*Math.cos(since*24)*.16*(H/.35),sy=1-sq,sxz=1+sq*.5;
  const foot=V(m.c.x,m.minY,m.c.z);obj.position.sub(foot).multiply(V(sxz,sy,sxz)).add(foot);obj.scale.multiply(V(sxz,sy,sxz));obj.position.y+=y;
  const rock=(o.pitch??.11)*Math.exp(-tau*3.2)*Math.sin(tau*13),ax=o.axis==='x'?V(1,0,0):V(0,0,1);
  turn(obj,V(m.c.x,m.c.y+y,m.c.z),new T.Quaternion().setFromAxisAngle(ax,rock))}
/* rattle in place. opts {delay,duration,amp (metres),freq (Hz),tilt (radians)} */
function shake(obj,t,o={}){const m=reset(obj),tau=t-(o.delay||0),D=o.duration??1;if(tau<=0||tau>=D)return;
  const k=clamp(tau/.06)*Math.pow(1-tau/D,1.5),f=(o.freq??11)*Math.PI*2,A=(o.amp??.07)*k;
  turn(obj,V(m.c.x,m.minY,m.c.z),new T.Quaternion().setFromEuler(new T.Euler(Math.sin(tau*f*.83+1)*(o.tilt??.06)*k*.6,0,Math.sin(tau*f)*(o.tilt??.06)*k)));
  obj.position.x+=Math.sin(tau*f*1.31)*A;obj.position.z+=Math.sin(tau*f*1.07+2)*A*.6}
/* thrown: tumbles, bounces on the ground, comes to rest flat.
   opts {delay,v:[vx,vy,vz] m/s,spin:[x,y,z] rad/s,ground: floor y in parent coords,rest: bounciness} */
function flyState(m,tau,o){const v=o.v||[3,5,0],sp=V(...(o.spin||[0,0,-8])),w=sp.length(),ax=w?sp.clone().divideScalar(w):V(0,0,1),ground=o.ground??0,opt={g:o.g||9.8,rest:o.rest??.4,fric:.6};
  const h0=Math.max(0,m.minY-ground),f=flight(tau,h0,v[1],opt),total=flight(60,h0,v[1],opt).s*w,aligned=Math.max(Math.abs(ax.x),Math.abs(ax.y),Math.abs(ax.z))>.999,step=aligned?Math.PI/2:Math.PI*2,
    th=total?f.s*w*(Math.round(total/step)*step/total):0;return{f,R:new T.Quaternion().setFromAxisAngle(ax,th),v,ground}}
function fly(obj,t,o={}){const m=reset(obj),tau=t-(o.delay||0);if(tau<=0)return;const{f,R,v,ground}=flyState(m,tau,o);
  const M=new T.Matrix4().makeRotationFromQuaternion(R).elements,sup=Math.abs(M[1])*m.h.x+Math.abs(M[5])*m.h.y+Math.abs(M[9])*m.h.z;
  turn(obj,m.c,R);obj.position.add(V(v[0]*f.s,ground+f.y+sup-m.c.y,v[2]*f.s))}
K.motion={fall,bump,shake,fly,reset};

/* ---- demo props (stand-ins for the caller's models) ---- */
const prop=(g,x,z=0)=>{const p=new T.Group();p.position.set(x,0,z);g.add(p);return p};
const signboard=p=>{K.cyl(p,K.mat.metal('#9aa3b5'),0,.85,0,.07,1.7);K.cyl(p,K.mat.matte('#3a3542'),0,.05,0,.28,.1);K.rbox(p,K.mat.paint('#ffd21f'),0,2.05,0,.3,.8,1,.1);K.rbox(p,K.mat.paint('#d91420'),0,2.05,0,.33,.4,.7,.06)};
const barrel=p=>{K.cyl(p,K.mat.paint('#1f6fe0'),0,.45,0,.34,.9);for(const y of[.08,.3,.6,.82])K.cyl(p,K.mat.metal('#dfe6f2'),0,y,0,.36,.06)};
const cartProp=p=>{const w=K.mat.matte('#1d1b22');K.rbox(p,K.mat.paint('#f6c927'),0,.62,0,1.9,.62,1,.24);K.rbox(p,K.mat.paint('#2f8f3a'),-.15,1.15,0,1.3,.6,.96,.22);K.rbox(p,K.mat.gloss('#2c5c86'),.45,1.17,0,.16,.36,.82,.05);
  for(const x of[-.62,.62])for(const z of[-.46,.46]){const c=K.cyl(p,w,x,.28,z,.28,.18);c.rotation.x=Math.PI/2;const h=K.cyl(p,K.mat.metal('#dfe6f2'),x,.28,z,.1,.2);h.rotation.x=Math.PI/2}
  for(const z of[-.3,.3])K.put(p,new T.SphereGeometry(.09,12,8),K.mat.glow('#fff6c0'),.94,.66,z)};
const trunk=p=>{K.rbox(p,K.mat.paint('#c04dff'),0,.5,0,1.1,.85,.8,.14);K.rbox(p,K.mat.paint('#ffd21f'),0,.96,0,1.16,.16,.86,.07);K.rbox(p,K.mat.metal('#dfe6f2'),0,.72,.42,.2,.24,.08,.03)};

fx('Motion fall demo','Motion',o=>{const g=group(o),p=prop(g,-.9);signboard(p);const P=puffs(g,12),od={delay:.35,dir:0};let hit;
  return{group:g,duration:2.2,update(t){fall(p,t,od);const m=base(p);hit=od.delay+fallTime(m);
    for(let i=0;i<12;i++){const tau=t-hit,s=(.35+hash(i,1,o.seed)*.4)*pop(tau/.15),out=1-Math.pow(1-clamp(tau/.6),3);
      P.set(i,p.position.x+.5+hash(i,2,o.seed)*1.9,s*.3+out*hash(i,3,o.seed)*.3,(i%2?1:-1)*(.2+out*.6),tau<0?0:s,.9*(1-ease((tau-.2)/.6)))}
  },camera(c,t){hit&&kick(c,t,hit,.1)},sound(ac,out,s){tone(ac,out,s+.35,.7,420,160,{gain:.08});const h=s+.35+.5*Math.sqrt(2.45)+.15;thud(ac,out,h,.6,120);click(ac,out,h,700,.2,.2);thud(ac,out,h+.3,.25,100)}}});

fx('Motion bump demo','Motion',o=>{const g=group(o),p=prop(g,0),od={delay:.45,height:.55*o.strength};cartProp(p);
  const br=K.cyl(g,K.mat.matte('#f6c927'),.62,0,0,.14,1.5);br.rotation.x=Math.PI/2;const P=puffs(g,8);
  return{group:g,duration:1.9,update(t){bump(p,t,od);const hit=od.delay+2*Math.sqrt(2*od.height/14);
    for(let i=0;i<8;i++){const tau=t-hit,s=(.35+hash(i,1,o.seed)*.3)*pop(tau/.12);P.set(i,(i<4?-.65:.65)+(hash(i,2,o.seed)-.5)*.4+(i<4?-1:1)*clamp(tau)*.7,s*.3,(i%2?.55:-.55),tau<0?0:s,.9*(1-ease((tau-.1)/.5)))}
  },camera(c,t){kick(c,t,od.delay+.56,.08)},sound(ac,out,s){thud(ac,out,s+.45,.3,160);tone(ac,out,s+.45,.3,180,520,{type:'triangle',gain:.16});const h=s+.45+2*Math.sqrt(2*od.height/14);thud(ac,out,h,.55,110);tone(ac,out,h,.25,400,180,{type:'triangle',gain:.12})}}});

fx('Motion shake demo','Motion',o=>{const g=group(o),p=prop(g,0),od={delay:.25,duration:1.2,amp:.11*o.strength,tilt:.13};trunk(p);const P=puffs(g,8),
  marks=chunks(g,8,new K.RoundedBoxGeometry(1,1,1,2,.3),new T.MeshBasicMaterial({color:'#fff3a0',toneMapped:false}));const q=new T.Quaternion();
  return{group:g,duration:1.8,update(t){shake(p,t,od);const tau=t-.25,on=tau>0&&tau<1.2;
    for(let i=0;i<8;i++){const side=i<4?-1:1,an=(i%4-1.5)*.42,r=.95+((tau*5+i*.3)%1)*.25,l=on?.3*(1-tau/1.3):0;q.setFromAxisAngle(V(0,0,1),an*side);marks.set(i,side*Math.cos(an)*r,.55+Math.sin(an)*r,.2,q,l,l*.16,l*.16)}
    for(let i=0;i<8;i++){const a=(tau-i*.13),s=(.25+hash(i,1,o.seed)*.2)*pop(a/.1);P.set(i,(i%2?1:-1)*(.6+clamp(a)*.4),s*.3+clamp(a)*.2,.35,a<0?0:s,.85*(1-ease((a-.1)/.4)))}
  },sound(ac,out,s){for(let i=0;i<13;i++){click(ac,out,s+.25+i*.085,i%2?240:330,.3*(1-i/15));thud(ac,out,s+.25+i*.085,.12*(1-i/15),180)}}}});

fx('Motion fly demo','Motion',o=>{const g=group(o),p=prop(g,-1.6);barrel(p);const od={delay:.3,v:[2.3*o.strength,5.6,.5],spin:[0,0,-8]};const P=puffs(g,24);
  return{group:g,duration:2.8,update(t){fly(p,t,od);const m=base(p),h0=0,v=od.v;
    /* dust at launch and at the first two ground hits */
    const d1=2*v[1]/9.8,hits=[0,d1,d1*1.4];
    for(let j=0;j<3;j++){const f=flight(hits[j]+.001,h0,v[1],{fric:.6,rest:.4}),x=m.c.x+v[0]*f.s,z=m.c.z+v[2]*f.s;
      for(let i=0;i<8;i++){const tau=t-od.delay-hits[j],a=i/8*7,out=1-Math.pow(1-clamp(tau/.5),3),s=(.38-j*.08+hash(i,j,o.seed)*.2)*pop(tau/.12);
        P.set(j*8+i,x+Math.cos(a)*out*(.7-j*.15),s*.3,z+Math.sin(a)*out*.45,tau<0?0:s,.9*(1-ease((tau-.12)/.5)))}}
  },camera(c,t){kick(c,t,od.delay+2*od.v[1]/9.8,.1)},sound(ac,out,s){thud(ac,out,s+.3,.55,150);tone(ac,out,s+.32,.6,300,900,{gain:.07});const d=2*od.v[1]/9.8;for(const[at,g_]of[[d,.55],[d*1.4,.3],[d*1.56,.15]]){thud(ac,out,s+.3+at,g_,120);click(ac,out,s+.3+at,520,g_*.4,.18)}}}});

fx('Motion streak trail','Motion',o=>{const g=group(o),D=1.6;
  /* opts.path(t) -> [x,y,z] makes the trail follow any moving thing; default is a swooping throw */
  const path=o.path||(t=>{const k=clamp(t/(D*.75));return[-2.1+4.2*k,.5+Math.sin(k*Math.PI)*2.2+Math.sin(k*Math.PI*3)*.12,Math.sin(k*Math.PI)*.5]});
  const M=36,len=o.length||.3;
  const mk=(color,width,dz,alpha)=>{const geo=new T.BufferGeometry(),pos=new Float32Array(M*6),col=new Float32Array(M*8),idx=[],c=new T.Color(color);
    for(let i=0;i<M;i++){const a=alpha*Math.pow(1-i/(M-1),1.1);col.set([c.r,c.g,c.b,a,c.r,c.g,c.b,a],i*8);if(i<M-1)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
    geo.setIndex(idx);geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col,4));
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false}));m.frustumCulled=false;g.add(m);return{pos,geo,width,dz}};
  const col=o.color||'#ff7a1a',R=[mk(col,.52,0,.95),mk('#ffd21f',.32,.004,1),mk('#ffffff',.13,.008,1),mk('#ffffff',.035,.012,.9),mk('#ffffff',.03,.012,.9)],off=[0,0,0,.42,-.42];
  const head=o.showHead===false?null:K.put(g,new T.SphereGeometry(.24,24,16),K.mat.paint('#d91420'));
  if(head){const s=K.put(head,new T.TorusGeometry(.235,.03,8,32),K.mat.paint('#fff0d8'));s.rotation.x=1.1}
  const sp=sprites(g,20,dot('rgba(255,255,255,1)','rgba(255,220,90,0)',.3),{toneMapped:false});
  return{group:g,duration:D,update(t){const P=[...Array(M+1)].map((_,i)=>path(Math.max(0,t-len*i/(M-1))));
    R.forEach((r,j)=>{for(let i=0;i<M;i++){const a=P[i],b=P[i+1],c=P[Math.max(0,i-1)];let dx=c[0]-b[0],dy=c[1]-b[1],l=Math.hypot(dx,dy);const k=l<1e-5?0:1,nx=-dy/(l||1),ny=dx/(l||1),w=r.width*(1-i/(M-1)*.8)/2*k*o.strength,s=off[j]*k*(1-i/M*.3);
      r.pos.set([a[0]+nx*(s+w),a[1]+ny*(s+w),a[2]+r.dz,a[0]+nx*(s-w),a[1]+ny*(s-w),a[2]+r.dz],i*6)}r.geo.attributes.position.needsUpdate=true});
    if(head){const p=path(t);head.position.set(...p);head.rotation.z=-t*14}
    for(let i=0;i<20;i++){const born=Math.floor(t/.04)*.04-i*.04,age=t-born,p=path(Math.max(0,born)),h=k=>hash(Math.round(born/.04),k,o.seed);
      sp.set(i,p[0]+(h(1)-.5)*.5,p[1]+(h(2)-.5)*.5-age*age,p[2]+.05,(.06+h(3)*.1)*(1-age/.8),born>=0&&born<D*.75?1-age/.8:0)}
  },sound(ac,out,s){hiss(ac,out,s,1.3,{type:'bandpass',freq:1100,q:1.4,gain:.7,attack:.4,release:.6,seed:o.seed});tone(ac,out,s,.6,260,900,{gain:.08});tone(ac,out,s+.6,.6,900,240,{gain:.08})}}});

fx('Speed lines','Motion',o=>{const g=group(o),side=o.mode==='side';
  return{group:g,duration:1.5,loop:true,update(){},
  overlay(x,w,h,t){const f=Math.floor(t*16),u=Math.min(w,h)/360,S=o.strength,fade=clamp(t/.12+.3);
    x.save();x.globalAlpha=fade;
    if(side){for(let i=0;i<46;i++){const a=hash(i,1,o.seed),y=(i+hash(i,2,o.seed))/46*h,edge=Math.abs(y/h-.5)*2;const len=w*(.15+a*.45),sp=w*(2.2+hash(i,3,o.seed)*2),X=w+len-((t*sp+hash(i,4,o.seed)*(w+len*2))%(w+len*2));
        const th=(.6+hash(i,5,o.seed)*3.4)*u*(.35+edge*edge)*S;x.fillStyle=o.color||(i%4?'#ffffff':'#bfe6ff');x.globalAlpha=fade*(.25+edge*.7);
        x.beginPath();x.moveTo(X-len,y);x.lineTo(X,y-th);x.quadraticCurveTo(X+th*2,y,X,y+th);x.closePath();x.fill()}}
    else{const cx=w/2,cy=h*(o.focus??.5),R=Math.hypot(w,h)/2*1.15,n=90;
      for(let i=0;i<n;i++){const a=(i+hash(i,f,o.seed))/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),
          rim=1/Math.hypot(c/(w*.5),s/(h*.5)),r0=rim*(.66+hash(i,f+7,o.seed)*.55)/Math.sqrt(S),wd=(.004+hash(i,f+13,o.seed)*.014)*R*.9;
        x.fillStyle=o.color||(i%5?'#ffffff':'#1b1430');x.globalAlpha=fade*(i%5?.95:.6);
        x.beginPath();x.moveTo(cx+c*r0,cy+s*r0);x.lineTo(cx+c*R*1.4-s*wd,cy+s*R*1.4+c*wd);x.lineTo(cx+c*R*1.4+s*wd,cy+s*R*1.4-c*wd);x.fill()}}
    x.restore()},
  camera(c,t){const f=Math.floor(t*30);c.position.x+=(hash(f,1)-.5)*.03*o.strength;c.position.y+=(hash(f,2)-.5)*.03*o.strength},
  sound(ac,out,s){hiss(ac,out,s,1.5,{type:'bandpass',freq:700,q:.8,gain:.5,attack:.25,release:.4,seed:o.seed});hiss(ac,out,s,1.5,{type:'highpass',freq:4000,gain:.08,attack:.3,release:.4,seed:o.seed+1})}}},{mode:'radial'});

}
{
/* d_1: emotion symbols and in-world words. Origin = head top (word pop: the spot). Camera-facing sprites.
   opts: at [x,y,z] (demo default: the 1.5 m post), scale, strength, color, seed, text, duration, head (head radius), side (-1 left, 1 right) */
const INK='#17121a',FONT='"Noto Sans Telugu","Arial Black",system-ui,sans-serif',POST=[1.6,1.83,-1.4];
const O=(o={})=>({at:POST,head:.24,...o});
const root=o=>{const group=new T.Group(),a=new T.Group();a.position.set(...o.at);group.add(a);return{group,a}};
function spr(p,map,w,h=w,{depth=false,add=false,order=20,cx=.5,cy=.5}={}){const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,depthTest:depth,toneMapped:false,fog:false,blending:add?T.AdditiveBlending:T.NormalBlending}));s.center.set(cx,cy);s.renderOrder=order;p.add(s);
  return(x,y,z,k=1,alpha=1,rot=0,ky=k)=>{s.visible=alpha>.004&&k>.001;s.position.set(x,y,z);s.scale.set(w*k,h*ky,1);s.material.opacity=clamp(alpha);s.material.rotation=rot}}
const icon=(draw,w=256,h=256)=>K.tex(w,h,g=>{g.lineJoin=g.lineCap='round';draw(g,w,h)});
const grad=(g,y0,y1,c0,c1)=>{const r=g.createLinearGradient(0,y0,0,y1);r.addColorStop(0,c0);r.addColorStop(1,c1);return r};
/* outline outside, then fill */
function ink(g,path,fill,lw=13){g.beginPath();path(g);g.strokeStyle=INK;g.lineWidth=lw*2;g.stroke();g.fillStyle=fill;g.fill()}
const shine=(g,x,y,rx,ry,rot=-.6,a=.85)=>{g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fill()};
const mix=(c,to,k)=>'#'+new T.Color(c).lerp(new T.Color(to),k).getHexString();
/* in over .3 s with overshoot, out in the last .2 s */
const life=(t,d,ti=.3)=>t<0||t>=d?0:pop(t/ti)*(1-ease((t-(d-.2))/.2));
const mod=(x,m=1)=>((x%m)+m)%m;
const blip=(f0,f1,d=.18,gain=.3,type='sine')=>(ac,out,t0)=>tone(ac,out,t0,d,f0,f1,{type,gain});
const dropPath=(cx,cy,r)=>g=>{g.moveTo(cx,cy-r*2.05);g.bezierCurveTo(cx+r*.25,cy-r*1.4,cx+r,cy-r*.75,cx+r,cy);g.arc(cx,cy,r,0,Math.PI);g.bezierCurveTo(cx-r,cy-r*.75,cx-r*.25,cy-r*1.4,cx,cy-r*2.05);g.closePath()};
const dropTex=c=>icon(g=>{ink(g,dropPath(128,168,68),grad(g,40,236,mix(c,'#ffffff',.6),c));shine(g,102,160,14,30,.35);shine(g,112,206,8,8)});

fx('Sweat drop','emotion',o=>{o=O(o);const{group,a}=root(o),d=o.duration||1.8,sc=o.scale*1.4,sd=o.side||1,h=o.head,big=spr(a,dropTex(o.color||'#4cb8ff'),.52*sc);
  return{group,duration:d,update(t){const k=life(t,d),s=ease((t-.25)/1.2);big(sd*(h+.14*sc),.02-s*.3,.05,k,1,sd*-.12,k*(1+.12*Math.sin(Math.min(t,1)*9)*(1-ease(t))))},
  sound(ac,out,t0){tone(ac,out,t0+.05,.35,900,380,{gain:.28});tone(ac,out,t0+.42,.12,500,900,{gain:.18})}}});

fx('Anger mark','emotion',o=>{o=O(o);const{group,a}=root(o),d=o.duration||1.8,sc=o.scale*1.4,sd=o.side||1,c=o.color||'#ff2a2a';
  const vein=icon(g=>{const arcs=()=>{g.beginPath();for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){g.moveTo(128+sx*26,128+sy*96);g.quadraticCurveTo(128+sx*26,128+sy*26,128+sx*96,128+sy*26)}};
    arcs();g.strokeStyle=INK;g.lineWidth=52;g.stroke();arcs();g.strokeStyle=c;g.lineWidth=27;g.stroke();g.translate(-4,-5);arcs();g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=6;g.stroke()});
  const puff=icon(g=>{ink(g,g=>{g.arc(80,140,44,0,7);g.moveTo(190,120);g.arc(140,120,52,0,7);g.moveTo(220,148);g.arc(180,148,38,0,7)},INK,9);g.fillStyle=grad(g,60,200,'#ffffff','#c9cede');g.beginPath();g.arc(80,140,44,0,7);g.arc(140,120,52,0,7);g.arc(180,148,38,0,7);g.fill()});
  const m=spr(a,vein,.52*sc),p=[spr(a,puff,.55*sc),spr(a,puff,.55*sc)];
  return{group,duration:d,update(t){const k=life(t,d),beat=1+.18*o.strength*Math.pow(Math.abs(Math.sin(t*7)),6);m(sd*(o.head*.75+.1*sc),.12*sc,.1,k*beat,1,Math.sin(t*30)*.06*o.strength);
      p.forEach((f,i)=>{const u=mod(t*1.6+i*.5),s=i?1:-1;f(s*(o.head+.08+u*.35*sc),-o.head+u*.35*sc,0,(.6+u*.6)*(k>0?1:0),(1-u)*Math.min(1,k))})},
  sound(ac,out,t0){for(let i=0;i<3;i++)tone(ac,out,t0+i*.14,.13,170,80,{type:'sawtooth',gain:.22});hiss(ac,out,t0+.1,.6,{type:'bandpass',freq:2600,gain:.18})}}});

const glyph=(ch,c0,c1,sz=205)=>icon(g=>{g.font=`900 ${sz}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.strokeStyle=INK;g.lineWidth=36;g.strokeText(ch,128,138);g.strokeStyle='#fff';g.lineWidth=10;g.strokeText(ch,128,138);g.fillStyle=grad(g,50,220,c0,c1);g.fillText(ch,128,138)});

fx('Question mark','emotion',o=>{o=O(o);const{group,a}=root(o),d=o.duration||2,sc=o.scale*1.4,c=o.color||'#ff8a00',tx=glyph('?',mix(c,'#ffee55',.75),c,215);
  const big=spr(a,tx,.72*sc),s1=spr(a,tx,.36*sc),s2=spr(a,tx,.3*sc);
  return{group,duration:d,update(t){const k=life(t,d),w=Math.sin(t*4)*.14*o.strength;big(0,.42*sc+Math.sin(t*3)*.03,0,k,1,w);s1(.36*sc,.28*sc,0,life(t-.2,d-.2),1,-.35-w);s2(-.36*sc,.24*sc,0,life(t-.35,d-.35),1,.35-w)},
  sound(ac,out,t0){tone(ac,out,t0,.14,420,520,{type:'triangle',gain:.3});tone(ac,out,t0+.17,.28,520,980,{type:'triangle',gain:.3})}}});

fx('Exclamation','emotion',o=>{o=O(o);const{group,a}=root(o),d=o.duration||1.5,sc=o.scale*1.4,c=o.color||'#ff2a2a';
  const burst=icon(g=>ink(g,g=>{for(let i=0;i<20;i++){const an=i/20*Math.PI*2,r=i%2?74:118;g.lineTo(128+Math.cos(an)*r,128+Math.sin(an)*r)}g.closePath()},grad(g,20,236,'#fff47a','#ffb400'),9));
  const b=spr(a,burst,.95*sc,.95*sc,{order:19}),bang=icon(g=>{ink(g,g=>{g.moveTo(92,48);g.quadraticCurveTo(128,26,164,48);g.lineTo(144,160);g.quadraticCurveTo(128,172,112,160);g.closePath();g.moveTo(154,206);g.arc(128,206,26,0,7)},grad(g,30,230,mix(c,'#ffffff',.2),c),12);shine(g,110,62,8,20,.2)}),m=spr(a,bang,.82*sc);
  return{group,duration:d,update(t){const k=life(t,d,.22),j=Math.max(0,1-t*2.5)*.06*o.strength,x=Math.sin(t*70)*j,y=.5*sc;b(x,y,0,k*(1+.07*Math.sin(t*18)),1,t*.5);m(x,y,.01,k,1,Math.sin(t*40)*j*2)},
  sound(ac,out,t0){tone(ac,out,t0,.3,700,1500,{type:'square',gain:.16});tone(ac,out,t0,.3,1050,2250,{type:'triangle',gain:.18})}}});

fx('Idea bulb','emotion',o=>{o=O(o);const{group,a}=root(o),d=o.duration||2.2,sc=o.scale*1.4,c=o.color||'#ffd21f';
  const bulb=on=>icon(g=>{ink(g,g=>{g.moveTo(96,176);g.bezierCurveTo(94,150,54,138,54,96);g.arc(128,96,74,Math.PI,0);g.bezierCurveTo(202,138,162,150,160,176);g.closePath()},on?grad(g,22,176,'#fffbd0',c):grad(g,22,176,'#eef3fa','#aab4c6'));
    g.strokeStyle=on?'#e8641c':'#6b7080';g.lineWidth=9;g.beginPath();g.moveTo(108,176);g.lineTo(100,108);g.quadraticCurveTo(114,84,128,108);g.quadraticCurveTo(142,84,156,108);g.lineTo(148,176);g.stroke();
    ink(g,g=>g.roundRect(94,178,68,52,14),grad(g,178,230,'#d4d8e4','#767d90'),11);g.strokeStyle=INK;g.lineWidth=7;for(const y of[194,212]){g.beginPath();g.moveTo(96,y+5);g.lineTo(160,y-5);g.stroke()}shine(g,92,70,13,30,.6)});
  const rays=icon(g=>{for(let i=0;i<10;i++){const an=i/10*Math.PI*2;g.beginPath();g.moveTo(128+Math.cos(an)*86,128+Math.sin(an)*86);g.lineTo(128+Math.cos(an)*116,128+Math.sin(an)*116);g.strokeStyle=INK;g.lineWidth=24;g.stroke();g.strokeStyle=c;g.lineWidth=11;g.stroke()}});
  const halo=spr(a,dot('rgba(255,225,110,.75)','rgba(255,200,40,0)',.15),1.5*sc,1.5*sc,{add:true,order:18}),ry=spr(a,rays,1.15*sc,1.15*sc,{order:19}),off=spr(a,bulb(false),.62*sc),on=spr(a,bulb(true),.62*sc);
  return{group,duration:d,update(t){const k=life(t,d),lit=t>.45,y=.5*sc,p=lit?1+.25*Math.max(0,1-(t-.45)*4):1;off(0,y,0,lit?0:k);on(0,y,0,lit?k*p:0);ry(0,y+.04*sc,0,lit?k*(pop((t-.45)/.25)+.05*Math.sin(t*12)):0,1,t*.6);halo(0,y,0,lit?k*p:0,Math.min(1,o.strength))},
  sound(ac,out,t0){tone(ac,out,t0+.45,.7,1320,1320,{gain:.3});tone(ac,out,t0+.45,.7,1980,1980,{gain:.15});tone(ac,out,t0,.1,300,500,{type:'triangle',gain:.15})}}});

const heartPath=g=>{g.moveTo(128,222);g.bezierCurveTo(20,150,14,96,40,62);g.bezierCurveTo(70,24,116,36,128,78);g.bezierCurveTo(140,36,186,24,216,62);g.bezierCurveTo(242,96,236,150,128,222);g.closePath()};
fx('Hearts','emotion',o=>{o=O(o);const{group,a}=root(o),d=o.duration||2.4,sc=o.scale*1.4,c=o.color||'#ff2f6d',n=Math.round(7*clamp(o.strength,.3,3));
  const tx=icon(g=>{ink(g,heartPath,grad(g,40,222,mix(c,'#ffffff',.4),c));shine(g,70,80,17,27,.7)}),hs=[...Array(n)].map(()=>spr(a,tx,.34*sc));
  return{group,duration:d,loop:true,update(t){hs.forEach((f,i)=>{const u=mod(t/1.8+i/n+hash(i,0,o.seed)*.06),x=(hash(i,1,o.seed)-.5)*.9*sc+Math.sin(u*7+i)*.1*sc;f(x,-.15+u*1.15*sc,i*.002,pop(u/.2)*(.65+.6*hash(i,2,o.seed)),(1-u)*4,Math.sin(u*9+i)*.25)})},
  sound(ac,out,t0){[660,830,990,1320].forEach((f,i)=>tone(ac,out,t0+i*.12,.35,f,f,{gain:.22}))}}});

fx('Tears','emotion',o=>{o=O(o);const{group,a}=root(o),d=o.duration||2,sc=o.scale*1.4,h=o.head,c=o.color||'#3aaaf5',tx=dropTex(c),n=7;
  const drops=[-1,1].map(s=>[...Array(n)].map((_,i)=>spr(a,tx,.24*sc,.24*sc,{order:21+i}))),eye=[-1,1].map(()=>spr(a,dropTex(c),.22*sc));
  return{group,duration:d,loop:true,update(t){const k=Math.min(1,pop(t/.25));[-1,1].forEach((s,j)=>{const ex=s*h*.45,ey=-h*.85;eye[j](ex,ey,h+.02,k*(1+.15*Math.sin(t*14+j)),1,s*-.5);
      drops[j].forEach((f,i)=>{const u=mod(t*1.3+i/n+j*.07),tt=u*.8,vx=s*(.9+.15*hash(i,j,o.seed))*o.strength,vy=1.3*o.strength,x=ex+vx*tt*sc,y=ey+(vy*tt-2.6*tt*tt)*sc;
        f(x,y,h+.03,u<t*1.3?.6+u*.7:0,(1-u)*5,Math.atan2(vy-5.2*tt,vx)+Math.PI/2)})})},
  sound(ac,out,t0){for(let i=0;i<3;i++){tone(ac,out,t0+i*.55,.45,720,430,{type:'triangle',gain:.22});tone(ac,out,t0+i*.55+.05,.4,735,440,{type:'sine',gain:.12})}}}});

const starTex=c=>icon(g=>{ink(g,g=>{for(let i=0;i<10;i++){const an=i/10*Math.PI*2-Math.PI/2,r=i%2?52:110;g.lineTo(128+Math.cos(an)*r,134+Math.sin(an)*r)}g.closePath()},grad(g,24,230,mix(c,'#ffffff',.6),c),15);shine(g,104,104,12,24,.6)});
fx('Dizzy stars','emotion',o=>{o=O(o);const{group,a}=root(o),d=o.duration||2.4,sc=o.scale*1.4,c=o.color||'#ffc814',n=5,r=(o.head+.18)*o.scale*1.15,tx=starTex(c),st=[...Array(n)].map(()=>spr(a,tx,.3*sc,.3*sc,{depth:true}));
  const ring=K.put(a,new T.TorusGeometry(r,.012*sc,8,48),new T.MeshBasicMaterial({color:'#fff6c0',transparent:true,opacity:.55,depthWrite:false}));ring.rotation.x=Math.PI/2+.2;ring.position.y=.1*sc;
  return{group,duration:d,loop:true,update(t){const k=pop(t/.3);ring.scale.setScalar(Math.max(.001,k));st.forEach((f,i)=>{const an=t*4.2*(.5+.5*o.strength)+i/n*Math.PI*2,z=Math.sin(an);f(Math.cos(an)*r*k,.1*sc-z*r*.2,z*r*k,k*(1+.2*z),1,an*.6)})},
  sound(ac,out,t0){for(let i=0;i<10;i++)tone(ac,out,t0+i*.19,.16,i%2?1400:1050,i%2?1750:1300,{gain:.16})}}});

fx('Sleep Zzz','emotion',o=>{o=O(o);const{group,a}=root(o),d=o.duration||3,sc=o.scale*1.4,sd=o.side||-1,c=o.color||'#5b8cff',tx=glyph('Z',mix(c,'#ffffff',.6),c,190),z=[0,1,2].map(()=>spr(a,tx,.55*sc));
  return{group,duration:d,loop:true,update(t){z.forEach((f,i)=>{const u=t/2.4-i/3,v=mod(u);f(sd*(.12+v*.75)*sc+Math.sin(v*8)*.06,(v*.95)*sc,i*.002,u<0?0:.35+v*.85,Math.min(v*7,(1-v)*3.5),sd*-.15+Math.sin(v*7)*.2)})},
  sound(ac,out,t0){for(let i=0;i<2;i++){hiss(ac,out,t0+i*1.5,.8,{freq:260,q:4,gain:.5,attack:.4,release:.3,seed:2});tone(ac,out,t0+i*1.5,.8,75,95,{type:'triangle',gain:.2});tone(ac,out,t0+i*1.5+.85,.5,900,600,{gain:.08})}}}});

fx('Shock lines','emotion',o=>{o=O(o);const{group,a}=root(o),d=o.duration||1.4,sc=o.scale*1.4,c=o.color||'#fff23a';
  const ring=k=>icon((g)=>{for(let i=0;i<13;i++){const an=-Math.PI*1.17+i/12*Math.PI*1.34+(hash(i,k,o.seed)-.5)*.08,r0=132+hash(i,k+3,o.seed)*26,r1=r0+44+hash(i,k+6,o.seed)*56,w=.05+hash(i,k+9,o.seed)*.025;
      ink(g,g=>{g.moveTo(256+Math.cos(an)*r0,256+Math.sin(an)*r0);g.lineTo(256+Math.cos(an-w)*r1,256+Math.sin(an-w)*r1);g.lineTo(256+Math.cos(an+w)*r1,256+Math.sin(an+w)*r1);g.closePath()},i%2?c:'#ffffff',7)}},512,512);
  const f=[spr(a,ring(0),1.7*sc),spr(a,ring(1),1.7*sc)];
  return{group,duration:d,update(t){const k=life(t,d,.18),j=Math.floor(t*12)%2;f.forEach((s,i)=>s(0,-o.head,0,i===j?k*(1+.05*o.strength*Math.sin(t*40)):0))},
  sound(ac,out,t0){hiss(ac,out,t0,.3,{type:'highpass',freq:1800,gain:.3});tone(ac,out,t0,.5,1400,180,{type:'sawtooth',gain:.2})}}});

const notePath=two=>g=>{const head=(x,y)=>{g.moveTo(x+34,y);g.ellipse(x,y,36,27,-.35,0,7)};if(two){head(62,200);head(178,176);g.rect(80,62,18,138);g.rect(196,38,18,138);g.moveTo(80,62);g.lineTo(214,34);g.lineTo(214,74);g.lineTo(80,102);g.closePath()}
  else{head(92,194);g.rect(108,36,19,158);g.moveTo(120,36);g.bezierCurveTo(140,86,204,82,190,154);g.bezierCurveTo(182,108,150,104,120,98);g.closePath()}};
fx('Music notes','emotion',o=>{o=O(o);const{group,a}=root(o),d=o.duration||3,sc=o.scale*1.4,cols=o.color?[o.color]:['#ff4d8d','#2fc4ff','#ffc814','#7ddc4a','#b06bff'],n=Math.round(6*clamp(o.strength,.4,3));
  const txs=cols.map((c,i)=>icon(g=>{ink(g,notePath(i%2),c,12);shine(g,i%2?52:80,i%2?190:184,11,6)})),ns=[...Array(n)].map((_,i)=>spr(a,txs[(i+o.seed)%txs.length],.38*sc));
  return{group,duration:d,loop:true,update(t){ns.forEach((f,i)=>{const u=t/2.2-i/n,v=mod(u),s=i%2?1:-1;f(s*(.2+v*.6)*sc+Math.sin(v*9+i)*.08,(-.1+v*.85+.08*Math.sin(v*14))*sc,i*.002,u<0?0:pop(v/.2)*(.8+.35*hash(i,1,o.seed)),(1-v)*4,Math.sin(t*5+i)*.3)})},
  sound(ac,out,t0){[523,659,784,659,880,784,1047,988].forEach((f,i)=>tone(ac,out,t0+i*.3,.28,f,f,{type:'triangle',gain:.28}))}}});

/* ---------- words ---------- */
const mg=document.createElement('canvas').getContext('2d');
/* largest font at which text wraps into box; honours \n */
function fit(text,maxW,maxH,max=96,maxLines=4){for(let s=max;;s-=4){mg.font=`900 ${s}px ${FONT}`;const lines=[];for(const para of String(text).split('\n')){let l='';for(const w of para.split(/\s+/)){const n=l?l+' '+w:w;if(l&&mg.measureText(n).width>maxW){lines.push(l);l=w}else l=n}lines.push(l)}
  const wd=Math.max(...lines.map(l=>mg.measureText(l).width));if((wd<=maxW&&lines.length<=maxLines&&lines.length*s*1.38<=maxH)||s<=14)return{s,lines,wd}}}
function writeFit(g,f,cx,cy,maxW,fill){g.font=`900 ${f.s}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=fill;const lh=f.s*1.38;f.lines.forEach((l,i)=>g.fillText(l,cx,cy+(i-(f.lines.length-1)/2)*lh,maxW))}

function bubble(thought,o){o=O(o);const{group,a}=root(o),text=o.text??(thought?'బిర్యానీ తినాలి...':'ఏంటి రా ఇది?'),d=o.duration||Math.max(2.5,[...String(text)].length*.09),sc=o.scale,sd=o.side||-1,fill=o.color||'#ffffff';
  const f=fit(text,thought?390:450,thought?260:310,96,6),bw=Math.max(240,f.wd+(thought?130:100)),bh=Math.max(150,f.lines.length*f.s*1.38+(thought?120:80)),W=600,H=bh+170,bx=(W-bw)/2,by=24,tipX=sd<0?W*.8:W*.2,tipY=H-20;
  const body=icon(g=>{const cx=W/2,cy=by+bh/2;
    if(thought){const n=16,pts=[...Array(n)].map((_,i)=>{const an=i/n*Math.PI*2;return[cx+Math.cos(an)*(bw/2-18),cy+Math.sin(an)*(bh/2-10),an]});
      const puffs=(grow,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(cx,cy,bw/2-18+grow,bh/2-10+grow,0,0,7);g.fill();for(const[x,y]of pts){g.beginPath();g.arc(x,y,34+grow,0,7);g.fill()}};puffs(11,INK);puffs(0,fill);
      for(const[k,r]of[[.3,27],[.66,17],[.95,10]]){const sx=cx-sd*bw*.22,x=lerp(sx,tipX,k),y=lerp(by+bh+14,tipY-6,k);ink(g,g=>g.arc(x,y,r,0,7),fill,9)}}
    else{const r=Math.min(80,bh/2),px=cx-sd*bw*.18;const shape=g=>g.roundRect(bx,by,bw,bh,r),tail=g=>{g.moveTo(px-42,by+bh-8);g.quadraticCurveTo(px-sd*8,by+bh+60,tipX,tipY);g.quadraticCurveTo(px+sd*-4+28,by+bh+60,px+42,by+bh-8);g.closePath()};
      g.strokeStyle=INK;g.lineWidth=24;for(const p of[shape,tail]){g.beginPath();p(g);g.stroke()}g.fillStyle=fill;for(const p of[shape,tail]){g.beginPath();p(g);g.fill()}}
    writeFit(g,f,cx,cy,bw-50,INK)},W,H);
  const k=.0047*sc,s=spr(a,body,W*k,H*k,{order:30,cx:tipX/W,cy:20/H});
  return{group,duration:d,update(t){const p=life(t,d);s(sd*.08,.08+Math.sin(t*2.4)*.015,.05,p,Math.min(1,p*3),Math.sin(t*1.7)*.012)},
  sound(ac,out,t0){if(thought)for(let i=0;i<3;i++)tone(ac,out,t0+i*.09,.12,500+i*220,700+i*300,{gain:.22});else{tone(ac,out,t0,.14,280,760,{gain:.35});tone(ac,out,t0+.12,.1,600,500,{type:'triangle',gain:.15})}}}}
fx('Speech bubble','text',o=>bubble(false,o));
fx('Thought bubble','text',o=>bubble(true,o));

fx('Word pop','text',o=>{o=O({at:[.2,2.1,-.6],...o});const{group,a}=root(o),text=o.text??'ఢాం!',d=o.duration||1.4,sc=o.scale,c=o.color||'#ff2a2a';
  const f=fit(text,500,270,200,3),W=768,H=576;
  const star=(g,r0,r1,n,seed)=>{g.beginPath();for(let i=0;i<n*2;i++){const an=i/(n*2)*Math.PI*2,r=(i%2?r0:r1*(.86+.28*hash(i,seed,o.seed)));g.lineTo(W/2+Math.cos(an)*r*1.3,H/2+Math.sin(an)*r)}g.closePath()};
  const back=icon(g=>{star(g,190,262,14,1);g.strokeStyle=INK;g.lineWidth=30;g.stroke();g.fillStyle=grad(g,20,556,'#fff668','#ff9d00');g.fill();star(g,160,212,14,2);g.fillStyle='#fffdf0';g.fill()},W,H);
  const word=icon(g=>{g.font=`900 ${f.s}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';const lh=f.s*1.3;f.lines.forEach((l,i)=>{const y=H/2+(i-(f.lines.length-1)/2)*lh;g.strokeStyle=INK;g.lineWidth=f.s*.24+12;g.strokeText(l,W/2,y+8,540);g.strokeStyle='#fff';g.lineWidth=f.s*.07+3;g.strokeText(l,W/2,y,540);g.fillStyle=grad(g,y-f.s*.6,y+f.s*.6,mix(c,'#ffd21f',.45),c);g.fillText(l,W/2,y,540)})},W,H);
  const k=.0033*sc,b=spr(a,back,W*k,H*k,{order:31}),w=spr(a,word,W*k,H*k,{order:32});
  return{group,duration:d,update(t){const p=life(t,d,.2),j=Math.max(0,1-t*2)*.07*o.strength,x=Math.sin(t*67)*j,y=Math.cos(t*83)*j;b(x,y,0,p*(1+.04*Math.sin(t*22)),1,Math.sin(t*5)*.04);w(x,y,.01,life(t-.05,d-.05,.28),1,-.08)},
  sound(ac,out,t0){tone(ac,out,t0,.45,190,40,{gain:.55});hiss(ac,out,t0,.35,{freq:1400,gain:.3});tone(ac,out,t0+.02,.18,600,200,{type:'square',gain:.08})}}});

}
{
/* d_2: screen effects. overlay() scales from the canvas width/height; group is empty.
   camera() of shake/zoom changes position/roll/fov: the director must re-place the camera and reset fov every frame. */
const INK='#17121a',FONT='"Noto Sans Telugu","Arial Black",system-ui,sans-serif';
const base=(duration,rest)=>({group:new T.Group(),duration,update(){},...rest});
const mod=(x,m=1)=>((x%m)+m)%m,TAU=Math.PI*2;
const rgba=(c,a)=>{const h=new T.Color(c).getHexString();return`rgba(${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4),16)},${clamp(a)})`};
function fit(g,text,maxW,max,maxLines=3){for(let s=max;;s*=.94){g.font=`900 ${s}px ${FONT}`;const lines=[];for(const para of String(text).split('\n')){let l=[];for(const w of para.split(/\s+/).filter(Boolean)){if(l.length&&g.measureText([...l,w].join(' ')).width>maxW){lines.push(l);l=[w]}else l.push(w)}lines.push(l)}
  if((lines.length<=maxLines&&lines.every(l=>g.measureText(l.join(' ')).width<=maxW))||s<9)return{s,lines}}}
function word(g,str,x,y,s,fill,edge=.3){g.lineJoin=g.lineCap='round';g.strokeStyle=INK;g.lineWidth=s*edge;g.strokeText(str,x,y+s*.07);g.strokeText(str,x,y);g.fillStyle=fill;g.fillText(str,x,y)}

/* long captions are shown in pages of at most 2 lines, following the highlighted word */
fx('Video caption','text',o=>{const text=o.text??'అరే మామా, బిర్యానీ ఎక్కడ దొరుకుతుంది?',all=String(text).split(/\s+/).filter(Boolean),words=all.length,d=o.duration||Math.max(2,words*.42),hi=o.color||'#ffd21f';
  return base(d,{overlay(g,w,h,t){if(t<0||t>=d||!words)return;const size=w*.085*o.scale,now=Math.floor(clamp(t/(d*.85),0,.999)*words);g.font=`900 ${size}px ${FONT}`;
      const rows=[[]];for(const wd of all){const r=rows[rows.length-1];if(r.length&&g.measureText([...r,wd].join(' ')).width>w*.82)rows.push([wd]);else r.push(wd)}
      let n=0,pi=0,from=0,lines;for(let i=0;i<rows.length;i+=2){const pg=rows.slice(i,i+2),c=pg.flat().length;if(now<n+c){lines=pg;from=n;break}n+=c}
      const long=Math.max(...lines.map(l=>g.measureText(l.join(' ')).width)),s=size*Math.min(1,w*.86/long);g.font=`900 ${s}px ${FONT}`;
      const lh=s*1.42,a=1-ease((t-d+.15)/.15),since=t-from/words*d*.85,p=.8+.2*pop(since/.22);
      g.save();g.globalAlpha=a;g.translate(w/2,h*(o.y??.74));g.scale(p,p);g.textBaseline='middle';g.textAlign='left';n=from;
      lines.forEach((l,i)=>{const y=(i-(lines.length-1)/2)*lh,sp=g.measureText(' ').width;let x=-g.measureText(l.join(' ')).width/2;for(const wd of l){const ww=g.measureText(wd).width;
          if(n===now){g.fillStyle=INK;g.beginPath();g.roundRect(x-s*.2,y-s*.8,ww+s*.4,s*1.56,s*.3);g.fill();g.fillStyle=hi;g.beginPath();g.roundRect(x-s*.13,y-s*.73,ww+s*.26,s*1.42,s*.25);g.fill();g.fillStyle=INK;g.fillText(wd,x,y)}
          else word(g,wd,x,y,s,'#ffffff');x+=ww+sp;n++}});g.restore()}})});

fx('Title card','text',o=>{const text=o.text??'హైదరాబాద్ కథలు',sub=o.sub??'మొదటి భాగం',d=o.duration||2.8,c=o.color||'#ff7a1a';
  return base(d,{overlay(g,w,h,t){if(t<0||t>=d)return;const out=ease((t-d+.3)/.3),R=Math.hypot(w,h),cx=w/2,cy=h*.45;g.save();g.globalAlpha=1-out;
      const bg=g.createRadialGradient(cx,cy,0,cx,cy,R*.7);bg.addColorStop(0,'#ffe25a');bg.addColorStop(.45,c);bg.addColorStop(1,'#7a1450');g.fillStyle=bg;g.fillRect(0,0,w,h);
      g.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<16;i++){const an=i/16*TAU+t*.25;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,an,an+TAU/32);g.fill()}
      for(let i=0;i<26;i++){const x=hash(i,0,o.seed)*w,y=mod(hash(i,1,o.seed)-t*.08)*h,r=w*(.008+.012*hash(i,2,o.seed))*(1+.4*Math.sin(t*6+i));g.fillStyle='#fff6b8';g.beginPath();for(let k=0;k<8;k++){const an=k/8*TAU,q=k%2?r*.35:r*1.4;g.lineTo(x+Math.cos(an)*q,y+Math.sin(an)*q)}g.fill()}
      const{s,lines}=fit(g,text,w*.84,w*.19*o.scale),lh=s*1.32,p=pop((t-.1)/.4);g.translate(cx,cy);g.rotate(-.045);g.save();g.scale(p,p);g.textAlign='center';g.textBaseline='middle';
      lines.forEach((l,i)=>{const y=(i-(lines.length-1)/2)*lh,str=l.join(' ');g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=s*.34;g.strokeText(str,0,y+s*.11);g.strokeText(str,0,y);g.strokeStyle='#fff';g.lineWidth=s*.11;g.strokeText(str,0,y);
        const gr=g.createLinearGradient(0,y-s*.55,0,y+s*.55);gr.addColorStop(0,'#fff27a');gr.addColorStop(.55,'#ffc414');gr.addColorStop(1,'#e8301c');g.fillStyle=gr;g.fillText(str,0,y)});g.restore();
      if(sub){const f=fit(g,sub,w*.7,w*.075*o.scale,1),sw=g.measureText(f.lines[0].join(' ')).width+f.s*1.4,q=pop((t-.55)/.35),y=lines.length*lh/2+f.s*1.7;if(q>0){g.translate(0,y);g.scale(q,q);g.fillStyle=INK;g.beginPath();g.roundRect(-sw/2-4,-f.s*.95,sw+8,f.s*1.9+5,f.s*.6);g.fill();g.fillStyle='#1fb7a6';g.beginPath();g.roundRect(-sw/2,-f.s*.95+4,sw,f.s*1.9-7,f.s*.55);g.fill();g.textAlign='center';g.textBaseline='middle';word(g,f.lines[0].join(' '),0,0,f.s,'#fff',.24)}}
      g.restore()},
    sound(ac,out,t0){hiss(ac,out,t0,.4,{type:'bandpass',freq:900,gain:.35,attack:.25});[523,659,784,1047].forEach((f,i)=>tone(ac,out,t0+.2+i*.09,.8-i*.08,f,f,{type:'triangle',gain:.2}))}})});

fx('Camera shake','camera',o=>{const d=o.duration||.9,k=o.strength*o.scale;
  return base(d,{camera(cam,t){if(t<0||t>=d)return;const e=Math.pow(1-t/d,1.6)*k,n=(f,p)=>Math.sin(t*f+p+o.seed)*.65+Math.sin(t*f*1.73+p*2.3)*.35;cam.translateX(n(61,0)*.16*e);cam.translateY(n(73,2)*.16*e);cam.rotateZ(n(47,4)*.03*e)},
    sound(ac,out,t0){tone(ac,out,t0,d,90,32,{gain:.55});hiss(ac,out,t0,d,{freq:320,gain:.45,attack:.005,release:d*.85,seed:3})}})});

fx('Zoom punch','camera',o=>{const d=o.duration||1,k=clamp(.28*o.strength,0,.7);
  return base(d,{camera(cam,t){if(t<0||t>=d)return;const z=t<.14?ease(t/.14)*1.08:t<.24?lerp(1.08,1,ease((t-.14)/.1)):t<d-.25?1:1-ease((t-d+.25)/.25);cam.fov*=1-k*z},
    overlay(g,w,h,t){const a=t<0?0:clamp(1-t/.3);if(a<=0)return;g.strokeStyle=`rgba(255,255,255,${a*.7})`;g.lineCap='round';for(let i=0;i<26;i++){const an=hash(i,0,o.seed)*TAU,R=Math.hypot(w,h)/2,r=R*(.6+.3*hash(i,1,o.seed));g.lineWidth=w*(.004+.008*hash(i,2,o.seed));g.beginPath();g.moveTo(w/2+Math.cos(an)*r,h/2+Math.sin(an)*r);g.lineTo(w/2+Math.cos(an)*R,h/2+Math.sin(an)*R);g.stroke()}},
    sound(ac,out,t0){hiss(ac,out,t0,.18,{type:'bandpass',freq:1800,gain:.4,attack:.12,release:.05});tone(ac,out,t0+.13,.3,160,45,{gain:.55})}})});

fx('White flash','screen',o=>{const d=o.duration||.6,c=o.color||'#ffffff';
  return base(d,{overlay(g,w,h,t){if(t<0||t>=d)return;const a=(t<.05?t/.05:Math.pow(1-(t-.05)/(d-.05),2))*Math.min(1,o.strength);g.fillStyle=rgba(c,a);g.fillRect(0,0,w,h)},
    sound(ac,out,t0){hiss(ac,out,t0,.45,{type:'highpass',freq:3000,gain:.3,attack:.005,release:.4});tone(ac,out,t0,.4,2400,1200,{gain:.18})}})});

/* opts.cx, cy: focus point as screen fraction */
fx('Focus lines','screen',o=>{const d=o.duration||2,c=o.color||INK;
  return{...base(d),loop:true,overlay(g,w,h,t){const cx=w*(o.cx??.5),cy=h*(o.cy??.45),R=Math.hypot(w,h),f=Math.floor(mod(t,4)*12),n=Math.round(90*clamp(o.strength,.4,2)),in_=ease(t/.15);
      g.fillStyle=c;for(let i=0;i<n;i++){const an=(i+hash(i,f,o.seed)*.8)/n*TAU,r0=w*(.38+.26*hash(i,f+99,o.seed))/o.scale+(1-in_)*R*.5,wd=.004+.014*Math.pow(hash(i,f+7,o.seed),2),ca=Math.cos(an),sa=Math.sin(an),
          r=r0*(1/Math.hypot(ca,sa*.72));g.beginPath();g.moveTo(cx+ca*r,cy+sa*r);g.lineTo(cx+Math.cos(an-wd)*R,cy+Math.sin(an-wd)*R);g.lineTo(cx+Math.cos(an+wd)*R,cy+Math.sin(an+wd)*R);g.fill()}},
    sound(ac,out,t0){hiss(ac,out,t0,.7,{type:'bandpass',freq:2400,q:1.5,gain:.3,attack:.3,release:.35});tone(ac,out,t0,.7,220,660,{type:'triangle',gain:.14})}}});

/* colour moods: tint + vignette + particles; fade in .4 s, hold while looping */
function mood(name,{tint,mode,edge,extra,snd}){fx(name,'screen',o=>({...base(o.duration||3),loop:true,overlay(g,w,h,t){const k=ease(t/.4)*o.strength,cx=w/2,cy=h*.46,R=Math.hypot(w,h)/2;g.save();
    g.fillStyle=rgba(o.color||tint,mode*k);g.fillRect(0,0,w,h);const v=g.createRadialGradient(cx,cy,R*.34,cx,cy,R*1.02);v.addColorStop(0,rgba(edge,0));v.addColorStop(.6,rgba(edge,.3*k));v.addColorStop(1,rgba(edge,.82*k));g.fillStyle=v;g.fillRect(0,0,w,h);extra(g,w,h,t,clamp(k),o);g.restore()},sound:snd}))}
mood('Mood warm',{tint:'#ff9a2a',mode:.17,edge:'#8a2c00',extra(g,w,h,t,k,o){for(let i=0;i<18;i++){const x=hash(i,0,o.seed)*w+Math.sin(t+i)*w*.03,y=mod(hash(i,1,o.seed)-t*(.03+.04*hash(i,3,o.seed)))*h,r=w*(.012+.03*hash(i,2,o.seed)),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(255,240,170,${.75*k*(.6+.4*Math.sin(t*2+i))})`);q.addColorStop(1,'rgba(255,200,90,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}},
  snd(ac,out,t0){[392,494,587].forEach(f=>tone(ac,out,t0,2.5,f,f,{gain:.12}))}});
mood('Mood cold',{tint:'#2f7dff',mode:.22,edge:'#04163f',extra(g,w,h,t,k,o){for(let i=0;i<34;i++){const x=hash(i,0,o.seed)*w+Math.sin(t*1.3+i)*w*.035,y=mod(hash(i,1,o.seed)+t*(.05+.08*hash(i,3,o.seed)))*h;g.fillStyle=`rgba(225,245,255,${.85*k})`;g.beginPath();g.arc(x,y,w*(.003+.007*hash(i,2,o.seed)),0,TAU);g.fill()}},
  snd(ac,out,t0){hiss(ac,out,t0,3,{type:'bandpass',freq:500,q:3,gain:.45,attack:1,release:1,seed:5});tone(ac,out,t0,3,370,330,{gain:.06})}});
mood('Mood sad',{tint:'#3c4560',mode:.36,edge:'#05060f',extra(g,w,h,t,k,o){g.strokeStyle=`rgba(175,200,255,${.5*k})`;g.lineWidth=Math.max(1,w*.004);g.lineCap='round';for(let i=0;i<45;i++){const x=hash(i,0,o.seed)*w*1.2-w*.1,y=mod(hash(i,1,o.seed)+t*(.7+.3*hash(i,2,o.seed)))*h*1.1-h*.05,l=h*.045;g.beginPath();g.moveTo(x,y);g.lineTo(x-l*.18,y+l);g.stroke()}},
  snd(ac,out,t0){[440,415,349,330].forEach((f,i)=>tone(ac,out,t0+i*.55,.9,f,f*.985,{type:'triangle',gain:.24}))}});

/* transitions: screen fully covered at duration/2 (cut there). opts.mode 'both' (default) | 'out' (end covered) | 'in' (start covered) */
const cover=(t,d,mode)=>mode==='out'?ease(t/d):mode==='in'?1-ease(t/d):t<d/2?ease(t/(d*.45)):1-ease((t-d*.55)/(d*.45));
fx('Fade','transition',o=>{const d=o.duration||1.2,c=o.color||'#000000';return base(d,{overlay(g,w,h,t){const a=cover(clamp(t,0,d),d,o.mode||'both');if(a>0){g.fillStyle=rgba(c,a);g.fillRect(0,0,w,h)}}})});

fx('Wipe','transition',o=>{const d=o.duration||1,c=o.color||'#ffd21f',mode=o.mode||'both';
  return base(d,{overlay(g,w,h,t){const p=clamp(t/d),sk=h*.32,full=w+sk;let a,b;/* band [a,b] in sheared x */
      const E=ease(mode==='both'?(p<.5?p/.45:(p-.55)/.45):p);if(mode==='in'){a=E*full;b=full}else if(mode==='out'){a=0;b=E*full}else if(p<.5){a=0;b=E*full}else{a=E*full;b=full}if(b-a<1)return;
      const bar=(x0,x1,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x0,0);g.lineTo(x1,0);g.lineTo(x1-sk,h);g.lineTo(x0-sk,h);g.fill()},u=w*.03,lead=b<full-.5,trail=a>.5;
      const x0=trail?a:-u,x1=lead?b:full+u;bar(x0-(trail?u*3.6:0),x1+(lead?u*3.6:0),INK);bar(x0-(trail?u*2.8:0),x1+(lead?u*2.8:0),'#ff3d7f');bar(x0-(trail?u*1.4:0),x1+(lead?u*1.4:0),'#1fc4b4');bar(x0,x1,c);
      g.save();g.beginPath();g.moveTo(x0,0);g.lineTo(x1,0);g.lineTo(x1-sk,h);g.lineTo(x0-sk,h);g.clip();g.fillStyle='rgba(255,255,255,.28)';const st=w*.085;for(let j=0,y=0;y<h+st;y+=st,j++)for(let x=(j%2)*st/2;x<w;x+=st){g.beginPath();g.arc(x,y,st*.17,0,TAU);g.fill()}g.restore()},
    sound(ac,out,t0){hiss(ac,out,t0,d*.55,{type:'bandpass',freq:1100,gain:.45,attack:d*.4,release:d*.12});hiss(ac,out,t0+d*.5,d*.5,{type:'bandpass',freq:700,gain:.35,attack:.04,seed:4})}})});

fx('Iris wipe','transition',o=>{const d=o.duration||1.2,c=o.color||'#0d0a10',mode=o.mode||'both';
  return base(d,{overlay(g,w,h,t){const a=cover(clamp(t,0,d),d,mode);if(a<=.001)return;const cx=w*(o.cx??.5),cy=h*(o.cy??.45),r=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))*(1-a);
      g.fillStyle=c;g.beginPath();g.rect(0,0,w,h);if(r>.5)g.arc(cx,cy,r,0,TAU,true);g.fill();if(r>.5){g.strokeStyle='#ffd21f';g.lineWidth=w*.022;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke()}},
    sound(ac,out,t0){tone(ac,out,t0,d*.45,900,200,{type:'triangle',gain:.25});tone(ac,out,t0+d*.55,d*.45,200,900,{type:'triangle',gain:.25})}})});

}
return{makeFx,FX}}
