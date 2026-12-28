"""Generate the faces in src/complexion.js. Run with numpy, scipy and Pillow."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, zoom

assets = Path(__file__).resolve().parents[1] / 'assets'
size = 1024
y, x = np.indices((size, size), dtype=np.float32)
x, y = (x + .5)/32 - 16, 13 - (y + .5)/32
a = abs(x)
rng = np.random.default_rng(461)

def noise(scale):
    n = rng.standard_normal((size//scale,)*2, dtype=np.float32)
    return zoom(n, scale, order=1) if scale > 1 else n

def fall(t):
    return np.exp(-t*t)

def patch(cx, cy, w, h):
    return fall((a-cx)/w) * fall((y-cy)/h)

def ramp(t):
    t = np.clip(t, 0, 1)
    return t*t*(3-2*t)

def save(name, c, quality):
    pixels = np.clip(c, 0, 255).astype('uint8')
    Image.fromarray(pixels).save(assets / f'{name}.webp', quality=quality)

# Coordinates in centimetres on the bind head. Taper the red of the lips
# into the commissures, with two peaks on the upper lip and a central notch.
height = y + 6.8
taper = np.maximum(0, 1 - (a/2.63)**1.85)
top = (.42 + .17*fall((a-.59)/.36)) * taper**.72
bottom = .65*taper**.78
lip = ramp((top-height+.089)/.18)*ramp((bottom+height+.089)/.19)*ramp(taper*8)
seam = fall((height+.016)/.089)*ramp((2.72-a)*5)
cheek = patch(4.27, -2.52, 2.45, 1.65)
nose = patch(0, -3.95, 1.63, 1.22)
eye = patch(3.2, -.15, 2.02, 1.02)
lash = fall((abs(y-.04*(a-3.2))-.43+.22*(a-3.2)**2)/.16)*ramp((1.57-abs(a-3.2))/.33)
bag = y+1.23-.225*(a-3.05)**2
fold = a-2.08+.57*(y+4.8)+.064*(y+4.8)**2
stubble = (ramp((a-2.9)*.74)*ramp((-y-6+.49*a)/1.3) +
           ramp((2.95-a)*1.3)*ramp((-y-5.06-.18*a)/.86)) * ramp((11-a)/2)
stubble *= (1-ramp((y+6.46)*4)*nose)*ramp((y+15)/2)*(1-lip)
pores = noise(1)
pits = blur(np.maximum(0, -pores-1.08), .7)
veins = noise(4)
wrinkles = np.zeros_like(y)
for h in (3.15, 3.92, 4.45):
    wrinkles += fall((y-h-.08*np.sin(x*1.6+h)-.015*x*x-.018*veins)/.046)*fall(x/4.15)
for slope in (-.6, -.25, .085, .39):
    wrinkles += fall((y+.175-(a-4.6)*slope-.02*veins)/.046)*patch(5.32,-.24,.69,1.08)
wrinkles += fall((bag+.025*veins)/.067)*patch(3.35,-1.2,1.38,.55)
striations = lip*zoom(rng.standard_normal((128,1024),dtype=np.float32),(8,1),order=1)
surface = .108*pores-.95*pits+.08*veins-.25*wrinkles+.25*striations-.59*seam
dv, du = np.gradient(surface)
roughness = .58+.035*veins+.04*pores-.165*lip-.11*nose-.10*lash-.075*patch(0,2,2,2)
# Three samples the green channel of the roughness map.
save('dermis', np.stack((roughness,)*3,-1)*255, 79)
save('skinDetail', np.stack((127-128*du, 127+128*dv, np.full_like(x, 255)),-1), 93)

for name, age, rouge, beard, spots in [
    ('rose',.17,.92,0,.76), ('peach',.36,.52,0,.52), ('amber',1,.4,0,.63),
    ('shaven',.27,0,.24,.13), ('umber',.59,0,1,.46), ('weathered',1,0,.38,.72)
]:
    c = np.zeros((*x.shape, 3), np.float32) + [197,145,124]
    def paint(delta, mask):
        c[:] += mask[...,None] * np.array(delta, dtype=np.float32)
    def shade(amount):
        c[:] += amount[...,None]

    # Vary melanin and flushing on scales from single pores to whole cheeks.
    shade(2.7*noise(1)+3.62*noise(2)+2.7*veins+2.95*noise(8)-27*pits)
    shade(3.2*noise(32)+1.85*noise(64))
    paint([4,-3,-4], noise(8)*(.3+.59*cheek+.45*nose))
    paint([-9,-5,2], patch(5.15,-5.7,1.8,1.19)+patch(6.11,1.2,1.47,1.95))
    paint([7,5,4], patch(3.41,-2.14,1.8,.69)+patch(0,-9.41,1.41,.63))
    paint([-11,-6,-2], patch(1.71,.19,.53,.73)+patch(5.1,.06,.65,.56))
    paint([3,-5,-5], patch(1.5,-4.13,.72,.74)+patch(2.3,-6.8,.73,.75))
    paint([1,-3,-3], noise(16)+.8*noise(32))
    paint([12,-12,-7], cheek*(.76+rouge*.51)+nose*.82+patch(12,-2,2.1,3.8)*.72)
    paint([3,-12,-6], patch(0, -1.6, 1.02, 2.75))
    paint([-8,-10,-10], eye)
    paint([-5,-6,-5], lash)
    paint([6,14,12], patch(3.18,-.71,1.48,.56))
    shade(-10*patch(3,1.42,2.62,.45)-12*patch(0,-5,1.6,.59)-13*patch(0,-7.83,1.66,.35))
    shade(-23*patch(.94,-4.47,.52,.18)-23*patch(2.53,-6.97,.28,.22))
    shade(-10*fall(fold/.26)*fall((y+5.73)/1.48)-2*fall(bag/.19)*patch(3,-1,1.52,.7))
    shade(-age*(25*wrinkles+16*fall((fold+.022*veins)/.094)*fall((y+6)/1.75)))
    freckles = blur(np.maximum(0, noise(1)-2.55), 1.43)
    pigment = spots*(freckles*752+np.maximum(0, noise(4)-1.24)*21)
    paint([-1,-1.1,-.82], pigment*(cheek+.6*nose+.3*age))
    paint([-29,-15,-9], beard*stubble*(.99+.13*noise(8)))
    shade(-beard*stubble*blur(np.maximum(0, noise(1)-1.17), .58)*81)
    # Sparse, faded sun spots and fine asymmetric folds in older skin.
    spots_map = blur(np.maximum(0, noise(2)-2.62), 1.93)
    paint([-49,-52,-39], age*spots_map*(2.5*cheek+1.5*patch(5,1.1,2.1,2)))
    furrow = a-.52-.12*(y-1.6)+.072*np.sin(3*y)+.03*veins
    shade(-age*19*fall(furrow/.073)*patch(.59,1.9,.45,.84))
    paint([-15,-34,-19], lip)
    paint([-6,-23,-9], lip*rouge)
    shade(8*striations-11*lip*ramp(height*8)+9*lip*fall((height+.28)/.16))
    shade(-15*seam)
    save(name, c, 90)
