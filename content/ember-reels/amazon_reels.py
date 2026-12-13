"""Two 'Now on Amazon' reels (Don't Invite Him In, Flowers in the Barrel).

The figures are cut out of each cover (rembg masks, cached in the scratchpad)
and animated as 2.5D layers: parallax, breathing, a slow step, hair and
flowers swaying, light flicker, fog, rain, dust. Text overlays are drawn here.
Run: python3 amazon_reels.py [dihi|flowers]
"""
import os, sys, math, random, shutil, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = '/tmp/claude-0/s/982989681100/scratchpad/'
A = S + 'anim/'
OUT = '/home/user/my-plania/content/ember-reels/'
W, H, FPS = 1080, 1920, 30
TEST = [int(x) for x in os.environ.get('TEST', '').split(',') if x]
CREAM = (244, 236, 222); TERRA = (189, 78, 31)


def font(name, size, w=None):
    f = ImageFont.truetype(S + 'fonts/' + name, size)
    if w: f.set_variation_by_axes([w])
    return f


SERIF = lambda s, w=500: font('CormorantGaramond[wght].ttf', s, w)
ITAL = lambda s, w=500: font('CormorantGaramond-Italic[wght].ttf', s, w)


def ease(t):
    t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)


def text_layer(items, size=(W, H)):
    """items: (text, font, y, track, color). Centered, soft shadow."""
    lay = Image.new('RGBA', size, (0, 0, 0, 0)); sh = Image.new('RGBA', size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay); ds = ImageDraw.Draw(sh)
    for txt, f, y, track, col in items:
        tw = sum(d.textlength(c, font=f) for c in txt) + track * (len(txt) - 1); x = size[0] / 2 - tw / 2
        for c in txt:
            ds.text((x + 3, y + 5), c, font=f, fill=(0, 0, 0, 235)); d.text((x, y), c, font=f, fill=col + (255,))
            x += d.textlength(c, font=f) + track
    sh = sh.filter(ImageFilter.GaussianBlur(8)); sh.alpha_composite(lay); return sh


def put(im, layer, a):
    if a <= 0: return
    if a < 1:
        layer = layer.copy(); layer.putalpha(layer.getchannel('A').point(lambda p: int(p * a)))
    im.alpha_composite(layer)


class Layer:
    def __init__(self, rgb, mask):
        self.rgb = rgb.astype(np.float32); self.a = mask.astype(np.float32) / 255.0
        ys, xs = np.where(mask > 40)
        self.feet = (float(xs.mean()), float(ys.max())); self.top = float(ys.min())


def warp_affine(arr, M, size):
    return cv2.warpAffine(arr, M, size, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)


def place(canvas, layer, ang=0.0, sc=1.0, scy=1.0, dx=0.0, dy=0.0, rgb=None, alpha=None):
    """Rotate/scale a layer about its feet, shift it, composite onto canvas."""
    h, w = canvas.shape[:2]; fx, fy = layer.feet
    M = cv2.getRotationMatrix2D((fx, fy), ang, 1.0)
    M[:, 0] *= sc; M[:, 1] *= scy
    M[0, 2] = fx - (M[0, 0] * fx + M[0, 1] * fy) + dx
    M[1, 2] = fy - (M[1, 0] * fx + M[1, 1] * fy) + dy
    src = layer.rgb if rgb is None else rgb; al = layer.a if alpha is None else alpha
    c = warp_affine(src, M, (w, h)); a = warp_affine(al, M, (w, h))[..., None]
    canvas *= (1 - a); canvas += c * a


def inpaint(rgb, mask, grow):
    m = cv2.dilate((mask > 30).astype(np.uint8) * 255, np.ones((grow, grow), np.uint8))
    return cv2.inpaint(rgb.astype(np.uint8), m, 9, cv2.INPAINT_TELEA).astype(np.float32)


def view(canvas, cx, cy, zoom, ow, oh):
    """Crop a (ow:oh) window of the canvas around (cx,cy) at zoom and resize to ow x oh."""
    ch_, cw_ = canvas.shape[:2]
    vh = ch_ / zoom; vw = vh * ow / oh
    if vw > cw_: vw = cw_; vh = vw * oh / ow
    x0 = min(max(0, cx - vw / 2), cw_ - vw); y0 = min(max(0, cy - vh / 2), ch_ - vh)
    M = np.float32([[ow / vw, 0, -x0 * ow / vw], [0, oh / vh, -y0 * oh / vh]])
    return cv2.warpAffine(canvas, M, (ow, oh), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def end_card(scene_rgb, cover, t0, t, lines):
    """Blurred scene behind the cover card, with the Amazon lines underneath."""
    k = ease((t - t0) / 0.9)
    small = cv2.resize(scene_rgb, (W // 12, H // 12), interpolation=cv2.INTER_AREA)
    blur = cv2.resize(cv2.GaussianBlur(small, (0, 0), 3), (W, H), interpolation=cv2.INTER_LINEAR) * 0.45
    bg = scene_rgb * (1 - k) + blur * k
    im = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert('RGBA')
    if k > 0:
        ch = int(1080 * (0.94 + 0.06 * ease((t - t0) / 3.0))); cw = int(cover.width * ch / cover.height)
        card = cover.resize((cw, ch), Image.LANCZOS).convert('RGBA')
        x = (W - cw) // 2; y = 210 + (1080 - ch) // 2
        sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rectangle([x, y + 18, x + cw, y + ch + 18], fill=(0, 0, 0, int(190 * k)))
        im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(22)))
        card.putalpha(int(255 * k)); im.alpha_composite(card, (x, y))
        for lay, start in lines:
            put(im, lay, ease((t - t0 - start) / 0.8))
    return im


AMAZON = text_layer([("NOW ON AMAZON", SERIF(92, 700), 1352, 10, CREAM)])
ImageDraw.Draw(AMAZON).line([(500, 1480), (580, 1480)], fill=TERRA + (255,), width=3)
LINK = text_layer([("Link in bio", ITAL(56), 1500, 0, CREAM)])


def encode(frames_dir, out):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', frames_dir + '/%04d.jpg',
                    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out], check=True)


# ---------------------------------------------------------------- Don't Invite Him In
def dihi():
    rng = np.random.default_rng(3); random.seed(3)
    DUR = 14.0; N = int(DUR * FPS)
    art = Image.open(A + 'art.jpg').convert('RGB')
    s = 2150 / art.height; SW, SH = int(art.width * s), 2150
    rgb = np.asarray(art.resize((SW, SH), Image.LANCZOS)).astype(np.float32)
    mm = np.asarray(Image.open(A + 'mask_human.png').convert('L').resize((SW, SH)))
    mw = np.asarray(Image.open(A + 'mask_w_u2net_human_seg.png').convert('L').resize((SW, SH)))
    mm = cv2.GaussianBlur(mm, (0, 0), 1.2); mw = cv2.GaussianBlur(mw, (0, 0), 1.2)
    man = Layer(rgb, mm); wom = Layer(rgb, mw)
    bg = inpaint(inpaint(rgb, mm, 15), mw, 11)
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = 0.3 * R + 0.59 * G + 0.11 * B
    warm = cv2.GaussianBlur(np.clip((R - B - 25) / 110, 0, 1) * np.clip(lum / 170, 0, 1), (0, 0), 3)[..., None]
    yy, xx = np.mgrid[0:SH, 0:SW].astype(np.float32)
    LAMP = (286 * s / (2553 / 2553) * (art.width / 1600), 329 * s * art.height / 2553)
    LAMP = (286 / 1600 * SW, 329 / 2560 * SH); WIN = (1473 / 1600 * SW, 1108 / 2560 * SH)
    rad = lambda c, r: np.exp(-(((xx - c[0]) ** 2 + (yy - c[1]) ** 2) / (2 * r * r)))[..., None]
    lampglow = rad(LAMP, 150); winglow = rad(WIN, 20)

    def noise(w, h, cell, blur):
        n = cv2.resize(rng.random((h // cell + 2, w // cell + 2)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
        n = cv2.GaussianBlur(n, (0, 0), blur); return (n - n.min()) / (n.max() - n.min())
    FOG = 0.6 * noise(SW * 2, SH, 100, 40) + 0.4 * noise(SW * 2, SH, 34, 14)
    fogmask = np.clip(np.clip((xx / SW - 0.52) / 0.28, 0, 1) * 0.95 + np.clip((yy / SH - 0.8) / 0.18, 0, 1) * 0.6, 0, 1)
    FOGC = np.array([70, 92, 125], np.float32)
    drops = [[random.uniform(-100, W), random.uniform(0, H), random.uniform(22, 55), random.uniform(1700, 2600),
              random.randint(40, 105)] for _ in range(520)]
    moths = [(random.uniform(0, 6.28), random.uniform(30, 85), random.uniform(1.5, 3.2), random.uniform(0, 6.28)) for _ in range(6)]

    def flick(t):
        f = 1 + 0.05 * math.sin(2 * math.pi * 0.9 * t) + 0.03 * math.sin(2 * math.pi * 2.7 * t + 1) + 0.025 * (random.random() - .5)
        for c, d in ((2.4, .1), (2.6, .07), (9.0, .4)):
            if c <= t < c + d: f *= 0.45
        return f

    HOOK1 = text_layer([("Some doors", SERIF(118, 500), 760, 3, CREAM)])
    HOOK2 = text_layer([("should stay", ITAL(104), 900, 0, CREAM), ("closed.", ITAL(104), 1010, 0, CREAM)])
    T1 = text_layer([("DON’T", SERIF(190, 500), 150, 5, CREAM), ("invite him", ITAL(118), 345, 0, CREAM),
                     ("IN", SERIF(190, 500), 420, 5, CREAM)])
    T2 = text_layer([("A thriller by Ember", ITAL(58), 1300, 0, CREAM)])
    cover = Image.open('/home/user/my-plania/books/dont-invite-him-in/store/covers/5-real-en.jpg').convert('RGB')

    fd = A + 'r_dihi'; shutil.rmtree(fd, ignore_errors=True); os.makedirs(fd)
    for i in (TEST or range(N)):
        t = i / FPS; f = flick(t)
        # background: flicker, lamp + window glow, fog
        b = bg * (1 + (f - 1) * 1.6 * warm)
        b += lampglow * (f - 0.85) * 95 * np.array([1, .75, .4], np.float32)
        wf = 1 + 0.35 * math.sin(t * 1.3) + (0.6 if 5.5 < t < 6.1 else 0)
        b += winglow * wf * 60 * np.array([1, .7, .35], np.float32)
        off = int(t * 40) % SW
        fog = (FOG[:, off:off + SW] * fogmask * 0.42 * (0.85 + 0.15 * math.sin(t * .5)))[..., None]
        b = b * (1 - fog) + FOGC * fog
        canvas = b.copy()
        # the woman: slow sway behind the glass, lit by the same flicker
        wrgb = wom.rgb * (1 + (f - 1) * 1.6 * warm)
        place(canvas, wom, ang=0.45 * math.sin(2 * math.pi * t / 5.5), sc=1 + 0.006 * math.sin(2 * math.pi * t / 4),
              scy=1 + 0.006 * math.sin(2 * math.pi * t / 4), rgb=wrgb)
        # camera
        k = ease(t / 9.5); zoom = 1.0 + 0.05 * k; cx = SW; cy = SH * 0.5 + 50 * k
        # the man: breathes, then takes a slow step toward the porch (foreground parallax)
        step = ease((t - 3.0) / 5.0)
        br = 0.005 * math.sin(2 * math.pi * t / 3.6)
        place(canvas, man, ang=-0.6 * step + 0.25 * math.sin(2 * math.pi * t / 6), sc=1 + 0.03 * step,
              scy=1 + 0.03 * step + br, dx=-12 * step, dy=6 * step)
        # moths around the lamp
        frame = view(canvas, cx, cy, zoom, W, H)
        im = Image.fromarray(np.clip(frame, 0, 255).astype(np.uint8)).convert('RGBA')
        ml = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dm = ImageDraw.Draw(ml)
        sc_ = W / (SH / zoom * W / H); lx = (LAMP[0] - (cx - SH / zoom * W / H / 2)) * sc_
        ly = (LAMP[1] - (cy - SH / zoom / 2)) * sc_
        for a0, rr, sp, ph in moths:
            a = a0 + t * sp; x = lx + math.cos(a) * rr + 7 * math.sin(t * 11 + ph); y = ly + 40 + math.sin(a * 1.3) * rr * .6 + 6 * math.cos(t * 13 + ph)
            z = 2.5 + abs(math.sin(t * 20 + ph)) * 3
            dm.ellipse([x - z, y - z * .6, x + z, y + z * .6], fill=(255, 235, 190, int(150 * f)))
        im.alpha_composite(ml.filter(ImageFilter.GaussianBlur(1)))
        rl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(rl)
        for x0, y0, L, sp, al in drops:
            y = (y0 + sp * t) % (H + 80) - 80; x = (x0 + (y - y0) * .12) % (W + 100) - 50
            dr.line([(x, y), (x + L * .12, y + L)], fill=(185, 200, 225, al), width=2)
        im.alpha_composite(rl)
        # hook: darken, then two lines
        dim = 0.5 * (1 - ease((t - 2.9) / 0.8))
        if dim > 0: im.alpha_composite(Image.new('RGBA', (W, H), (5, 8, 14, int(255 * dim))))
        put(im, HOOK1, ease((t - 0.3) / 0.6) * (1 - ease((t - 2.8) / 0.5)))
        put(im, HOOK2, ease((t - 1.1) / 0.6) * (1 - ease((t - 2.8) / 0.5)))
        put(im, T1, ease((t - 3.4) / 1.2) * (1 - ease((t - 9.4) / 0.4)))
        put(im, T2, ease((t - 5.4) / 1.0) * (1 - ease((t - 9.4) / 0.4)))
        rgbf = np.asarray(im.convert('RGB')).astype(np.float32)
        if t >= 9.6:
            im = end_card(rgbf, cover, 9.6, t, [(AMAZON, 0.7), (LINK, 1.4)])
        fb = ease(t / 0.5) * (1 - ease((t - (DUR - 0.5)) / 0.5))
        out = np.asarray(im.convert('RGB')).astype(np.float32) * fb
        Image.fromarray(out.astype(np.uint8)).save(f'{fd}/{i:04d}.jpg', quality=93)
    if TEST: return
    out = OUT + 'reel4-dont-invite-him-in-amazon.mp4'; encode(fd, out)
    Image.open(f'{fd}/{int(12 * FPS):04d}.jpg').save(OUT + 'reel4-dont-invite-him-in-amazon-cover.jpg', quality=92)
    print(out)


# ---------------------------------------------------------------- Flowers in the Barrel
def flowers():
    """Cinematic close-ups cut from the cover, then the cover and the Amazon card.
    0-3.6s the microphone, her hair in the wind / 3.6-7.2s him under the Hollywood
    sign / 7.2s on: the whole cover, NOW ON AMAZON."""
    rng = np.random.default_rng(5); random.seed(5)
    DUR = 13.0; N = int(DUR * FPS)
    src = Image.open('/home/user/my-plania/books/pirchim-bakane/store/covers/cover-en.jpg').convert('RGB')
    s = 1.8; SW, SH = int(src.width * s), int(src.height * s)
    rgb = np.asarray(src.resize((SW, SH), Image.LANCZOS)).astype(np.float32)
    mall = np.asarray(Image.open(A + 'fl_mask_all.png').convert('L')).copy()
    mman = np.asarray(Image.open(A + 'fl_mask_man.png').convert('L')).copy()
    h0, w0 = mall.shape; yy0, xx0 = np.mgrid[0:h0, 0:w0]
    mall[(xx0 > 620) | (yy0 > 1325) | ((xx0 > 300) & (yy0 < 230))] = 0
    mman[(xx0 < 630) | (yy0 > 1255)] = 0
    mw = cv2.GaussianBlur(cv2.resize(mall, (SW, SH)), (0, 0), 1.5)
    mm = cv2.GaussianBlur(cv2.resize(mman, (SW, SH)), (0, 0), 1.5)
    wom = Layer(rgb, mw); man = Layer(rgb, mm)
    bg = inpaint(inpaint(rgb, mm, 17), mw, 13)
    yy, xx = np.mgrid[0:SH, 0:SW].astype(np.float32)
    hsv = cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    hair = ((hsv[..., 1] > 90) & (hsv[..., 2] < 205) & ((hsv[..., 0] < 22) | (hsv[..., 0] > 170))).astype(np.float32)
    hair *= (xx > 0.16 * SW) * (yy > 0.12 * SH)
    hair = cv2.GaussianBlur(hair, (0, 0), 12) * (mw / 255.0)
    grow = np.clip((yy / SH - 0.12) / 0.55, 0, 1) ** 1.3
    dais = (np.clip((xx / SW - 0.68) / 0.08, 0, 1) * np.clip((yy / SH - 0.8) / 0.05, 0, 1))
    motes = [[random.uniform(0, W), random.uniform(0, H), random.uniform(2, 7), random.uniform(15, 45),
              random.uniform(0, 6.28), random.randint(60, 150)] for _ in range(80)]
    grain = [rng.normal(0, 7, (H // 2, W // 2)).astype(np.float32) for _ in range(6)]
    vy, vx = np.mgrid[0:H, 0:W].astype(np.float32)
    vign = (1 - 0.45 * np.clip(((vx / W - .5) ** 2 + (vy / H - .5) ** 2) * 2.2, 0, 1))[..., None]
    # shots in cover pixels (1024 x 1536): centre and window height, start -> end
    shots = [(0.0, 3.6, (213, 965, 760), (200, 960, 700)),
             (3.6, 7.2, (810, 970, 740), (810, 950, 680))]
    HOOK1 = text_layer([("Hollywood, 1960s.", ITAL(108), 1300, 0, CREAM)])
    HOOK2 = text_layer([("A love they were", SERIF(90, 500), 1230, 2, CREAM), ("never allowed.", SERIF(90, 500), 1335, 2, CREAM)])
    cover = src
    fd = A + 'r_flowers'; shutil.rmtree(fd, ignore_errors=True); os.makedirs(fd)

    def scene(t):
        b = bg.copy()
        dx = (5 * np.sin(2 * math.pi * t / 2.6 + xx * 0.02 + yy * 0.007) * dais).astype(np.float32)
        b = cv2.remap(b, xx + dx, yy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        place(b, man, ang=0.6 * math.sin(2 * math.pi * t / 5), scy=1 + 0.008 * math.sin(2 * math.pi * t / 3.6),
              dx=-10 * ease(t / 7))
        wave = np.sin(2 * math.pi * t / 3.0 - yy * 0.008) * 16 + np.sin(2 * math.pi * t / 1.7 - yy * 0.015) * 5
        hx = (wave * hair * grow).astype(np.float32)
        hy = (np.sin(2 * math.pi * t / 2.4 + xx * 0.008) * 4 * hair * grow).astype(np.float32)
        wr = cv2.remap(wom.rgb, xx - hx, yy - hy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        wa = cv2.remap(wom.a, xx - hx, yy - hy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        place(b, wom, scy=1 + 0.005 * math.sin(2 * math.pi * t / 4.2), dx=-14 * ease(t / 7), rgb=wr, alpha=wa)
        leak = np.exp(-(((xx - SW * (0.1 + 0.8 * t / DUR)) ** 2) / (2 * (SW * 0.22) ** 2)))[..., None]
        return b + leak * (0.12 + 0.1 * math.sin(t * .7)) * np.array([255, 165, 70], np.float32) * 0.6

    def shot(canvas, t, sh):
        t0, t1, a, b = sh; k = ease((t - t0) / (t1 - t0 + 0.5))
        cx, cy, vh = [(a[j] + (b[j] - a[j]) * k) * s for j in range(3)]
        return view(canvas, cx, cy, SH / vh, W, H)

    for i in (TEST or range(N)):
        t = i / FPS
        canvas = scene(t)
        if t < 7.2:
            cur = 0 if t < 3.6 else 1
            fr = shot(canvas, t, shots[cur])
            if cur == 0 and t > 3.3:                      # dissolve into the second shot
                m = ease((t - 3.3) / 0.3); fr = fr * (1 - m) + shot(canvas, t, shots[1]) * m
        else:
            fr = shot(canvas, t, shots[1])
        fr = fr * vign + cv2.resize(grain[i % 6], (W, H))[..., None]
        im = Image.fromarray(np.clip(fr, 0, 255).astype(np.uint8)).convert('RGBA')
        ml = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dm = ImageDraw.Draw(ml)
        for x0, y0, r, sp, ph, al in motes:
            y = (y0 - sp * t) % H; x = x0 + 20 * math.sin(t * 0.7 + ph)
            dm.ellipse([x - r, y - r, x + r, y + r], fill=(255, 225, 170, al))
        im.alpha_composite(ml.filter(ImageFilter.GaussianBlur(2)))
        put(im, HOOK1, ease((t - 0.4) / 0.7) * (1 - ease((t - 3.1) / 0.4)))
        put(im, HOOK2, ease((t - 4.0) / 0.7) * (1 - ease((t - 6.8) / 0.4)))
        rgbf = np.asarray(im.convert('RGB')).astype(np.float32)
        if t >= 7.0:
            im = end_card(rgbf, cover, 7.0, t, [(AMAZON, 1.1), (LINK, 1.8)])
        fb = ease(t / 0.4) * (1 - ease((t - (DUR - 0.5)) / 0.5))
        out = np.asarray(im.convert('RGB')).astype(np.float32) * fb
        Image.fromarray(out.astype(np.uint8)).save(f'{fd}/{i:04d}.jpg', quality=93)
    if TEST: return
    out = OUT + 'reel5-flowers-amazon.mp4'; encode(fd, out)
    Image.open(f'{fd}/{int(11 * FPS):04d}.jpg').save(OUT + 'reel5-flowers-amazon-cover.jpg', quality=92)
    print(out)


if __name__ == '__main__':
    which = sys.argv[1:] or ['dihi', 'flowers']
    for w in which: {'dihi': dihi, 'flowers': flowers}[w]()
