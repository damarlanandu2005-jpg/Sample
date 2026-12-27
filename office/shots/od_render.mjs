/* node shots/render.mjs shots/jam.js outdir  [env PART, PARTS | TIMES="1,9,14" for test stills, SCALE] */
import {open} from './browser_log.mjs';import fs from 'fs';import path from 'path';
const[file,out]=process.argv.slice(2),root=process.cwd();fs.mkdirSync(out,{recursive:true});
const{p,close}=await open(root);
const info=await p.evaluate(async([rel,scale])=>{const T=LIB.T,s=await import(rel),W=Math.round(s.size[0]*scale),H=Math.round(s.size[1]*scale);await LIB.load(...s.parts);
 const{makeRenderer}=await import('./00_core/ricks_style_kit.js'),{makeStage}=await import('./00_core/stage.js');const R=makeRenderer(W,H),st=makeStage(R),world=new T.Group();st.cam.aspect=W/H;
 const tick=await s.build(LIB,world);tick(0);st.show({group:world,setNight(){},update(){}});st.setNight(false);st.ground.position.y=-.4;
 const d=st.sun.position.clone().sub(st.c).normalize();st.sun.shadow.mapSize.set(3072,3072);st.sun.shadow.map?.dispose();st.sun.shadow.map=null;st.cam.near=.05;

 /* CINEMA LENS: scene -> buffer with depth -> half-size blur -> composite, grade, vignette. Words and symbols are drawn after, so they stay crisp. */
 const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(W,H,T.UnsignedIntType)}),half=new T.WebGLRenderTarget(W>>1,H>>1,{type:T.HalfFloatType,depthBuffer:false});
 const q=new T.Mesh(new T.PlaneGeometry(2,2)),oc=new T.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;
 const u={c:{value:rt.texture},z:{value:rt.depthTexture},b:{value:half.texture},px:{value:new T.Vector2(1/W,1/H)},near:{value:.05},far:{value:1},focus:{value:5},amt:{value:1},R:{value:H*.0095},m:{value:new T.Vector2()}};
 const head=`varying vec2 v;uniform sampler2D c,z,b;uniform vec2 px;uniform float near,far,focus,amt,R;uniform vec2 m;
  float dist(vec2 p){float d=texture2D(z,p).x*2.-1.;return 2.*near*far/(far+near-d*(far-near));}
  vec3 tx(sampler2D s,vec2 p){vec3 k=texture2D(s,p).rgb;return any(isnan(k))||any(isinf(k))?vec3(1.):clamp(k,0.,24.);}
  float coc(float d){return clamp(abs(d-focus)/d*amt*1.25-.09,0.,1.);}`,vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const blur=new T.ShaderMaterial({uniforms:u,vertexShader:vs,depthTest:false,fragmentShader:head+`void main(){float d0=dist(v),r0=coc(d0);vec3 sum=tx(c,v);float w=1.;
   for(int i=1;i<40;i++){float f=float(i),a=f*2.39996,rr=sqrt(f/40.);vec2 p=v+vec2(cos(a),sin(a))*rr*R*px;float d=dist(p),r=coc(d);if(d>d0)r=min(r,r0*1.5);float k=smoothstep(rr-.15,rr+.05,max(r,r0*step(d0,d)));sum+=mix(sum/w,tx(c,p),k);w+=1.;}
   gl_FragColor=vec4(sum/w,1.);}`});
 const comp=new T.ShaderMaterial({uniforms:u,vertexShader:vs,depthTest:false,fragmentShader:head+`void main(){float r=coc(dist(v));vec3 col=mix(tx(c,v),.25*(tx(b,v+px*vec2(1.5,.6))+tx(b,v+px*vec2(-.6,1.5))+tx(b,v-px*vec2(1.5,.6))+tx(b,v-px*vec2(-.6,1.5))),smoothstep(.04,.3,r));
   float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,1.18);col*=mix(vec3(.96,.99,1.05),vec3(1.06,1.01,.94),smoothstep(.05,.8,l));
   col*=mix(vec3(1.),vec3(1.07,1.,.9),m.x);col=mix(col,col*vec3(1.16,.93,.74)+vec3(.015,.004,.0),m.y);vec2 e=(v-.5)*vec2(1.,1.15);col*=1.-.14*smoothstep(.28,.75,length(e));gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});
 const onTop=()=>world.traverse(o=>{if(o.isSprite&&o.material.depthTest===false)o.layers.set(1)});
 const shoot=t=>{onTop();const L=s.lens(t);u.m.value.set(...s.mood(t));u.focus.value=L.focus;u.amt.value=L.amount;u.near.value=st.cam.near;u.far.value=st.cam.far;
  st.cam.layers.set(0);R.setRenderTarget(rt);R.render(st.S,st.cam);
  q.material=blur;R.setRenderTarget(half);R.render(q,oc);q.material=comp;R.setRenderTarget(null);R.render(q,oc);
  st.cam.layers.set(1);R.autoClear=false;R.shadowMap.autoUpdate=false;R.clearDepth();R.render(st.S,st.cam);R.autoClear=true;R.shadowMap.autoUpdate=true;st.cam.layers.set(0)};
 const out2=document.createElement('canvas');out2.width=W;out2.height=H;const o2=out2.getContext('2d');
 window.frame=t=>{tick(t);const q=s.shadowAt(t),v=new T.Vector3(...q.at),h=q.half;Object.assign(st.sun.shadow.camera,{left:-h,right:h,top:h,bottom:-h,near:1,far:320});st.sun.shadow.camera.updateProjectionMatrix();st.sun.target.position.copy(v);st.sun.target.updateMatrixWorld();st.sun.position.copy(v).addScaledVector(d,130);
  const c=s.camera(t);st.cam.fov=c[6];st.cam.position.set(c[0],c[1],c[2]);st.cam.lookAt(c[3],c[4],c[5]);st.cam.rotateZ(c[7]||0);s.post(st.cam,t);st.cam.updateProjectionMatrix();st.sync();shoot(t);o2.drawImage(R.domElement,0,0);s.caption(o2,W,H,t);return out2.toDataURL('image/jpeg',.93)};
 window.audio=async()=>{const A=new OfflineAudioContext(1,44100*s.seconds,44100);s.sounds(A);const d=(await A.startRendering()).getChannelData(0);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));const g=m>0?.7/m:1,pcm=new Int16Array(d.length);for(let i=0;i<d.length;i++)pcm[i]=d[i]*g*32767;const u=new Uint8Array(pcm.buffer);let b='';for(let i=0;i<u.length;i+=32768)b+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(b)};
 return{n:s.seconds*s.fps,fps:s.fps}},['./'+path.relative(root,path.resolve(file)),+(process.env.SCALE||1)]);
const save=async(t,name)=>fs.writeFileSync(`${out}/${name}.jpg`,Buffer.from((await p.evaluate(t=>window.frame(t),t)).split(',')[1],'base64'));
if(process.env.AUDIO){fs.writeFileSync(out+'/sfx.raw',Buffer.from(await p.evaluate(()=>window.audio()),'base64'))}
else if(process.env.TIMES){let k=0;for(const t of process.env.TIMES.split(','))await save(+t,String(k++).padStart(3,'0'))}
else{const part=+(process.env.PART||0),parts=+(process.env.PARTS||1),a=Math.floor(info.n*part/parts),b=Math.floor(info.n*(part+1)/parts);for(let i=a;i<b;i++){await save(i/info.fps,'f'+String(i).padStart(5,'0'));console.log('frame',i,'of',a,b)}}
await close();
