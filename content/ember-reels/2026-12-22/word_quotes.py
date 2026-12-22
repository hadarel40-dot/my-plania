"""Word-by-word quote reels (current word yellow, earlier words white) + Amazon Kindle end card.
Run: python3 word_quotes.py [dihi|fitb]   Preview stills: TEST=2.0,6.5 python3 word_quotes.py dihi
"""
import os, sys, math, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, 'assets/')
W, H, FPS, END = 1080, 1920, 30, 3.8
CREAM, TERRA, YELLOW = (244, 236, 222), (189, 78, 31), (255, 236, 130)

# Each line: (text, size). A '|' after a word adds a pause before the next word.
REELS = {
    'dihi': dict(bg='diner-ext.jpg', cover='cover-dihi.jpg', out='dihi-piece-of-truth', fx='rain', lines=[
        ("Jude", 150), ("doesn't lie.|", 118), ("But he doesn't", 84), ("tell the", 84), ("whole truth", 122),
        ("either.|", 100), ("He gives you", 84), ("a piece,|", 128), ("and watches", 92), ("how you", 84), ("hold it.", 146)]),
    'fitb': dict(bg='mic.jpg', cover='cover-fitb.jpg', out='fitb-nobody-looking', fx='dust', lines=[
        ("All of", 92), ("America", 160), ("will be looking", 90), ("at the screen.|", 100), ("It's the", 84),
        ("only time", 126), ("nobody", 156), ("will be looking", 90), ("at me.", 160)]),
}


def font(name, size, w):
    f = ImageFont.truetype(A + 'fonts/' + name + '.ttf', size)
    ax = f.get_variation_axes()
    vals = []
    for a in ax:
        n = a['name'].decode() if isinstance(a['name'], bytes) else a['name']
        vals.append(w if 'eight' in n else min(a['maximum'], max(a['minimum'], 72 if 'ptical' in n else a['default'])))
    f.set_variation_by_axes(vals); return f


def ease(t): t = max(0., min(1., t)); return t * t * (3 - 2 * t)


def layer(draw):
    """Text layer with a soft shadow, as premultiplied uint8 crop + position."""
    im = Image.new('RGBA', (W, H)); draw(ImageDraw.Draw(im), None)
    sh = Image.new('RGBA', (W, H)); draw(ImageDraw.Draw(sh), (0, 0, 0, 255))
    al = sh.getchannel('A').filter(ImageFilter.GaussianBlur(12)).point(lambda p: min(255, int(p * 1.5)))
    base = Image.new('RGBA', (W, H)); base.putalpha(al); base.alpha_composite(im)
    x0, y0, x1, y1 = base.getchannel('A').getbbox(); c = np.asarray(base.crop((x0, y0, x1, y1)))
    return c, x0, y0


def blend(fr, lay, a=1.0, dy=0):
    c, x, y = lay; y += dy; h, w = c.shape[:2]
    roi = fr[y:y + h, x:x + w]
    al = cv2.convertScaleAbs(c[..., 3], alpha=a); al3 = cv2.merge([al] * 3)
    fg = cv2.multiply(c[..., :3], al3, scale=1 / 255); bgp = cv2.multiply(roi, 255 - al3, scale=1 / 255)
    fr[y:y + h, x:x + w] = cv2.add(fg, bgp)


def words_of(lines):
    gap = 1.14; tot = sum(s * gap for _, s in lines); y = 830 - tot / 2; out = []; t = 0.25
    for txt, s in lines:
        f = font('Fraunces', s, 850); ws = txt.split(' '); plain = [w.replace('|', '') for w in ws]
        x = W / 2 - f.getlength(' '.join(plain)) / 2
        for i, w in enumerate(plain):
            xx = x + f.getlength(' '.join(plain[:i]) + (' ' if i else ''))
            mk = lambda col: layer(lambda d, o, w=w, xx=xx, y=y: d.text((xx, y), w.replace("'", '’'), font=f, fill=o or col + (255,)))
            out.append((t, mk(YELLOW), mk((255, 255, 255))))
            t += 0.34 + 0.018 * len(w) + (0.55 if '|' in ws[i] else 0)
        y += s * gap
    return out, t + 1.6


def end_card(bg, cover):
    im = Image.fromarray(cv2.resize(cv2.GaussianBlur(cv2.resize(bg, (90, 160), interpolation=cv2.INTER_AREA), (0, 0), 3), (W, H)))
    im = im.point(lambda p: int(p * .42)).convert('RGBA')
    c = Image.open(A + cover).convert('RGB'); ch = 1000; cw = int(c.width * ch / c.height); x = (W - cw) // 2
    sh = Image.new('RGBA', (W, H)); ImageDraw.Draw(sh).rectangle([x, 238, x + cw, 1238], fill=(0, 0, 0, 200))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(22))); im.paste(c.resize((cw, ch), Image.LANCZOS), (x, 220))
    d = ImageDraw.Draw(im)
    def center(t, f, y, track=0):
        tw = sum(f.getlength(k) for k in t) + track * (len(t) - 1); xx = W / 2 - tw / 2
        for k in t:
            d.text((xx + 2, y + 4), k, font=f, fill=(0, 0, 0)); d.text((xx, y), k, font=f, fill=CREAM); xx += f.getlength(k) + track
    center('NOW ON', font('CormorantGaramond', 70, 600), 1280, 14)
    center('AMAZON KINDLE', font('CormorantGaramond', 104, 700), 1350, 8)
    d.line([(500, 1492), (580, 1492)], fill=TERRA, width=3)
    center('Link in bio', font('CormorantGaramond-Italic', 58, 500), 1512)
    return np.asarray(im.convert('RGB')).copy()


def render(key):
    r = REELS[key]; bg = np.asarray(Image.open(A + r['bg']).convert('RGB')); words, t_end = words_of(r['lines'])
    dur = t_end + END; rng = np.random.default_rng(7)
    grad = np.clip(1 - np.abs(np.arange(H) - 830) / 900, 0, 1) ** .8 * .58
    dim = np.repeat(((1 - grad) * 255).astype(np.uint8)[:, None], W, 1); dim = cv2.merge([dim] * 3)
    glow = np.zeros((H, W, 3), np.uint8)
    c = (900, 260) if r['fx'] == 'dust' else (560, 640)
    cv2.circle(glow, c, 260, (70, 45, 16), -1); glow = cv2.resize(cv2.GaussianBlur(cv2.resize(glow, (W // 8, H // 8)), (0, 0), 22), (W, H))
    n = 260 if r['fx'] == 'rain' else 90
    P = np.c_[rng.uniform(0, W, n), rng.uniform(0, H, n), rng.uniform(.4, 1, n), rng.uniform(0, 6.28, n)]
    card = end_card(bg, r['cover'])

    def frame(t):
        z = 1.02 + .10 * t / dur
        M = np.float32([[z, 0, W / 2 * (1 - z) + 10 * math.sin(t * .35)], [0, z, H / 2 * (1 - z)]])
        fr = cv2.warpAffine(bg, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        fr = cv2.addWeighted(fr, 1, glow, .55 + .45 * math.sin(t * 2.1) * math.sin(t * 5.3 + 1), 0)
        fx = np.zeros((H // 2, W // 2, 3), np.uint8)
        for x, y, k, ph in P:
            if r['fx'] == 'rain':
                yy = (y + t * 1900 * k) % (H + 80) - 80; xx = (x + yy * .1) % W
                cv2.line(fx, (int(xx / 2), int(yy / 2)), (int(xx / 2 + 2), int((yy + 46 * k) / 2)), tuple(int(v * k) for v in (70, 80, 98)), 1, cv2.LINE_AA)
            else:
                yy = (y - t * 26 * k) % H; xx = (x + 22 * math.sin(t * .6 + ph)) % W; b = k * (.55 + .45 * math.sin(t * 1.4 + ph))
                cv2.circle(fx, (int(xx / 2), int(yy / 2)), 1 + int(k * 1.6), tuple(int(v * b) for v in (190, 150, 85)), -1, cv2.LINE_AA)
        fr = cv2.add(fr, cv2.resize(cv2.GaussianBlur(fx, (0, 0), .8), (W, H)))
        fr = cv2.multiply(fr, dim, scale=1 / 255)
        cur = max([i for i, w in enumerate(words) if w[0] <= t], default=-1)
        for i in range(cur + 1):
            a = ease((t - words[i][0]) / .12); blend(fr, words[i][1 if i == cur else 2], a, int(14 * (1 - a)))
        k = ease((t - t_end) / .6)
        return cv2.addWeighted(card, k, fr, 1 - k, 0) if k > 0 else fr

    if os.environ.get('TEST'):
        for s in os.environ['TEST'].split(','):
            Image.fromarray(frame(min(float(s), dur - .05))).save(f'/tmp/w/t-{key}-{s}.jpg', quality=88)
        print(key, 'text ends', round(t_end, 2), 'dur', round(dur, 2)); return
    out = os.path.join(HERE, r['out'] + '.mp4')
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for i in range(int(dur * FPS)): p.stdin.write(frame(i / FPS).tobytes())
    p.stdin.close(); p.wait(); Image.fromarray(frame(t_end - .3)).save(out[:-4] + '-cover.jpg', quality=90); print('ok', out, round(dur, 1))


if __name__ == '__main__':
    for k in sys.argv[1:] or REELS: render(k)
