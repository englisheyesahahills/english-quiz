import numpy as np, wave
SR=48000; bpm=76; beat=60/bpm
# C - Am - F - G, two passes (8 bars, 4 beats)
ch=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]]*2
mel=[72,71,67,64, 69,67,64,60, 65,69,72,69, 67,71,74,71, 72,76,74,72, 69,72,71,69, 65,67,69,72, 71,67,62,67]
f=lambda m:440*2**((m-69)/12)
n=int(len(ch)*4*beat*SR); out=np.zeros(n)
t=np.arange(n)/SR
for b,c in enumerate(ch):
    s=int(b*4*beat*SR); L=int(4*beat*SR); tt=np.arange(L)/SR
    envp=np.minimum(1,tt/0.8)*np.minimum(1,(L/SR-tt)/0.8)
    for m in c:
        out[s:s+L]+=0.05*np.sin(2*np.pi*f(m-12)*tt)*envp + 0.02*np.sin(2*np.pi*f(m)*tt+0.3)*envp
for i,m in enumerate(mel):
    s=int(i*beat*SR); L=int(min(2.5,len(out)/SR-i*beat)*SR); tt=np.arange(L)/SR
    v=(np.sin(2*np.pi*f(m)*tt)+0.25*np.sin(2*np.pi*2*f(m)*tt)+0.08*np.sin(2*np.pi*3*f(m)*tt))*np.exp(-tt*2.2)*np.minimum(1,tt/0.006)
    out[s:s+L]+=0.09*v
# simple echo for softness
d=int(0.33*SR); e=out.copy(); e[d:]+=0.3*out[:-d]; e[2*d:]+=0.12*out[:-2*d]
e/=np.abs(e).max()
with wave.open('/home/claude/bgm/story_bgm.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((e*0.9*32767).astype('<i2').tobytes())
print(len(e)/SR)
