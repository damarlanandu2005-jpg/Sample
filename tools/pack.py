import json,glob,struct,os,math,sys
S=sys.argv[1];O=sys.argv[2]
L=json.load(open(S+'/vizag_city.json'))
T=L['terrain'];x0,z0=T['grid_origin'];st=T['grid_step_m'];H=T['heights_m'];R,C=T['rows'],T['columns']
BT=['house','apartment','shop','other','office','school','hospital','temple','church','mall','mosque']
RT=['colony_cement','gully','two_lane','curved_hill','main_divider','mud']
ST=['zebra_crossing','bus_stop','tree','speed_breaker','statue','signal','peak','lighthouse']
q=lambda v:max(-32767,min(32767,int(round(v*10))))
def area(p): return abs(sum(p[i][0]*p[i-1][1]-p[i-1][0]*p[i][1] for i in range(len(p))))/2
index=[];over=bytearray();tot=[0,0,0]
for f in sorted(glob.glob(S+'/tiles/*.json')):
    name=os.path.basename(f)[5:-5];ix,iz=map(int,name.split('_'));cx,cz=ix*1000+500,iz*1000+500
    t=json.load(open(f));out=bytearray();B=[];big=[]
    for b in t['buildings']:
        p=b['footprint']
        if len(p)<3: continue
        if p[0]==p[-1]:p=p[:-1]
        p=p[:200];h=b.get('height_m') or 3.5;ty=BT.index(b['type']) if b.get('type') in BT else 3
        B.append(struct.pack('<BBH',ty,len(p),min(65535,int(h*10)))+b''.join(struct.pack('<hh',q(x-cx),q(z-cz)) for x,z in p))
        a=area(p)
        if h>=12 or a>=450:
            xs=[v[0] for v in p];zs=[v[1] for v in p]
            # oriented box along the longest edge
            e=max(range(len(p)),key=lambda i:math.dist(p[i],p[i-1]));ang=math.atan2(p[e][1]-p[e-1][1],p[e][0]-p[e-1][0]);c,s=math.cos(ang),math.sin(ang)
            u=[x*c+z*s for x,z in p];v=[-x*s+z*c for x,z in p];mu,mv=(max(u)+min(u))/2,(max(v)+min(v))/2
            big.append(struct.pack('<hhHHHbB',q(mu*c-mv*s-cx),q(mu*s+mv*c-cz),min(65535,q(max(u)-min(u))),min(65535,q(max(v)-min(v))),min(65535,int(h*10)),int(ang/math.pi*127),ty))
    Rd=[];major=[]
    for r in t['roads']:
        p=r['points']
        if len(p)<2: continue
        ty=RT.index(r['type']) if r['type'] in RT else 0
        rec=struct.pack('<BBH',ty,min(255,int(r['width']*10)),len(p))+b''.join(struct.pack('<hh',q(x-cx),q(z-cz)) for x,z in p)
        Rd.append(rec)
        if ty in (2,3,4):major.append(rec)
    I=[struct.pack('<Bhh',ST.index(s['type']),q(s['position'][0]-cx),q(s['position'][1]-cz)) for s in t['street_items'] if s['type'] in ST and 'position' in s]
    out+=struct.pack('<III',len(B),len(Rd),len(I))+b''.join(B)+b''.join(Rd)+b''.join(I)
    open(f'{O}/t/{name}.bin','wb').write(out)
    over+=struct.pack('<hhII',ix,iz,len(big),len(major))+b''.join(big)+b''.join(major)
    index.append([ix,iz]);tot[0]+=len(B);tot[1]+=len(Rd);tot[2]+=len(big)
open(O+'/over.bin','wb').write(over)
open(O+'/terrain.bin','wb').write(struct.pack('<%dh'%(R*C),*[q(v) for row in H for v in row]))
lm=[{k:l.get(k) for k in ('id','name','position','ground_m','view_bearing_deg','view_distance_m','kind','parts')} for l in L['landmarks']]
for l in lm:
    big=[p for p in l['parts'] or [] if p.get('size') and p.get('rotation_deg') is not None]
    l['rot']=max(big,key=lambda p:max(p['size']))['rotation_deg'] if big else None;del l['parts']
def thin(p,d=12):
    o=[p[0]]
    for v in p[1:]:
        if math.dist(v,o[-1])>=d:o.append(v)
    return o
areas=[{'type':a['type'],'p':thin(a['footprint'])} for a in L['areas'] if a['type']!='sea' and len(a.get('footprint',[]))>2]
sea=[{'type':'sea','p':thin(a['footprint'],25)} for a in L['areas'] if a['type']=='sea']
json.dump({'terrain':{'x0':x0,'z0':z0,'step':st,'rows':R,'cols':C},'tiles':index,'landmarks':lm,'areas':areas+sea,'coast':thin(L['coastline'],25)},open(O+'/base.json','w'),separators=(',',':'))
print('tiles',len(index),'buildings',tot[0],'roads',tot[1],'far boxes',tot[2],set(a['type'] for a in areas))
