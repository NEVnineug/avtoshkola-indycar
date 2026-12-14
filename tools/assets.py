"""One-off asset preparation: converts source images (downloaded from the original site) into optimized WebP.
Usage: python3 tools/assets.py <source_dir>"""
import sys, glob, os, json
from PIL import Image, ImageChops
S=sys.argv[1]; O='src/assets/img'
os.makedirs(O+'/instructors',exist_ok=True)
def save(im,name,w=None,q=80):
    if w and im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(f'{O}/{name}.webp','WEBP',quality=q,method=6); return im.size
sizes={}
# visuals
for src,name,w in [('car_cut.png','hero-car',1060),('c_cert.png','gift-car',900),
                   ('moto.webp','moto',900),
                   ('kpkat1.png','kpkat-1',720),('kpkat2.png','kpkat-2',720)]:
    im=Image.open(f'{S}/{src}'); im=im if im.mode=='RGBA' else im.convert('RGB'); sizes[name]=save(im,name,w)
    if name in('hero-car',): sizes[name+'-sm']=save(im,name+'-sm',640)
im=Image.open(f'{S}/kpkat.jpeg').convert('RGB'); sizes['kpkat-logo']=save(im,'kpkat-logo',240)
# logo: trim
lg=Image.open(f'{S}/logo.png').convert('RGBA')
bbox=lg.getchannel('A').point(lambda a:255 if a>8 else 0).getbbox(); lg=lg.crop(bbox)
lg.save(f'{O}/logo.png',optimize=True)
lg2=lg.resize((lg.width//2*1, lg.height//2*1),Image.LANCZOS)
# dark variant: dark neutral pixels -> white
px=lg.copy(); d=px.load()
for y in range(px.height):
    for x in range(px.width):
        r,g,b,a=d[x,y]
        if a>0 and max(r,g,b)<110: d[x,y]=(255,255,255,a)
px.save(f'{O}/logo-light.png',optimize=True)
for n,i in [('logo',lg),('logo-light',px)]:
    i.save(f'{O}/{n}.webp','WEBP',quality=90,method=6,lossless=True)
sizes['logo']=lg.size
# favicon
fv=Image.open(f'{S}/favicon.png').convert('RGBA'); fv.save('src/assets/favicon.png'); fv.resize((180,180),Image.LANCZOS).save('src/assets/apple-touch-icon.png')
# instructors
ins=json.load(open('src/data/instructors.json'))
for k,x in enumerate(ins):
    im=Image.open(f'{S}/ins/{k:02d}.img').convert('RGB')
    s=min(im.size); im=im.crop(((im.width-s)//2,0,(im.width-s)//2+s,s))
    save(im,f'instructors/i{k:02d}',360,q=74); x['photo']=f'assets/img/instructors/i{k:02d}.webp'
json.dump(ins,open('src/data/instructors.json','w'),ensure_ascii=False,indent=1)
json.dump(sizes,open('src/data/img-sizes.json','w'),indent=1)
print(sizes)

# --- OG image (1200x630) ---
def og():
    W,H=1200,630
    c=Image.new('RGB',(W,H),'white')
    car=Image.open(f'{S}/c_car_clean.png').convert('RGB')
    h=560; car=car.resize((round(car.width*h/car.height),h),Image.LANCZOS)
    floor_y=H-14-round(h*0.344)
    from PIL import ImageDraw
    d=ImageDraw.Draw(c); d.rectangle([0,floor_y,W,H],fill=(255,214,0))
    c.paste(car,(W-car.width+40,H-14-h))
    lg=Image.open(f'{O}/logo.png').convert('RGBA'); lw=420; lg=lg.resize((lw,round(lg.height*lw/lg.width)),Image.LANCZOS)
    c.paste(lg,(60,70),lg)
    for x in range(0,W,56):
        d.rectangle([x,H-14,x+27,H],fill=(20,20,20)); d.rectangle([x+28,H-14,x+55,H],fill=(255,212,3))
    c.save('src/assets/og.jpg',quality=86,optimize=True)
og()
