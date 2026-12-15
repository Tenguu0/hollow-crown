#!/usr/bin/env python3
"""Hollow Crown wordmark v5.8.1: huruf berongga/retak, mahkota menyatu di H.
Font lokal Cinzel Bold (SIL OFL) dimodifikasi prosedural, tanpa jaringan."""
import os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT=os.path.join(ROOT,'brand','fonts','Cinzel-Bold.ttf')
W,H=2400,1120
random.seed(581)
img=Image.new('RGBA',(W,H),(0,0,0,0))
# fit tracked text
text='HOLLOW CROWN'; size=300; tracking=34
while size>50:
    f=ImageFont.truetype(FONT,size)
    try:f.set_variation_by_axes([800])
    except Exception:pass
    d=ImageDraw.Draw(Image.new('RGB',(10,10)))
    widths=[d.textlength(c,font=f) for c in text]
    total=sum(widths)+tracking*(len(text)-1)
    if total<=2180:break
    size-=8;tracking=max(18,int(size*.11))
x=(W-total)/2; y=250
mask=Image.new('L',(W,H),0); md=ImageDraw.Draw(mask); xs=[]
for c,w in zip(text,widths):
    xs.append(x); md.text((x,y),c,font=f,fill=255,stroke_width=3); x+=w+tracking
# crown integrated into H: spikes rise from both stems + crossbar, same mask
hx=xs[0]; hw=widths[0]
crown=Image.new('L',(W,H),0); cd=ImageDraw.Draw(crown)
base_y=y+18
spikes=[(hx-18,base_y,hx+18,y-118,hx+58,base_y),(hx+42,base_y,hx+hw/2,y-168,hx+hw-42,base_y),
        (hx+hw-58,base_y,hx+hw-18,y-118,hx+hw+18,base_y)]
for s in spikes:cd.polygon(s,fill=255)
cd.polygon([(hx-20,base_y+6),(hx+hw+20,base_y+6),(hx+hw-18,y+52),(hx+18,y+52)],fill=255)
mask=Image.composite(Image.new('L',(W,H),255),mask,crown)
# hollow: gold rim + dark void interior
outer=mask.filter(ImageFilter.MaxFilter(15))
inner=mask.filter(ImageFilter.MinFilter(17))
# gold gradient
grad=Image.new('RGBA',(W,H)); px=grad.load(); stops=[(0,(255,246,200)),(.32,(243,210,122)),(.58,(201,162,39)),(.82,(122,86,18)),(1,(232,196,106))]
for yy in range(H):
    t=min(1,max(0,(yy-40)/620)); col=stops[-1][1]
    for i in range(len(stops)-1):
        if stops[i][0]<=t<=stops[i+1][0]:
            a,b=stops[i],stops[i+1];k=(t-a[0])/(b[0]-a[0]);col=tuple(int(a[1][j]+(b[1][j]-a[1][j])*k) for j in range(3));break
    for xx in range(W):px[xx,yy]=col+(255,)
shadow=Image.new('RGBA',(W,H),(0,0,0,0)); shadow.paste(Image.new('RGBA',(W,H),(0,0,0,235)),(0,10),outer.filter(ImageFilter.GaussianBlur(10))); img.alpha_composite(shadow)
img.paste(grad,(0,0),outer)
void=Image.new('RGBA',(W,H),(18,10,34,255)); img.paste(void,(0,0),inner)
# inner violet ember glow, clipped
glow=Image.new('RGBA',(W,H),(0,0,0,0)); gd=ImageDraw.Draw(glow)
for cx in [hx+hw/2,W*.42,W*.72]:
    gd.ellipse([cx-260,y+40,cx+260,y+330],fill=(112,54,190,72))
glow=glow.filter(ImageFilter.GaussianBlur(70)); glow.putalpha(Image.composite(glow.getchannel('A'),Image.new('L',(W,H),0),inner)); img.alpha_composite(glow)
# cracks clipped to letters
cracks=Image.new('RGBA',(W,H),(0,0,0,0)); cr=ImageDraw.Draw(cracks)
for _ in range(46):
    cx=random.uniform(x-total, x); cy=random.uniform(y+20,y+size-30); pts=[(cx,cy)]
    for _ in range(random.randint(3,6)):
        cx+=random.uniform(-34,42);cy+=random.uniform(18,58);pts.append((cx,cy))
    cr.line(pts,fill=(5,3,12,230),width=random.randint(2,5))
    if random.random()<.55:cr.line([pts[len(pts)//2],(pts[len(pts)//2][0]+random.uniform(-70,70),pts[len(pts)//2][1]+random.uniform(20,70))],fill=(5,3,12,200),width=2)
cracks.putalpha(Image.composite(cracks.getchannel('A'),Image.new('L',(W,H),0),mask)); img.alpha_composite(cracks)
# chips erased from rim
alpha=img.getchannel('A'); ad=ImageDraw.Draw(alpha)
for _ in range(28):
    cx=random.uniform((W-total)/2,(W+total)/2);cy=random.choice([random.uniform(y-8,y+34),random.uniform(y+size-48,y+size+8)])
    r=random.uniform(7,24);ad.polygon([(cx-r,cy),(cx+r,cy-r*.5),(cx+r*.4,cy+r)],fill=0)
img.putalpha(alpha)
# purple gem in H crossbar void + thorn notch
d=ImageDraw.Draw(img); cx=hx+hw/2;cy=y+size*.52
d.polygon([(cx,cy-42),(cx+30,cy),(cx,cy+48),(cx-30,cy)],fill=(139,92,246,255),outline=(255,232,160,255),width=4)
d.polygon([(cx,cy-42),(cx+30,cy),(cx,cy+8)],fill=(196,158,255,255))
# divider + subtitle
sub="ELDORIA'S LAST LIGHT"; sf=ImageFont.truetype(FONT,76)
try:sf.set_variation_by_axes([700])
except Exception:pass
tr=28; sw=sum(d.textlength(c,font=sf) for c in sub)+tr*(len(sub)-1); sx=(W-sw)/2; sy=y+size+105
d.line([(W/2-620,sy-48),(W/2-42,sy-48)],fill=(212,175,55,255),width=4)
d.line([(W/2+42,sy-48),(W/2+620,sy-48)],fill=(212,175,55,255),width=4)
d.polygon([(W/2,sy-66),(W/2+14,sy-48),(W/2,sy-30),(W/2-14,sy-48)],fill=(240,199,94,255))
for c in sub:
    d.text((sx,sy),c,font=sf,fill=(237,230,214,245),stroke_width=1,stroke_fill=(0,0,0,220));sx+=d.textlength(c,font=sf)+tr
bbox=img.getchannel('A').getbbox(); img=img.crop(bbox)
pad=36; out=Image.new('RGBA',(img.width+pad*2,img.height+pad*2),(0,0,0,0));out.alpha_composite(img,(pad,pad))
out.save(os.path.join(ROOT,'brand','logo-hollow-crown-v581.png'))
small=out.resize((1200,int(1200*out.height/out.width)),Image.LANCZOS)
small.save(os.path.join(ROOT,'assets','bg','logo-lockup.webp'),quality=92,method=6)
print('logo',out.size,'web',small.size,'font size',size,'H x/w',hx,hw)
