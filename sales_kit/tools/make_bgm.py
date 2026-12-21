import numpy as np, wave
SR=48000; bpm=118; b=60/bpm; bars=8
n=int(bars*4*b*SR); out=np.zeros(n)
f=lambda m:440*2**((m-69)/12)
def put(s,v):
    i=int(s*SR); L=min(len(v),n-i)
    if L>0: out[i:i+L]+=v[:L]
def pluck(m,d=0.35,vol=0.2):
    L=int(d*SR); t=np.arange(L)/SR
    w=np.sin(2*np.pi*f(m)*t)+0.5*np.sin(2*np.pi*2*f(m)*t)*np.exp(-t*18)+0.2*np.sin(2*np.pi*3*f(m)*t)*np.exp(-t*25)
    return vol*w*np.exp(-t*9)*np.minimum(1,t/0.003)
def bell(m,vol=0.09):
    L=int(0.8*SR); t=np.arange(L)/SR
    return vol*(np.sin(2*np.pi*f(m)*t)+0.3*np.sin(2*np.pi*4.01*f(m)*t)*np.exp(-t*8))*np.exp(-t*5)
def kick(vol=0.35):
    L=int(0.18*SR); t=np.arange(L)/SR; fr=55+90*np.exp(-t*40)
    return vol*np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*22)
rng=np.random.default_rng(1)
def shaker(vol=0.05):
    L=int(0.07*SR); t=np.arange(L)/SR; x=rng.standard_normal(L); x=np.diff(x,prepend=0)
    return vol*x*np.exp(-t*60)
def clap(vol=0.09):
    L=int(0.12*SR); t=np.arange(L)/SR; x=rng.standard_normal(L)
    return vol*x*(np.exp(-t*35)+0.5*np.exp(-np.maximum(0,t-0.012)*35)*(t>0.012))
prog=[(60,[60,64,67]),(67,[59,62,67]),(69,[57,60,64]),(65,[57,60,65])]*2
mel=[[76,None,79,76,74,None,72,None],[74,None,71,74,79,None,None,None],[72,None,76,72,69,None,72,74],[72,None,69,None,None,None,None,None],
     [76,77,79,None,79,77,76,None],[74,None,71,72,74,None,79,None],[81,None,79,76,72,None,74,None],[72,None,None,None,None,None,None,None]]
for bar,(root,ch) in enumerate(prog):
    s0=bar*4*b
    for q in range(4):
        put(s0+q*b,kick(0.32 if q in(0,2) else 0.22))
        put(s0+q*b,pluck(root-24,0.3,0.16))
        put(s0+q*b+b/2,pluck(root-12,0.2,0.08))
        if q in (1,3): put(s0+q*b,clap())
        for e in range(4): put(s0+q*b+e*b/4,shaker(0.035 if e%2 else 0.02))
        for j,m in enumerate(ch): put(s0+q*b+b/2+j*0.012,pluck(m,0.18,0.05))
    for e,m in enumerate(mel[bar]):
        if m: put(s0+e*b/2,bell(m))
d=int(b*0.75*SR); e=out.copy(); e[d:]+=0.22*out[:-d]
e/=np.abs(e).max()
with wave.open('/home/claude/bgm/story_bgm.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((e*0.9*32767).astype('<i2').tobytes())
print(len(e)/SR)
