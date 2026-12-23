import sys,math,time
A=sys.argv[:];sys.argv=['x','.','x','1','1'];src=open('/tmp/claude-0/s/533417556864/scratchpad/perso.py').read();exec(src[:src.index("S0=lambda")])
def setup(PX,SPP,th=2):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=SPP;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.render.film_transparent=True;s.render.resolution_x=PX;s.render.resolution_y=round(PX*.79);s.render.threads_mode='FIXED';s.render.threads=th
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
    for q in w.node_tree.nodes:
        if q.type=='BACKGROUND':q.inputs[0].default_value=(.55,.60,.70,1);q.inputs[1].default_value=.32
    s.view_settings.view_transform='AgX';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
# ── positions clés : chaque valeur est un vecteur ou un nombre, tout s'interpole ──
def P_(**k):return {a:(V(b) if isinstance(b,tuple) else float(b)) for a,b in k.items()}
ft=dict(aR=(-.02,-.085,.075),aL=(-.02,.085,.075),tR=(.17,-.106,.030),tL=(.17,.106,.030),uR=(0,0,1),uL=(0,0,1))
leg=dict(kR=(.01,-.09,.51),kL=(.01,.09,.51));up=dict(h=(0,0,.94),d=(0,0,1),hd=(.005,0,.135),pt=0,yw=0,r1=.135,r2=.140,r3=.150,rc=.150,sk=1,cx=.24,cz=.86,cs=2.72,cu=0,po=0)
side=P_(**ft,**leg,**up,wR=(.03,-.27,.90),eR=(-1,-.4,0),dR=(.04,.03,-1),nR=(0,1,0),wL=(.03,.27,.90),eL=(-1,.4,0),dL=(.04,-.03,-1),nL=(0,-1,0))
takbir={**side,**P_(wR=(.10,-.245,1.55),eR=(-.15,-1,-.8),dR=(0,0,1),nR=(1,0,0),wL=(.10,.245,1.55),eL=(-.15,1,-.8),dL=(0,0,1),nL=(1,0,0))}
stand={**side,**P_(wR=(.215,-.055,1.165),eR=(-.2,-1,-.6),dR=(-.04,1,-.12),nR=(-1,0,0),wL=(.172,.070,1.150),eL=(-.2,1,-.6),dL=(-.02,-1,-.05),nL=(-1,0,0),pt=.12)}
ruku={**side,**P_(h=(-.05,0,.925),d=(1,0,.04),hd=(.135,0,0),pt=1.48,kR=(.0,-.11,.52),kL=(.0,.11,.52),r1=.128,r2=.100,r3=.108,rc=.10,sk=.9,wR=(.118,-.125,.605),eR=(.2,-1,.1),dR=(-.30,0,-1),nR=(-1,0,.30),wL=(.118,.125,.605),eL=(.2,1,.1),dL=(-.30,0,-1),nL=(-1,0,.30),cu=.35)}
squat={**side,**P_(h=(-.10,0,.52),d=(.55,0,.84),hd=(.07,0,.12),pt=.55,kR=(.32,-.13,.46),kL=(.32,.13,.46),aR=(.03,-.10,.115),aL=(.03,.10,.115),tR=(.165,-.11,.022),tL=(.165,.11,.022),uR=(-.4,0,1),uL=(-.4,0,1),r1=.115,r2=.092,r3=.085,rc=.09,sk=.35,wR=(.40,-.19,.52),eR=(-.5,-1,0),dR=(.9,.1,-.4),nR=(-.2,0,-1),wL=(.40,.19,.52),eL=(-.5,1,0),dL=(.9,-.1,-.4),nL=(-.2,0,-1),cx=.35,cz=.66,cs=2.35)}
D=.53
kneel={**squat,**P_(h=(.44,0,.53),d=(.40,0,.92),hd=(.06,0,.12),pt=.6,kR=(D,-.12,.085),kL=(D,.12,.085),aR=(.13,-.11,.112),aL=(.13,.11,.112),tR=(.150,-.11,.018),tL=(.150,.11,.018),uR=(-1,0,.3),uL=(-1,0,.3),r1=.115,r2=.085,r3=.070,rc=.062,sk=0,wR=(.93,-.23,.42),eR=(-.6,-1,.1),dR=(.8,0,-.6),nR=(-.3,0,-1),wL=(.93,.23,.42),eL=(-.6,1,.1),dL=(.8,0,-.6),nL=(-.3,0,-1),cx=.5,cz=.60,cs=2.35)}
sujud={**kneel,**P_(h=(D-.04,0,.49),d=(.44,0,-.215),hd=(.080,0,-.092),pt=math.radians(100),r1=.120,wR=(D+.47,-.265,.045),eR=(-.75,-.9,.35),dR=(1,.05,-.10),nR=(0,0,-1),wL=(D+.47,.265,.045),eL=(-.75,.9,.35),dL=(1,-.05,-.10),nL=(0,0,-1),cx=D+.09,cz=.33,cs=1.78)}
B_=.25
def lp(y,p=False):
    a='R' if y<0 else 'L'
    return P_(**{'w'+a:(B_+.15,y*.155,.265) if p else (B_+.13,y*.155,.235),'e'+a:(-.5,y,.1),'d'+a:(1,-y*.05,.02) if p else (1,-y*.05,-.30),'n'+a:(0,-y,-.25) if p else (-.3,0,-1)})
sit={**kneel,**P_(h=(B_-.10,0,.24),d=(.05,0,1),hd=(.005,0,.135),pt=.15,kR=(B_+.31,-.138,.085),kL=(B_+.31,.138,.085),aR=(B_-.25,-.13,.115),tR=(B_-.20,-.13,.018),uR=(-1,0,.25),aL=(B_-.17,.06,.055),tL=(B_-.33,0,.035),uL=(0,.5,1),r1=.108,r2=.080,r3=.066,rc=.05,cu=.12,cx=B_+.05,cz=.50,cs=1.78),**lp(-1),**lp(1)}
tash={**sit,**lp(-1,True),'po':1.}
salamR={**tash,'yw':-1.31,'pt':0.};salamL={**tash,'yw':1.31,'pt':0.}
def mix(a,b,t):return {k:a[k].lerp(b[k],t) if hasattr(a[k],'lerp') else a[k]+(b[k]-a[k])*t for k in a}
def build(p):
    reset();h=p['h'];d=p['d'].normalized();s=h+d*.49;n=s+d*.09;P=torso(h,s,n);cm=[]
    for q,y in(('R',-1),('L',1)):
        hp=h+V((0,y*.075,-.01));k=p['k'+q].copy();a=p['a'+q]
        for _ in range(6):   # garde les longueurs de cuisse et de tibia
            k=hp+(k-hp).normalized()*TH;k=a+(k-a).normalized()*min(SH,max(.36,(k-a).length));k.z=max(k.z,.082)
        sk=p['sk'];e=a+V((0,0,.08*sk));P+=[cap(hp,k,p['r1'],p['r2']),cap(k,e,p['r2'],p['r3'])];cm.append((k,e));foot(a,p['t'+q],p['u'+q].normalized())
    km=(cm[0][0]+cm[1][0])/2;em=(cm[0][1]+cm[1][1])/2;P+=[cap(h,km,p['rc']*.95,p['rc']),cap(km,em,p['rc'],p['rc']*(.6+.4*p['sk']))]
    neck(s,n+d*.02);collar(s,n)
    sh=d.cross(V((0,1,0)))
    for q,y in(('R',-1),('L',1)):
        S=s+V((0,y*.185,0))-d*.02;r,e,w,f=arm(0,S,p['w'+q],p['e'+q]);P+=r
        hand(w,p['d'+q],p['n'+q],-y,q=='R' and p['po']>.5,p['cu'])
    robe=fuse(P,'robe',.0115,9)
    if p['sk']>.02:
        zc=.012+.078*p['sk'];bpy.ops.mesh.primitive_cube_add(size=1,location=(.2,0,zc-.5));k=bpy.context.object;k.scale=(3,2,1);b=robe.modifiers.new('b','BOOLEAN');b.object=k;b.operation='DIFFERENCE';bpy.context.view_layer.objects.active=robe;bpy.ops.object.modifier_apply(modifier='b');bpy.data.objects.remove(k)
    head(n+p['hd'],p['yw'],p['pt']);rug(-.32,1.38);cam((p['cx'],0,p['cz']),(.42,-1,.16),p['cs'])
SEQ={ # (positions, durées relatives, nombre d'images)
 'side-takbir':([side,takbir],[1],10),'takbir-stand':([takbir,stand],[1],10),'stand-ruku':([stand,mix(mix(stand,side,.6),ruku,.3),ruku],[.35,.65],14),'ruku-side':([ruku,side],[1],14),
 'side-sujud':([side,squat,kneel,sujud],[.36,.28,.36],22),'sujud-sit':([sujud,mix(mix(sujud,sit,.5),kneel,.25),sit],[.5,.5],14),'sujud-stand':([sujud,kneel,squat,stand],[.32,.28,.40],22),
 'sit-tash':([sit,tash],[1],6),'tash-stand':([tash,kneel,squat,stand],[.34,.26,.40],20),'tash-salamR':([tash,salamR],[1],10),'salamR-salamL':([salamR,salamL],[1],14)}
def frame(seq,i):
    K,T,N=SEQ[seq];x=i/(N-1);x=x*x*(3-2*x)
    for j,d in enumerate(T):
        if x<=d+1e-9 or j==len(T)-1:return mix(K[j],K[j+1],min(1,x/d))
        x-=d
if __name__=='__main__':
    out,jobs,px,spp=A[1],A[2].split(','),int(A[3]),int(A[4])
    for j in jobs:
        t=time.time();q=j.split(':');p=globals()[q[0]] if len(q)==1 else frame(q[0],int(q[1]))
        f=f"{out}/{j.replace(':','_')}.png"
        import os
        if os.path.exists(f):continue
        build(p);setup(px,spp);bpy.context.scene.render.filepath=f;bpy.ops.render.render(write_still=True);print('OK',j,round(time.time()-t,1),flush=True)
