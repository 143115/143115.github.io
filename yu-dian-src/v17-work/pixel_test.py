#!/usr/bin/env python3
"""Pixel-level verification of v17 darkness algorithm (same math as Canvas2D overlay):
bright map -> rgba(1,3,10,alpha) fill -> destination-out glow+fan gradients -> warm fan tint.
Canvas destination-out: dstAlpha *= (1-srcAlpha). Gradient stops linearly interpolated."""
from PIL import Image
import math, os
W,H=1366,768; SX,SY=683,384
def lerp_stops(stops,t):
    if t<=stops[0][0]: return stops[0][1]
    for (x0,y0),(x1,y1) in zip(stops,stops[1:]):
        if t<=x1: return y0+(y1-y0)*(t-x0)/(x1-x0)
    return stops[-1][1]
def render(light_on,focus=1,aim=0.0):
    fan_range=[430,340,260][focus]; fan_half=[.32,.55,.85][focus]
    alpha=.94 if light_on else .985
    gr=92 if light_on else 78; gi=1 if light_on else min(1,.55+.35)
    img=Image.new('RGB',(W,H),(93,116,143))  # bright wall color everywhere (worst case)
    px=img.load()
    for y in range(H):
        for x in range(W):
            # overlay alpha after destination-out erases
            a=alpha; dx,dy=x-SX,y-SY; d=math.hypot(dx,dy)
            if d<gr: a*=1-lerp_stops([(0,gi),(.55,gi*.55),(1,0)],d/gr)
            warm=0
            if light_on and d<fan_range:
                ang=math.atan2(dy,dx); diff=abs((ang-aim+math.pi)%(2*math.pi)-math.pi)
                if diff<=fan_half:
                    e=lerp_stops([(0,1),(.55,.92),(.85,.45),(1,0)],d/fan_range)
                    a*=(1-e); a*=(1-e)  # erased twice
                    warm=lerp_stops([(0,.20),(.6,.08),(1,0)],d/fan_range)
            r,g,b=93,116,143
            r=r*(1-a)+1*a; g=g*(1-a)+3*a; b=b*(1-a)+10*a
            if warm: r=r*(1-warm)+255*warm; g=g*(1-warm)+240*warm; b=b*(1-warm)+190*warm
            px[x,y]=(int(r),int(g),int(b))
    return img
def lum(img,x,y):
    r,g,b=img.getpixel((x,y)); return round(.2126*r+.7152*g+.0722*b,1)
out=os.path.expanduser("~/workspace/yu-dian/v17-work")
on=render(True); off=render(False)
on.save(f"{out}/pixel-on.png"); off.save(f"{out}/pixel-off.png")
pts={'far_corner(60,60)':(60,60),'fan_center_d150':(SX+150,SY),'fan_edge_d300':(SX+300,SY),
     'behind_d150':(SX-150,SY),'side_d200':(SX,SY+200),'glow_d40':(SX+40,SY)}
print("point                 ON lum   OFF lum")
for n,(x,y) in pts.items(): print(f"{n:22s} {lum(on,x,y):7.1f} {lum(off,x,y):8.1f}")
checks=[
 ("ON far corner near-black <12", lum(on,60,60)<12),
 ("ON behind player dark <12", lum(on,SX-150,SY)<12),
 ("ON side dark <12", lum(on,SX,SY+200)<12),
 ("ON fan center bright >70", lum(on,SX+150,SY)>70),
 ("ON fan far visible >25", lum(on,SX+300,SY)>25),
 ("OFF fan point dark <12 (fan gone)", lum(off,SX+150,SY)<12),
 ("OFF glow center visible >40", lum(off,SX+40,SY)>40),
 ("OFF far near-black <8", lum(off,60,60)<8),
 ("ON/OFF fan diff >60", lum(on,SX+150,SY)-lum(off,SX+150,SY)>60),
]
for n,c in checks: print(("PASS " if c else "FAIL ")+n)
assert all(c for _,c in checks)
# focus gears pixel: narrow reaches 400, wide does not; wide covers angle .7 at d150, narrow does not
narrow=render(True,0); wide=render(True,2)
print("narrow d400 lum",lum(narrow,SX+400,SY),"wide d400 lum",lum(wide,SX+400,SY))
ax,ay=int(SX+150*math.cos(.7)),int(SY+150*math.sin(.7))
print("angle.7 d150 narrow lum",lum(narrow,ax,ay),"wide lum",lum(wide,ax,ay))
assert lum(narrow,SX+400,SY)>lum(wide,SX+400,SY)+10
assert lum(wide,ax,ay)>lum(narrow,ax,ay)+30
print("PIXEL ALL PASS")
