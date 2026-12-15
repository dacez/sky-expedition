import bpy as b,numpy as np,struct,json,os
from mathutils import Vector as V,Matrix
from math import *
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
scene.render.fps=30
# Palette ramps from occlusion to edge light
palette=[
('352a53','8985b5','d1d5ef','fffdf4',.64),('782438','de7413','ffcb44','fff8ac',.54),
('090a23','211637','413258','806185',.08),('061230','080d25','181433','21314c',0),
('03205b','073ead','1678f5','83eaff',.18),('570627','af0328','f41a38','ff6a51',.05),
('713026','d57422','ffc246','fff8aa',.2),('514573','b6b1d4','fff3ed','fffcf0',.12),
('062558','006bbb','00bbee','8affff',.5),('13d5ff','32ffff','baffff','ffffff',2),
('2b2348','55517a','8589af','d2cffa',.42),('421134','771e21','b34b1e','f58a2b',.05),
('5d0028','af0024','e61736','ff6d52',.06),('042672','0643ab','1879fd','87ddff',.08),
('bb5742','ed8866','ffbe8b','ffdea8',1.65),('151834','1c1d36','1e213c','222543',0)]
S,G,D,K,B,R,T,W,C,E,A,L,F,U,H,I=range(16)
n=80
y,x=np.mgrid[0:n,0:n]/(n-1)
atlas=np.zeros((4*n,4*n,4),np.float32)
for m,(*p,metal) in enumerate(palette):
 col=np.array([list(bytes.fromhex(c)) for c in p])/255
 t=.25+.58*y+.052*np.sin(6*x+y*3)+.015*np.cos(44*y+17*x)
 if m in (S,G,A,W,T,C):
  t+=.14*np.exp(-((x*.48+y-.94)*17)**2)+.11*(y>.94)-.11*(y<.06)
 if m==T:t+=.08*np.cos(19*x-3*y)+.05*np.sin(12*x+5*y)
 if m==T:
  t+=.19*(abs(y-.63+.07*np.cos(7*x))<.021+.026*np.sin(23*x))-.085*(y<.42)
  t+=.11*(y>.54)-.1*(np.cos(6.28*x+2.9*y)>.88)
 if m==H:t=.62+.26*y+.09*np.sin(x*2*pi)**2
 if m==S:t+=.13*(y>.57)-.16*(y<.36)
 if m==W:t+=.13*np.exp(-((x-.5)*22)**2)+.033*np.sin(y*84-abs(x-.5)*23)
 if m in (U,F):
  r=abs(x-.5);z=1-y
  t=.69-.24*y+.19*np.cos(19*x+2.8*y)+.05*np.sin(35*x+9*y)
 rgb=np.stack([np.interp(t,[0,.33,.7,1],c) for c in col.T],-1)
 if m in (U,F):
  trim=(z<.062)|(r>.454)|((z>.092)&(z<.11))|((r>.417)&(r<.427))
  if m==F:
   leaf=np.abs((y*9)%1-.5)
   trim|=(abs((r-.365)*6+leaf-.16)<.068)|(abs(r-.335)<.011)|((leaf<.08)&(abs(r-.377)<.031))
   trim|=(abs(z-.11-.075*np.sin(14*x)**2)<.018)
  q=abs(y-.57)
  crest=(r*1.48+q*.86<.211)&(r*1.48+q*.86>.102)
  for j in range(3):
   crest|=(r>.102-j*.022)&(r<.33-.051*j)&(abs(y+.58*r-(.57+j*.06))<.03*(1-.8*r))
  rgb[trim|crest]=(np.stack([.98+.02*x,.69+.2*np.sin(9*x+2*y),.28+.13*y],-1))[trim|crest]
 # Paint on a continuous cheek surface. Coordinates here are in head units.
 if m==H:
  yy,xx=np.mgrid[0:n*4,0:n*4]
  xx=((xx+.5)/(4*n)-.5)/.952*34
  yy=54+((yy+.5)/(4*n)-.5)/.952*28
  def mix(c,d,v):
   return c+(d-c)*np.minimum(1,np.maximum(0,v[...,None]))
  r=abs(xx)
  base=mix(np.array([219.,144.,93.]),np.array([255.,211.,161.]),1-((yy-53)/18)**2-.36*(r/16)**2)
  base=mix(base,np.array([255.,99.,70.]),.43*np.exp(-((r-9)/3.4)**2-((yy-48.6)/1.4)**2))
  def brush(mask,c):base[mask]=c
  # Cobalt irises, warm reflected light, ink taper and little catchlights
  dx=r-6.15;dy=yy-53.1-.15*dx
  brush(((dx/4.22)**2+(dy/4.28)**2<1)&(dy>0),[48,24,38])
  brush(((dx/3.92)**2+(dy/3.97)**2<1)&(dy<2.45),[255,248,224])
  iris=((dx+.21)/3.07)**2+((dy+.14)/4.07)**2
  brush(iris<1,[24,31,62])
  base[iris<.75]=mix(np.array([9.,55.,126.]),np.array([30.,198.,252.]),(-dy+.7)*.29)[iris<.75]
  brush(((dx+.22)/1.52)**2+(dy/2.76)**2<1,[16,29,65])
  brush(((xx+np.where(xx>0,-5.07,7.19))**2+(yy-54.29)**2)<1.08,[255,255,253])
  brush((dx-.41)**2+(dy+2.48)**2<.27,[171,240,255])
  high=2.64+.16*dx-.106*dx*dx
  brush((dy>=high)&(dy<=high+1.27+.14*dx)&(r>2.3)&(r<10.74),[43,21,37])
  brush((r>2.35)&(r<10.75)&(abs(yy-58.57-.31*dx+.05*dx*dx)<.56),[117,52,31])
  brush((xx*.48)**2+((yy-46.6)/1.25)**2<1,[103,33,38])
  brush((xx*.64)**2+((yy-46.2)/.71)**2<1,[242,115,102])
  brush((xx*.65)**2+((yy-47.22)/.37)**2<1,[255,247,228])
  rgb=base.reshape(n,4,n,4,3).mean(axis=(1,3))/255
 atlas[m//4*n:m//4*n+n,m%4*n:m%4*n+n,:3]=rgb
atlas[:,:,3]=1
img=b.data.images.new('Aurum • enamel, silk and steel',width=n*4,height=n*4)
img.pixels.foreach_set(atlas.ravel());img.pack()
(atlas[:,:,:3]*255+.5).astype('uint8').tofile('paint.bin')
mat=b.data.materials.new('Dawn • painted atlas');mat.use_nodes=True
tree=mat.node_tree;tex=tree.nodes.new('ShaderNodeTexImage');tex.image=img;tex.location=(-560,330)
bsdf=tree.nodes.get('Principled BSDF');tree.links.new(tex.outputs[0],bsdf.inputs['Base Color'])
bsdf.inputs['Metallic'].default_value=.23
# Bone origins in model space, all rest axes are parallel
rig={}
def joint(name,p,parent=None):rig[name]=(p,parent)
joint('root',(0,0,0));joint('chest',(0,0,22),'root');joint('helm',(0,0,58),'chest')
joint('crest',(0,-2,74),'helm');joint('mantle',(0,-9,39),'chest');joint('train',(0,-17,31),'mantle')
for s in (-1,1):
 a=str(s);joint('thigh'+a,(s*7,0,22),'root');joint('boot'+a,(s*7,1,13),'thigh'+a)
 joint('arm'+a,(s*15,0,36),'chest');joint('elbow'+a,(s*20,4,25),'arm'+a)
 joint('fist'+a,(s*21,17,25),'elbow'+a)
joint('sunblade',(21,17,25),'fist1')
pts=[];uvs=[];quads=[];groups=[];smooth=[]
def patch(m,nu,nv,fn,flip=False,soft=True,uv=lambda u,v:(u,v)):
 o=len(pts)
 for j in range(nv+1):
  for i in range(nu+1):
   u,v=i/nu,j/nv
   pts.append(tuple(fn(u,v)));groups.append((bone,m))
   a,d=uv(u,v)
   uvs.append(((m%4+.024+.952*a)/4,(m//4+.024+.952*d)/4))
   if j*i:
    k=o+j*(nu+1)+i;f=(k-nu-2,k-nu-1,k,k-1)
    quads.append(f[::-1] if flip else f);smooth.append(soft)
def rings(m,rows,seg=16,soft=True,mod=lambda x,y,z:(x,y,z)):
 def surface(u,v):
  z,w,d,x,y=(list(rows[round(v*(len(rows)-1))])+[0,0])[:5]
  return mod(x+w*sin(tau*u),y+d*cos(tau*u),z)
 patch(m,seg,len(rows)-1,surface,True,soft)
def oval(m,x,y,z,w,d,h,n=12,r=7,turn=0):
 def at(u,v):
  t=pi*(v-.5);X=w*sin(tau*u)*cos(t);Z=h*sin(t)
  return (x+X*cos(turn)-Z*sin(turn),y+d*cos(tau*u)*cos(t),z+Z*cos(turn)+X*sin(turn))
 patch(m,n,r,at,True)
def tube(m,path,axis=(1,0,0),n=10,soft=True):
 def section(u,v):
  i=round(v*(len(path)-1));p=path[i];a=V(axis).normalized()
  direction=V(path[min(i+1,len(path)-1)][:3])-V(path[max(i-1,0)][:3])
  c=direction.cross(a).normalized();a=c.cross(direction).normalized()
  return V(p[:3])+cos(tau*u)*p[3]*a+sin(tau*u)*p[-1]*c
 patch(m,n,len(path)-1,section,False,soft)
def jewel(m,x,y,z,w,h,d):
 tube(m,[(x,y,z,w,h),(x,y+d*.54,z,w*.77,h*.77),(x,y+d,z,.001,.001)],n=4,soft=False)
def line(m,p,q,r,axis=(1,0,0)):
 tube(m,[(*p,r),(*q,r)],axis,8)
bone='helm'
# Single unbroken facial mesh. Keep the UV seam on the back of the head.
profile=[(41,.3,4,6),(42.5,7,9.8,4),(45,11.6,13,2),(48,14.1,14,1.4),(51,15.1,14.8,1),(54,15.8,15.5,.8),(58,16.3,15.5,.5),(63,16,15.8,0),(67,15,15,0),(71,11,12,0),(74,.1,.1,0)]
def cheek(u,v):
 theta=(u-.5)*tau
 z,w,d,k=profile[round(v*(len(profile)-1))]
 return (w*sin(theta),d*cos(theta)+k,z)
def face_uv(u,v):
 return (min(1,max(0,.5+(u-.5)*tau*15.5/34)),min(1,max(0,.5+(cheek(u,v)[2]-54)/28)))
patch(H,48,len(profile)-1,cheek,True,True,face_uv)
for s in [-1,1]:
 def ear(u,v):
  q=pi*(v-.5)
  return (s*14+3.1*sin(tau*u)*cos(q),3.45*cos(tau*u)*cos(q),51+4.2*sin(q))
 patch(H,12,8,ear,True,True,lambda u,v:(.08,.18+v*.12))
 oval(G,s*15,2,48,1.7,2.2,2)
# swept honey-gold locks
rings(T,[(43,9,8,0,-7),(49,15,11,0,-7),(58,17.9,15,0,-4),(66,17.3,17,0,-1),(72,14,14),(76,8,10),(77.3,.01,.01)],30)
for j in range(13):
 a=(j-6)*.365
 def hair(u,v):
  phi=u*tau;w=sin(v*pi)**.65
  t=a+.17*sin(v*pi*.85)+w*cos(phi)*.254
  r=3+17*sin(1.92*v)+w*sin(phi)*4.5
  return (r*sin(t),-r*cos(t)-3*v,76+3.6*cos(j*3.8)*w-(32-6*cos(j*2.7))*v**1.46)
 patch(T,10,12,hair,False)
for s in (-1,1):
 tube(T,[(10*s,3,71,4,5),(15*s,6,67,5,5),(16.4*s,7,60,3.2,3.5),(15.2*s,8,53,2.4,2.2),(15*s,11,48,.01,.01)])
 tube(T,[(14*s,-3,59,4),(16*s,-5,53,4.8),(19*s,-9,46,.01)])
# Broad flowing locks with narrow dark undersides and a swept fringe.
for j,(x,end,z) in enumerate([(-12,-16,51),(11,15,53),(-7,-14,56),(8,12,57),(-2,-10,60),(5,1,58),(1,-4,61)]):
 def curl(u,v):
  t=tau*u
  r=(.6+.72*sin(v*pi))*(1-v**3)
  h=80-(80-z)*v**1.52
  xx=3*(1-v)**2+2*v*(1-v)*x+end*v*v+2*sin(pi*v)
  yy=-3+(21.5-abs(xx)*.35)*sin(v*1.88)
  return (xx+r*5.1*cos(t),yy+3.48*r*sin(t),h+.8*r*sin(t)-r*1.45*cos(t))
 patch(T,13,15,curl,True)
# feather pairs and split circlet
for s in (-1,1):
 tube(G,[(15*s,8,65,1.45),(18*s,1,70,1.58),(14*s,-12,74,1.28),(0,-21,68,1.46)])
 for j in range(4):
  tube(W if j<3 else S,[(16*s,3,59-j,2,3.2),((20-j*.7)*s,1,62-j*2,3,4.1),((26-j*.9)*s,-5,66-j*2.4,3.4,3.2),((33-1.25*j)*s,-17+j*4,76-j*5.2,.04,.04)],(0,1,.32),11)
 tube(G,[(13*s,10,62,2),(18*s,7,66,2.2),(23*s,1,66,.08)],(0,0,1))
 jewel(G,s*16.2,10.2,64,4.7,6.5,3.5);jewel(C,s*16.2,13,64,3.2,4.9,2.14)
bone='crest'
for j in [-1,0,1]:
 tube(T,[(1,-2,75,4),(4+j*3,-6,80,4,3),(5+7*j,-13,86-4*abs(j),3.5,3.5),(6+11*j,-22,87-6*abs(j),.1,.1)])
# back clasp and two cobalt streamers
for s in [-1,1]:
 tube(B,[(0,-20,65,3),(s*7,-24,60,4.5,2),(s*12,-30,56,3.6,2),(s*13,-35,48,.05)])
 tube(G,[(0,-20,66,1),(s*7,-24,62,1),(s*12,-30,58,.8),(s*13,-35,48,.05)])
oval(G,0,-22,68,6.2,5.8,6.3)
oval(C,0,-26,70,4.5,4.1,4.2)
bone='chest'
rings(D,[(17,9,8),(24,10,9),(31,13.3,10),(38,13,10),(40,7,6)])
rings(B,[(12,15,12),(22,10,9),(28,11,10)],18)
patch(U,12,9,lambda u,v:((u-.5)*(13+v),11+v*4+cos(u*10)*v*.68,23-v*(15-5*abs(2*u-1))))
for s in [-1,1]:
 for j in (0,1):
  rings(A if j==0 else S,[(z,7,10,9*s,0) for z in [14+j*5,18+j*5]],12,True,lambda x,y,z:(x,y,z-(x*s-9)*.35))
rings(G,[(20,12.7,11),(22,13,11.6),(25.6,12.1,11.5)])
rings(L,[(21.2,13,11.6),(24.6,12.6,11.8)])
jewel(G,0,12,22.5,5,4,2);jewel(B,0,14,22.5,3,2.5,1.2)
for j in range(2):
 for m,d,r in [(G,0,12.6),(S,1.5,12.7)]:
  rings(m,[(25+j*5+d,r+j,10.5+j),(27.7+j*5+d,r+j+.9,11+j),(30+j*5+d,r+j,10+j)],22,True,lambda x,y,z:(x,y,z+abs(x)*.35))
rings(R,[(35,7,7),(37,14,12),(40,14,12),(42,12,10),(43,7,8)],24,True,lambda x,y,z:(x,y,z-5*max(y/14,0)**3+x*.16))
jewel(G,-5,13,36,3.5,4.8,2);jewel(C,-5,14.5,36,2.13,3.35,1.3)
for s in [-1,1]:
 a=str(s);bone='thigh'+a
 oval(D,s*7,0,17,5.4,5.5,9.3)
 bone='boot'+a
 rings(L,[(0,5,7,s*8,3),(1,6.3,8.5,s*8,3),(5,6,8,s*8,3),(9,5,5,s*8,0),(16,6,6,s*8,0),(17,.1,.1,s*8,0)])
 rings(D,[(0,6.5,8.9,s*8,3),(1.9,6.8,9.1,s*8,3)])
 oval(S,s*8,7,4.8,6.3,6.9,4.6)
 rings(G,[(7,5.9,5.7,s*8,1),(9,6,6,s*8,1)])
 jewel(S,8*s,6,13,6.6,7.5,3.8);jewel(B,8*s,9,13,3.7,5,1.6)
 bone='arm'+a
 oval(D,17*s,2,30,5,6,9.6)
 for m,rows in [(B,[(27,8.6),(30,9),(33,8)]),(G,[(31,9),(32,10),(33.6,9.54)]),(S,[(33.5,9.5),(37,8.4),(41,5),(41.5,.1)])]:
  rings(m,[(z,r,r,16*s,0) for z,r in rows],18,True,lambda x,y,z:(x,y,z-(s*x-16)*.32))
 jewel(G,17*s,9,35,3.5,4.2,1.2);jewel(B,17*s,10,35,2,2.5,1.2)
 # inlaid pauldrons read as blue diamonds from above
 for m,r,z in [(G,7,40),(S,5.8,41.5),(W,4.8,42.2)]:
  rings(m,[(z-3,r,r*1.25,s*19,1),(z,r*.8,r,s*19,1),(z+1,.08,.08,s*19,1)],4,False,lambda x,y,z:(x,y,z-(s*x-19)*.31))
 bone='elbow'+a
 tube(B,[(19*s,2,25,4.5),(20*s,7,25,6),(21*s,16,25,4.6)])
 for j in (5,9,13):
  tube(S if j!=13 else G,[(20*s,j,25,5.4),(20.5*s,j+2,25,5.8),(21*s,j+3,25,4.9)])
 bone='fist'+a
 oval(D,21*s,18,25,5.1,5.7,5.4)
 for j in range(4):
  x=(17.6+j*2.24)*s
  oval(A,x,20,25,1.53,3,3.85,8,5)
  oval(S,x,19,28.5,1.51,2.67,1.96,8,5)
 oval(L,17*s,18,26,2.64,3.7,2.8)
# Short half mantle: fitted shoulders, hem near the belt, and a straight
# common hinge. Both parts meet on the train's local X axis in every pose.
for i in (0,1):
 bone='mantle' if i==0 else 'train'
 def cloth(u,w):
  v=(w+i)/2;t=u*2-1
  width=11.75+4.75*v+.82*sin(pi*v)
  fold=(.96*sin(t*9+.45)+.5*sin(t*16))*(2*v-1)
  y=-8-18*v+fold*1.25+3*t*t*(1-2*v)**2
  z=40-18*v+.84*fold+max(0,2*v-1)**3*(2.6*t*t-2.0*(1-abs(t))**2)
  return (t*width,y,z)
 patch(F,36,8,cloth,True,True,lambda u,v:(u,(v+i)/2))
bone='sunblade'
tube(D,[(21,4,25,2.1),(21,29,25,2.1)])
oval(G,21,5,25,3.5,4,3.5)
for s in (-1,1):
 tube(G,[(21,27,25,3),(21+s*7,27,25,3.3),(21+s*11,31,25,2.5),(21+s*13,38,25,.06)],(0,0,1),8)
 tube(W,[(21+s*5,28,25,2),(21+s*9,26,25,2.3),(21+s*15,20,25,.02)],(0,0,1),7)
for m,rows in [(W,[(28,4,2),(37,9.1,3),(43,7.1,2.92),(74,5,2.5),(90,.01,.01)]),(C,[(28,2,2.5),(37,6.4,4),(43,4.9,3.9),(74,3.4,2.96),(88,.01,.03)]),(E,[(34,.5,4),(43,1.36,4.1),(73,.55,3.26),(86,.01,.6)])]:
 tube(m,[(21,y,25,w,d) for y,w,d in rows],n=4,soft=False)
for m,z,w in [(G,29,5),(B,31,3.7),(E,32,2)]:
 rings(m,[(z-4,w,w*1.25,21,28),(z,w*.72,w,21,28),(z+1,.01,.01,21,28)],4,False)
# rigged editable mesh
mesh=b.data.meshes.new('Daybreak');mesh.from_pydata(pts,[],quads);mesh.update()
ob=b.data.objects.new('Daybreak • Knight',mesh);scene.collection.objects.link(ob);ob.data.materials.append(mat)
uv=mesh.uv_layers.new()
for l in mesh.loops:uv.data[l.index].uv=uvs[l.vertex_index]
for p,v in zip(mesh.polygons,smooth):p.use_smooth=v
arm=b.data.armatures.new('Daybreak skeleton');sk=b.data.objects.new('Knight • motion',arm);scene.collection.objects.link(sk)
b.context.view_layer.objects.active=sk;sk.select_set(True);b.ops.object.mode_set(mode='EDIT')
for name,(p,parent) in rig.items():
 e=arm.edit_bones.new(name);e.head=p;e.tail=V(p)+V((0,0,5))
 if parent:e.parent=arm.edit_bones[parent]
b.ops.object.mode_set(mode='OBJECT')
for name in rig:
 group=ob.vertex_groups.new(name=name);group.add([i for i,g in enumerate(groups) if g[0]==name],1,'REPLACE')
mod=ob.modifiers.new('Animation','ARMATURE');mod.object=sk;ob.parent=sk
# Keyframe in parent rest space
def pose(name,x=0,y=0,z=0,lift=0):
 q=sk.pose.bones[name];R=q.bone.matrix_local.to_3x3()
 q.rotation_quaternion=(R.inverted()@Matrix.Rotation(z,3,'Z')@Matrix.Rotation(y,3,'Y')@Matrix.Rotation(x,3,'X')@R).to_quaternion()
 q.location=R.inverted()@V((0,0,lift))
 q.keyframe_insert('rotation_quaternion',frame=frame);q.keyframe_insert('location',frame=frame)
# Aligned guards connect clips without resetting the shoulder.
# yaw, crouch, reach, upper arm swing, forearm, blade yaw/elevation/bank, weight shift
right=(-.13,0,.03,-.12,.10,-1.04,.38,-.1,0)
left=(.38,.4,.28,.60,.1,1.13,.18,-.15,1)
def cubic(keys,t):
 for i in range(1,len(keys)):
  if t<=keys[i][0]+1e-6:
   a,b=keys[i-1];c,d=keys[i];q,p=keys[max(0,i-2)];l,r=keys[min(len(keys)-1,i+1)]
   v=(t-a)/(c-a)
   return np.array(b)+(np.array(d)-b)*(3*v*v-2*v**3)+(np.array(d)-p)*(c-a)/(c-q)*v*(1-v)**2-(np.array(r)-b)*(c-a)/(l-a)*v*v*(1-v)
motions={
'Slash':[(0,right),(.20,(-.47,2.3,.18,-.31,-.21,-1.97,.58,-.63,-1.4)),(.31,(-.23,1.8,.37,-.21,-.03,-1.52,.42,-.37,0)),(.46,(.29,1,.58,.46,.17,.09,.02,.26,3.7)),(.62,(.69,1.9,.42,.78,.18,1.62,-.13,.45,5)),(.78,(.62,1.2,.28,.8,.09,1.61,-.14,.33,3)),(1,left)],
'Return':[(0,left),(.22,(.6,2.6,.09,.92,.21,1.74,-.24,.4,0)),(.33,(.4,1.9,.26,.69,.19,1.21,-.15,.26,.4)),(.46,(.02,.56,.5,.44,.15,.1,.1,-.12,3.6)),(.64,(-.42,-.8,.33,-.56,-.28,-1.78,.47,-.42,4)),(.79,(-.4,0,.12,-.39,-.22,-1.78,.55,-.32,2)),(1,right)],
'Finish':[(0,right),(.19,(-.57,2,.35,-.31,-.23,-1.62,1.1,-.62,-2)),(.33,(-.32,1.42,.66,-.13,.22,-1.16,.93,-.7,-1)),(.46,(.34,2,.68,.48,.36,.08,.06,.77,5.5)),(.61,(.72,3.5,.26,.83,.13,1.71,-.24,.62,6)),(.72,(.62,3.2,.18,.73,.06,1.52,-.2,.4,4)),(.87,(.11,1.27,.05,.38,.1,.24,.18,0,1)),(1,right)]}
motions["Recover"]=[(0,left),(.34,(.31,.58,.12,.46,.13,.92,-.013,.38,0)),(.68,(.01,.64,.04,.22,.08,-.15,-.09,.61,0)),(1,right)]
clips={}
for act,nf in [('Idle',40),('Run',20),('Slash',24),('Return',24),('Finish',24),('Tempest',18),('Recover',15)]:
 frames=[]
 for j in range(nf+1):
  frame=j+1;u=j/nf;ph=u*tau;m=sin(ph);h=cos(ph);run=act=='Run';spin=act=='Tempest';cut=act in motions
  l=m if run else m*.55 if spin else 0
  yaw,sink,forward,side,elbow,angle,elev,tilt,push=cubic(motions[act],u) if cut else right
  if spin:yaw,sink,forward,side,elbow,angle,elev,tilt,push=(-.46,-2-m,.3,-.59,-.22,-1.59,.09+.16*m,-.13,0)
  if run:yaw=-.08+.19*m;forward=.13-.32*l;angle=-1.37+.18*l;elev=.06-.20*l;tilt=-.22
  if act=='Idle':forward+=.064*m;elev+=.06*m;yaw+=.037*m
  lean=-.235 if run else -.045-push*.028 if cut else -.06+.022*m
  pose('root',z=yaw*.24,lift=(2.2*abs(l) if run else .6+.49*m if not cut else .6)-sink)
  root=sk.pose.bones['root'];root.location+=V((0,0,-push));root.keyframe_insert('location',frame=frame)
  pose('chest',lean,.10*l+.065*yaw,.76*yaw)
  pose('helm',.54-lean+.014*m,-.023*l,-.88*yaw)
  pose('crest',.11*h,.16*l,.26 if spin else .15*m)
  pose('mantle',-.14+.052*h if run else -.18 if spin else .024*m-.005*push,0,.13 if spin else -.26*yaw+.032*m)
  pose('train',.124*sin(ph-1) if run else -.18+.07*m if spin else .06*sin(ph-1))
  for s in (-1,1):
   a=str(s);swing=l*s
   thigh=.65*swing+.41*max(0,-h*s) if run else .36*swing if spin else .1+s*(.11+.04*push)+.036*sink
   pose('thigh'+a,thigh,-s*(.12+.023*sink),-.16*s-yaw*.22)
   pose('boot'+a,-1.07*max(0,-h*s) if run else -.11-sink*.064)
   if s==1:
    pose('arm1',forward,-.16 if spin else -.09,side)
    pose('elbow1',.19 if spin else .16-.07*push+.12*max(0,elev-.4),0,elbow)
    pose('fist1',elev*.24,tilt*.42,(angle-yaw-side-elbow)*.36)
   else:
    pose('arm-1',.05+.46*l if run else .05-yaw*.81,.27 if spin else .12,.19-yaw*.15)
    pose('elbow-1',.33+.1*h if run else .4,0,-.13+.14*yaw)
    pose('fist-1',.08*h)
  # Keep the grip fixed to the glove while authoring a single continuous world-space arc.
  b.context.view_layer.update()
  parent=sk.pose.bones['fist1'];R=parent.bone.matrix_local.to_3x3()
  desired=Matrix.Rotation(angle,3,'Z')@Matrix.Rotation(elev,3,'X')@Matrix.Rotation(tilt,3,'Y')
  blade=sk.pose.bones['sunblade']
  blade.rotation_quaternion=(parent.matrix.to_3x3().inverted()@desired@R).to_quaternion()
  blade.keyframe_insert('rotation_quaternion',frame=frame)
  scene.frame_set(frame);b.context.view_layer.update()
  frames.append([[round(v,5) for row in list(sk.pose.bones[k].matrix@arm.bones[k].matrix_local.inverted())[:3] for v in row] for k in rig])
 clips[act]=frames
 action=sk.animation_data.action;action.name=act;action.use_fake_user=True;sk.animation_data.action=None
sk.animation_data.action=b.data.actions['Idle'];scene.frame_start=1;scene.frame_end=40;scene.frame_set(1)
mesh.calc_loop_triangles()
# indexed stream, quantized model coordinates, normals, UV and reflective factor
parts={k:({},[]) for k in rig}
for tri in mesh.loop_triangles:
 for li in tri.loops:
  vi=mesh.loops[li].vertex_index;name,m=groups[vi];idx,faces=parts[name]
  norm=mesh.corner_normals[li].vector
  key=struct.pack('<3h3b2HB',*[round(v*256) for v in pts[vi]],*[round(v*127) for v in norm],*[round(v*65535) for v in uvs[vi]],round(palette[m][4]*100))
  faces.append(idx.setdefault(key,len(idx)))
with open('mesh.bin','wb') as fp:
 for idx,faces in parts.values():
  fp.write(struct.pack('<HH',len(idx),len(faces)));fp.write(b''.join(idx));fp.write(np.array(faces,'<u2').tobytes())
open('anim.json','w').write(json.dumps(clips,separators=(',',':')))
print(len(pts),len(mesh.loop_triangles),len(parts))
for area in b.context.screen.areas:
 if area.type=='VIEW_3D':
  sp=area.spaces.active;sp.shading.type='SOLID';sp.shading.color_type='TEXTURE';sp.overlay.show_overlays=False;sp.region_3d.view_distance=161;sp.region_3d.view_location=(0,0,40);sp.clip_end=3000
  sp.region_3d.view_rotation=V((-.45,-1,-.54)).to_track_quat('-Z','Y')
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Daybreak-v0.20.blend'),compress=True)
