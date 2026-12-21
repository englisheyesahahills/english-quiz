import numpy as np, wave
_w=wave.open('/home/claude/bgm/story_bgm.wav'); BGM=np.frombuffer(_w.readframes(_w.getnframes()),'<i2').astype(np.float32)/32767
def mixbgm(buf,t0,t1,SR=48000,gain=0.085,fade=1.2):
    i0=int(t0*SR); i1=min(len(buf),int(t1*SR)); L=i1-i0
    if L<=0: return buf
    reps=int(np.ceil(L/len(BGM))); m=np.tile(BGM,reps)[:L]*gain
    fi=min(int(fade*SR),L//2); env=np.ones(L,np.float32); env[:fi]=np.linspace(0,1,fi); env[-fi:]=np.linspace(1,0,fi)
    buf=buf.copy(); buf[i0:i1]+=m*env; return buf
