import ctypes as c,numpy as np,json,wave,os
from scipy.signal import butter,sosfilt
lib=c.CDLL('libfluidsynth.so.3')
I,P=c.c_int,c.c_void_p
def fn(n,a,r=I):
 f=getattr(lib,n);f.argtypes=a;f.restype=r;return f
settings=fn('new_fluid_settings',[],P)()
R=32000
fn('fluid_settings_setnum',[P,c.c_char_p,c.c_double])(settings,b'synth.sample-rate',R)
fn('fluid_settings_setint',[P,c.c_char_p,I])(settings,b'synth.chorus.active',0)
notes=[]
def note(ch,n,t,d,v):notes.extend([(round(R*t),1,ch,n,v),(round(R*(t+d)),0,ch,n,0)])
def chord(ch,ns,t,d,v):
 for n in ns:note(ch,n,t,d,v)
def render(sec):
 s=fn('new_fluid_synth',[P],P)(settings)
 assert fn('fluid_synth_sfload',[P,c.c_char_p,I])(s,os.getenv('SOUNDFONT','/usr/share/sounds/sf2/TimGM6mb.sf2').encode(),1)>=0
 for i,program in enumerate([48,60,46,45,47,56,8,73,42,0,49,61,9]):
  if i!=9:fn('fluid_synth_program_change',[P,I,I])(s,i,program)
 hit=fn('fluid_synth_noteon',[P,I,I,I]);off=fn('fluid_synth_noteoff',[P,I,I])
 play=fn('fluid_synth_write_float',[P,I,P,I,I,P,I,I])
 out=np.zeros((round(sec*R),2),np.float32);i=0
 for j,on,ch,n,v in sorted(notes)+[(len(out),0,0,0,0)]:
  if j>len(out):break
  if j>i:play(s,j-i,out.ctypes.data,i*2,2,out.ctypes.data,i*2+1,2)
  if j==len(out):break
  if on:hit(s,ch,n,v)
  else:off(s,ch,n)
  i=j
 fn('delete_fluid_synth',[P],None)(s);notes.clear();return out.mean(axis=1)
bank=[];index={};rng=np.random.default_rng(281)
def put(name,x,vol=.86,loop=False):
 x=np.array(x,dtype=float);x-=x.mean()
 n=int(.006*R);x[:n]*=np.linspace(0,1,n)
 n=min(len(x)//4,int(R*(.015 if loop else .12)));x[-n:]*=np.linspace(1,0,n)
 x=np.tanh(1.35*x/(np.max(abs(x))+1e-8))*vol
 bank.append(np.zeros(4800));index[name]=[round(sum(map(len,bank))/R,5),len(x)/R];bank.append(x)
prog=[[50,57,62,65],[46,53,62,65],[41,48,60,65],[48,55,60,64],[43,50,58,62],[46,53,62,65],[45,52,62,64],[45,52,61,64]]
tune=[[74,77,81,79],[77,74,72,70],[69,72,77,81],[79,76,72,67],[70,74,79,82],[81,77,74,70],[69,74,76,79],[76,73,69,73]]
for bar in range(16):
 k=bar%8;b=bar*2;root,fifth,third,top=prog[k]
 chord(10,[third,top,fifth+12],b,1.91,46)
 for j in range(8):
  t=b+j*.25
  note(3,[root,fifth,third,fifth,top,third,fifth,third][j],t,.18,76 if j%3==0 else 60)
  note(2,[third,top,fifth+12,top,third+12,top,fifth+12,top][j],t+.018,.19,60+j%3*7)
  if j%2==0:note(8,root-12 if root>=45 else root,t,.36,76 if j==0 else 58)
  if j in (0,3,4,7):note(9,36 if j in (0,4) else 45,t,.12,80 if j==0 else 58)
  if j in (2,6):note(9,38,t,.15,56 if bar<8 else 72)
  if bar>=8 or j%2:note(9,42,t,.05,35 if j%2 else 50)
 if k in (0,4):note(9,49,b,1,58);note(4,root,b,.45,85)
 if bar>=8:
  chord(0,[fifth,third,top],b,.62,72);chord(0,[fifth,third,top],b+.79,.17,66);note(1,root+12,b+1,.68,76)
 for j,n in enumerate(tune[k]):
  at=[0,.72,1,1.54][j];dur=[.68,.24,.51,.4][j]
  if bar%4==3 and j==3:dur=.24
  note(7 if bar<8 else 0,n,b+at,dur,75 if bar<8 else 83)
  if bar>=8:note(7,n+12,b+at,dur*.9,49)
  if j==0:note(12,n,b,.4,45)
 if k==7:
  for i in range(5):note(9,47-i,b+1.32+i*.125,.11,57+i*8)
put('field',render(32),.72,True)
for t,n,d in [(0,62,.18),(.19,69,.13),(.34,74,.29),(.68,78,.28),(.99,76,.14),(1.17,78,.14),(1.36,81,1.12),(2.55,86,.82)]:
 note(5,n,t,d,88);note(1,n-12,t,d,104);note(0,n,t,d,94)
for t,ns,d in [(0,[38,57,62,66],.6),(.68,[43,59,62,67],.56),(1.36,[45,61,64,69],1.06),(2.55,[38,57,62,66,74],1.28)]:
 chord(11,ns,t,d,83);chord(10,ns,t,d,91);note(9,49,t,1,80);note(4,ns[0]+12,t,.44,113)
 for j in range(8):note(2,ns[1+j%3]+12+12*(j//4),t+.067*j,.36,92)
for i in range(10):note(9,38,1.9+.063*i,.048,40+i*6)
for j,n in enumerate([86,90,93,98]):note(6,n,2.56+.118*j,.65,68)
put('victory',render(5))
for i,(n,ns) in enumerate([(69,[38,57,62,65]),(65,[34,53,58,62]),(64,[33,52,57,61]),(62,[38,50,57,62])]):
 t=i*.69;d=.65 if i<3 else 1.64
 note(1,n,t,d,91-i*5);note(8,n-12,t,d,97);chord(10,ns,t,d,78);note(2,n+12,t,.5,59);note(4,ns[0]+12,t,.52,99-i*10)
 if i==0:note(9,40,0,.17,94);note(9,49,0,.75,68)
put('defeat',render(5))
for j,n in enumerate([38,38,37,37,33]):
 t=j*.33;note(11,n+12,t,.25 if j<4 else 1,114);note(4,n+12,t,.27,115);note(9,36,t,.2,116)
put('boss',render(2.7))
def clock(sec):return np.arange(round(R*sec))/R
def air(t,lo,hi):return sosfilt(butter(3,[lo,hi],fs=R,btype='bandpass',output='sos'),rng.normal(size=len(t)))
def tone(t,f,end=None):return np.sin(2*np.pi*(f*t if end is None else (f*t+(end-f)*t*t/(2*t[-1]))))
def ring(t,f):return sum(tone(t,f*m)*np.exp(-t*(4+2*i))/(1+i) for i,m in enumerate([1,1.994,2.76,4.06]))
t=clock(.47)
for i in range(3):put('slash'+str(i),np.exp(-((t-.10)/.07)**2)*(air(t,180,1200+i*300)*3+.13*tone(t,800-i*110,80))+.09*ring(t,775+80*i))
put('hit',np.exp(-26*t)*(2*air(t,140,5800)+tone(t,163,53))+.18*ring(t,953))
put('hurt',np.exp(-14*t)*(air(t,100,760)*5+tone(t,154,42)))
put('arrow',np.exp(-t*11)*air(t,1800,7300)+np.exp(-t*9)*.36*tone(t,1550,280))
put('kill',.7*ring(t,550)+.55*ring(t,825)+air(t,1400,3800)*np.exp(-16*t))
put('gem',ring(t,1320)+ring(t,1980)*.5)
t=clock(.93)
put('parry',ring(t,1480)+ring(t,2217)+air(t,3100,6900)*np.exp(-46*t)*4)
put('crit',ring(t,988)+.55*ring(t,1481)+np.exp(-14*t)*(tone(t,214,69)*3+air(t,180,4200)*3))
put('fire',np.exp(-5*t)*(5*air(t,80,1050)+air(t,1200,8100)+1.2*tone(t,94,27)))
put('cast',np.sin(t*np.pi/t[-1])*(.55*tone(t,364,923)+2*air(t,120,1700)))
put('level',sum(np.roll(ring(t,f),int(R*i*.095)) for i,f in enumerate([587,740,880,1175])))
t=clock(1.15)
put('storm',np.exp(-2*t)*(.3+np.sin(4*np.pi*t)**2)*(air(t,150,3500)*3+tone(t,810,180)*.27)+.24*ring(t,1175))
bank.append(np.zeros(R//4))
with wave.open('bank.wav','wb') as f:
 f.setparams((1,2,R,0,'NONE','NONE'));f.writeframes((np.concatenate(bank)*32767).astype('<i2').tobytes())
open('cues.json','w').write(json.dumps(index,separators=(',',':')))
