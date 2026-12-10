"""Campaign banner art for the portfolio cards.

Generated artwork, not evidence: these are designed campaign visuals in his
palette. They carry no fake dashboards, no invented metrics and no captured
screenshots. When the real creatives arrive they drop into the same slots.
"""
import os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1600, 1000
INK = (10, 9, 8)
INK_2 = (22, 17, 13)
SIL = (16, 12, 10)
SIL_2 = (23, 17, 13)
CREAM = (245, 241, 234)
MUTED = (141, 132, 120)
EMBER = (255, 107, 53)
EMBER_2 = (255, 181, 107)

FONT = '/tmp/SpaceGrotesk.ttf'
OUT = 'assets'


def font(size, weight='Bold'):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f


def base(glow_at=(0.72, 0.62), glow_r=0.62):
    """Near-black field with one ember glow behind the subject."""
    y = np.linspace(0, 1, H)[:, None]
    arr = np.zeros((H, W, 3), dtype=np.float32)
    for i in range(3):
        arr[:, :, i] = INK[i] + (INK_2[i] - INK[i]) * y
    gx, gy = glow_at
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - gx * W) / (glow_r * W)) ** 2 + ((yy - gy * H) / (glow_r * W)) ** 2)
    fall = np.clip(1 - d, 0, 1) ** 2.4
    for i in range(3):
        arr[:, :, i] += EMBER[i] * fall * 0.30
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGB')


def grain(img, amount=7):
    a = np.asarray(img).astype(np.float32)
    n = np.random.normal(0, amount, (H, W, 1))
    return Image.fromarray(np.clip(a + n, 0, 255).astype(np.uint8), 'RGB')


def horizon(d, y, color=SIL):
    d.rectangle([0, y, W, H], fill=color)


def rim(d, pts, color=EMBER, width=3, alpha=110):
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    ld.line(pts, fill=color + (alpha,), width=width, joint='curve')
    return layer


def text_gradient(img, xy, text, size, weight='Bold', anchor='ls'):
    """Destination name with the ember gradient running through the letters."""
    f = font(size, weight)
    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).text(xy, text, font=f, fill=255, anchor=anchor)
    grad = Image.new('RGB', (W, H))
    gd = ImageDraw.Draw(grad)
    for x in range(W):
        t = x / W
        r = int(255 - 0 * t)
        g = int(107 + (181 - 107) * t)
        b = int(53 + (107 - 53) * t)
        gd.line([(x, 0), (x, H)], fill=(r, g, b))
    img.paste(grad, (0, 0), mask)


def frame(img, eyebrow, title, sub, accent_last=True):
    d = ImageDraw.Draw(img, 'RGBA')
    # eyebrow
    d.text((96, 92), eyebrow, font=font(26, 'Medium'), fill=MUTED)
    d.line([(96, 140), (196, 140)], fill=EMBER + (170,), width=2)
    # title: last word in the ember gradient
    words = title.split()
    head, tail = ' '.join(words[:-1]), words[-1]
    size = 132
    probe = ImageDraw.Draw(img)
    while size > 60 and probe.textlength(title, font=font(size)) > W - 300:
        size -= 4
    f = font(size)
    x, y = 96, H - 168
    if head:
        d.text((x, y), head + ' ', font=f, fill=CREAM, anchor='ls')
        w = d.textlength(head + ' ', font=f)
        if accent_last:
            text_gradient(img, (x + w, y), tail, size)
        else:
            d.text((x + w, y), tail, font=f, fill=CREAM, anchor='ls')
    else:
        if accent_last:
            text_gradient(img, (x, y), tail, size)
        else:
            d.text((x, y), tail, font=f, fill=CREAM, anchor='ls')
    d.text((100, H - 106), sub, font=font(28, 'Regular'), fill=MUTED)
    # arc motif, bottom right
    cx, cy, r = W - 190, H - 150, 96
    d.arc([cx - r, cy - r, cx + r, cy + r], start=-80, end=30, fill=EMBER + (120,), width=2)
    return img


# ------------------------------------------------------------------ Dubai
def dubai():
    img = base((0.60, 0.55), 0.60)
    d = ImageDraw.Draw(img, 'RGBA')
    horizon(d, 760)
    # tapered supertall tower
    cx = 610
    for i in range(0, 62):
        t = i / 61
        w = 62 * (1 - t) + 10 * t
        y0 = 760 - i * 9.4
        d.rectangle([cx - w / 2, y0 - 9.4, cx + w / 2, y0], fill=SIL_2)
    d.line([(cx, 760 - 62 * 9.4), (cx, 118)], fill=SIL_2, width=5)
    # flanking towers
    for (x, w, h) in [(400, 74, 210), (470, 58, 300), (700, 66, 250), (790, 92, 175), (900, 60, 300)]:
        d.rectangle([x, 760 - h, x + w, 760], fill=SIL_2)
        d.rectangle([x + w / 2 - 3, 760 - h - 26, x + w / 2 + 3, 760 - h], fill=SIL_2)
    # sail shape
    d.polygon([(1080, 760), (1080, 300), (1170, 470), (1200, 760)], fill=SIL_2)
    d.line([(1080, 300), (1080, 760)], fill=EMBER + (90,), width=3)
    # low skyline band
    for i in range(14):
        x = 120 + i * 108
        h = 60 + (i * 37) % 120
        d.rectangle([x, 760 - h, x + 84, 760], fill=SIL)
    img.alpha_composite if False else None
    img = Image.alpha_composite(img.convert('RGBA'), rim(d, [(1080, 300), (1080, 760)], EMBER, 2, 90)).convert('RGB')
    return frame(img, 'TRIPXOXO  ·  360 CAMPAIGN', 'Dubai', 'Campaign visual  ·  destination campaign')


# --------------------------------------------------------------- Abu Dhabi
def abudhabi():
    img = base((0.50, 0.58), 0.58)
    d = ImageDraw.Draw(img, 'RGBA')
    horizon(d, 760)
    # grand dome and minarets
    cx = 700
    d.ellipse([cx - 190, 470, cx + 190, 760], fill=SIL_2)
    d.rectangle([cx - 190, 690, cx + 190, 760], fill=SIL_2)
    for mx in (cx - 260, cx + 240):
        d.rectangle([mx, 420, mx + 26, 760], fill=SIL_2)
        d.ellipse([mx - 6, 396, mx + 32, 436], fill=SIL_2)
    # sweeping Louvre-style curve
    d.arc([980, 520, 1420, 960], start=200, end=340, fill=SIL_2, width=16)
    d.polygon([(1000, 760), (1400, 760), (1400, 700), (1000, 700)], fill=SIL_2)
    d.line([(cx - 190, 615), (cx + 190, 615)], fill=EMBER + (70,), width=3)
    for i in range(12):
        x = 120 + i * 120
        d.rectangle([x, 760 - (40 + (i * 29) % 90), x + 96, 760], fill=SIL)
    return frame(img, 'TRIPXOXO  ·  360 CAMPAIGN', 'Abu Dhabi', 'Campaign visual  ·  destination campaign')


# ------------------------------------------------------------------- Oman
def oman():
    img = base((0.66, 0.50), 0.58)
    d = ImageDraw.Draw(img, 'RGBA')
    horizon(d, 780)
    # jagged range
    pts = [(0, 780)]
    xs = list(range(0, W + 1, 90))
    for i, x in enumerate(xs):
        pts.append((x, 780 - (150 + 130 * abs(math.sin(i * 1.1)))))
    pts.append((W, 780))
    d.polygon(pts, fill=SIL)
    # fort wall with crenellations and two round towers
    d.rectangle([280, 620, 1320, 780], fill=SIL_2)
    for x in range(300, 1300, 56):
        d.rectangle([x, 596, x + 30, 620], fill=SIL_2)
    for tx in (300, 1240):
        d.rectangle([tx, 540, tx + 90, 780], fill=SIL_2)
        d.ellipse([tx - 6, 520, tx + 96, 566], fill=SIL_2)
    # door arch
    d.rounded_rectangle([760, 660, 880, 780], radius=58, fill=INK)
    d.arc([752, 646, 888, 786], start=180, end=360, fill=EMBER + (110,), width=3)
    return frame(img, 'TRIPXOXO  ·  360 CAMPAIGN', 'Oman', 'Campaign visual  ·  destination campaign')


# ------------------------------------------------------------------ Kenya
def kenya():
    img = base((0.34, 0.52), 0.60)
    d = ImageDraw.Draw(img, 'RGBA')
    # sun disc
    d.ellipse([300, 380, 760, 840], fill=(255, 140, 70, 46))
    d.ellipse([380, 460, 680, 760], fill=(255, 170, 100, 60))
    # rolling hills
    d.polygon([(0, 700), (420, 610), (900, 690), (1300, 620), (W, 690), (W, H), (0, H)], fill=SIL)
    d.polygon([(0, 790), (500, 720), (1100, 800), (W, 740), (W, H), (0, H)], fill=SIL_2)
    # acacia
    tx, ty = 1080, 720
    d.polygon([(tx - 12, ty), (tx + 12, ty), (tx + 5, ty - 210), (tx - 5, ty - 210)], fill=INK)
    d.line([(tx, ty - 190), (tx - 90, ty - 250)], fill=INK, width=7)
    d.line([(tx, ty - 190), (tx + 96, ty - 252)], fill=INK, width=7)
    d.ellipse([tx - 210, ty - 330, tx + 214, ty - 214], fill=INK)
    d.ellipse([tx - 130, ty - 360, tx + 130, ty - 250], fill=INK)
    d.line([(tx - 210, ty - 300), (tx + 214, ty - 300)], fill=EMBER + (60,), width=2)
    return frame(img, 'TRIPXOXO  ·  360 CAMPAIGN', 'Kenya', 'Campaign visual  ·  destination campaign')


# --------------------------------------------------- RewardPort work motifs
def motif_base():
    return base((0.5, 0.5), 0.55)


def rp_ads():
    img = motif_base()
    d = ImageDraw.Draw(img, 'RGBA')
    for i, (x, y, w, h) in enumerate([(180, 300, 340, 420), (560, 250, 340, 420), (940, 300, 340, 420)]):
        d.rounded_rectangle([x, y, x + w, y + h], radius=26, outline=(60, 50, 42, 255), width=2)
        d.rounded_rectangle([x + 26, y + 26, x + w - 26, y + 190], radius=14, fill=SIL_2)
        for j in range(3):
            d.rounded_rectangle([x + 26, y + 226 + j * 40, x + w - 26 - j * 60, y + 250 + j * 40], radius=8, fill=(44, 37, 31, 255))
    d.ellipse([700, 700, 760, 760], outline=EMBER + (170,), width=3)
    d.line([(730, 700), (730, 760)], fill=EMBER + (170,), width=3)
    d.line([(700, 730), (760, 730)], fill=EMBER + (170,), width=3)
    return frame(img, 'REWARDPORT  ·  PAID MEDIA', 'Meta and Google Ads', 'Campaign visual  ·  paid media plan', accent_last=False)


def rp_blog():
    img = motif_base()
    d = ImageDraw.Draw(img, 'RGBA')
    d.rounded_rectangle([300, 220, 1300, 780], radius=28, outline=(60, 50, 42, 255), width=2)
    d.rounded_rectangle([340, 260, 1260, 470], radius=16, fill=SIL_2)
    for i in range(5):
        w = 900 - i * 90
        d.rounded_rectangle([340, 520 + i * 44, 340 + w, 544 + i * 44], radius=10, fill=(46, 39, 32, 255))
    d.rounded_rectangle([340, 520, 560, 560], radius=10, fill=EMBER + (150,))
    return frame(img, 'REWARDPORT  ·  CONTENT', 'RewardPort blog', 'Campaign visual  ·  blog and SEO content', accent_last=False)


def rp_gbp():
    img = motif_base()
    d = ImageDraw.Draw(img, 'RGBA')
    cx, cy = 800, 430
    d.ellipse([cx - 130, cy - 130, cx + 130, cy + 130], outline=(60, 50, 42, 255), width=2)
    d.polygon([(cx, cy + 240), (cx - 70, cy + 40), (cx + 70, cy + 40)], fill=SIL_2)
    d.ellipse([cx - 58, cy - 58, cx + 58, cy + 58], fill=SIL_2)
    d.ellipse([cx - 20, cy - 20, cx + 20, cy + 20], fill=EMBER + (190,))
    for i in range(5):
        sx = cx - 150 + i * 75
        d.ellipse([sx, 700, sx + 34, 734], fill=EMBER + (150 if i < 4 else 70,))
    return frame(img, 'REWARDPORT  ·  LOCAL', 'Google Business Profile', 'Campaign visual  ·  local listing work', accent_last=False)


def rp_email():
    img = motif_base()
    d = ImageDraw.Draw(img, 'RGBA')
    d.rounded_rectangle([330, 270, 1270, 730], radius=24, outline=(60, 50, 42, 255), width=2)
    d.line([(330, 290), (800, 540)], fill=(70, 58, 48, 255), width=3)
    d.line([(1270, 290), (800, 540)], fill=(70, 58, 48, 255), width=3)
    for i in range(3):
        d.rounded_rectangle([380, 600 + i * 38, 900 - i * 120, 622 + i * 38], radius=9, fill=(46, 39, 32, 255))
    for r in (60, 96, 132):
        d.arc([1180 - r, 640 - r, 1180 + r, 640 + r], start=200, end=340, fill=EMBER + (120,), width=2)
    return frame(img, 'REWARDPORT  ·  EMAIL', 'B2B targeting emails', 'Campaign visual  ·  B2B outreach', accent_last=False)


JOBS = {
    'dubai': dubai, 'abu-dhabi': abudhabi, 'oman': oman, 'kenya': kenya,
    'rp-ads': rp_ads, 'rp-blog': rp_blog, 'rp-gbp': rp_gbp, 'rp-email': rp_email,
}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    np.random.seed(7)
    for name, fn in JOBS.items():
        img = grain(fn(), 6).resize((1200, 750), Image.LANCZOS)
        p = os.path.join(OUT, name + '.webp')
        img.save(p, 'WEBP', quality=76, method=6)
        print(p, img.size, os.path.getsize(p) // 1024, 'kb')
