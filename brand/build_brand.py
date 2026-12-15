#!/usr/bin/env python3
"""Hollow Crown brand builder: logo transparan, lockup, poster portrait+landscape.
Skill: graphic-design-vocab (art deco, metallic foil, low-key, full bleed, focal point),
frontend-design (token palet/tipografi/layout), canvas-design (filosofi Relik Kekaisaran).
"""
import os, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

BRAND = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(BRAND, "raw")
FONT = os.path.join(BRAND, "fonts", "Cinzel-Bold.ttf")

# Token desain (frontend-design)
NAVY = (11, 16, 38); GOLD = (201, 162, 39); GOLD_L = (243, 210, 122)
VIOLET = (139, 92, 246); BONE = (237, 230, 214)

def font(size, weight=700):
    f = ImageFont.truetype(FONT, size)
    try: f.set_variation_by_axes([weight])
    except Exception: pass
    return f

def tracked_width(draw, text, f, tracking):
    return sum(draw.textlength(c, font=f) for c in text) + tracking * (len(text) - 1)

def draw_tracked(base, cx, y, text, f, tracking, fill_img=None, fill=None, stroke=0, stroke_fill=(20,12,0,255)):
    """Gambar teks letterspaced; fill_img = gambar gradien seukuran base untuk di-mask."""
    d = ImageDraw.Draw(base)
    w = tracked_width(d, text, f, tracking)
    x = cx - w / 2
    if fill_img is not None:
        mask = Image.new("L", base.size, 0); md = ImageDraw.Draw(mask)
        xx = x
        for c in text:
            md.text((xx, y), c, font=f, fill=255, stroke_width=stroke)
            xx += md.textlength(c, font=f) + tracking
        if stroke:
            sm = mask.filter(ImageFilter.MaxFilter(stroke*2+1))
            base.paste(Image.new("RGBA", base.size, stroke_fill), (0,0), sm)
        base.paste(fill_img, (0,0), mask)
    else:
        for c in text:
            d.text((x, y), c, font=f, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)
            x += d.textlength(c, font=f) + tracking
    return w

def gold_gradient(w, h, y0, y1):
    img = Image.new("RGBA", (w, h))
    px = img.load()
    stops = [(0.0,(255,244,196,255)), (0.35,(243,210,122,255)), (0.62,(201,162,39,255)),
             (0.82,(146,106,24,255)), (1.0,(232,196,106,255))]
    for yy in range(h):
        t = min(1.0, max(0.0, (yy - y0) / max(1, y1 - y0)))
        for i in range(len(stops)-1):
            if stops[i][0] <= t <= stops[i+1][0]:
                a, b = stops[i], stops[i+1]
                k = (t - a[0]) / max(1e-6, b[0]-a[0])
                col = tuple(int(a[1][j] + (b[1][j]-a[1][j])*k) for j in range(4))
                break
        for xx in range(w):
            px[xx, yy] = col
    return img

def fit_font(text, max_w, start, tracking_ratio=0.14):
    d = ImageDraw.Draw(Image.new("RGB", (10,10)))
    size = start
    while size > 10:
        f = font(size); tr = int(size * tracking_ratio)
        if tracked_width(d, text, f, tr) <= max_w:
            return f, tr, size
        size -= 4
    return font(10), 1, 10

def divider(base, cx, y, half_w):
    d = ImageDraw.Draw(base)
    for sgn in (-1, 1):
        x0 = cx + sgn * 34; x1 = cx + sgn * half_w
        d.line([(x0, y), (x1, y)], fill=GOLD + (255,), width=3)
        d.line([(x0, y+6), (x1 - sgn*40, y+6)], fill=GOLD + (110,), width=1)
    r = 13
    d.polygon([(cx, y-r), (cx+r*0.62, y), (cx, y+r), (cx-r*0.62, y)], fill=GOLD_L + (255,), outline=(90,64,10,255))

# ---------- 1. Logo emblem transparan (rembg u2netp, model ringan) ----------
emblem_raw = glob.glob(os.path.join(RAW, "*emblem-raw*.png"))[0]
scene_raw = glob.glob(os.path.join(RAW, "*poster-scene-raw*.png"))[0]
print("emblem:", emblem_raw); print("scene:", scene_raw)

_cache = os.path.join(RAW, "emblem-cutout-cache.png")
if os.path.exists(_cache):
    emblem = Image.open(_cache).convert("RGBA")
else:
    from rembg import remove, new_session
    emblem = remove(Image.open(emblem_raw).convert("RGB"), session=new_session("u2netp"))
    emblem.save(_cache)
# defringe: erosi alpha + buang piksel nyaris hitam (halo antar-menara sisa background)
_a = emblem.getchannel("A").filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
emblem.putalpha(_a)
_px = emblem.load()
for _y in range(emblem.height):
    for _x in range(emblem.width):
        _r, _g, _b, _al = _px[_x, _y]
        _lum = max(_r, _g, _b)
        if _al and _lum < 52:
            _px[_x, _y] = (_r, _g, _b, int(_al * max(0.0, (_lum - 6) / 46)))
bbox = emblem.getchannel("A").getbbox()
emblem = emblem.crop(bbox)
# padding 4%
pad = int(max(emblem.size) * 0.04)
canvas = Image.new("RGBA", (emblem.width + pad*2, emblem.height + pad*2), (0,0,0,0))
canvas.alpha_composite(emblem, (pad, pad))
canvas.save(os.path.join(BRAND, "logo-emblem-transparan.png"))
print("logo emblem:", canvas.size)

# ---------- 2. Logo lockup transparan ----------
W, H = 2400, 1700
lock = Image.new("RGBA", (W, H), (0,0,0,0))
crown_h = 820
crown = canvas.resize((int(canvas.width * crown_h / canvas.height), crown_h), Image.LANCZOS)
# tanpa glow: lockup transparan harus bersih di background apa pun
lock.alpha_composite(crown, (int(W/2 - crown.width/2), 10))
f, tr, sz = fit_font("HOLLOW CROWN", 2050, 300)
grad = gold_gradient(W, H, 850, 850 + sz)
draw_tracked(lock, W/2, 850, "HOLLOW CROWN", f, tr, fill_img=grad, stroke=2)
divider(lock, W/2, 850 + sz + 78, 620)
f2, tr2, _ = fit_font("ELDORIA'S LAST LIGHT", 1500, 92, 0.34)
draw_tracked(lock, W/2, 850 + sz + 128, "ELDORIA'S LAST LIGHT", f2, tr2, fill=BONE + (235,))
lock.save(os.path.join(BRAND, "logo-lockup-transparan.png"))
print("lockup:", lock.size)

# ---------- 3. Poster ----------
scene = Image.open(scene_raw).convert("RGB")
print("scene size:", scene.size)

def cover(img, w, h, focus_y=0.5):
    s = max(w / img.width, h / img.height)
    r = img.resize((int(img.width*s+0.5), int(img.height*s+0.5)), Image.LANCZOS)
    x = (r.width - w)//2
    y = int((r.height - h) * focus_y)
    return r.crop((x, y, x+w, y+h))

def vignette(img, top=0.42, bottom=0.34):
    w, h = img.size
    ov = Image.new("RGBA", (w, h), (0,0,0,0)); px = ov.load()
    for yy in range(h):
        a = 0
        if yy < h*top: a = int(215 * (1 - yy/(h*top))**1.4)
        if yy > h*(1-bottom): a = max(a, int(225 * ((yy-h*(1-bottom))/(h*bottom))**1.3))
        for xx in range(w):
            px[xx, yy] = (5, 7, 20, a)
    img.alpha_composite(ov)
    return img

def title_block(img, cx, y, max_w, start):
    f, tr, sz = fit_font("HOLLOW CROWN", max_w, start)
    # bayangan
    sh = Image.new("RGBA", img.size, (0,0,0,0))
    draw_tracked(sh, cx, y+6, "HOLLOW CROWN", f, tr, fill=(0,0,0,220))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    grad = gold_gradient(img.width, img.height, y, y+sz)
    draw_tracked(img, cx, y, "HOLLOW CROWN", f, tr, fill_img=grad, stroke=2)
    divider(img, cx, y + sz + int(sz*0.34), int(max_w*0.34))
    f2, tr2, sz2 = fit_font("ELDORIA'S LAST LIGHT", int(max_w*0.72), int(sz*0.30), 0.34)
    draw_tracked(img, cx, y + sz + int(sz*0.52), "ELDORIA'S LAST LIGHT", f2, tr2, fill=BONE + (240,))
    return y + sz + int(sz*0.52) + sz2

def tap_pill(img, cx, y, scale=1.0):
    f, tr, sz = fit_font("TAP TO START", int(520*scale), int(54*scale), 0.30)
    d = ImageDraw.Draw(img)
    tw = tracked_width(d, "TAP TO START", f, tr)
    pw, ph = tw + 130*scale, sz + 56*scale
    box = [cx-pw/2, y, cx+pw/2, y+ph]
    d.rounded_rectangle(box, radius=ph/2, fill=(10,12,32,205), outline=GOLD+(255,), width=max(2,int(3*scale)))
    draw_tracked(img, cx, y + 26*scale, "TAP TO START", f, tr, fill=GOLD_L + (255,))

# Portrait 1080x1920
p = cover(scene, 1080, 1920, focus_y=0.42).convert("RGBA")
p = vignette(p, top=0.34, bottom=0.26)
title_block(p, 540, 92, 950, 150)
p.convert("RGB").save(os.path.join(BRAND, "title-bg-portrait.webp"), quality=86)  # tanpa pill, buat title screen game
tap_pill(p, 540, 1690, 1.0)
p.convert("RGB").save(os.path.join(BRAND, "poster-title-portrait-1080x1920.png"))
print("poster portrait ok")

# Landscape 1920x1080: scene utuh di kanan (hero+crown), judul di kiri di atas bg blur gelap
bg = cover(scene, 1920, 1080, focus_y=0.45).filter(ImageFilter.GaussianBlur(26))
bg = ImageEnhance.Brightness(bg).enhance(0.42)
l = bg.convert("RGBA")
fg = scene.resize((540, 1080), Image.LANCZOS).convert("RGBA")
mask = Image.new("L", fg.size, 255)
mp = mask.load()
for xx in range(190):
    a = int(255 * (xx/190)**1.5)
    for yy in range(fg.height):
        mp[xx, yy] = a
fg.putalpha(mask)
l.alpha_composite(fg, (1380, 0))
l = vignette(l, top=0.22, bottom=0.30)
crown_s = canvas.resize((int(canvas.width*330/canvas.height), 330), Image.LANCZOS)
l.alpha_composite(crown_s, (int(665 - crown_s.width/2), 64))
title_block(l, 665, 424, 1180, 150)
l.convert("RGB").save(os.path.join(BRAND, "title-bg-landscape.webp"), quality=86)
tap_pill(l, 665, 872, 0.92)
l.convert("RGB").save(os.path.join(BRAND, "poster-title-landscape-1920x1080.png"))
print("poster landscape ok")

# Versi web ringan untuk title screen game (webp)
p.convert("RGB").save(os.path.join(BRAND, "title-poster-portrait.webp"), quality=86)
l.convert("RGB").save(os.path.join(BRAND, "title-poster-landscape.webp"), quality=86)
lock_small = lock.resize((1200, 850), Image.LANCZOS)
lock_small.save(os.path.join(BRAND, "logo-lockup.webp"), quality=90)
print("webp ok")
