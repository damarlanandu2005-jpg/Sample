/* Cat, pig, donkey, monkey and sheep, built like your own animals: one sculpted skin (Clay), living eyes, painted coat.
   Front is +x. The crow is already in your library (Birds on the ground, kind "crow"). */
import {T} from '../00_core/ricks_style_kit.js';
import {Clay,actor} from '../00_core/sculpt.js';
import {cl,ss,noise,thing} from '../00_core/kitx.js';
let Q=1;
const C=c=>new T.Color(c),blend=(q,c,k)=>q.lerp(c,cl(k));
function start(h,J){const c=new Clay(h*Q);c.bone('body',null,...J.body);c.bone('neck','body',...J.neck);c.bone('head','neck',...J.head);c.bone('tail','body',...J.tail);c.LR((d,s)=>c.bone('ear'+s,'head',J.ear[0],J.ear[1],J.ear[2]*d));return c}
function legs(c,p,z,r,k){c.LR(d=>{for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];c.cone('body',i?k*.6:k,[a[0],a[1],d*z*(i?1:.82)],[b[0],b[1],d*z],r[i],r[i+1],{sz:i<2?.82:1})}})}
const done=(c,paint,o,detail)=>{const K=c.build(paint,{detail}),a=actor(K,o),G=new T.Group();G.add(a.G);return G};
const eye=(c,x,y,z,r,iris,lid,dir=[.5,.05,1])=>c.LR((d,s)=>c.eye('head',s,x,y,d*z,r,[dir[0],dir[1],dir[2]*d],{iris,ir:1.15,pu:.55,lid,rim:'#140e0c',up:.62,low:.62}));
const tail=(c,pts,rad,k,extra)=>{for(let i=0;i<pts.length-1;i++)c.cone('tail',k,[pts[i][0],pts[i][1],pts[i][2]||0],[pts[i+1][0],pts[i+1][1],pts[i+1][2]||0],rad[i],rad[i+1],extra)};
const hoof=(c,list,r,col)=>c.LR(d=>{for(const[x,q]of list){const g=new T.CylinderGeometry(r*.8,r,r*1.1,12);g.translate(x,r*.55,d*q);c.part('body',g,col,1)}});

function catHouse(){const c=start(.0036,{body:[-.1,.24],neck:[.14,.27],head:[.22,.34],tail:[-.2,.27],ear:[.23,.39,.04]});
  c.cone('body',.035,[.12,.245,0],[-.02,.23,0],.078,.07,{sz:.8}).cone('body',.035,[-.02,.23,0],[-.15,.245,0],.07,.082,{sz:.85});
  legs(c,[[.13,.23],[.12,.13],[.135,.055],[.15,.022]],.047,[.04,.022,.018,.02],.015);legs(c,[[-.15,.24],[-.1,.15],[-.2,.075],[-.175,.022]],.052,[.058,.027,.017,.019],.018);
  c.cone('neck',.025,[.13,.27,0],[.22,.33,0],.055,.045);c.egg('head',.014,[.245,.35,0],[.062,.056,.062]);c.LR(d=>c.egg('head',.01,[.285,.325,d*.018],[.028,.022,.026]));c.egg('head',.008,[.272,.306,0],[.024,.014,.024]);
  c.LR((d,s)=>c.cone('ear'+s,.006,[.228,.385,d*.038],[.222,.448,d*.052],.026,.003,{c:'ear',sz:.6}));
  tail(c,[[-.19,.27],[-.27,.3],[-.32,.4],[-.3,.5],[-.26,.53]],[.028,.024,.022,.02,.017],.008,{c:'tail'});
  const no=new T.SphereGeometry(.008,10,8);no.scale(.8,.7,1.2);no.translate(.311,.337,0);c.part('head',no,'#c07a74',1);
  c.LR(d=>{for(let i=0;i<4;i++)c.tube('head',[[.3,.325-i*.004,d*.02],[.31,.327-i*.008,d*(.07+i*.006)],[.29,.315-i*.012,d*(.11+i*.004)]],[.0008,.0006,.0003],'#f6f2e8',1,{n:8,m:4})});
  eye(c,.292,.363,.027,.011,'#b8c820','#9a7a4a',[1,.05,.45]);
  const base=C('#c98a45'),dk=C('#6a3f1c'),pale=C('#f4ead8');
  return done(c,(q,x,y,z,n,pt)=>{q.copy(base);const s=Math.sin(x*130+Math.sin(y*40)*1.4+noise(x*40,y*40,z*40)*3);if(pt.c!=='ear')blend(q,dk,ss(.45,.85,s)*(n[1]>-.3?1:0));blend(q,pale,ss(-.2,-.7,n[1])*(y<.26&&y>.12)+ss(.06,.03,y)+ss(.335,.315,y)*ss(.24,.28,x));if(pt.c==='ear'&&n[0]>.3)q.set('#d99a90');if(pt.c==='tail')blend(q,dk,ss(.4,.8,Math.sin((x-y)*110)))},{coat:'catc',hair:420,rough:.7})}

function pig(){const c=start(.0075,{body:[-.3,.55],neck:[.34,.58],head:[.55,.6],tail:[-.5,.68],ear:[.55,.74,.1]});
  c.cone('body',.1,[.28,.55,0],[-.05,.52,0],.24,.27,{sz:.82}).cone('body',.1,[-.05,.52,0],[-.36,.57,0],.27,.24,{sz:.86});
  legs(c,[[.28,.48],[.29,.27],[.28,.14],[.3,.055]],.13,[.12,.062,.045,.048],.04);legs(c,[[-.34,.52],[-.28,.3],[-.38,.17],[-.34,.055]],.13,[.15,.075,.046,.048],.045);
  c.cone('neck',.08,[.3,.58,0],[.52,.6,0],.22,.17,{sz:.85});c.egg('head',.05,[.57,.6,0],[.14,.13,.13]).cone('head',.035,[.62,.58,0],[.82,.52,0],.095,.062,{sz:.95});
  c.LR((d,s)=>c.cone('ear'+s,.012,[.55,.7,d*.09],[.62,.82,d*.16],.055,.006,{c:'ear',sz:.45}));
  const sn=new T.CylinderGeometry(.062,.06,.045,20);sn.rotateZ(Math.PI/2);sn.translate(.835,.515,0);c.part('head',sn,'#c98a86',1);c.LR(d=>{const g=new T.SphereGeometry(.014,8,6);g.scale(.5,1,.8);g.translate(.858,.52,d*.024);c.part('head',g,'#4a2a2a',1)});
  c.tube('head',[[.78,.497,.052],[.72,.495,.08],[.66,.51,.092]],[.006,.006,.002],'#5a3432',1,{n:12});c.tube('head',[[.78,.497,-.052],[.72,.495,-.08],[.66,.51,-.092]],[.006,.006,.002],'#5a3432',1,{n:12});
  c.tube('tail',Array.from({length:14},(_,i)=>{const a=i*.65;return[-.59-i*.008,.67-i*.006+Math.sin(a)*.035,Math.cos(a)*.035]}),Array.from({length:14},(_,i)=>.014-i*.0008),'#8a6a68',1,{n:50,m:6});
  eye(c,.665,.65,.093,.016,'#3a2418','#a87a74',[.7,.1,1]);hoof(c,[[.31,.13],[-.33,.13]],.048,'#3a2c28');
  const base=C('#6f5f5c'),dk=C('#342c2c'),pink=C('#c59088');
  return done(c,(q,x,y,z,n,pt)=>{q.copy(base);const f=noise(x*7,y*7,z*7);blend(q,dk,ss(.35,.65,f)*.8+ss(.02,0,Math.abs(z))*ss(.7,.78,y));blend(q,pink,ss(-.4,-.8,n[1])*(y<.45&&y>.2)+ss(.72,.8,x)+(pt.c==='ear'&&n[0]>.3?.6:0));blend(q,C('#7a6248'),ss(.16,.05,y)*.6)},{coat:'pig',hair:80,rough:.75})}

function donkey(){const c=start(.01,{body:[-.35,.95],neck:[.4,1.05],head:[.72,1.44],tail:[-.66,1.05],ear:[.74,1.55,.07]});
  c.cone('body',.11,[.36,.93,0],[-.05,.88,0],.255,.26,{sz:.75}).cone('body',.11,[-.05,.88,0],[-.48,.96,0],.255,.25,{sz:.8});
  legs(c,[[.36,.9],[.34,.5],[.35,.26],[.37,.09]],.13,[.13,.058,.042,.046],.035);legs(c,[[-.46,.95],[-.34,.6],[-.55,.34],[-.48,.09]],.14,[.17,.08,.044,.046],.04);
  c.cone('neck',.08,[.4,1.0,0],[.7,1.38,0],.19,.11,{sz:.65});c.egg('head',.045,[.76,1.45,0],[.13,.12,.11]).cone('head',.035,[.8,1.43,0],[1.08,1.2,0],.1,.068,{sz:.82}).egg('head',.025,[1.09,1.19,0],[.075,.07,.068]);
  c.LR((d,s)=>{c.egg('ear'+s,.012,[.71,1.7,d*.11],[.035,.19,.05],[d*.3,d*.2,.12],{c:'ear'}).egg('ear'+s,.008,[.73,1.7,d*.113],[.02,.15,.03],[d*.3,d*.2,.12],{neg:1});const g=new T.SphereGeometry(.018,10,8);g.scale(.6,1,.7);g.translate(1.15,1.2,d*.036);c.part('head',g,'#2a1c18',1)});
  c.cone('neck',.015,[.3,1.14,0],[.66,1.55,0],.05,.04,{sz:.4,c:'mane'});for(let i=0;i<(Q>1?30:90);i++){const t=i/(Q>1?29:89),x=.3+t*.42,y=1.15+t*.43;c.tube('neck',[[x+.02,y-.03,((i%3)-1)*.012],[x-.04,y+.04,((i%3)-1)*.02],[x-.07,y+.055,((i%3)-1)*.026]],[.01,.006,.001],'#33241c',0,{n:5,m:4})}
  tail(c,[[-.68,1.03],[-.78,.8],[-.8,.52]],[.045,.03,.022],.015);c.egg('tail',.02,[-.8,.4,0],[.05,.14,.045],0,{c:'tuft'});
  eye(c,.845,1.47,.093,.023,'#2a180c','#8a7a70',[.6,.05,1]);hoof(c,[[.38,.13],[-.47,.14]],.055,'#2a211c');
  const base=C('#8a7d72'),dk=C('#3c302a'),pale=C('#e8dfd0');
  return done(c,(q,x,y,z,n,pt)=>{q.copy(base);blend(q,dk,.18*noise(x*10,y*10,z*10)+ss(.03,0,Math.abs(z))*ss(1.08,1.14,y)*(x<.35)+ss(.04,.01,Math.abs(x-.3))*ss(.85,1.1,y)*.8);blend(q,pale,ss(-.3,-.7,n[1])*(y<.92&&y>.5)+ss(1.0,1.08,x)+ss(.04,.02,Math.hypot(x-.86,y-1.47,Math.abs(z)-.095)-.02));if(y<.3)blend(q,dk,.4*ss(.3,.12,y));if(pt.c==='tuft'||pt.c==='mane')q.copy(dk);if(pt.c==='ear'){if(n[0]>.35)blend(q,pale,.7);if(y>1.83)q.copy(dk)}},{coat:'donk',hair:170,rough:.8})}

function monkey(){const c=start(.0045,{body:[-.1,.36],neck:[.14,.43],head:[.2,.53],tail:[-.2,.35],ear:[.2,.56,.07]});
  /* walking on all fours */c.cone('body',.04,[.1,.4,0],[-.02,.36,0],.1,.082,{sz:.82}).cone('body',.04,[-.02,.36,0],[-.17,.34,0],.082,.085,{sz:.85});
  legs(c,[[.11,.39],[.09,.22],[.16,.07],[.19,.018]],.085,[.048,.026,.019,.018],.02);legs(c,[[-.17,.35],[-.05,.2],[-.18,.085],[-.11,.018]],.085,[.065,.033,.02,.018],.022);
  c.LR(d=>{c.egg('body',.012,[.225,.022,d*.085],[.042,.018,.028]).egg('body',.012,[-.085,.022,d*.085],[.055,.018,.028])});
  c.cone('neck',.03,[.13,.43,0],[.2,.52,0],.062,.048);c.egg('head',.015,[.215,.55,0],[.068,.068,.066]);c.egg('head',.012,[.268,.525,0],[.04,.033,.042],0,{c:'face'});c.egg('head',.008,[.27,.555,0],[.022,.028,.045],0,{c:'face'});
  c.LR((d,s)=>c.egg('ear'+s,.006,[.2,.56,d*.072],[.012,.028,.022],[0,d*.4,0],{c:'face'}));
  tail(c,[[-.2,.36],[-.34,.36],[-.45,.44],[-.46,.57],[-.4,.64],[-.34,.62]],[.03,.024,.021,.019,.017,.014],.008);
  c.tube('head',[[.292,.508,-.022],[.306,.503,0],[.292,.508,.022]],[.002,.0028,.002],'#4a2420',1,{n:10,m:5});c.LR(d=>{const g=new T.SphereGeometry(.004,6,5);g.translate(.308,.532,d*.008);c.part('head',g,'#2a1410',1)});
  eye(c,.27,.565,.026,.01,'#6a3a10','#a8705a',[1,.02,.3]);
  const base=C('#8a7458'),dk=C('#554332'),pale=C('#d8c8a8'),skin=C('#c98a70');
  return done(c,(q,x,y,z,n,pt)=>{q.copy(base);blend(q,dk,.35*noise(x*22,y*22,z*22)+.3*ss(.4,.46,y)*(x<.12));blend(q,C('#a8703c'),ss(.0,-.18,x)*.6);blend(q,pale,ss(-.25,-.7,n[1])*(y>.2));if(pt.c==='face'){q.copy(skin);blend(q,dk,.2*noise(x*60,y*60,z*60))}if(y<.05)blend(q,C('#4a3a34'),.8)},{coat:'mky',hair:300,rough:.75})}

function sheep(){const c=start(.0075,{body:[-.25,.55],neck:[.3,.6],head:[.47,.8],tail:[-.45,.62],ear:[.47,.83,.07]});
  c.cone('body',.07,[.24,.56,0],[-.03,.54,0],.19,.205,{sz:.85}).cone('body',.07,[-.03,.54,0],[-.3,.56,0],.205,.19,{sz:.88});
  /* the fleece: many soft curls over the barrel */{let q=13;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<(Q>1?40:170);i++){const t=r(),a=r()*6.283,x=-.34+t*.62,R=.19*(t<.08||t>.92?.7:1);c.egg('body',.022,[x,.555+Math.sin(a)*R,Math.cos(a)*R*.86],[.045+r()*.02,.042,.045])}}
  legs(c,[[.23,.47],[.23,.27],[.23,.13],[.245,.05]],.11,[.062,.032,.025,.028],.02);legs(c,[[-.28,.5],[-.23,.29],[-.33,.16],[-.29,.05]],.11,[.09,.04,.026,.028],.025);
  c.cone('neck',.05,[.28,.6,0],[.46,.78,0],.13,.075,{sz:.8});c.egg('head',.025,[.49,.82,0],[.075,.072,.068],0,{c:'face'}).cone('head',.02,[.52,.81,0],[.66,.71,0],.056,.036,{sz:.9,c:'face'});c.egg('head',.02,[.46,.875,0],[.055,.035,.055]);
  c.LR((d,s)=>c.egg('ear'+s,.008,[.46,.81,d*.11],[.026,.02,.065],[d*.45,0,0],{c:'face'}));tail(c,[[-.47,.62],[-.51,.48],[-.51,.38]],[.05,.036,.022],.02);
  c.LR(d=>{const g=new T.SphereGeometry(.008,8,6);g.translate(.688,.722,d*.016);c.part('head',g,'#2a1a16',1)});
  eye(c,.545,.83,.055,.014,'#8a5a18','#4a3a34',[.6,.05,1]);hoof(c,[[.25,.11],[-.29,.11]],.032,'#241c18');
  const wool=C('#e8e0ce'),sh=C('#bfb29a'),face=C('#3c322e');
  return done(c,(q,x,y,z,n,pt)=>{q.copy(wool);blend(q,sh,.7*noise(x*28,y*28,z*28));if(y<.33||pt.c==='face'){q.copy(face);blend(q,C('#6a5a50'),noise(x*30,y*30,z*30))}},{coat:'shp',hair:220,rough:.9},(x,y,z)=>y>.36&&x<.36?.006*noise(x*55,y*55,z*55):0)}

const Z=(name,make,info,plot)=>thing(name,'Animals',{},(B,s,X)=>{Q=X.far?2.6:1;const G=make();Q=1;X.add(G);return{info,plot,view:{az:40,el:9,zoom:1.05}}});
Z('Cat',catHouse,'Ginger house cat. Front is +x',[.8,.3]);
Z('Pig',pig,'Country pig. Front is +x',[1.5,.6]);
Z('Donkey',donkey,'Donkey with long ears. Front is +x',[2,.7]);
Z('Monkey',monkey,'Rhesus monkey on all fours. Front is +x',[.9,.3]);
Z('Sheep',sheep,'Deccan sheep with fleece and dark face. Front is +x',[1.3,.5]);
