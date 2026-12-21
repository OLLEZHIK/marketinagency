# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths and timings are from the original job: adapt them per ad.
import sys, subprocess, numpy as np
for f in sys.argv[1:]:
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ac','1','-ar','16000','-f','s16le','/tmp/s.raw'],check=True)
    a=np.frombuffer(open('/tmp/s.raw','rb').read(),np.int16).astype(float)/32768; w=1600
    pk=[20*np.log10(np.abs(a[i:i+w]).max()+1e-9) for i in range(0,len(a)-w,w)]
    h=160; p=np.array([np.abs(a[i:i+h]).max()+1e-6 for i in range(0,len(a)-h,h)]); tr=int((20*np.log10(p[1:]/p[:-1])>12).sum())
    act=np.mean([np.abs(a[i:i+w]).max()>0.03 for i in range(0,len(a)-w,w)])
    print(f.ljust(16),'max %4.0f'%(20*np.log10(np.abs(a).max())),'trans',tr,'active %3.0f%%'%(act*100),' '.join(f'{v:.0f}' for v in pk))
