import re,os
from PIL import Image
O='/home/user/cat.exe-osint/salah-guide/public/img/';os.makedirs(O,exist_ok=True);G={}
for f in os.listdir('r4'):
    m=re.match(r'(.+)_(\d+)\.png',f)
    if m:G.setdefault(m[1],{})[int(m[2])]=f
N={'side-takbir':10,'takbir-stand':10,'stand-ruku':14,'ruku-side':14,'side-sujud':22,'sujud-sit':14,'sujud-stand':22,'sit-tash':6,'tash-stand':20,'tash-salamR':10,'salamR-salamL':14}
for n,c in N.items():
    if len(G.get(n,{}))<c:print('incomplet',n,len(G.get(n,{})));continue
    im=Image.new('RGBA',(2400,379*((c+4)//5)))
    for i in range(c):im.paste(Image.open('r4/'+G[n][i]),(i%5*480,i//5*379))
    im.save(O+f'm-{n}.webp',quality=74,alpha_quality=80,method=6)
for f in os.listdir('r5'):Image.open('r5/'+f).save(O+f.replace('.png','.webp'),quality=84,method=6)
os.system(f'du -ch {O}* | tail -1')
