"""Rebuild resident assets from an existing Sisli Köy work/araclar/kasap folder.
Run with that project's Python environment and pass the kasap path as argument.
Requires the original skin.npz, skin.uv, lib.dylib and a C++17 compiler.
"""
from pathlib import Path
import tempfile
import shutil
import subprocess
import sys
import struct
import numpy as np
from PIL import Image

source = Path(sys.argv[1]).resolve()
assets = Path(__file__).resolve().parents[1] / 'assets'
# Isolate the source painter so that the original character is never changed.
with tempfile.TemporaryDirectory() as work:
    folder = Path(work)
    for path in [*source.glob('*.h'), source/'make.cpp', source/'out/skin.uv']:
        shutil.copy(path, folder)
    painter = folder/'paint.h'
    lines = painter.read_text().splitlines()
    assert 'dirt=' in lines[95] and 'Blood' in lines[108]
    for line in (93,96,97,99,*range(109,114)):
        lines[line-1] = ''
    lines[90] = lines[90].split('c=tint(c,OLD,lip')[0]
    paint = '\n'.join(lines)
    for old,new in [
        ('.172f,.128f,.102f),V(.100f,.075f,.062f','.48f,.265f,.186f),V(.30f,.169f,.118f'),
        ('.176f,.128f,.102f),V(.104f,.076f,.062f','.42f,.226f,.156f),V(.26f,.14f,.104f'),
        ('hollow*.88f','hollow*.54f'),('.185f,.080f,.064f','.37f,.15f,.121f'),
        ('.088f,.044f,.041f','.23f,.077f,.058f')]:
        paint = paint.replace(old,new)
    painter.write_text(paint)
    subprocess.run(['clang++','-O3','-std=c++17','-ffast-math','make.cpp','-o','paint'],cwd=work,check=True)
    subprocess.run(['./paint','paint','.','skin','1536'],cwd=work,check=True)
    Image.open(folder/'skin.ppm').save(assets/'residents.jpg',quality=90)
    normal = np.array(Image.open(folder/'skinN.ppm'))
    normal[:,:,2] = 255
    Image.fromarray(normal).save(assets/'residentsN.jpg',quality=87,subsampling=0)

# Read the hand's rest frame and facial weights from the same sculpture library.
import ctypes
lib = ctypes.CDLL(str(source/'lib.dylib'))
lib.init()
fp = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float))
fr = np.zeros((4,3),np.float32)
lib.frame(fp(fr))
def jaw(p):
    u = np.empty_like(p)
    lib.uneven3(len(p),fp(p),fp(u))
    x,y,z = u.T
    def smooth(a,b,v):
        t = np.clip((v-a)/(b-a),0,1)
        return t*t*(3-2*t)
    t = smooth(2,4.6,np.abs(x))
    return ((1-t)*smooth(-7.25,-7.45,y)+t*smooth(-4.6,-9,y))*smooth(-1.5,2.8,z+.25*(-7-y))*smooth(-17.5,-12.5,y+.35*np.clip(z,0,9))

sculpt = np.load(source/'out/skin.npz')
with open(assets/'residents.bin','wb') as out:
    for name in ['head','eyes','teethu','teethl','arml']:
        p,n,u,t = [sculpt[name+'_'+a] for a in 'pnut']
        weight = jaw(p) if name=='head' else np.full(len(p),int(name=='teethl'))
        if name=='arml':
            frame = fr[[3,1,2]].T*[1,-1,1]
            mat = np.diag([-1,1,1])@frame
            p = ((p*[-1,1,1]-fr[0])@frame)/1.25*.76
            n = n@mat
            if np.linalg.det(mat)<0:
                t = t[:,::-1]
            t = t[np.min(p[t,1],1)<2.5]
        else:
            p = (p-[0,206,-9.5])/1.1*[-1,1,-1]
            n = n*[-1,1,-1]
            t = t[np.max(p[t,1],1)>-18]
        idx,r = np.unique(t.ravel(),return_inverse=True)
        out.write(struct.pack('<HH',len(idx),len(t)))
        out.write((p[idx]*1000).round().astype('<i2').tobytes())
        out.write((u[idx]*65535).round().astype('<u2').tobytes())
        out.write((np.column_stack((n[idx],weight[idx]))*127).round().astype('i1').tobytes())
        out.write(r.astype('<u2').tobytes())
