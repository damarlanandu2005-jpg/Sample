/* Zoo animals built the same way as the library's own animals: one sculpted skin (Clay), living eyes, painted coat. Front is +x. */
import {T} from '../00_core/ricks_style_kit.js';
import {Clay,actor} from '../00_core/sculpt.js';
import {cl,mix,ss,noise,thing} from '../00_core/kitx.js';
let Q=1;/* grid coarseness: 1 near, 2.6 far */
const C=c=>new T.Color(c),blend=(q,c,k)=>q.lerp(c,cl(k));
function start(h,J){const c=new Clay(h*Q);c.bone('body',null,...J.body);c.bone('neck','body',...J.neck);c.bone('head','neck',...J.head);c.bone('tail','body',...J.tail);c.LR((d,s)=>c.bone('ear'+s,'head',J.ear[0],J.ear[1],J.ear[2]*d));return c}
/* legs: p = [hip, knee, ankle, foot] side view, z half width, r radius at each */
function legs(c,p,z,r,k){c.LR(d=>{for(let i=0;i<3;i++){const a=p[i],b=p[i+1];c.cone('body',i?k*.6:k,[a[0],a[1],d*z*(i?1:.82)],[b[0],b[1],d*z],r[i],r[i+1],{sz:i<2?.82:1})}})}
const done=(c,paint,o,detail)=>{const K=c.build(paint,{detail}),a=actor(K,o),G=new T.Group();G.add(a.G);return G};
const eye=(c,x,y,z,r,iris,lid,dir=[.5,.05,1])=>c.LR((d,s)=>c.eye('head',s,x,y,d*z,r,[dir[0],dir[1],dir[2]*d],{iris,ir:1.15,pu:.55,lid,rim:'#140e0c',up:.62,low:.62}));
function elephant(){const c=start(.028,{body:[-.6,1.9],neck:[1,2.3],head:[1.55,2.6],tail:[-1.6,2.2],ear:[1.45,2.75,.45]});
  c.cone('body',.3,[.75,2.1,0],[-.3,1.95,0],.86,.95,{sz:.82}).cone('body',.3,[-.3,1.95,0],[-1.2,2.0,0],.92,.74,{sz:.9}).egg('body',.25,[.75,2.55,0],[.6,.45,.5]);
  legs(c,[[.75,1.75],[.82,1.05],[.8,.45],[.86,.15]],.5,[.42,.27,.21,.26],.14);legs(c,[[-1.1,1.8],[-.92,1.1],[-1.18,.55],[-1.08,.15]],.5,[.5,.3,.22,.27],.14);
  c.cone('neck',.2,[1,2.3,0],[1.6,2.6,0],.66,.52,{sz:.9}).egg('head',.14,[1.75,2.62,0],[.52,.6,.47]);c.LR(d=>c.egg('head',.1,[1.68,3.08,d*.2],[.3,.26,.24]).egg('head',.08,[1.98,2.34,d*.2],[.2,.3,.16]));
  const tr=[[2.05,2.5,.3],[2.4,2.05,.22],[2.52,1.45,.17],[2.45,.9,.13],[2.55,.52,.105],[2.82,.4,.085],[2.98,.54,.065]];{const cv=new T.CatmullRomCurve3(tr.map(p=>new T.Vector3(p[0],p[1],0))),n=26,rad=t=>{const k=t*(tr.length-1),i=Math.min(tr.length-2,k|0);return mix(tr[i][2],tr[i+1][2],k-i)};for(let i=0;i<n;i++){const p=cv.getPoint(i/n),q=cv.getPoint((i+1)/n);c.cone('head',.09,[p.x,p.y,0],[q.x,q.y,0],rad(i/n),rad((i+1)/n))}}
  c.cone('head',.04,[2.0,2.14,0],[2.14,1.88,0],.13,.06);
  c.LR((d,s)=>c.egg('ear'+s,.06,[1.36,2.55,d*.72],[.11,.74,.55],[d*.12,d*-.52,0],{c:'ear'}).egg('ear'+s,.05,[1.4,2.12,d*.68],[.1,.42,.34],[d*.1,d*-.45,0],{c:'ear'}));
  c.cone('tail',.04,[-1.72,2.3,0],[-2.0,1.7,0],.12,.055).cone('tail',.03,[-2.0,1.7,0],[-1.98,1.05,0],.055,.035).egg('tail',.03,[-1.98,.93,0],[.07,.17,.06],0,{c:'tuft'});
  c.LR((d,s)=>c.tube('head',[[2.02,2.3,d*.27],[2.32,1.82,d*.36],[2.72,1.66,d*.38],[3.02,1.88,d*.33]],[.1,.088,.062,.008],'#efe6cc',1,{n:40}));
  eye(c,2.12,2.72,.39,.052,'#5a3a1a','#6d6863');
  c.LR(d=>{for(const[x,q]of[[.88,.5],[-1.06,.5]])for(const e of[-.14,0,.14]){const g=new T.SphereGeometry(.075,14,10);g.scale(.55,.9,1);g.translate(x+.25-Math.abs(e)*.35,.12,d*q+e);c.part('body',g,'#d8cfbc',1)}});
  const A=C('#85807b'),D=C('#5d5854'),P=C('#a8807a');return done(c,(q,x,y,z,n,pt)=>{q.copy(A);blend(q,D,.5*noise(x*3,y*3,z*3)+.55*ss(.7,.1,y));if(pt.c==='ear'){if(Math.abs(z)>.95)blend(q,P,.4*ss(2.5,2,y));if(n[0]>.3)blend(q,D,.35)}if(x>2.4&&y<.7)blend(q,P,.15);if(pt.c==='tuft')q.set('#2a2522')},{coat:'ele',hair:60,rough:.85},
    (x,y,z)=>.006*noise(x*17,y*26,z*17)+(x>2.3?.0016*Math.sin(y*58):0))}
function cat(kind){const lion=kind==='lion',c=start(.0125,{body:[-.4,1],neck:[.62,1.1],head:[1.05,1.38],tail:[-.85,1.05],ear:[1.12,1.57,.14]});
  c.cone('body',.14,[.5,1.02,0],[-.05,.94,0],.34,.27,{sz:.8}).cone('body',.13,[-.05,.94,0],[-.66,1.02,0],.27,.28,{sz:.82}).egg('body',.1,[.52,1.2,0],[.26,.17,.17]).egg('body',.1,[-.62,1.12,0],[.24,.19,.2]);
  legs(c,[[.52,.98],[.44,.58],[.56,.3],[.6,.09]],.2,[.19,.092,.07,.075],.06);c.LR(d=>c.egg('body',.06,[.49,.92,d*.18],[.15,.27,.1],[0,0,.2]).egg('body',.035,[.66,.065,d*.2],[.13,.07,.095]));
  legs(c,[[-.62,1.0],[-.42,.62],[-.79,.36],[-.68,.09]],.21,[.23,.11,.065,.07],.07);c.LR(d=>c.egg('body',.08,[-.55,.82,d*.19],[.2,.3,.11],[0,0,-.35]).egg('body',.035,[-.62,.065,d*.21],[.125,.065,.09]));
  c.cone('neck',.09,[.62,1.1,0],[1.04,1.34,0],.23,.17,{sz:.9});
  c.egg('head',.06,[1.14,1.4,0],[.2,.18,.19]).egg('head',.045,[1.3,1.33,0],[.13,.095,.115]).egg('head',.035,[1.3,1.425,0],[.11,.05,.055],[0,0,-.3]);
  c.LR(d=>{c.egg('head',.03,[1.365,1.312,d*.058],[.075,.062,.068]).egg('head',.04,[1.17,1.32,d*.13],[.11,.085,.075]);c.egg('head',.012,[1.34,1.425,d*.082],[.055,.028,.034],0,{neg:1})});c.egg('head',.028,[1.3,1.235,0],[.09,.045,.072]);
  c.LR((d,s)=>c.cone('ear'+s,.022,[1.1,1.52,d*.13],[1.085,1.615,d*.175],.072,.042,{c:'ear'}).egg('ear'+s,.014,[1.135,1.575,d*.158],[.032,.044,.036],0,{neg:1}));
  const t=lion?[[-.84,1.1],[-1.16,.82],[-1.3,.5],[-1.42,.3],[-1.58,.3]]:[[-.84,1.1],[-1.11,.83],[-1.34,.6],[-1.6,.55],[-1.82,.66]];for(let i=0;i<4;i++)c.cone('tail',.02,[t[i][0],t[i][1],0],[t[i+1][0],t[i+1][1],0],[.09,.065,.052,.048][i],[.065,.052,.048,.04][i],{c:'tail'+i});
  if(lion){c.egg('tail',.02,[-1.62,.3,0],[.13,.075,.07],0,{c:'mane'});let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;
    c.egg('neck',.11,[.92,1.39,0],[.26,.31,.26],[0,0,-.4],{c:'mane'}).egg('neck',.1,[.74,1.15,0],[.25,.22,.2],0,{c:'mane'}).egg('head',.05,[1.05,1.44,0],[.11,.23,.22],0,{c:'mane'});
    for(let i=0;i<(Q>1?350:1100);i++){const u=r(),a=r()*6.283,x=1.13-u*.52,R=(.25+.09*Math.sin(u*2.6))*(.92+r()*.16),y=1.42-u*.2+Math.cos(a)*R,z=Math.sin(a)*R*.95;if(x>1.02&&Math.abs(z)<.17&&y>1.2&&y<1.56)continue;
      const oy=Math.cos(a),oz=Math.sin(a),len=.1+r()*.08,w=(r()-.5)*.05;
      c.tube(i%2?'neck':'head',[[x+.03,y-oy*.05,z-oz*.05],[x-len*.5,y+oy*.035-.012,z+oz*.035+w],[x-len*1.25,y+oy*.02-.06,z+oz*.02+w*2]],[.028,.018,.0015],['#8a5a2c','#6b3f1c','#9c6c38','#54301a','#7a4a22'][i%5],0,{n:6,m:5})}}
  const nose=new T.SphereGeometry(.042,16,12);nose.scale(.7,.6,1.15);nose.translate(1.43,1.345,0);c.part('head',nose,lion?'#3a2420':'#b4645c',1);
  c.LR(d=>{c.tube('head',[[1.43,1.325,0],[1.425,1.285,d*.012],[1.4,1.262,d*.06],[1.35,1.262,d*.095]],[.006,.007,.007,.003],'#231512',1,{n:14,m:8});for(let i=0;i<5;i++)c.tube('head',[[1.4,1.33-i*.012,d*.085],[1.43,1.34-i*.02,d*(.2+i*.012)],[1.39,1.3-i*.034,d*(.3+i*.01)]],[.0035,.0025,.001],'#f4f0e4',1,{n:10,m:5});
    for(const[x,q]of[[.66,.2],[-.62,.21]])for(const e of[-.04,0,.04]){const g=new T.SphereGeometry(.03,10,8);g.scale(1.1,.9,.75);g.translate(x+.1-Math.abs(e)*.3,.045,d*q+e);c.part('body',g,lion?'#dcc397':'#f3eadb',1)}});
  eye(c,1.335,1.425,.082,.031,lion?'#c98a1e':'#d8a21c',lion?'#9a7340':'#8a4512',[1,.05,.42]);
  const base=C(lion?'#c6975a':'#d8701c'),pale=C(lion?'#e8d3a8':'#f6eee0'),dk=C(lion?'#8a6434':'#1a100b'),mane=C('#6e431f');
  return done(c,(q,x,y,z,n,pt)=>{q.copy(base);const f=noise(x*9,y*9,z*9);blend(q,dk,(lion?.35:.0)*ss(1.1,1.35,y)*(x<.6)+.12*f);
    blend(q,pale,ss(-.25,-.65,n[1])*(y<.95&&y>.55)+ss(.1,.03,y)*.8);blend(q,pale,ss(1.3,1.25,y)*ss(1.15,1.3,x));blend(q,pale,ss(.09,.03,Math.hypot(x-1.37,y-1.31,Math.abs(z)-.06)-.02));if(!lion)blend(q,pale,ss(.05,.02,Math.hypot(x-1.33,y-1.485,Math.abs(z)-.085)-.02));
    if(!lion&&!(x>1.32&&y<1.38)){const legs_=y<.75,face=x>1.0,s=face?Math.sin(y*78+Math.sin(x*26)*1.5+f*3)*(Math.abs(z)>.07||y>1.47?1:0):legs_?Math.sin(y*62+x*9+f*4):Math.sin(x*29+Math.sin(y*7)*1.1+Math.abs(z)*2+f*1.3);
      if(!(n[1]<-.55)&&!(n[0]>.6&&x>.7&&y<1.3&&!legs_))blend(q,dk,ss(legs_||face?.86:.8,legs_||face?.96:.93,s+.12*noise(x*14,y*6,z*14))*(y<.16?0:1));const tl=pt.c?.startsWith('tail');if(tl)blend(q,dk,ss(.5,.7,Math.sin((x+y)*48)))}
    if(pt.c==='mane')q.copy(mane).lerp(dk,cl(.5+f));if(pt.c==='ear'){if(n[0]>.35)blend(q,pale,.7);else if(!lion)blend(q,dk,.9)}if(pt.c==='tail3'&&!lion)blend(q,dk,.8)},{coat:kind,hair:170,rough:.7})}
const tiger=()=>cat('tiger'),lion=()=>cat('lion');
function deer(){const c=start(.0095,{body:[-.3,.95],neck:[.45,1.02],head:[.78,1.5],tail:[-.6,1],ear:[.76,1.6,.08]});
  c.cone('body',.09,[.36,.93,0],[-.05,.89,0],.235,.215,{sz:.75}).cone('body',.09,[-.05,.89,0],[-.45,.95,0],.205,.2,{sz:.8});
  legs(c,[[.36,.9],[.33,.52],[.36,.27],[.38,.06]],.12,[.12,.045,.027,.028],.03);legs(c,[[-.43,.93],[-.3,.6],[-.55,.34],[-.47,.06]],.13,[.15,.065,.03,.028],.035);
  c.cone('neck',.06,[.42,.98,0],[.62,1.25,0],.14,.078,{sz:.8}).cone('neck',.035,[.62,1.25,0],[.75,1.48,0],.078,.066);
  c.egg('head',.035,[.8,1.53,0],[.1,.092,.085]).cone('head',.028,[.84,1.52,0],[1.04,1.43,0],.068,.037,{sz:.95}).egg('head',.018,[1.05,1.425,0],[.04,.036,.038]);
  c.LR((d,s)=>c.cone('ear'+s,.014,[.76,1.59,d*.06],[.72,1.64,d*.115],.022,.028,{c:'ear'}).egg('ear'+s,.012,[.69,1.7,d*.17],[.022,.1,.048],[d*.75,0,.15],{c:'ear'}).egg('ear'+s,.008,[.71,1.7,d*.175],[.018,.075,.03],[d*.75,0,.15],{neg:1}));
  c.cone('tail',.02,[-.61,1.0,0],[-.72,.86,0],.05,.028,{c:'tail'});
  c.LR(d=>{const horn=(p,r)=>c.tube('head',p,r,'#8d7350',1,{n:30,paint:(q,x,y)=>q.lerp(C('#e6d9bc'),ss(2.05,2.25,y))});horn([[.79,1.6,d*.045],[.75,1.82,d*.11],[.66,2.04,d*.2],[.68,2.2,d*.23],[.75,2.3,d*.2]],[.026,.022,.018,.013,.003]);horn([[.785,1.65,d*.06],[.9,1.72,d*.08],[.96,1.86,d*.1]],[.018,.012,.002]);horn([[.66,2.04,d*.2],[.56,2.14,d*.25],[.52,2.27,d*.23]],[.015,.01,.002])
    ;for(const[x,q]of[[.39,.12],[-.46,.13]])for(const e of[-1,1]){const g=new T.ConeGeometry(.022,.075,10);g.scale(1.5,1,.8);g.translate(x+.015,.038,d*q+e*.017);c.part('body',g,'#1e1612',1)}});
  const no=new T.SphereGeometry(.026,14,10);no.scale(.8,.8,1.2);no.translate(1.088,1.43,0);c.part('head',no,'#17100d',2);
  eye(c,.865,1.56,.067,.022,'#4a2a12','#7a4320',[.6,.05,1]);
  const base=C('#a95f28'),dk=C('#5e3318'),pale=C('#efe4cc'),white=C('#fbf6ea'),h3=(a,b,d)=>{const v=Math.sin(a*127.1+b*311.7+d*74.7)*43758.5453;return v-Math.floor(v)};
  return done(c,(q,x,y,z,n,pt)=>{q.copy(base);blend(q,dk,.3*ss(.03,.0,Math.abs(z))*ss(1.0,1.1,y)*(x<.4)+.15*noise(x*11,y*11,z*11));blend(q,pale,ss(-.3,-.7,n[1])*(y<.95&&y>.5));if(y<.45)blend(q,C('#c9a579'),.8);if(x<.42&&x>-.62&&y>.77){const S=.072,X0=Math.floor(x/S),Y0=Math.floor(y/S),Z0=Math.floor(z/S);let d=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const u=X0+i,v=Y0+j,w=Z0+k;d=Math.min(d,Math.hypot(x-(u+.2+.6*h3(u,v,w))*S,y-(v+.2+.6*h3(v,w,u))*S,z-(w+.2+.6*h3(w,u,v))*S))}blend(q,white,ss(.026,.015,d))}
    blend(q,pale,ss(1.43,1.38,y)*ss(.6,.75,x));if(x>.98)blend(q,dk,.45*ss(.98,1.06,x)*ss(1.4,1.45,y));if(pt.c==='tail'&&n[0]<0)blend(q,white,.8);if(pt.c==='ear'&&n[0]>.2)blend(q,pale,.8)},{coat:'deer',hair:190,rough:.7})}
function giraffe(){const c=start(.022,{body:[-.3,2.2],neck:[.6,2.6],head:[1.75,4.85],tail:[-1,2.3],ear:[1.72,5.02,.14]});
  c.cone('body',.2,[.55,2.45,0],[-.1,2.25,0],.62,.52,{sz:.7}).cone('body',.2,[-.1,2.25,0],[-.75,2.08,0],.5,.42,{sz:.78});
  legs(c,[[.6,2.3],[.62,1.32],[.66,.6],[.7,.13]],.27,[.3,.12,.082,.092],.08);legs(c,[[-.72,2.15],[-.62,1.45],[-.92,.82],[-.8,.13]],.27,[.33,.15,.085,.09],.08);
  c.cone('neck',.16,[.55,2.6,0],[1.1,3.6,0],.42,.22,{sz:.72}).cone('neck',.08,[1.1,3.6,0],[1.72,4.85,0],.22,.15,{sz:.8});
  c.egg('head',.08,[1.82,4.96,0],[.2,.17,.15]).cone('head',.06,[1.9,4.95,0],[2.34,4.74,0],.14,.07,{sz:.9}).egg('head',.04,[2.36,4.72,0],[.09,.07,.075]);
  c.LR((d,s)=>{c.egg('ear'+s,.02,[1.68,5.07,d*.27],[.04,.065,.18],[d*-.35,d*.2,0],{c:'ear'}).egg('ear'+s,.012,[1.71,5.07,d*.29],[.03,.042,.13],[d*-.35,d*.2,0],{neg:1});c.tube('head',[[1.8,5.08,d*.075],[1.76,5.28,d*.085],[1.74,5.42,d*.095]],[.045,.032,.03],'#c99a5c',1,{n:16});const k=new T.SphereGeometry(.048,14,10);k.translate(1.738,5.45,d*.096);c.part('head',k,'#2c1c10',1);
    for(const[x,q]of[[.72,.27],[-.78,.27]])for(const e of[-1,1]){const g=new T.ConeGeometry(.055,.15,12);g.scale(1.45,1,.85);g.translate(x+.04,.076,d*q+e*.042);c.part('body',g,'#241a12',1)}});
  c.cone('neck',.02,[.42,2.98,0],[1.04,3.93,0],.075,.055,{sz:.45,c:'mane'}).cone('neck',.02,[1.04,3.93,0],[1.66,5.05,0],.055,.045,{sz:.45,c:'mane'});for(let i=0;i<150;i++){const t=i/149,x=t<.5?mix(.38,1.0,t*2):mix(1.0,1.64,t*2-1),y=t<.5?mix(2.98,3.95,t*2):mix(3.95,5.08,t*2-1);c.tube('neck',[[x+.02,y-.03,((i%3)-1)*.014],[x-.055,y+.012,((i%3)-1)*.022]],[.018,.003],i%2?'#5a3316':'#6d4020',0,{n:3,m:5})}
  c.cone('tail',.03,[-1.0,2.25,0],[-1.2,1.7,0],.085,.04).cone('tail',.02,[-1.2,1.7,0],[-1.22,1.25,0],.04,.026).egg('tail',.03,[-1.22,1.08,0],[.075,.22,.065],0,{c:'tuft'});
  eye(c,1.95,5.02,.12,.042,'#3a200e','#c99a5c',[.45,.05,1]);
  const tan=C('#e3c58a'),patch=C('#8b4a1d'),pale=C('#efe0bd'),h3=(a,b,d)=>{const v=Math.sin(a*127.1+b*311.7+d*74.7)*43758.5453;return v-Math.floor(v)};
  const cell=(x,y,z,S)=>{const X=Math.floor(x/S),Y=Math.floor(y/S),Z=Math.floor(z/S);let a=9,b=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const u=X+i,v=Y+j,w=Z+k,d=Math.hypot(x-(u+h3(u,v,w))*S,y-(v+h3(v,w,u))*S,z-(w+h3(w,u,v))*S);if(d<a){b=a;a=d}else if(d<b)b=d}return b-a};
  return done(c,(q,x,y,z,n,pt)=>{q.copy(tan);const S=y>3.2?.19:y<1.3?.13:.3,wob=.02*noise(x*14,y*14,z*14);blend(q,patch,ss(.028,.05,cell(x,y,z,S)+wob)*(y<.55?0:1)*(x>2.0?0:1));if(y<1.1)blend(q,pale,.7*ss(1.1,.7,y));if(x>2.15)blend(q,C('#6a4a30'),ss(2.25,2.4,x));if(pt.c==='tuft')q.set('#24170d');if(pt.c==='mane')q.set('#66391a');if(pt.c==='ear'&&n[0]>.2)q.copy(pale)},{coat:'gir',hair:110,rough:.75})}

const Z=(name,make,info,plot)=>thing(name,'Animals',{},(B,s,X)=>{Q=X.far?2.6:1;const G=make();Q=1;X.add(G);return{info,plot,view:{az:40,el:9,zoom:1.05}}});
Z('Elephant',elephant,'Indian elephant with tusks. Front is +x',[5,2.4]);
Z('Tiger',tiger,'Bengal tiger. Front is +x',[3.4,1]);
Z('Lion',lion,'Male lion with mane. Front is +x',[3.2,1]);
Z('Spotted deer',deer,'Chital stag with antlers. Front is +x',[2,.8]);
Z('Giraffe',giraffe,'Giraffe. Front is +x',[4,1.4]);
