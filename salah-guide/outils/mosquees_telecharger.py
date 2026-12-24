# Extrait d'Overture Maps les lieux qui ressemblent à une mosquée → ov.json (pip install pyarrow fsspec aiohttp requests)
import re,requests,json,sys,concurrent.futures as cf,fsspec,pyarrow.parquet as pq
B='https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/'
rel=sorted(set(re.findall(r'release/[\d.-]+/',requests.get(B+'?list-type=2&prefix=release/&delimiter=/',timeout=30).text)))[-1]
K=re.findall(r'<Key>([^<]+)</Key>',requests.get(B+f'?list-type=2&prefix={rel}theme=places/type=place/',timeout=30).text);print(rel,len(K),flush=True)
X0,X1,Y0,Y1=-5.3,10.6,41.2,51.6
def one(k):
    out=[]
    with fsspec.open(B+k,'rb',block_size=2**20,cache_type='readahead').open() as f:
        p=pq.ParquetFile(f);m=p.metadata;ix={m.schema.column(i).path:i for i in range(m.num_columns)}
        if k==K[0]:print(p.schema_arrow.names,flush=True)
        for g in range(m.num_row_groups):
            r=m.row_group(g);s=lambda c:r.column(ix[c]).statistics;a,b,c,d=s('bbox.xmin'),s('bbox.xmax'),s('bbox.ymin'),s('bbox.ymax')
            if a and (a.min>X1 or b.max<X0 or c.min>Y1 or d.max<Y0):continue
            cs=[c for c in('id','names','categories','taxonomy','basic_category','addresses','confidence','bbox','operating_status','sources') if c in p.schema_arrow.names]
            for x in p.read_row_group(g,columns=cs).to_pylist():
                q=x['bbox']
                if not(X0<=q['xmin']<=X1 and Y0<=q['ymin']<=Y1):continue
                n=(x['names'] or {}).get('primary') or '';t=json.dumps([x.get('categories'),x.get('taxonomy'),x.get('basic_category')]).lower()
                if 'mosque' in t or re.search(r'mosqu[ée]e|masjid|mesdjid|moschee|moskee|\bcami[iı]?\b|salle de pri[èe]re|(centre|association|espace|institut|assoc).{0,25}(islam|musulman)|(islam|musulman).{0,25}(centre|association)|culte musulman|islamisch',n,re.I):
                    x.pop('sources',None) ;out.append(x)
    return k,out
R=[]
with cf.ProcessPoolExecutor(4) as e:
    for k,o in e.map(one,K):R+=o;print(k[-40:],len(o),len(R),flush=True)
json.dump(R,open('ov.json','w'),ensure_ascii=False,default=str);print('FINI',len(R))
