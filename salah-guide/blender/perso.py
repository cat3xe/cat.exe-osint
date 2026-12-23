# Un seul personnage : longueurs de membres fixes, une seule tête. Il regarde vers +X, sa droite est -Y.
import bpy,sys,math
from mathutils import Vector as V,Matrix,Quaternion
OUT=sys.argv[1];NAMES=sys.argv[2].split(',');PX=int(sys.argv[3]);SPP=int(sys.argv[4])
UA,FA,TH,SH=.29,.26,.44,.42
def mat(n,c,r=.6,m=0,tr=0,em=0,sub=0):
    x=bpy.data.materials.new(n);x.use_nodes=True;b=next(q for q in x.node_tree.nodes if q.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if tr:b.inputs['Transmission Weight'].default_value=tr
    if sub:b.inputs['Subsurface Weight'].default_value=sub;b.inputs['Subsurface Radius'].default_value=(.02,.008,.004)
    if em:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
    return x
def reset():
    global M
    bpy.ops.wm.read_factory_settings(use_empty=True)
    M=dict(robe=mat('robe',(.80,.78,.73),.85),skin=mat('peau',(.50,.27,.16),.5,sub=.15),hair=mat('cheveux',(.018,.012,.010),.55),gold=mat('or',(.80,.52,.18),.3,1),rug=mat('tapis',(.022,.075,.06),.95),water=mat('eau',(.30,.68,.95),.05,0,.35,.25),bowl=mat('bol',(.80,.52,.18),.3,1))
def add(o,m,sm=True):
    o.data.materials.clear();o.data.materials.append(M[m])
    if sm:
        for p in o.data.polygons:p.use_smooth=True
    return o
def ball(c,r,s=(1,1,1),rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,radius=r,location=c);o=bpy.context.object;o.scale=s
    if rot:o.rotation_mode='QUATERNION';o.rotation_quaternion=rot
    return o
def cap(a,b,ra,rb=None):
    a,b=V(a),V(b);rb=ra if rb is None else rb;d=b-a;n=max(2,int(d.length/max(min(ra,rb)*.35,.004)))
    bpy.ops.mesh.primitive_cone_add(vertices=28,radius1=ra,radius2=rb,depth=max(d.length,1e-4),location=(a+b)/2);o=bpy.context.object
    o.rotation_mode='QUATERNION';o.rotation_quaternion=V((0,0,1)).rotation_difference(d)
    return [o,ball(a,ra),ball(b,rb)]
def flat(l):
    r=[]
    for x in l:r+=flat(x) if isinstance(x,(list,tuple)) else [x]
    return r
def fuse(parts,m,vox,smooth):
    p=flat(parts);bpy.ops.object.select_all(action='DESELECT')
    for o in p:o.select_set(True)
    bpy.context.view_layer.objects.active=p[0];bpy.ops.object.join();o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vox
    s=o.modifiers.new('s','SMOOTH');s.iterations=smooth;s.factor=.5
    bpy.ops.object.modifier_apply(modifier='r');bpy.ops.object.modifier_apply(modifier='s');return add(o,m)
def ik(a,t,l1,l2,pole):
    a,t=V(a),V(t);d=t-a;L=min(d.length,(l1+l2)*.995);u=d.normalized();t=a+u*L;x=(l1*l1-l2*l2+L*L)/(2*L);h=math.sqrt(max(0,l1*l1-x*x))
    p=V(pole);p=(p-u*p.dot(u)).normalized();return a+u*x+p*h,t
def hand(w,d,n,thumb,point=False,curl=0,spread=.018):
    """w poignet, d direction des doigts, n normale de la paume, thumb côté du pouce"""
    w,d,n=V(w),V(d).normalized(),V(n).normalized();n=(n-d*n.dot(d)).normalized();s=d.cross(n)*thumb
    P=[cap(w-d*.03,w+d*.02,.026,.027)]
    for k in(-1.5,-.5,.5,1.5):P.append(cap(w+d*.02+s*k*.012,w+d*.085+s*k*.0185,.017,.0145))
    for i,k in enumerate((1.5,.5,-.5,-1.5)):
        b=w+d*.088+s*k*.0195;L=[.068,.076,.071,.056][i];c=curl
        if point:c=0 if i==0 else 1.9
        d1=(d*math.cos(c*.6)+n*math.sin(c*.6)+s*k*spread).normalized();d2=(d*math.cos(c*1.3)+n*math.sin(c*1.3)+s*k*spread).normalized()
        m=b+d1*L*.55;P+= [cap(b,m,.0125,.0118),cap(m,m+d2*L*.5,.0118,.0102)]
    tb=w+d*.03+s*.026;P+=[cap(tb,tb+(d*.6+s*.75+n*.25).normalized()*.042,.0165,.014),cap(tb+(d*.6+s*.75+n*.25).normalized()*.042,tb+(d*.6+s*.75+n*.25).normalized()*.042+(d*.9+s*.35+n*.2).normalized()*.032,.0138,.011)]
    return fuse(P,'skin',.0042,5)
def foot(ank,toe,up=(0,0,1)):
    a,t=V(ank),V(toe);d=(t-a);u=V(up);f=d.normalized();s=f.cross(u).normalized();heel=a-f*.05-u*.035
    P=[cap(a+u*.06,a,.040,.042),cap(heel,t-f*.07-u*.0,.036,.040),cap(a,t-f*.07,.040,.028)]
    for k in(-1,0,1):P.append(cap(t-f*.10+s*k*.022,t-f*.03+s*k*.026,.026,.020))
    for i,k in enumerate((-2,-1,0,1,2)):P.append(cap(t-f*.04+s*k*.0165,t+f*(.012-abs(k)*.005)+s*k*.018-u*.006,.0125,.011))
    return fuse(P,'skin',.0055,5)
def head(c,yaw=0,pitch=0,roll=0,open_=False):
    """LA tête : toujours le même modèle, seulement déplacé et tourné."""
    O=[]
    O.append(fuse([ball((0,0,.02),.128,(1,.88,1.02)),ball((.022,0,-.055),.098,(1,.86,1)),cap((.105,0,.012),(.134,0,-.026),.011,.018),ball((.012,.115,-.018),.034,(.62,.42,1)),ball((.012,-.115,-.018),.034,(.62,.42,1)),ball((.070,0,-.105),.045,(.9,1.1,.8))],'skin',.0058,4))
    h=fuse([ball((-.010,0,.032),.1335,(1,.895,1.03))],'hair',.0055,3)
    k=ball((.128,0,-.055),.150,(1.02,1.35,.88));j=ball((.02,0,-.150),.135,(1.4,1.3,.72))
    for q in(k,j):
        b=h.modifiers.new('b','BOOLEAN');b.object=q;b.operation='DIFFERENCE';bpy.context.view_layer.objects.active=h;bpy.ops.object.modifier_apply(modifier='b');bpy.data.objects.remove(q)
    O.append(h)
    if open_: O.append(fuse([ball((.112,0,-.082),.015,(.7,1.15,1))],'hair',.003,2))
    else: O.append(fuse([cap((.1135,-.024,-.077),(.1165,0,-.082),.0042,.0048),cap((.1165,0,-.082),(.1135,.024,-.077),.0048,.0042)],'hair',.0022,2))
    for y in(-1,1):O.append(fuse([cap((.121,y*.030,.036),(.109,y*.066,.038),.0058,.0045)],'hair',.003,2))
    R=Matrix.Translation(V(c))@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(pitch,4,'Y')@Matrix.Rotation(roll,4,'X')
    for o in O:add(o,o.data.materials[0].name=='peau' and 'skin' or 'hair');o.matrix_world=R@o.matrix_world
def arm(side,sh,wr,pole,rolled=False):
    e,w=ik(sh,wr,UA,FA,pole);f=(w-e).normalized();R=[cap(sh,e,.066,.056)]
    if rolled:R+=[cap(e-(e-V(sh)).normalized()*.10,e-(e-V(sh)).normalized()*.06,.064,.062)];S=fuse([cap(e-(e-V(sh)).normalized()*.08,e,.041,.039),cap(e,w,.039,.027)],'skin',.006,4)
    else:R+=[cap(e,w-f*.02,.056,.052)]
    return R,e,w,f
def torso(h,s,n):
    h,s,n=V(h),V(s),V(n);u=(s-h).normalized();P=[]
    for y in(-.055,.055):P+=[cap(h+V((0,y,0)),h+(s-h)*.5+V((0,y*1.05,0)),.125,.118),cap(h+(s-h)*.5+V((0,y,0)),s-u*.05+V((0,y*1.45,0)),.118,.108)]
    P.append(cap(h,s-u*.05,.137,.122))
    P+=[cap(s+V((0,-.165,0))-u*.02,s+V((0,.165,0))-u*.02,.062),cap(s-u*.02,s+(n-s)*.55,.075,.062)];return P
def neck(s,n):return fuse([cap(s,n,.052,.050)],'skin',.007,2)
def collar(s,n):
    d=(V(n)-V(s)).normalized();bpy.ops.mesh.primitive_torus_add(major_radius=.060,minor_radius=.009,location=V(s)+d*.055,major_segments=48);o=bpy.context.object;o.rotation_mode='QUATERNION';o.rotation_quaternion=V((0,0,1)).rotation_difference(d);add(o,'gold')
def rug(x0,x1,w=.36):
    for a,b,c,z,m in((x0,x1,w,.004,'gold'),(x0+.025,x1-.025,w-.025,.008,'rug'),(x0+.06,x1-.06,w-.06,.010,'gold'),(x0+.07,x1-.07,w-.07,.012,'rug')):
        bpy.ops.mesh.primitive_cube_add(size=1,location=((a+b)/2,0,z-.012));o=bpy.context.object;o.scale=(b-a,2*c,.012);add(o,m,False)
def drops(L):
    for x,y,z,r in L:
        o=fuse([ball((x,y,z),r),cap((x,y,z+r*.4),(x,y,z+r*2.3),r*.78,r*.08)],'water',r*.12,3)
SR,SL=lambda s:V(s)+V((0,-.185,-.02)),lambda s:V(s)+V((0,.185,-.02))
def upright(z=0,rolled=False,skirt=True):
    h,s,n=V((0,0,.94+z)),V((0,0,1.43+z)),V((.015,0,1.52+z));P=torso(h,s,n)
    if skirt:
        for y in(-.07,.07):P+=[cap((0,y,.94+z),(0,y*1.2,.16+z),.135,.150)]
        P.append(cap((0,0,.96+z),(0,0,.17+z),.142,.165))
    neck(s,n+V((0,0,.02)));collar(s,n);return P,s,n
def standing(armR,armL,yaw=0,rolled=False,pitch=0,open_=False):
    P,s,n=upright(rolled=rolled);out=[]
    for sd,a,S in((-1,armR,SR(s)),(1,armL,SL(s))):
        r,e,w,f=arm(sd,S,a[0],a[1],rolled);P+=r;hand(w,*a[2:]);out.append((e,w))
    robe=fuse(P,'robe',.011,9);k=None
    # ourlet net
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,-.41));k=bpy.context.object;k.scale=(2,2,1);b=robe.modifiers.new('b','BOOLEAN');b.object=k;b.operation='DIFFERENCE';bpy.context.view_layer.objects.active=robe;bpy.ops.object.modifier_apply(modifier='b');bpy.data.objects.remove(k)
    for y in(-.085,.085):foot((-.02,y,.075),(.17,y*1.25,.030))
    head((.02,0,1.655),yaw,pitch,0,open_);return out
# paramètres d'un bras : (poignet, pôle du coude, doigts, paume, côté du pouce, …)
def cam(target,frm,scale):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);c.type='PERSP';c.lens=85
    t,f=V(target),V(frm).normalized();o.location=t+f*scale*85/36;o.rotation_mode='QUATERNION';o.rotation_quaternion=(-f).to_track_quat('-Z','Y');bpy.context.scene.camera=o
    q=o.rotation_quaternion
    def L(v,e,sz,c):
        l=bpy.data.lights.new('l','AREA');l.energy=e*scale*scale;l.size=sz*scale;l.color=c;x=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(x);d=q@V(v).normalized();x.location=t+d*scale*1.9;x.rotation_mode='QUATERNION';x.rotation_quaternion=(-d).to_track_quat('-Z','Y')
    L((-1,.9,1),95,1.0,(1,.95,.88));L((1.2,.2,.7),28,1.5,(.80,.88,1));L((.9,1.1,-1),150,.7,(1,.78,.45));L((-1.1,.5,-.9),60,.7,(1,.9,.75))
def sitting(armR,armL,yaw=0):
    h,s,n=V((-.10,0,.24)),V((-.07,0,.73)),V((-.05,0,.82));P=torso(h,s,n)
    for y in(-.12,.12):
        k=V((.31,y*1.15,.085));P+=[cap(h+V((0,y*.8,-.02)),k,.108,.082),cap(k,V((-.05,y,.075)),.078,.066)]
    P.append(cap((.0,0,.12),(.26,0,.085),.10,.075))
    neck(s,n+V((0,0,.02)));collar(s,n)
    for a,S in((armR,SR(s)),(armL,SL(s))):r,e,w,f=arm(0,S,a[0],a[1]);P+=r;hand(w,*a[2:])
    fuse(P,'robe',.010,9)
    # pied droit dressé, orteils au sol ; pied gauche couché
    foot((-.25,-.13,.115),(-.20,-.13,.018),(-1,0,.25));foot((-.17,.06,.055),(-.33,.0,.035),(0,.5,1))
    head((-.045,0,.955),yaw);rug(-.55,.62)
def bust(armR,armL,yaw=0,pitch=0):return standing(armR,armL,yaw,True,pitch)
Z=1.655
def scene(n):
    reset();F=(1,-.42,.16)
    down=lambda y:((.03,y*.27,.88),(-.6,y*.5,0),(0.05,0,-1),(0,-y,0),0)
    if n=='stand':
        standing(((.215,-.055,1.165),(-.2,-1,-.6),(-.04,1,-.12),(-1,0,0),1,False,.12),((.172,.070,1.150),(-.2,1,-.6),(-.02,-1,-.05),(-1,0,0),-1));rug(-.42,.55);cam((0,0,.87),F,2.72)
    if n=='takbir':
        standing(((.10,-.245,1.55),(-.15,-1,-.8),(0,0,1),(1,0,0),1),((.10,.245,1.55),(-.15,1,-.8),(0,0,1),(1,0,0),-1));rug(-.42,.55);cam((0,0,.88),F,2.72)
    if n=='side':
        standing(((.03,-.27,.90),(-1,-.4,0),(.04,-.03,-1),(0,1,0),1),((.03,.27,.90),(-1,.4,0),(.04,.03,-1),(0,-1,0),-1));rug(-.42,.55);cam((0,0,.87),F,2.72)
    if n=='ruku':
        h,s,nk=V((-.05,0,.925)),V((.44,0,.945)),V((.53,0,.945));P=torso(h,s,nk)
        for y in(-.1,.1):
            k,a=V((-.01,y*1.1,.52)),V((-.06,y*1.05,.17));P+=[cap(h+V((0,y*.6,-.02)),k,.128,.098),cap(k,a,.098,.105)];foot((-.07,y,.075),(.12,y*1.2,.030))
        P.append(cap((-.10,0,.85),(-.05,0,.19),.10,.10));neck(s,nk+V((.02,0,0)));collar(s,nk)
        for y,S in((-1,SR(s)+V((.02,0,.02))),(1,SL(s)+V((.02,0,.02)))):
            r,e,w,f=arm(0,S,(.118,y*.125,.605),(.2,y*1,.1));P+=r;hand(w,(-.30,0,-1),(-1,0,.30),-y,False,.35,.05)
        fuse(P,'robe',.011,9);head((.665,0,.945),0,math.pi/2*.94);rug(-.45,.75);cam((.16,0,.53),(.30,-1,.13),1.95)
    if n=='sujud':
        h,s,nk=V((-.04,0,.49)),V((.40,0,.275)),V((.48,0,.225));P=torso(h,s,nk)
        for y in(-.11,.11):
            k,a=V((0,y*1.1,.085)),V((-.37,y,.105));P+=[cap(h+V((0,y*.7,-.03)),k,.120,.085),cap(k,a,.080,.066)];foot((-.42,y,.105),(-.385,y,.018),(-1,0,.3))
        neck(s,nk);collar(s,nk)
        for y,S in((-1,SR(s)),(1,SL(s))):
            r,e,w,f=arm(0,S,(.47,y*.265,.045),(-.75,y*.9,.35));P+=r;hand(w,(1,-y*.05,-.10),(0,0,-1),-y,False,0,.0)
        fuse(P,'robe',.010,9);head((.555,0,.150),0,math.radians(108));rug(-.62,.85);cam((.09,0,.27),(.34,-1,.30),1.62)
    lap=lambda y,p=False:((.15,y*.155,.265),(-.5,y*1,.1),(1,-y*.05,.02),(0,-y*1,-.25),-y,True,.1) if p else ((.13,y*.155,.235),(-.5,y*1,.1),(1,-y*.05,-.30),(-.3,0,-1),-y,False,.12)
    if n=='sit':sitting(lap(-1),lap(1));cam((.03,0,.52),(.42,-1,.16),1.72)
    if n=='tash':sitting(lap(-1,True),lap(1));cam((.03,0,.52),(.42,-1,.16),1.72)
    if n in('salamR','salamL'):
        y=-1 if n=='salamR' else 1;sitting(lap(-1),lap(1),y*math.radians(78));cam((0,0,.62),(-1,0,.16),1.50)
        a=cap((-.02,y*.24,.98),(-.02,y*.37,.98),.011);fuse(a,'gold',.004,1);bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=.034,radius2=0,depth=.07,location=(-.02,y*.405,.98),rotation=(-y*math.pi/2,0,0));add(bpy.context.object,'gold')
    rest=((.05,.27,1.0),(-1,.5,0),(.1,0,-1),(0,-1,0),-1)
    B=lambda:cam((.05,0,1.53),(1,-.30,.06),.98)
    if n=='heart':
        bust(((.165,-.03,1.29),(-.2,-1,-.7),(.05,1,.16),(-1,0,0),1),rest,0,.10);cam((.05,0,1.50),(1,-.30,.06),1.02)
        c=bpy.data.curves.new('h','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=.010;sp=c.splines.new('POLY');N=80;sp.points.add(N-1);sp.use_cyclic_u=True
        for i in range(N):
            t=2*math.pi*i/N;sp.points[i].co=(.0042*16*math.sin(t)**3,.0042*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)),0,1)
        o=bpy.data.objects.new('h',c);bpy.context.collection.objects.link(o);o.location=(.10,.31,1.70);o.rotation_euler=(math.pi/2,0,math.radians(74));c.materials.append(M['gold'])
    if n=='mouth':
        bust(((.225,-.075,Z-.155),(-.1,-1,-.9),(-.55,.55,.55),(-.35,.35,.9),1,False,.55),rest,0,.05);drops([(.20,.055,1.50,.011),(.17,.015,1.455,.013),(.21,-.0,1.40,.010)]);B()
    if n=='nose':
        bust(((.245,-.075,Z-.105),(-.1,-1,-.9),(-.55,.50,.62),(-.35,.35,.9),1,False,.5),rest,0,-.10);drops([(.22,.05,1.545,.010),(.19,.02,1.49,.012)]);B()
    if n=='face':
        bust(((.155,-.115,Z-.135),(-.1,-1,-.9),(-.10,.10,1),(-1,.75,0),1,False,.12),((.155,.115,Z-.135),(-.1,1,-.9),(-.10,-.10,1),(-1,-.75,0),-1,False,.12),0,.05);drops([(.15,.0,1.49,.012),(.17,.03,1.445,.010),(.16,-.035,1.43,.010)]);B()
    if n=='head':
        bust(((.140,-.105,Z+.055),(0,-1,-.4),(-.42,.30,.86),(-.85,.45,-.25),1,False,.55),((.140,.105,Z+.055),(0,1,-.4),(-.42,-.30,.86),(-.85,-.45,-.25),-1,False,.55),0,.12);cam((.03,0,1.57),(1,-.30,.10),1.02)
    if n=='ear':
        bust(((.075,-.215,Z-.075),(0,-1,-.6),(-.32,.50,.70),(-.2,1,0),1,True),((.075,.215,Z-.075),(0,1,-.6),(-.32,-.50,.70),(-.2,-1,0),-1,True));cam((.03,0,1.57),(1,-.30,.08),1.02)
    if n in('hands','arm'):
        if n=='hands':
            bust(((.36,-.055,1.20),(-.2,-1,-.6),(.75,.62,-.05),(-.1,.25,-1),1,False,.15),((.36,.055,1.165),(-.2,1,-.6),(.75,-.62,.0),(0,.0,1),1*-1,False,.10),0,.42);x,y=.45,.0
        else:
            bust(((.42,-.10,1.17),(-.1,-1,-.7),(1,.10,.05),(0,.3,1),-1,False,.15),((.27,-.045,1.250),(-.1,1,-.5),(.0,-1,-.12),(0,-.12,-1),1,False,.8),0,.42);x,y=.36,-.11
        drops([(x,y,1.10,.014),(x+.04,y+.035,1.06,.012),(x-.05,y-.02,1.045,.012),(x+.02,y-.05,1.015,.010)])
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=.19,location=(.40,-.03,.985));o=bpy.context.object;o.scale=(1,1,.55)
        import bmesh
        bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>.001],context='VERTS');bm.to_mesh(o.data);bm.free();s=o.modifiers.new('e','SOLIDIFY');s.thickness=.010;add(o,'bowl')
        bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.172,depth=.004,location=(.40,-.03,.955));add(bpy.context.object,'water')
        cam((.14,0,1.37),(1,-.55,.42),1.42)
    if n=='foot':
        # assis sur un tabouret, pied droit au-dessus de la bassine
        h,s,nk=V((-.10,0,.50)),V((.14,0,.925)),V((.18,0,1.01));P=torso(h,s,nk)
        kR,aR=V((.30,-.13,.62)),V((.40,-.13,.215));kL,aL=V((.31,.15,.50)),V((.24,.17,.09))
        P+=[cap(h+V((0,-.08,0)),kR,.115,.090),cap(kR,kR+(aR-kR)*.30,.090,.088),cap(h+V((0,.08,0)),kL,.115,.092),cap(kL,aL+V((0,0,.09)),.09,.088)]
        fuse([cap(kR+(aR-kR)*.25,aR+V((0,0,.03)),.056,.040)],'skin',.007,3);foot(aR,(.59,-.14,.165));foot(aL+V((0,0,-.015)),(.43,.20,.03))
        neck(s,nk);collar(s,nk)
        r,e,w,f=arm(0,SR(s),(.425,-.235,.345),(-.6,-1,.3),True);P+=r;hand(w,(.25,.35,-1),(-.1,1,.3),1,False,.35)
        r,e,w,f=arm(0,SL(s),(.445,-.005,.345),(-.3,1,.2),True);P+=r;hand(w,(.25,-.35,-1),(-.1,-1,.3),-1,False,.35)
        fuse(P,'robe',.010,9);head((.235,0,1.125),0,.62)
        bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.17,depth=.36,location=(-.13,0,.18));add(bpy.context.object,'rug')
        bpy.ops.mesh.primitive_torus_add(major_radius=.17,minor_radius=.010,location=(-.13,0,.35),major_segments=64);add(bpy.context.object,'gold')
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=.21,location=(.53,-.14,.115));o=bpy.context.object;o.scale=(1,1,.5)
        import bmesh
        bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>.001],context='VERTS');bm.to_mesh(o.data);bm.free();q=o.modifiers.new('e','SOLIDIFY');q.thickness=.010;add(o,'bowl')
        bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.19,depth=.004,location=(.53,-.14,.085));add(bpy.context.object,'water')
        drops([(.60,-.17,.255,.013),(.55,-.25,.225,.012),(.66,-.11,.215,.011)]);cam((.20,-.02,.61),(.62,-1,.22),1.85)
    if n=='adhan':  # mains aux oreilles, comme le muezzin
        standing(((.05,-.225,Z-.085),(-.1,-1,-.7),(-.25,.42,.80),(.1,1,0),1,False,.1),((.05,.225,Z-.085),(-.1,1,-.7),(-.25,-.42,.80),(.1,-1,0),-1,False,.1),0,False,-.10,True);cam((.05,0,1.46),(1,-.42,.05),1.15)
S0=lambda:bpy.context.scene
for n in NAMES:
    scene(n);s=S0();s.render.engine='CYCLES';s.cycles.samples=SPP;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.render.film_transparent=True;s.render.resolution_x=PX;s.render.resolution_y=int(PX*.79);s.render.resolution_percentage=100
    s.render.threads_mode='FIXED';s.render.threads=2;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
    for q in w.node_tree.nodes:
        if q.type=='BACKGROUND':q.inputs[0].default_value=(.55,.60,.70,1);q.inputs[1].default_value=.32
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast' if False else 'None'
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=f'{OUT}/{n}.png';bpy.ops.render.render(write_still=True);print('OK',n,flush=True)
