import subprocess, numpy as np, json, os, re, sys
from PIL import Image
CROP=(160,0,1536,774)
os.makedirs('raw',exist_ok=True)
import cv2
def clean(p):
    a=cv2.imread(p); a=cv2.resize(a,(1920,1080))
    m=np.zeros(a.shape[:2],np.uint8); m[24:106,1530:1870]=255
    a=cv2.inpaint(a,m,7,cv2.INPAINT_TELEA)
    hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32); gr=np.abs(cv2.Sobel(g,cv2.CV_32F,1,0,ksize=3))+np.abs(cv2.Sobel(g,cv2.CV_32F,0,1,ksize=3)); wm=(hsv[...,1]<70)&(hsv[...,2]>215)&(gr<12)
    fr=wm[:,500:1400].mean(1); ys=[y for y in range(420,1000) if fr[y:y+10].min()>0.75]
    cut=min(ys[0]-30 if ys else 788,788)
    col=a[max(0,cut-140):cut].reshape(-1,3).astype(np.float32).mean(0)
    col=col*0.5+np.array([250,250,250])*0.5
    fill=np.broadcast_to(col,(1080,1920,3)).astype(np.float32)
    al=np.clip((np.arange(1080)-(cut-110))/110,0,1)[:,None,None]
    a=(a*(1-al)+fill*al).astype(np.uint8)
    return Image.fromarray(cv2.cvtColor(a,cv2.COLOR_BGR2RGB)),cut
N=json.load(open('nc.json'))
AUD='/home/claude/english-quiz/vocab_media/audio/'
slug=lambda t: re.sub(r'[^a-z0-9]+','_',t.lower()).strip('_')[:80]
def dur(t):
    o=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',AUD+slug(t)+'.mp3'],capture_output=True,text=True).stdout
    return float(o)
def frames(v,fps=2):
    p=subprocess.run(['ffmpeg','-v','error','-i',v,'-vf',f'fps={fps},scale=192:108','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return np.frombuffer(p,np.uint8).reshape(-1,108,192,3)
for u in (list(map(int,sys.argv[1:])) or range(1,11)):
    v=[f for f in os.listdir('/home/claude/ex1a/orig') if f.startswith(f'qv1a_unit{u:02d}')][0]; V='/home/claude/ex1a/orig/'+v
    FULL=u in (9,10)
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
        Image.open('/tmp/fr.png').save(f'raw/u{u}_{k+1}.png'); im,_=clean('/tmp/fr.png')
        im.save(f'full/story_u{u}_{k+1}.png')
    print(u,'runs',runs[:3],'story',T0,T1,'audio',round(tot,1))
