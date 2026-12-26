import json,re,os,subprocess,sys,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
exec(open('/home/claude/vid1a/stories1a.py').read())
import json as _j
_Q=_j.load(open('/tmp/qv1a_w.json'))
_A=set(os.listdir('/home/claude/english-quiz/vocab_media/audio')); _sl=lambda t: re.sub(r'[^a-z0-9]+','_',t.lower()).strip('_')[:80]
W=[[x['word'],0,0,0,0,[e for e in x['examples'] if _sl(e)+'.mp3' in _A]] for x in _Q]
OVR={x['word']:[x['explore'][1]] for x in _Q}; ART={}
VM={v['id']:[f"Today's words are {', '.join(v['words'][:3])} and {v['words'][3]}!"] for v in S1A.values()}
AUDS=['/home/claude/english-quiz/vocab_media/audio/','/home/claude/qv2a/out/','/home/claude/vid2a/split/']
IMGS=['/home/claude/english-quiz/vocab_media/img/','/home/claude/qv2a/img/']
def imgp(w):
    for d_ in IMGS:
        w=re.sub(r'[^a-z0-9]+','_',w.lower())
        if os.path.exists(d_+w+'.png'): return d_+w+'.png'
    raise SystemExit('NO IMG '+w)
LX8='/home/claude/video/assets/lexend-latin-800-normal.woff2'; LX6='/home/claude/video/assets/lexend-latin-600-normal.woff2'
KR='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
def L8(s): return ImageFont.truetype(LX8,s)
def L6(s): return ImageFont.truetype(LX6,s)
NAVY=(30,42,74); RED=(226,72,60); BLUE=(59,111,208); GREY=(170,176,190); YEL=(255,214,79)
FULLF=()
W_,H_=1920,1080; FPS=30; SR=48000
slug=lambda t: re.sub(r'[^a-z0-9]+','_',t.lower()).strip('_')[:80]
def afile(t):
    for d_ in AUDS:
        p=d_+slug(t)+'.mp3'
        if os.path.exists(p): return p
    raise SystemExit('NO AUDIO: '+t)
_ac={}
def load(p):
    if p not in _ac:
        a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
        _ac[p]=a
    return _ac[p]
def dur(t): return len(load(afile(t)))/SR
import wave
DING='/home/claude/vid1b/ding.wav'
if not os.path.exists(DING):
    t=np.arange(int(0.35*SR))/SR; x=(0.09*np.sin(2*np.pi*1318.5*t)+0.04*np.sin(2*np.pi*1975.5*t))*np.exp(-t*12)
    with wave.open(DING,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
def env(t):
    a=load(afile(t)); hop=int(SR*0.01); n=len(a)//hop
    e=np.sqrt((a[:n*hop].reshape(n,hop)**2).mean(1)); return e
def speech_end(t):
    e=env(t); v=np.where(e>e.max()*0.06)[0]; return (v[-1]+1)*0.01 if len(v) else dur(t)
def word_starts(t,wts):
    e=env(t); v=e>e.max()*0.06; idx=np.where(v)[0]
    if not len(idx): return None
    v[:idx[0]]=False; v[idx[-1]+1:]=False
    cum=np.cumsum(v)/v.sum(); tot=sum(wts); out=[];c=0
    for w_ in wts:
        k=np.searchsorted(cum,c/tot+1e-6); out.append(max(k,idx[0])*0.01); c+=w_
    return out,(idx[-1]+1)*0.01
# background
def bg():
    g=np.zeros((H_,W_,3),np.float32); y,x=np.mgrid[0:H_,0:W_]; t=np.clip((x/W_*0.6+ (1-y/H_)*0.4),0,1)[...,None]
    a=np.array([252,240,214],np.float32); b=np.array([226,236,250],np.float32)
    return Image.fromarray((a*(1-t)+b*t).astype(np.uint8))
BG=bg()
def header(d,chip):
    d.text((40,30),'SAY & SHINE PHONICS',font=L8(20),fill=(120,130,160))
    f=L8(20); w=d.textlength(chip,font=f); d.rounded_rectangle([W_-60-w,24,W_-36,58],radius=17,fill=BLUE); d.text((W_-48-w,28),chip,font=f,fill='white')
def circle(img,word,cx,cy,r):
    c=Image.new('RGBA',(2*r+40,2*r+40),(0,0,0,0)); cd=ImageDraw.Draw(c)
    sh=Image.new('RGBA',c.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse([24,30,24+2*r-8,30+2*r-8],fill=(0,0,0,60)); sh=sh.filter(ImageFilter.GaussianBlur(10)); c.alpha_composite(sh)
    cd.ellipse([20,20,20+2*r,20+2*r],fill='white')
    im=Image.open(imgp(word)).convert('RGB').resize((int(r*1.55),int(r*1.55)))
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).ellipse([0,0,im.size[0],im.size[1]],fill=255)
    c.paste(im,(20+r-im.size[0]//2,20+r-im.size[1]//2),m)
    img.alpha_composite(c,(cx-r-20,cy-r-20))
def rich(d,cx,y,text,key,f,col=NAVY,kcol=RED,anchor_center=True):
    toks=text.split(' '); sp=d.textlength(' ',font=f); ws=[d.textlength(t,font=f) for t in toks]; tw=sum(ws)+sp*(len(toks)-1)
    x=cx-tw/2 if anchor_center else cx
    for t,w in zip(toks,ws):
        core=re.sub(r'[^a-z]','',t.lower()); isk=any(core.startswith(k) for k in key)
        d.text((x,y),t,font=f,fill=kcol if isk else col); x+=w+sp
    return tw
def mic(d,cx,cy,r=34):
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=YEL,outline='white',width=4)
    d.rounded_rectangle([cx-9,cy-20,cx+9,cy+6],radius=9,fill=NAVY)
    d.arc([cx-16,cy-12,cx+16,cy+14],start=20,end=160,fill=NAVY,width=4)
    d.line([cx,cy+14,cx,cy+22],fill=NAVY,width=4); d.line([cx-8,cy+22,cx+8,cy+22],fill=NAVY,width=4)
def keys_for(words): return [re.sub(r'[^a-z]','',w.lower()) for w in words]
def new(): return BG.copy().convert('RGBA')
OUT='/home/claude/vid1a/build'; os.makedirs(OUT,exist_ok=True)
def build(u):
    s=S1A[u]; sid=s['id']; tag=f'1A Unit {u} · {s["letters"]}'; chip=tag; words=s['words']; key=keys_for(words); nw=len(words)
    Wd={w[0]:w for w in W}
    st=[]  # (image, dur, audio list[(offset,path)])
    def add(img,d,aud=None): st.append((img,d,aud or []))
    def save(img,name): p=f'{OUT}/u{u:02d}_{len(st):03d}.png'; img.convert('RGB').save(p); return p
    # title
    im=new(); d=ImageDraw.Draw(im); header(d,chip)
    lumi=Image.open('/home/claude/video/assets/lumi.png').convert('RGBA'); lumi.thumbnail((260,260)); im.alpha_composite(lumi,((W_-lumi.width)//2,110))
    f=L6(30); t='Listen & Learn'; d.text(((W_-d.textlength(t,font=f))/2,390),t,font=f,fill=(120,130,160))
    f=L8(96); t=f'Unit {u}'; d.text(((W_-d.textlength(t,font=f))/2,430),t,font=f,fill=BLUE)
    for i,w in enumerate(words):
        sp_=230 if nw<=4 else 200; cx=W_//2+(i-(nw-1)/2)*sp_; circle(im,w,int(cx),720,85); f=L8(30); d.text((cx-d.textlength(w,font=f)/2,830),w,font=f,fill=NAVY)
    t1="Hello, friends! It's Lumi!"; t2=VM[sid][0]; t3="Let's listen and say!"
    try: afile(t2)
    except SystemExit: t2=None
    if t2:
        a=[(0.6,afile(t1)),(0.6+dur(t1)+0.5,afile(t2)),(0.6+dur(t1)+0.5+dur(t2)+0.6,afile(t3))]
        add(save(im,'t'),0.6+dur(t1)+0.5+dur(t2)+0.6+dur(t3)+1.0,a)
    else:
        a=[(0.6,afile(t1)),(0.6+dur(t1)+0.6,afile(t3))]
        add(save(im,'t'),0.6+dur(t1)+0.6+dur(t3)+1.0,a)
    # words
    for w in words:
        e=Wd[w]; ovr=OVR.get(w); art=ART.get(w,'an' if w[0] in 'aeiou' else 'a')
        this=ovr[0] if ovr else (f"This is {art} {w}." if art else f"This is {w}.")
        im=new(); d=ImageDraw.Draw(im); header(d,chip); circle(im,w,700,520,200)
        f=L8(150); d.text((960,400),w[0],font=f,fill=RED); d.text((960+d.textlength(w[0],font=f),400),w[1:],font=f,fill=NAVY)
        p1=save(im,'w'); add(p1,0.4+dur(w)+1.0,[(0.4,afile(w))])
        rich(d,960+d.textlength(w,font=L8(150))/2,585,this,key,L8(38)); p2=save(im,'w2')
        add(p2,dur(this)+1.1,[(0,afile(this))])
        exi=f"/home/claude/{'vid1a' if u>10 else 'ex1a'}/img/ex1a_{re.sub(r'[^a-z]','',w.lower())}.png"
        for ex in e[5]:
            if os.path.exists(exi):
                im=Image.open(exi).convert('RGB').resize((W_,H_),Image.LANCZOS).convert('RGBA')
                ov=Image.new('RGBA',(W_,90),(255,255,255,0)); od=ImageDraw.Draw(ov); od.rectangle([0,0,W_,90],fill=(255,255,255,150)); im.alpha_composite(ov,(0,0))
                d=ImageDraw.Draw(im); header(d,chip); circle(im,w,150,200,85)
                f=L8(62); tw=d.textlength(ex,font=f)
                d.rounded_rectangle([960-tw/2-50,900,960+tw/2+50,1030],radius=30,fill=(255,255,255,245))
                rich(d,960,925,ex,key,f); p=save(im,'e'); add(p,speech_end(ex)+0.1,[(0,afile(ex))])
                d.rounded_rectangle([960-tw/2-50,900,960+tw/2+50,1030],radius=30,outline=YEL,width=7); mic(d,960+tw/2+50,965)
            else:
                im=new(); d=ImageDraw.Draw(im); header(d,chip); circle(im,w,960,380,150)
                rich(d,960,600,ex,key,L8(58)); p=save(im,'e'); add(p,speech_end(ex)+0.1,[(0,afile(ex))])
                mic(d,960,740)
            p=save(im,'e2'); add(p,max(2.4,speech_end(ex)+1.3),[(0,DING)])
    # story title
    im=new(); d=ImageDraw.Draw(im); header(d,f"{tag} · Story")
    f=L8(28); t='Story Time'; tw=d.textlength(t,font=f); d.rounded_rectangle([960-tw/2-24,330,960+tw/2+24,376],radius=23,fill=YEL); d.text((960-tw/2,334),t,font=f,fill=NAVY)
    f=L8(96); t=s['title']; d.text(((W_-d.textlength(t,font=f))/2,410),t,font=f,fill=NAVY)
    for i,w in enumerate(words): circle(im,w,int(W_//2+(i-(nw-1)/2)*170),660,62)
    add(save(im,'st'),0.5+dur('Story time!')+1.2,[(0.5,afile('Story time!'))]); _S0=len(st)-1
    def scene(k):
        sc=Image.open(f"/home/claude/vid1a/{'img' if u>10 else 'full'}/story_u{u}_{k+1}.png").convert('RGB').resize((W_,H_),Image.LANCZOS).convert('RGBA'); return sc
    def subbox(img,lines_draw,h):
        d=ImageDraw.Draw(img); d.rounded_rectangle([200,1030-h,1720,1030],radius=26,fill=(255,255,255,245))
        return d
    def kara(img,text,hi,f):
        toks=text.split(' '); d=ImageDraw.Draw(img); sp=d.textlength(' ',font=f)
        # wrap
        lines=[[]]; cur=0
        for i,t in enumerate(toks):
            w=d.textlength(t,font=f)
            if cur+w>1380 and lines[-1]: lines.append([]); cur=0
            lines[-1].append(i); cur+=w+sp
        lh=f.size+18; h=len(lines)*lh+44
        top=min(1040-h,806) if u in FULLF else 1040-h
        d.rounded_rectangle([960-740,top,960+740,1040],radius=26,fill=(255,255,255,245))
        y=top+(1040-top-(h-44))/2
        for ln in lines:
            tw=sum(d.textlength(toks[i],font=f) for i in ln)+sp*(len(ln)-1); x=960-tw/2
            for i in ln:
                t=toks[i]; w=d.textlength(t,font=f); core=re.sub(r'[^a-z]','',t.lower()); isk=any(core.startswith(k_) for k_ in key)
                if hi is not None and i==hi: d.rounded_rectangle([x-6,y-2,x+w+6,y+f.size+10],radius=8,fill=YEL)
                col=RED if isk else NAVY
                if hi is not None and i>hi: col=GREY if not isk else (240,160,150)
                d.text((x,y),t,font=f,fill=col); x+=w+sp
            y+=lh
    for k,(txt,_) in enumerate(s['scenes']):
        D_=dur(txt); toks=txt.split(' '); wts=[len(re.sub(r'[^A-Za-z]','',t))+1.5 for t in toks]
        ws_,endt=word_starts(txt,wts); bounds=[0.0]+[x+0.4 for x in ws_[1:]]+[endt+0.4]
        for i,t in enumerate(toks):
            im=scene(k); d=ImageDraw.Draw(im); header(d,f"{tag} · Story"); kara(im,txt,i,L8(44))
            dd=max(0.08,bounds[i+1]-bounds[i])
            add(save(im,'k'),dd,[(0.4,afile(txt))] if i==0 else [])
        im=scene(k); d=ImageDraw.Draw(im); header(d,f"{tag} · Story"); kara(im,txt,None,L8(44)); add(save(im,'k2'),1.2)
    _S1=len(st)
    # questions
    im=new(); d=ImageDraw.Draw(im); header(d,f"{tag} · Questions")
    f=L8(28); t='Questions'; tw=d.textlength(t,font=f); d.rounded_rectangle([960-tw/2-24,330,960+tw/2+24,376],radius=23,fill=YEL); d.text((960-tw/2,334),t,font=f,fill=NAVY)
    f=L8(100); t="Let's answer!"; d.text(((W_-d.textlength(t,font=f))/2,410),t,font=f,fill=NAVY)
    for i,w in enumerate(words): circle(im,w,int(W_//2+(i-(nw-1)/2)*170),660,62)
    la="Let's answer the questions!"; add(save(im,'la'),0.5+dur(la)+1.0,[(0.5,afile(la))])
    for qi,(q,ans) in enumerate(s['qa']):
        blank=s.get('blank',{}).get(qi) or re.sub(r'[^A-Za-z]','',ans.split(' ')[-1])
        k=s.get('qscene',[0,2,4])[qi]
        def qimg(filled):
            im=scene(k); d=ImageDraw.Draw(im); header(d,f"{tag} · Questions")
            fq=L8(34); fa=L8(46)
            disp=ans.replace(blank,'_____') if not filled else ans
            w1=d.textlength('Q. '+q,font=fq); w2=d.textlength(disp,font=fa); bw=max(w1,w2)+90
            if u in FULLF: bw=max(bw,1260)
            d.rounded_rectangle([960-bw/2,806 if u in FULLF else 850,960+bw/2,1040],radius=26,fill=(255,255,255,245))
            d.text((960-bw/2+45,872),'Q. '+q,font=fq,fill=BLUE)
            x=960-bw/2+45; y=935
            if filled:
                i0=ans.index(blank); pre,post=ans[:i0],ans[i0+len(blank):]
                d.text((x,y),pre,font=fa,fill=NAVY); x+=d.textlength(pre,font=fa); d.text((x,y),blank,font=fa,fill=RED); x+=d.textlength(blank,font=fa); d.text((x,y),post,font=fa,fill=NAVY)
            else: d.text((x,y),disp,font=fa,fill=NAVY)
            return im
        add(save(qimg(False),'q'),0.4+dur(q)+3.2,[(0.4,afile(q))])
        add(save(qimg(True),'q2'),dur(ans)+1.5,[(0,afile(ans))])
    im=new(); d=ImageDraw.Draw(im)
    lumi=Image.open('/home/claude/video/assets/lumi.png').convert('RGBA'); lumi.thumbnail((300,300)); im.alpha_composite(lumi,((W_-lumi.width)//2,250))
    f=L8(110); t='Great job!'; d.text(((W_-d.textlength(t,font=f))/2,580),t,font=f,fill=BLUE)
    f=L8(26); t='SAY & SHINE PHONICS'; d.text(((W_-d.textlength(t,font=f))/2,730),t,font=f,fill=(120,130,160))
    g="Great job! See you next time!"; add(save(im,'g'),0.5+dur(g)+2.0,[(0.5,afile(g))])
    # assemble: frame-quantize
    lst=[];audio=[];T=0.0;tf=0
    for _i,(p,dd,aud) in enumerate(st):
        n=max(1,round(dd*FPS)); start=tf/FPS
        if _i==_S0: _t0=start
        if _i==_S1: _t1=start
        for off,ap in aud: audio.append((start+off,ap))
        lst.append(f"file '{os.path.basename(p)}'\nduration {n/FPS:.5f}"); tf+=n
    total=tf/FPS; lst.append(f"file '{os.path.basename(st[-1][0])}'")
    open(f'{OUT}/u{u:02d}.txt','w').write('\n'.join(lst)+'\n')
    buf=np.zeros(int(total*SR)+SR,np.float32)
    for t0,ap in audio:
        a=load(ap); i=int(t0*SR); buf[i:i+len(a)]+=a[:len(buf)-i]
    buf=buf[:int(total*SR)]; pk=np.abs(buf).max(); 
    exec(open('/home/claude/bgm/bgm_mix.py').read(),globals()); buf=mixbgm(buf,_t0,_t1); pk=np.abs(buf).max()
    if pk>0.98: buf*=0.98/pk
    buf.astype(np.float32).tofile(f'{OUT}/u{u:02d}.f32')
    name=f"/home/claude/vid1a/out_video/qv1a_unit{u:02d}_{re.sub(r'[^a-z0-9]+','_',s['title'].lower()).strip('_')}.mp4"
    os.makedirs('/home/claude/vid1a/out_video',exist_ok=True)
    if os.environ.get('AONLY') and os.path.exists(name):
        r=subprocess.run(['ffmpeg','-v','error','-y','-i',name,'-f','f32le','-ar',str(SR),'-ac','1','-i',f'{OUT}/u{u:02d}.f32','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-ac','2','-af','loudnorm=I=-16:TP=-1.5','-shortest',name+'.tmp.mp4'])
        if r.returncode==0: os.rename(name+'.tmp.mp4',name)
        print(u,'AONLY',name); return
    r=subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{OUT}/u{u:02d}.txt','-f','f32le','-ar',str(SR),'-ac','1','-i',f'{OUT}/u{u:02d}.f32',
        '-vf','fps=30,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','20','-tune','stillimage','-c:a','aac','-b:a','160k','-ac','2','-af','loudnorm=I=-16:TP=-1.5','-shortest',name+'.tmp.mp4'])
    if r.returncode==0: os.rename(name+'.tmp.mp4',name)
    print(u,round(total,1),name)
if __name__=='__main__':
    for u in map(int,sys.argv[1:]): build(u)
