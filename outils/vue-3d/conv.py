import xml.etree.ElementTree as E,json,math,re
r=E.parse('osm.xml').getroot();LAT,LON=47.32125,5.0413
kx=111320*math.cos(math.radians(LAT));ky=110574
N={n.get('id'):((float(n.get('lon'))-LON)*kx,(float(n.get('lat'))-LAT)*ky) for n in r.iter('node')}
T=lambda e:{t.get('k'):t.get('v') for t in e.findall('tag')}
W={w.get('id'):([N[x.get('ref')] for x in w.findall('nd') if x.get('ref') in N],T(w)) for w in r.findall('way')}
num=lambda s:float(re.match(r'[\d.]+',s)[0]) if s and re.match(r'[\d.]+',s) else None
def h(t,d=12.5):
    v=num(t.get('height'));
    if v: return v
    l=num(t.get('building:levels'));return l*3.3+3 if l else d
def rings(ids):
    segs=[W[i][0][:] for i in ids if i in W and len(W[i][0])>1];out=[]
    while segs:
        c=segs.pop(0)
        while c[0]!=c[-1]:
            for k,s in enumerate(segs):
                if s[0]==c[-1]: c+=s[1:];break
                if s[-1]==c[-1]: c+=s[::-1][1:];break
            else: break
            segs.pop(k)
        if c[0]==c[-1] and len(c)>3: out.append(c)
    return out
B=[];used=set()
for rel in r.findall('relation'):
    t=T(rel)
    if t.get('type')!='multipolygon' or not('building' in t or 'building:part' in t): continue
    m=rel.findall('member');o=[x.get('ref') for x in m if x.get('role')!='inner'];i=[x.get('ref') for x in m if x.get('role')=='inner']
    used|=set(o)
    pal='Palais des Ducs' in t.get('name','')
    inn=rings(i)
    for k in rings(o): B.append(dict(p=k,holes=inn,h=h(t,17 if pal else 12.5),n=t.get('name',''),pal=pal))
for i,(p,t) in W.items():
    if ('building' in t or 'building:part' in t) and len(p)>3 and p[0]==p[-1] and i not in used: B.append(dict(p=p,holes=[],h=h(t),n=t.get('name',''),pal=False,t={k:v for k,v in t.items() if k in('height','building:levels','name','tower:type')}))
A=lambda f:[p for p,t in W.values() if f(t) and len(p)>3 and p[0]==p[-1]]
G=A(lambda t:t.get('leisure') in('park','garden') or t.get('landuse')=='grass' or t.get('natural')=='wood')
F=A(lambda t:t.get('amenity')=='fountain')
P=[p for p,t in W.values() if t.get('name')=='Place de la Libération' and p[0]==p[-1]]
trees=[N[n.get('id')] for n in r.iter('node') if any(t.get('v')=='tree' for t in n.findall('tag'))]
cafe=((5.0408190-LON)*kx,(47.3214069-LAT)*ky)
roads=[(p,t.get('highway'),t.get('name','')) for p,t in W.values() if t.get('highway') in('residential','pedestrian','living_street','tertiary','secondary','primary','unclassified','service') and p[0]!=p[-1]]
def inside(q,p):
    c=False
    for a,b in zip(p,p[1:]):
        if (a[1]>q[1])!=(b[1]>q[1]) and q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0]: c=not c
    return c
for b in B:
    b['cafe']=inside(cafe,b['p'])
    if b['cafe']: print('CAFE',b['h'],b.get('t'),len(b['p']),[tuple(round(v) for v in x) for x in b['p']][:30])
print(len(B),len(G),len(F),len(P),len(trees),cafe,[ (b['n'],b['h'],b.get('t')) for b in B if b['h']>24])
json.dump(dict(B=B,G=G,F=F,P=P,trees=trees,cafe=cafe,roads=roads),open('d.json','w'))
