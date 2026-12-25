/* Builds the meshes of one city tile away from the screen thread. */
import {ShapeUtils,Vector2} from './vendor/three.module.js';
let G,H;
export const hex=h=>[h>>16&255,h>>8&255,h&255];
function ground(x,z){let u=(x-G.x0)/G.step,v=(z-G.z0)/G.step;u=Math.max(0,Math.min(G.cols-1.001,u));v=Math.max(0,Math.min(G.rows-1.001,v));
  const i=u|0,j=v|0,a=u-i,b=v-j,h=(i,j)=>H[j*G.cols+i]/10;
  return a+b<=1?h(i,j)+(h(i+1,j)-h(i,j))*a+(h(i,j+1)-h(i,j))*b:h(i+1,j+1)+(h(i,j+1)-h(i+1,j+1))*(1-a)+(h(i+1,j)-h(i+1,j+1))*(1-b)}
const WALL=[[0xf2e3c6,0xf4c9a8,0xcfe3d6,0xf6dc8e,0xd9d4f0,0xffffff,0xe9b7a3],[0xf0ead8,0xd8c3a5,0xbfd3e0,0xf3d1b0],[0xf6c453,0xe98a6d,0x7fc4b8,0x9db6e8],[0xddd6c8,0xc9bba4],[0xaac4d6,0xc4d4de,0xd9d9d9],[0xf5d58a],[0xffffff,0xf1d9d9],[0xf7efe0,0xf0a860],[0xfaf3e4],[0xb9cbe0,0xe0c9b9],[0xe8f0e0]].map(a=>a.map(hex));
const ROOF=[hex(0xb9a892),hex(0xa8a59c),hex(0x9c8f82),hex(0xb5563f)];
class Mesh{constructor(){this.p=[];this.c=[];this.w=[];this.b=[];this.at=[0,1e9,0]}
  tri(a,b,c,col,wa,wb,wc){this.p.push(...a,...b,...c);this.c.push(...col,...col,...col);this.w.push(...(wa||[-1,0]),...(wb||[-1,0]),...(wc||[-1,0]));this.b.push(...this.at,...this.at,...this.at)}
  done(){return{p:new Float32Array(this.p),c:new Uint8Array(this.c),w:new Float32Array(this.w),b:new Float32Array(this.b)}}}
function prism(m,pts,y0,y1,base,wall,roof,windows){let A=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];A+=a[0]*b[1]-b[0]*a[1]}
  if(A<0)pts.reverse();let run=0;
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u0=windows?run:-1,u1=windows?run+L:-1,v0=y0-base,v1=y1-base;run+=L;
    const p=[a[0],y0,a[1]],q=[b[0],y0,b[1]],r=[b[0],y1,b[1]],s=[a[0],y1,a[1]];
    m.tri(p,r,q,wall,[u0,v0],[u1,v1],[u1,v0]);m.tri(p,s,r,wall,[u0,v0],[u0,v1],[u1,v1])}
  for(const f of ShapeUtils.triangulateShape(pts.map(p=>new Vector2(p[0],p[1])),[])){const[a,b,c]=f.map(i=>[pts[i][0],y1,pts[i][1]]);
    const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);up>0?m.tri(a,b,c,roof):m.tri(a,c,b,roof)}}
const ROADC=[0x6b6a70,0x77746f,0x45444c,0x4c4a50,0x3c3b44,0xa9805a].map(hex);
function ribbon(m,pts,width,col,lift){const P=[pts[0]];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6)||1;for(let k=1;k<=n;k++)P.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}
  const E=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*width/2,nz=dx/l*width/2,y=Math.max(ground(p[0],p[1]),.6)+lift;return[[p[0]+nx,y,p[1]+nz],[p[0]-nx,y,p[1]-nz]]});
  for(let i=1;i<E.length;i++){const[a,b]=E[i-1],[c,d]=E[i];m.tri(a,c,b,col);m.tri(b,c,d,col)}}
function reader(buf,off=0){const v=new DataView(buf);let o=off;return{u8:()=>v.getUint8(o++),i8:()=>v.getInt8(o++),u16:()=>(o+=2,v.getUint16(o-2,true)),i16:()=>(o+=2,v.getInt16(o-2,true)),u32:()=>(o+=4,v.getUint32(o-4,true)),get end(){return o>=buf.byteLength}}}
const road=(r,cx,cz)=>{const type=r.u8(),width=r.u8()/10,n=r.u16(),pts=[];for(let i=0;i<n;i++)pts.push([cx+r.i16()/10,cz+r.i16()/10]);return{type,width,pts}};
const files=new Map,file=g=>{let p=files.get(g);if(!p)files.set(g,p=fetch(`data/g/${g}.bin`).then(r=>{if(!r.ok){files.delete(g);throw Error('download failed')}return r.arrayBuffer()}));return p};
async function tile({ix,iz,at:[g,off,len]}){const buf=(await file(g)).slice(off,off+len),r=reader(buf),nb=r.u32(),nr=r.u32(),ni=r.u32(),cx=ix*1000+500,cz=iz*1000+500,m=new Mesh();
  const B=[];for(let k=0;k<nb;k++){const type=r.u8(),n=r.u8(),h=r.u16()/10,pts=[];for(let i=0;i<n;i++)pts.push([cx+r.i16()/10,cz+r.i16()/10]);B.push({type,h,pts})}
  const roads=[];for(let k=0;k<nr;k++)roads.push(road(r,cx,cz));
  const items=[];for(let k=0;k<ni;k++){const t=r.u8();items.push([t,cx+r.i16()/10,cz+r.i16()/10])}
  /* one map of taken ground for the whole tile (1 m squares): 1 road, 2 building, 3 object. Nothing is placed on a taken square. */
  const O=new Uint8Array(1e6),x0=ix*1000,z0=iz*1000,cell=(x,z)=>{const i=Math.floor(x-x0),j=Math.floor(z-z0);return i<0||j<0||i>999||j>999?-1:j*1000+i};
  const disc=(x,z,rad,v)=>{for(let dz=-Math.ceil(rad);dz<=rad;dz++)for(let dx=-Math.ceil(rad);dx<=rad;dx++)if(dx*dx+dz*dz<=rad*rad){const c=cell(x+dx,z+dz);if(c>=0)O[c]=v}};
  const free=(x,z,rad)=>{if(cell(x,z)<0||HOLES.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]+rad))return false;for(let dz=-Math.ceil(rad);dz<=rad;dz+=1)for(let dx=-Math.ceil(rad);dx<=rad;dx+=1)if(dx*dx+dz*dz<=rad*rad){const c=cell(x+dx,z+dz);if(c>=0&&O[c])return false}return true};
  const near=new Map;for(const o of roads){for(let i=1;i<o.pts.length;i++){const a=o.pts[i-1],b=o.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<=L;s+=1){const x=a[0]+(b[0]-a[0])*s/(L||1),z=a[1]+(b[1]-a[1])*s/(L||1);disc(x,z,o.width/2+.3,1);if(s%8<1){const k=(x>>5)+','+(z>>5);let l=near.get(k);if(!l)near.set(k,l=[]);l.push([x,z])}}}}
  const roadDist=(x,z)=>{let d=1e9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of near.get(((x>>5)+i)+','+((z>>5)+j))||[])d=Math.min(d,Math.hypot(p[0]-x,p[1]-z));return d};
  const inst=[],put=(name,x,z,ry,sx=1,sy=sx,sz=sx,lift=0,tilt=0)=>{const i=ID[name];if(i===undefined)return;inst.push(i,x,Math.max(ground(x,z),.5)+lift,z,ry,sx,sy,sz,tilt)};
  /* rectangle test and marking on the ground map */
  const rect=(x,z,ux,uz,w,d,mark)=>{let hit=0,all=0;for(let a=-w/2+.5;a<w/2;a+=1)for(let b=-d/2+.5;b<d/2;b+=1){const c=cell(x+ux*a-uz*b,z+uz*a+ux*b);if(c<0)continue;all++;if(mark)O[c]=mark;else if(O[c]===2||O[c]===1)hit++}return all?hit/all:0};
  for(const b of B){const{pts,h,type}=b,n=pts.length;let x=0,z=0;for(const p of pts){x+=p[0];z+=p[1]}x/=n;z/=n;if(HOLES.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]))continue;
    const gy=Math.max(ground(x,z),.5),s=Math.abs(Math.round(x*7+z*13)),W=WALL[type]||WALL[3];
    /* the box the footprint fits in, along its longest side */
    let e=0,best=0,area=0;for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L>best){best=L;e=i}area+=p[0]*q[1]-q[0]*p[1]}area=Math.abs(area)/2;
    let ux=(pts[(e+1)%n][0]-pts[e][0])/best,uz=(pts[(e+1)%n][1]-pts[e][1])/best;const U=pts.map(p=>p[0]*ux+p[1]*uz),V=pts.map(p=>-p[0]*uz+p[1]*ux),mu=(Math.max(...U)+Math.min(...U))/2,mv=(Math.max(...V)+Math.min(...V))/2;
    let w=Math.max(...U)-Math.min(...U),d=Math.max(...V)-Math.min(...V),bx=mu*ux-mv*uz,bz=mu*uz+mv*ux,done=false;
    if(w>3&&d>3&&area/(w*d)>.55){
      /* face the nearest road */
      let f=null,fd=Infinity;for(const[nx,nz,wide,deep]of[[-uz,ux,w,d],[uz,-ux,w,d],[ux,uz,d,w],[-ux,-uz,d,w]]){const q=roadDist(bx+nx*(deep/2+4),bz+nz*(deep/2+4))+deep*.01;if(q<fd){fd=q;f=[nx,nz,wide,deep]}}
      const[nx,nz,wide,deep]=f,tx=nz,tz=-nx;
      const list=KINDS[type==1?(h>28?'tower':'flat'):type==2?'shop':type==4?'office':type==6?'school':type==7?'hospital':type==8?'temple':type==9?'mall':type==10?'mosque':type==5?'church':h>12?'flat':'house'];
      const pick=list.map((name,i)=>{const S=CAT[ID[name]];if(!S)return null;const k=Math.max(1,Math.min(5,Math.round(wide/(S.size[0]*Math.min(1.2,deep/S.size[2])))));
        return{name,k,S,score:Math.abs(Math.log(wide/k/S.size[0]))+Math.abs(Math.log(deep/S.size[2]))+.8*Math.abs(Math.log(h/S.size[1]))+((s+i*7)%11)*.06}}).filter(Boolean).sort((a,b)=>a.score-b.score)[0];
      if(pick){const{S,k}=pick;let shrink=.9,px=bx,pz=bz;
        for(let t=0;t<7&&rect(px,pz,tx,tz,wide*shrink,deep*shrink)>.01;t++){if(t<2){px-=nx*1.2;pz-=nz*1.2}else shrink*=.88}
        const mw=wide*shrink/k,sx=mw*.94/S.size[0],sz=deep*shrink/S.size[2],sy=Math.max(.45,Math.min(1.5,h/S.size[1]));
        if(sx>.22&&sz>.22&&sx<2&&sz<2&&rect(px,pz,tx,tz,wide*shrink,deep*shrink)<.02){done=true;const ry=Math.atan2(nx,nz);
          for(let j=0;j<k;j++){const o=(j-(k-1)/2)*mw,qx=px+tx*o,qz=pz+tz*o,c=Math.cos(ry),sn=Math.sin(ry),ax=S.c[0]*sx,az=S.c[1]*sz;
            inst.push(ID[pick.name],qx-ax*c-az*sn,gy,qz+ax*sn-az*c,ry,sx,sy,sz,0);
            /* the simple box of the same building, hidden while the real one is shown */
            const corner=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[qx+tx*a*mw*.47+nx*b*deep*shrink/2,qz+tz*a*mw*.47+nz*b*deep*shrink/2]);
            m.at=[qx-ax*c-az*sn,gy,qz+ax*sn-az*c];prism(m,corner,gy-1,gy+h,gy,W[(s+j)%W.length],ROOF[(s+j)%ROOF.length],true);
            /* plinth: stays, so no building ever floats on a slope */
            m.at=[0,1e9,0];prism(m,corner.map(p=>[p[0],p[1]]),gy-4,gy+.06,gy,[176,164,142],[190,178,154],false)}
          rect(px,pz,tx,tz,wide*shrink+1,deep*shrink+1,2);bx=px;bz=pz}}}
    if(!done){const small=pts.map(p=>[x+(p[0]-x)*.93,z+(p[1]-z)*.93]);prism(m,small,gy-3,gy+h,gy,W[s%W.length],ROOF[s%ROOF.length],true);
      for(let a=-w/2;a<=w/2;a+=1)for(let c2=-d/2;c2<=d/2;c2+=1){const c=cell(bx+ux*a-uz*c2,bz+uz*a+ux*c2);if(c>=0)O[c]=2}}}
  /* for parked vehicles: nothing else standing there, and not across another road */
  const clear=(x,z,rad)=>{for(let dz=-Math.ceil(rad);dz<=rad;dz++)for(let dx=-Math.ceil(rad);dx<=rad;dx++)if(dx*dx+dz*dz<=rad*rad){const c=cell(x+dx,z+dz);if(c<0||O[c]>1)return false}return true};
  const crossing=(x,z,own,rad)=>roads.some(o=>o!==own&&o.pts.some((b,i)=>{if(!i)return false;const a=o.pts[i-1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<o.width/2+rad}));
  /* ---- extra homes, shops and lanes: the map data leaves much of the city empty ---- */
  const areas=AREAS.filter(a=>a.x1>x0&&a.x0<x0+1000&&a.z1>z0&&a.z0<z0+1000);
  const inside=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
  const landUse=(x,z)=>{for(const a of areas)if(x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1&&inside(a.p,x,z))return a.type;return null};
  const BLOCK=new Uint16Array(100);for(const b of B){const i=Math.floor((b.pts[0][0]-x0)/100),j=Math.floor((b.pts[0][1]-z0)/100);if(i>=0&&j>=0&&i<10&&j<10)BLOCK[j*10+i]++}
  const urban=(x,z)=>{const i=Math.floor((x-x0)/100),j=Math.floor((z-z0)/100);let n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const p=i+a,q=j+b;if(p>=0&&q>=0&&p<10&&q<10)n+=BLOCK[q*10+p]}return n>=4};
  const NOBUILD={park:1,water:1,sea:1,lake:1,beach:1,sand:1,woodland:1,sports:1,military:1,railway:1,apron:1,cemetery:1,wetland:1,parking:1,helipad:1,quarry:1};
  const flat=(x,z,r)=>{const h=[ground(x,z),ground(x-r,z-r),ground(x+r,z-r),ground(x-r,z+r),ground(x+r,z+r)],lo=Math.min(...h);return lo>.9&&Math.max(...h)-lo<r*.3+.6};
  /* one new building with its front towards (nx,nz); only on completely free, level ground */
  const tryBuild=(name,x,z,nx,nz,scale)=>{const i=ID[name],S=CAT[i];if(!S)return 0;const wide=S.size[0]*scale,deep=S.size[2]*scale,tx=nz,tz=-nx,cx0=x-nx*deep/2,cz0=z-nz*deep/2;
    if(!flat(cx0,cz0,Math.max(wide,deep)/2)||HOLES.some(q=>Math.hypot(cx0-q[0],cz0-q[1])<q[2]+wide))return 0;
    for(let a=-wide/2-1;a<=wide/2+1;a+=1)for(let b=-deep/2-.8;b<=deep/2+.2;b+=1){const c=cell(cx0+tx*a+nx*b,cz0+tz*a+nz*b);if(c<0||O[c])return 0}
    if(NOBUILD[landUse(cx0,cz0)])return 0;
    rect(cx0,cz0,tx,tz,wide+1.6,deep+1.2,2);
    const ry=Math.atan2(nx,nz),c=Math.cos(ry),sn=Math.sin(ry),ax=S.c[0]*scale,az=S.c[1]*scale,gy=Math.max(ground(cx0,cz0),.5),px=cx0-ax*c-az*sn,pz=cz0+ax*sn-az*c,s=Math.abs(Math.round(x*7+z*13)),h=S.size[1]*scale;
    inst.push(i,px,gy,pz,ry,scale,scale,scale,0);
    const corner=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[cx0+tx*a*wide*.47+nx*b*deep/2,cz0+tz*a*wide*.47+nz*b*deep/2]),W=name.startsWith('AP')?WALL[1]:name.startsWith('HS')?WALL[0]:WALL[3];
    m.at=[px,gy,pz];prism(m,corner,gy-1,gy+h*.85,gy,W[s%W.length],ROOF[s%ROOF.length],true);m.at=[0,1e9,0];prism(m,corner,gy-4,gy+.06,gy,[176,164,142],[190,178,154],false);
    return wide};
  const HOMES=['HS-001','HS-002','HS-003','HS-004','HS-005','HS-006','HC-001','HC-003','HC-004','HC-005','OC-002','OC-004','PT-005','HS-001','HS-003','HC-004'],
    MAIN=['HC-002','HC-006','CT-018','AP-001','AP-002','HC-003','AP-005','HC-002','AP-006','CT-019','OC-001','HC-006'],
    BIG=['CT-004','CT-005','CT-007','CT-002','CT-001','PB-001','PB-002','PB-004','PB-005','PB-006','CT-004','CT-005','PB-004'];
  const frontage=(o,all)=>{const big=o.type===2||o.type===4;let run=0;
    for(const side of[-1,1]){let wait=rnd(o.pts[0][0],side)*8;
      for(let i=1;i<o.pts.length;i++){const a=o.pts[i-1],b=o.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz*side,nz=ux*side;
        let s=wait;while(s<L){const x=a[0]+ux*s,z=a[1]+uz*s,h=rnd(x+side,z);if(!urban(x,z)){s+=25;continue}
          const set=big?(h<.035?BIG:MAIN):HOMES,name=set[(rnd(z,x+side)*set.length)|0],S=CAT[ID[name]];if(!S){s+=5;continue}
          const scale=.82+rnd(x,z+side)*.16,half=S.size[0]*scale/2,off=o.width/2+(big?3.3:1.3),qx=a[0]+ux*(s+half),qz=a[1]+uz*(s+half);
          const got=tryBuild(name,qx+nx*off,qz+nz*off,-nx,-nz,scale);s+=got?got+2+rnd(z,x)*3:4}
        wait=Math.max(0,s-L)}}};
  /* new lanes across open city ground, then homes along every road */
  const lanes=[];
  const laneRun=(horizontal,fixed)=>{let pts=[];const end=()=>{if(pts.length>7){const o={type:0,width:4.2,pts};lanes.push(o);for(const p of pts)disc(p[0],p[1],2.4,1)}pts=[]};
    for(let s=2;s<1000;s+=4){const x=horizontal?x0+s:x0+fixed,z=horizontal?z0+fixed:z0+s;
      let ok=urban(x,z)&&flat(x,z,3)&&!NOBUILD[landUse(x,z)]&&!HOLES.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]+8);
      if(ok)for(let k=-5;k<=5&&ok;k+=1){const c=cell(horizontal?x:x+k,horizontal?z+k:z);if(c<0||O[c]===2)ok=false}
      if(ok){let used=0;for(let k=-7;k<=7;k+=1){const c=cell(horizontal?x:x+k,horizontal?z+k:z);if(c>=0&&O[c]===1)used++}
        /* crossing an existing road is fine, running beside one is not */
        if(used&&used<9&&O[cell(x,z)]!==1)ok=false}
      if(ok)pts.push([x,z]);else end()}end()};
  for(let v=26;v<1000;v+=44)laneRun(true,v+Math.round(rnd(ix,v)*6-3));
  for(let v=60;v<1000;v+=132)laneRun(false,v);
  for(const o of roads)frontage(o);for(const o of lanes){frontage(o);roads.push(o)}
  /* roads with footpaths */
  for(const o of roads){const big=o.type===2||o.type===4;if(big){ribbon(m,o.pts,o.width+5.6,[188,180,164],.16)}
    ribbon(m,o.pts,o.width,ROADC[o.type],.25+o.type*.02);if(o.type===4)ribbon(m,o.pts,.22,[236,200,60],.36+o.type*.02)}
  /* kerbs, footpaths, lane markings, dividers, drains and manholes, laid along the road and tilted with the ground */
  const lay=(o,name,off,side,lift,every,keep,thin=1)=>{const S=CAT[ID[name]];if(!S)return;let run=0;
    for(let i=1;i<o.pts.length;i++){const a=o.pts[i-1],b=o.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1.5)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz*side,nz=ux*side,ry=Math.atan2(-uz,ux);
      const flip=name.startsWith('rd_kerb')&&side>0,step=every||S.size[0],n=Math.max(1,Math.round(L/step)),len=L/n;
      for(let k=0;k<n;k++){const s=(k+.5)*len,x=a[0]+ux*s+nx*off,z=a[1]+uz*s+nz*off;if(off&&[-.45,0,.45].some(q=>crossing(x+ux*len*q,z+uz*len*q,o,1)))continue;if(keep&&rnd(x,z)>keep)continue;
        const half=every?Math.min(len,S.size[0])/2:len/2,tilt=Math.atan2(Math.max(ground(x+ux*half,z+uz*half),.5)-Math.max(ground(x-ux*half,z-uz*half),.5),half*2);
        put(name,x,z,ry+(flip?Math.PI:0),every?1:len/S.size[0],1,thin,lift,flip?-tilt:tilt)}}};
  for(const o of roads){const big=o.type===2||o.type===4,top=.25+o.type*.02,E=o.width/2;
    if(big){for(const sd of[-1,1]){if(FULL)lay(o,'rd_footpath',E+1.9,sd,top-.19,0);lay(o,'rd_kerb',E,sd,top-.16,0)}
      if(o.type===2)lay(o,'rd_dashes',0,1,top-.112,0);else if(FULL){lay(o,(Math.round(o.pts[0][0])&1)?'rd_divider':'rd_barrier',0,1,top,0,0,.5)}
      lay(o,'rd_arrow',E*.5,1,top-.112,37);lay(o,'rd_manhole',E*.45,-1,top-.095,41)}
    else if(o.type===0||o.type===1){lay(o,'rd_drain',E+.9,1,.1,0,.7);lay(o,'rd_manhole',0,1,top-.095,23,.6)}}
  /* things along the roads */
  for(const o of roads){const big=o.type===2||o.type===4;let run=0;
    for(let i=1;i<o.pts.length;i++){const a=o.pts[i-1],b=o.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,ry=Math.atan2(-uz,ux);
      for(let s=(13-run%13)%13;s<L;s+=13){const k=Math.floor((run+s)/13),side=k&1?1:-1,x=a[0]+ux*s,z=a[1]+uz*s,h=rnd(x,z),E=o.width/2;
        const at=(off,sd=side)=>[x+nx*off*sd,z+nz*off*sd];
        const place=(name,off,rad,turn,sd=side,lift=0)=>{const p=at(off,sd);if(!free(p[0],p[1],rad))return false;put(name,p[0],p[1],turn,1,1,1,lift);disc(p[0],p[1],rad,3);return true};
        const face=sd=>Math.atan2(-nx*sd,-nz*sd);
        if(big&&k%2===0)place('lamp',E+1.3,.4,Math.atan2(nx*side,nz*side));
        if(!big&&k%2===0&&L>8){const p=at(E+.8,1);if(free(p[0],p[1],.3)){put('pole',p[0],p[1],ry);disc(p[0],p[1],.4,3)}}
        const tree=['neem','gulmohar','peepal','mango','coconut','ashoka','banyan'][(rnd(z,x)*7)|0];
        if(h<.5)place(tree,E+(big?3.6:2.6),1.6,h*40,-side);
        else if(h<.56)place(['fruitcart','teacart','mstall','stall','icecream','vendorcycle','vegbasket','fruitbasket','bullockcart'][(h*997|0)%9],E+2.2,1.5,face(-side),-side);
        else if(h<.62)place(['dustbin','postbox','drum','dustbin'][(h*991|0)%4],E+1,.6,face(-side),-side);
        else if(h<.66)place(['stop','noparking','dirboard','kmstone','cone','barricade','transformer','oldlamp'][(h*983|0)%8],E+1,.4,ry+Math.PI/2,-side);
        else if(h<.71)place(['cow','dog','goat','buffalo','dog','hen'][(h*977|0)%6],E+1.6,1.2,h*90,-side);
        else if(!big&&h<.86){const name=['bike','scooty','cycle','auto','scooty','bike','car','erickshaw','minitruck','sedan','suv','tractor','taxi','shareauto','pickup','jeep','minibus','police','ambulance','garbage','vendorcycle','tanker'][(h*971|0)%22],S=CAT[ID[name]];if(S&&o.width>4){const p=at(E-S.size[2]/2-.1),rad=S.size[0]/2;if(clear(p[0],p[1],rad)&&!crossing(p[0],p[1],o,rad)){put(name,p[0],p[1],ry,1,1,1,.3+o.type*.02);disc(p[0],p[1],rad,3)}}}}
      run+=L}}
  const nearest=(x,z)=>{let best=null,bd=20;for(const o of roads)for(let i=1;i<o.pts.length;i++){const a=o.pts[i-1],b=o.pts[i],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L)),d=Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z);if(d<bd){bd=d;best={ry:Math.atan2(-dz,dx),w:o.width,type:o.type}}}return best};
  for(const[t,x,z]of items){const q=nearest(x,z),ry=q?q.ry:rnd(x,z)*6.28,lift=q?.31+q.type*.02:0;
    if(t===0&&q){const i=ID.zebra;if(i!==undefined)put('zebra',x,z,ry,.5,1,q.w/7,lift)}else if(t===3&&q)put('breaker',x,z,ry,.5,1,q.w/7,lift);
    else{const name=t===1?'shelter':t===2?'neem':t===5?'signal':null;if(name){let p=[x,z];if(q&&t!==2)p=[x+Math.sin(ry)*(q.w/2+2),z+Math.cos(ry)*(q.w/2+2)];if(free(p[0],p[1],1)){put(name,p[0],p[1],ry);disc(p[0],p[1],1.5,3)}}}}
  /* empty ground: filled by what the land is used for. Every object keeps its own space. */
  const R={neem:2.6,mango:2.4,gulmohar:3,peepal:3,banyan:4,coconut:1.6,palm:1.6,ashoka:1.1,banana:2.2,casuarina:1.8,bush:1.2,flower:1.6,hedge:1.8,ferns:2,rock:1.2,cow:1.4,jungletree:5,jungle:11,pine:2,bamboo:2.6,rocks:5.6,cliff:13,farm:10.5,ferry:11,aeroplane:24,helicopter:8,train:15,railtrack:12.5,vegbasket:.3,buffalo:1.4,goat:.8,dog:.7,hen:.6,birds:1.2,chair:.5,cot:1.2,drum:.5,sacks:1,crate:.5,clothes:1.5,tank:1.8,wall:3,bike:1.1,cycle:1,bench:1,umbrella:4.5,boats:6,boat:5,nets:4.5,lifeguard:2,stall:1.4,mstall:2,play:9,goalpost:4,container:19,oiltank:32,minitruck:2.2,lorry:4};
  const SETS={hill:['jungletree','neem','pine','bamboo','jungletree','mango','rocks','rock','ferns','peepal','jungle','pine','banyan','cliff'],
    farmland:['farm','farm','farm','coconut','banana','cow','buffalo','bullockcart','tractor','hen'],
    airport:['aeroplane','helicopter','minitruck','drum'],beach:['coconut','coconut','palm','umbrella','boats','boat','nets','lifeguard','stall','bench','birds','dog','casuarina','rock'],
    park:['neem','gulmohar','flower','flower','bush','hedge','bench','ferns','play','ashoka','banyan','birds'],
    sports:['goalpost','play','birds','bench','neem'],industrial:['container','oiltank','sacks','crate','drum','minitruck','lorry','tank','wall'],
    woodland:['neem','mango','peepal','banyan','neem','bush','ferns','rock','coconut'],
    yard:['coconut','banana','neem','mango','bush','flower','chair','cot','drum','sacks','clothes','hen','dog','bike','cycle','tank','crate'],
    open:['neem','bush','bush','rock','coconut','mango','cow','goat','buffalo','ferns','birds','banana','palm']};
  for(let gz=3;gz<1000;gz+=6)for(let gx=3;gx<1000;gx+=6){const x=x0+gx+(rnd(gx+ix,gz+iz)-.5)*4,z=z0+gz+(rnd(gz+iz,gx+ix)-.5)*4;const g0=ground(x,z);if(O[cell(x,z)])continue;
    if(g0<.35){if(g0<-1.5&&rnd(z,x)<.0015)put('ferry',x,z,rnd(x,z)*6.28,1,1,1,-.8);else if(g0<-.3&&g0>-3&&rnd(x,z)<.008)put('boat',x,z,rnd(z,x)*6.28,1,1,1,-.5);continue}
    let kind=landUse(x,z);
    if(kind==='sea'||kind==='water'||kind==='lake'||kind==='parking')continue;if(kind==='apron'||kind==='helipad')kind='airport';
    const slope=Math.abs(ground(x+12,z)-g0)+Math.abs(ground(x,z+12)-g0);if((!kind||!SETS[kind])&&(slope>5||g0>70))kind='hill';
    if(kind==='sand')kind='beach';if(kind==='railway'||kind==='quarry')kind='industrial';
    if(!SETS[kind]){kind='open';for(const[dx,dz]of[[7,0],[-7,0],[0,7],[0,-7]])if(O[cell(x+dx,z+dz)]===2){kind='yard';break}
      if(kind==='open'&&!urban(x,z)&&rnd(Math.floor(x/90),Math.floor(z/90))<.4)kind='farmland'}
    const set=SETS[kind],name=set[(rnd(x,z)*set.length)|0],S=CAT[ID[name]];if(!S||rnd(z,x)<.2)continue;const rad=R[name]||1;
    if(free(x,z,rad)){put(name,x,z,rnd(x+1,z)*6.28,.85+rnd(x,z+1)*.3);disc(x,z,rad,3)}}
  /* vehicles standing by the kerb of wide main roads */
  for(const o of roads)if((o.type===2||o.type===4)&&o.width>=6.5)for(let i=1;i<o.pts.length;i++){const a=o.pts[i-1],b=o.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<8)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,ry=Math.atan2(-uz,ux);
    for(const side of[-1,1])for(let s=6;s<L-4;s+=15){const h=rnd(a[0]+s,a[1]+side);if(h>.4)continue;const narrow=o.width<8,name=(narrow?['scooty','bike','bike','scooty','cycle','vendorcycle']:['auto','car','scooty','bike','sedan','taxi','auto','shareauto','suv','scooty','minitruck'])[(h*997|0)%(narrow?6:11)],S=CAT[ID[name]];if(!S)continue;
      const off=(o.width/2-S.size[2]/2-.2)*side,x=a[0]+ux*s-uz*off,z=a[1]+uz*s+ux*off,rad=S.size[0]/2;if(clear(x,z,rad)&&!crossing(x,z,o,rad)){put(name,x,z,side>0?ry:ry+Math.PI,1,1,1,.27+o.type*.02);disc(x,z,rad,3)}}}
  const TUFT=['ferns','bush','rock','ferns','flower','bush'];
  for(let gz=1;gz<1000;gz+=5)for(let gx=1;gx<1000;gx+=5){const x=x0+gx+rnd(gz,gx)*3,z=z0+gz+rnd(gx+3,gz)*3,c=cell(x,z);if(c<0||O[c]||rnd(x,z)>.3||ground(x,z)<.9||!free(x,z,.8))continue;
    const k=landUse(x,z);if(k&&!/open_ground|compound|park|woodland|cemetery/.test(k))continue;put(TUFT[(rnd(z,x)*6)|0],x,z,rnd(x+2,z)*6.28,.4+rnd(x,z+2)*.3);disc(x,z,.8,3)}
  /* railway: track along the longest side of the railway land, with a train on some */
  for(const a of areas)if(a.type==='railway'){let best=0,u=null;for(let i=0;i<a.p.length;i++){const p=a.p[i],q=a.p[(i+1)%a.p.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L>best){best=L;u=[(q[0]-p[0])/L,(q[1]-p[1])/L]}}if(!u)continue;
    const cx=(a.x0+a.x1)/2,cz=(a.z0+a.z1)/2,R2=Math.hypot(a.x1-a.x0,a.z1-a.z0)/2,ry=Math.atan2(-u[1],u[0]);
    for(let off=-30;off<=30;off+=15)for(let s=-R2;s<R2;s+=24.5){const x=cx+u[0]*s-u[1]*off,z=cz+u[1]*s+u[0]*off;if(cell(x,z)<0||!inside(a.p,x,z)||O[cell(x,z)]===1)continue;put('railtrack',x,z,ry,1,.25,1,.05);if(rnd(Math.floor(s/150),off)<.12)put('train',x,z,ry,.85,1,1,.4)}}
  const solid=new Uint8Array(1e6);for(let i=0;i<1e6;i++)solid[i]=O[i]===2?1:0;
  return{mesh:m.done(),roads,items,inst:new Float32Array(inst),solid}}
async function over(){const buf=await(await fetch('data/over.bin')).arrayBuffer(),r=reader(buf),out=[];
  while(!r.end){const ix=r.i16(),iz=r.i16(),nb=r.u32(),nr=r.u32(),cx=ix*1000+500,cz=iz*1000+500,m=new Mesh();
    for(let k=0;k<nb;k++){const x=cx+r.i16()/10,z=cz+r.i16()/10,w=r.u16()/20,d=r.u16()/20,h=r.u16()/10,a=r.i8()/127*Math.PI,type=r.u8(),c=Math.cos(a),s=Math.sin(a);
      if(HOLES.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]))continue;
      const pts=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c]),g=Math.max(ground(x,z),.5),n=Math.abs(Math.round(x*7+z*13)),W=WALL[type]||WALL[3];
      prism(m,pts,g-3,g+h,g,W[n%W.length],ROOF[n%ROOF.length],false)}
    for(let k=0;k<nr;k++){const o=road(r,cx,cz);ribbon(m,o.pts,Math.max(o.width,9),ROADC[o.type],.2)}
    out.push({ix,iz,mesh:m.done()})}
  return out}
let FULL=false,HOLES=[],CAT=[],ID={},AREAS=[];
const rnd=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
const KINDS={house:['HS-001','HS-002','HS-003','HS-004','HS-006','HC-001','HC-003','HC-004','HC-005','HC-006'],flat:['AP-001','AP-005','HC-003','AP-002','AP-006','AP-004'],tower:['AP-003','AP-002'],
 shop:['HC-002','CT-018','HC-006','HC-002'],office:['CT-019','AP-002'],school:['PB-001'],hospital:['PB-002'],temple:['PB-004'],mosque:['PB-005'],church:['PB-006'],mall:['PB-007','CT-019']};
onmessage=async({data:d})=>{try{
  if(d.cmd==='init'){FULL=!!d.full;G=d.grid;H=new Int16Array(d.heights);HOLES=d.holes;CAT=d.cat;CAT.forEach((c,i)=>ID[c.name]=i);
    AREAS=d.areas.map(a=>{const xs=a.p.map(p=>p[0]),zs=a.p.map(p=>p[1]);return{...a,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}});return}
  if(d.cmd==='over'){const o=await over();postMessage({id:d.id,out:o},o.flatMap(t=>[t.mesh.p.buffer,t.mesh.c.buffer,t.mesh.w.buffer,t.mesh.b.buffer]));return}
  const t=await tile(d);postMessage({id:d.id,out:t},[t.mesh.p.buffer,t.mesh.c.buffer,t.mesh.w.buffer,t.mesh.b.buffer,t.inst.buffer,t.solid.buffer])}
  catch(e){postMessage({id:d.id,error:String(e&&e.message||e)})}};
