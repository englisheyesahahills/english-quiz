import subprocess, numpy as np, json, os, re, sys
from PIL import Image
N=json.load(open('nc.json'))
AUD='/home/claude/english-quiz/vocab_media/audio/'
slug=lambda t: re.sub(r'[^a-z0-9]+','_',t.lower()).strip('_')[:80]
def dur(t):
    o=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',AUD+slug(t)+'.mp3'],capture_output=True,text=True).stdout
    return float(o)
def frames(v,fps=2):
    p=subprocess.run(['ffmpeg','-v','error','-i',v,'-vf',f'fps={fps},scale=192:108','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return np.frombuffer(p,np.uint8).reshape(-1,108,192,3)
for u in range(1,11):
    v=[f for f in os.listdir('/home/claude/ex1a/orig') if f.startswith(f'qv1a_unit{u:02d}')][0]; V='/home/claude/ex1a/orig/'+v
    F=frames(V); hsv=np.asarray([np.asarray(Image.fromarray(f[10:70]).convert('HSV'))[...,1].mean() for f in F])
    img=hsv>60
    runs=[];st=None
    for i,x in enumerate(img):
        if x and st is None: st=i
        if not x and st is not None: runs.append((st,i)); st=None
    if st is not None: runs.append((st,len(img)))
    m=[]
    for r in runs:
        if m and r[0]-m[-1][1]<=2: m[-1]=(m[-1][0],r[1])
        else: m.append(r)
    runs=[r for r in m if r[1]-r[0]>=8]
    s0,s1=runs[0]; T0,T1=s0/2,s1/2
    L=N[str(u)]['lines']; d=[dur(l) for l in L]; tot=sum(d); cum=0
    os.makedirs('full',exist_ok=True)
    for k,l in enumerate(L):
        t=T0+(cum+d[k]*0.5)/tot*(T1-T0); cum+=d[k]
        subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.2f}','-i',V,'-frames:v','1','/tmp/fr.png'])
        im=Image.open('/tmp/fr.png').convert('RGB').crop((300,100,1500,775)).resize((1920,1080),Image.LANCZOS)
        im.save(f'full/story_u{u}_{k+1}.png')
    print(u,'runs',runs[:3],'story',T0,T1,'audio',round(tot,1))
