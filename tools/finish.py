import json,os,struct,sys,glob
D=sys.argv[1]+'/';M={}
for f in sorted(glob.glob(D+'models*.json')):M.update(json.load(open(f)))
base=json.load(open(D+'base.json'));lm={l['id'] for l in base['landmarks']};HOUSE=('HS-','HC-','AP-','CT-018','CT-019','PB-','PT-005','PT-006')
packs={};out={}
for n,v in M.items():
    at=[];ctr=None
    for i in (0,1):
        b=open(D+f'm/{n}_{i}.bin','rb').read()
        if ctr is None:
            nv=struct.unpack_from('<I',b)[0];P=struct.unpack_from('<%df'%(nv*3),b,8)
            ctr=[round((max(P[a::3])+min(P[a::3]))/2,2) for a in (0,2)]
        p=('far' if i else n) if n in lm else 'far' if i else 'houses' if v['code'].startswith(HOUSE) else 'props'
        k=packs.setdefault(p,bytearray());at.append([p,len(k),len(b)]);k+=b
        while len(k)%4:k+=b'\0'
    out[n]={'size':v['size'],'c':ctr,'code':v['code'],'at':at}
for p,b in packs.items():open(D+f'p_{p}.bin','wb').write(b)
json.dump(out,open(D+'models.json','w'),separators=(',',':'))
for f in glob.glob(D+'models_*.json'):os.remove(f)
import collections,shutil
where={};groups=collections.defaultdict(bytearray)
for ix,iz in base['tiles']:
    g=f'{ix//4}_{iz//4}';b=open(D+f't/{ix}_{iz}.bin','rb').read();where[f'{ix},{iz}']=[g,len(groups[g]),len(b)];groups[g]+=b
    while len(groups[g])%4:groups[g]+=b'\0'
os.makedirs(D+'g',exist_ok=True)
for g,b in groups.items():open(D+f'g/{g}.bin','wb').write(b)
base['where']=where;json.dump(base,open(D+'base.json','w'),separators=(',',':'))
shutil.rmtree(D+'t');shutil.rmtree(D+'m')
print(len(out),'models',{p:len(b)//1024 for p,b in packs.items()})
