# Trie ov.json, retire les doublons → ../public/mosquees.json
import json,re,math,unicodedata,random,collections as C
R=json.load(open('ov.json'))
N=lambda s:re.sub(r'[^a-z0-9؀-ۿ]+',' ',''.join(c for c in unicodedata.normalize('NFD',(s or '').lower()) if not unicodedata.combining(c))).strip()
STRONG=re.compile(r'mosquee?|mosque|masjid|mesdjid|moschee|moskee|mezquita|moschea|salle de priere')
WEAK=re.compile(r'\bcamii?\b|(centre|center|zentrum|centro|association|assoc|espace).*(islam|musulman)|(islam|musulman).*(centre|zentrum)|culte musulman')
RELIG={'muslim_place_of_worship','place_of_worship','religious_organization'}
SOCIAL={'social_or_community_service','cultural_center','community_center','social_club','civic_organization',None}
BAD=re.compile(r'^(rue|avenue|impasse|place|arret|chemin)\b|\b(abidjan|senegal|sport et|cancer|aeroclub|aeronautique|etudiants?|inde|haltestelle|restaurant|parking|hotel|cafe|boucherie|kebab|librairie|hammam|bus|traiteur|tapis|architecte|ancienne|construction du|cimetiere|the a la|salon de the)\b')
ok=[];rej=[]
b_=lambda x:x['basic_category']=='muslim_place_of_worship' or bool(STRONG.search(N(x['names']['primary'])))
for x in R:
    n=N(x['names']['primary']);b=x['basic_category'];a=(x.get('addresses') or [{}])[0] or {}
    if x['operating_status']=='permanently_closed' or x['confidence']<.3 or not n:continue
    if b in RELIG: k=b=='muslim_place_of_worship' or STRONG.search(n) or WEAK.search(n)
    elif b in SOCIAL: k=STRONG.search(n) or (WEAK.search(n) and re.search('islam|musulman|cami',n) and not re.search('etudiant|femmes|jeune|humanit|secours|avenir',n))
    else: k=STRONG.search(n)
    if not k and b not in('educational_facility','campus_building','specialty_school','place_of_learning') and re.search(r'(culturelle|cultuelle|cultuel|culturel).*(islam|musulman)',n) and a.get('country') in('FR','BE','CH','LU'):k=2
    if k and not BAD.search(n): ok.append((x,n,a)) if k!=2 else ok.append(({**x,'confidence':.5},n,a))
    elif k or a.get('country')=='FR': rej.append((x['names']['primary'],b))
ok.sort(key=lambda t:(-bool(STRONG.search(t[1])),-t[0]['confidence']))
out=[];grid=C.defaultdict(list);dup=0;GEN=set('mosquee mosque masjid moschee moskee de la le du des d l al el as ar an en ar et association centre culturel islamique cultuelle culturelle grande'.split())
for x,n,a in ok:
    la,lo=x['bbox']['ymin'],x['bbox']['xmin'];g=(round(la*50),round(lo*50));ad=N(a.get('freeform'))+'|'+N(a.get('locality')) if a.get('freeform') else '';w=frozenset(set(n.split())-GEN-set(N(a.get('locality')).split()));hit=None
    for i in range(-1,2):
        for j in range(-1,2):
            for o in grid[g[0]+i,g[1]+j]:
                d=111e3*math.hypot(la-o['la'],(lo-o['lo'])*math.cos(math.radians(la)))
                if d<40 or (ad and ad==o['ad'] and d<400) or (n==o['n'] and d<1200) or (d<150 and w and w&o['w']):hit=o
    if hit:
        dup+=1
        if not hit['p'][1] and a.get('freeform'):hit['p'][1]=a['freeform']
        continue
    r=dict(la=la,lo=lo,ad=ad,n=n,w=w,p=[re.sub(r'\s+',' ',x['names']['primary']).strip()[:80],(a.get('freeform') or '')[:70],a.get('locality') or '',a.get('postcode') or '',(a.get('country') or '').lower(),round(la,5),round(lo,5),0 if x['confidence']>=.6 else 1]);r['p'][7]=int(r['p'][7] or not(b_(x)));out.append(r);grid[g].append(r)
L=sorted([o['p'] for o in out],key=lambda p:(p[4],p[3]));import os;print(len(ok),'gardés',len(L),'doublons',dup,'taille','-',C.Counter(p[4] for p in L).most_common(6),'à confirmer',sum(p[7] for p in L))
random.seed(5);F=[p for p in L if p[4]=='fr']
json.dump(L,open('../public/mosquees.json','w'),ensure_ascii=False,separators=(',',':'))
print('FAIBLES:',' ; '.join(p[0]+' @'+p[2] for p in random.sample([p for p in F if not STRONG.search(N(p[0]))],60)))
print('REJET:',' ; '.join(f'{a}({b})' for a,b in random.sample(rej,45)))
