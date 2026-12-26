/* node shots/render.mjs shots/jam.js outdir  [env PART, PARTS | TIMES="1,9,14" for test stills, SCALE] */
import {open} from '../tools/browser.mjs';import fs from 'fs';import path from 'path';
const[file,out]=process.argv.slice(2),root=process.cwd();fs.mkdirSync(out,{recursive:true});
const{p,close}=await open(root);
const info=await p.evaluate(async([rel,scale])=>{const T=LIB.T,s=await import(rel),W=Math.round(s.size[0]*scale),H=Math.round(s.size[1]*scale);await LIB.load(...s.parts);
 const{makeRenderer}=await import('./00_core/ricks_style_kit.js'),{makeStage}=await import('./00_core/stage.js');const R=makeRenderer(W,H),st=makeStage(R),world=new T.Group();st.cam.aspect=W/H;
 const tick=await s.build(LIB,world);tick(0);st.show({group:world,setNight(){},update(){}});st.setNight(false);
 const d=st.sun.position.clone().sub(st.c).normalize();st.sun.shadow.mapSize.set(3072,3072);st.sun.shadow.map?.dispose();st.sun.shadow.map=null;st.cam.near=.05;
 window.frame=t=>{tick(t);const q=s.shadowAt(t),v=new T.Vector3(...q.at),h=q.half;Object.assign(st.sun.shadow.camera,{left:-h,right:h,top:h,bottom:-h,near:1,far:320});st.sun.shadow.camera.updateProjectionMatrix();st.sun.target.position.copy(v);st.sun.target.updateMatrixWorld();st.sun.position.copy(v).addScaledVector(d,130);
  const c=s.camera(t);st.cam.fov=c[6];st.cam.position.set(c[0],c[1],c[2]);st.cam.lookAt(c[3],c[4],c[5]);s.post(st.cam,t);st.cam.updateProjectionMatrix();st.sync();st.render();return R.domElement.toDataURL('image/jpeg',.93)};
 window.audio=async()=>{const A=new OfflineAudioContext(1,44100*s.seconds,44100);s.sounds(A);const d=(await A.startRendering()).getChannelData(0);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));const g=m>0?.7/m:1,pcm=new Int16Array(d.length);for(let i=0;i<d.length;i++)pcm[i]=d[i]*g*32767;const u=new Uint8Array(pcm.buffer);let b='';for(let i=0;i<u.length;i+=32768)b+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(b)};
 return{n:s.seconds*s.fps,fps:s.fps}},['./'+path.relative(root,path.resolve(file)),+(process.env.SCALE||1)]);
const save=async(t,name)=>fs.writeFileSync(`${out}/${name}.jpg`,Buffer.from((await p.evaluate(t=>window.frame(t),t)).split(',')[1],'base64'));
if(process.env.AUDIO){fs.writeFileSync(out+'/sfx.raw',Buffer.from(await p.evaluate(()=>window.audio()),'base64'))}
else if(process.env.TIMES){let k=0;for(const t of process.env.TIMES.split(','))await save(+t,String(k++).padStart(3,'0'))}
else{const part=+(process.env.PART||0),parts=+(process.env.PARTS||1),a=Math.floor(info.n*part/parts),b=Math.floor(info.n*(part+1)/parts);for(let i=a;i<b;i++){await save(i/info.fps,'f'+String(i).padStart(5,'0'));console.log('frame',i,'of',a,b)}}
await close();
