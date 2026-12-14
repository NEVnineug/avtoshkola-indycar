"""Turn the hero car photo (white background + yellow floor) into a transparent cut-out with an alpha shadow."""
import sys
from PIL import Image
from collections import deque
S=sys.argv[1]
c=Image.open(f'{S}/c_car.png').convert('RGB'); W,H=c.size; px=c.load()
FLOOR=433
out=Image.new('RGBA',(W,H),(0,0,0,0)); o=out.load()
bg=bytearray(W*H)
# flood fill the white background (includes faint triangle + text remnants above the floor)
for y in range(0,110):
    for x in range(0,130): px[x,y]=(255,255,255)
q=deque([(x,0) for x in range(0,W,40)]+[(0,y) for y in range(0,FLOOR,40)]+[(W-1,y) for y in range(0,FLOOR,40)])
while q:
    x,y=q.popleft()
    if x<0 or y<0 or x>=W or y>=FLOOR or bg[y*W+x]: continue
    r,g,b=px[x,y]
    if min(r,g,b)<236 or max(r,g,b)-min(r,g,b)>10: continue
    bg[y*W+x]=1; q.extend([(x+1,y),(x-1,y),(x,y+1),(x,y-1)])
YR,YG=255,214
for y in range(H):
    for x in range(W):
        r,g,b=px[x,y]
        if bg[y*W+x]: continue
        if y>=FLOOR-2 and b<90 and r>40 and r-b>60 and abs(r/max(g,1)-YR/YG)<0.2:
            # floor pixel: store darkness as black alpha
            lum=(r+g)/(YR+YG); s=max(0.0,min(1.0,1-lum))
            a=int(min(255,s*255*1.05))
            if a>4: o[x,y]=(20,16,0,a)
            continue
        o[x,y]=(r,g,b,255)
# soften 1px fringe of the top region: pixels adjacent to background become semi-transparent if very light
for y in range(1,FLOOR-1):
    for x in range(1,W-1):
        if bg[y*W+x]: continue
        if bg[y*W+x-1] or bg[y*W+x+1] or bg[(y-1)*W+x] or bg[(y+1)*W+x]:
            r,g,b,a=o[x,y]
            l=(r+g+b)/3
            if l>200: o[x,y]=(r,g,b,int(255*(1-(l-200)/70)))
bbox=out.getbbox(); print('bbox',bbox,'floor at',FLOOR)
out=out.crop((0,bbox[1],W,H))
out.save(f'{S}/car_cut.png')
print(out.size,'floor line from top',FLOOR-bbox[1])
