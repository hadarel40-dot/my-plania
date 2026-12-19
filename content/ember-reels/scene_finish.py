"""Finish the Canva scene videos: burned-in subtitles + a 'NOW ON AMAZON KINDLE' end card.

Input: scenes/<name>-raw.mp4 (768x1344, 15s). Output: scenes/<name>.mp4 (1080x1920).
Subtitles are timed to the storyboard shots (each spoken line sits inside its own shot).
Run: python3 scene_finish.py [name ...]
"""
import os, sys, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SC = os.path.join(HERE, 'scenes')
FONTS = '/tmp/claude-0/s/982989681100/scratchpad/fonts/'
W, H = 1080, 1920
CREAM = (244, 236, 222); TERRA = (189, 78, 31)
END = 3.5  # seconds of end card

DIHI = '/home/user/my-plania/books/dont-invite-him-in/store/covers/5-real-en.jpg'
FITB = '/home/user/my-plania/books/pirchim-bakane/store/covers/cover-en-user.webp'

SCENES = {
    'dihi-diner': (DIHI, [
        (0.6, 3.0, "You learn fast."),
        (3.2, 6.5, "He said it happened\nbecause I'm too much."),
        (6.7, 9.4, "A man who tells a woman\nshe's too much..."),
        (9.4, 12.0, "...means he's too little."),
    ]),
    'fitb-porch': (FITB, [
        (0.6, 3.0, "Go."),
        (3.2, 5.0, "Who."),
        (5.0, 7.0, "Nobody."),
        (7.2, 9.3, "Vivi. Who."),
        (9.3, 10.6, "Me."),
        (10.6, 12.0, "Okay."),
    ]),
    'dihi-nottonight': (DIHI, [
        (0.5, 3.5, "Your turn. Ask."),
        (3.7, 7.0, "Do you want me\nto kiss you?"),
        (7.2, 10.0, "Yes."),
        (10.1, 12.2, "Not tonight."),
    ]),
    'fitb-kiss': (FITB, [
        (0.4, 1.6, "Eli."),
        (1.6, 3.0, "Yes."),
        (3.2, 5.6, "Where will I sing\nthe third verse?"),
        (5.6, 7.5, "Wherever you want."),
    ]),
}


def font(name, size, w=None):
    f = ImageFont.truetype(FONTS + name, size)
    if w: f.set_variation_by_axes([w])
    return f


def sub_png(text, path):
    f = font('PlayfairDisplay[wght].ttf', 62, 600)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh = lay.copy()
    d, ds = ImageDraw.Draw(lay), ImageDraw.Draw(sh)
    lines = text.split('\n'); lh = 82; y = int(H * 0.70) - lh * len(lines) // 2
    for ln in lines:
        x = W / 2 - d.textlength(ln, font=f) / 2
        ds.text((x, y + 4), ln, font=f, fill=(0, 0, 0, 255), stroke_width=7, stroke_fill=(0, 0, 0, 255))
        d.text((x, y), ln, font=f, fill=(255, 255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0, 255))
        y += lh
    sh = sh.filter(ImageFilter.GaussianBlur(9)); sh.alpha_composite(lay); sh.save(path)


def end_png(last_frame, cover_path, path):
    bg = Image.open(last_frame).convert('RGB').resize((W // 14, H // 14)).filter(ImageFilter.GaussianBlur(2))
    bg = bg.resize((W, H), Image.BILINEAR).point(lambda p: int(p * 0.42)).convert('RGBA')
    cov = Image.open(cover_path).convert('RGB'); ch = 1000; cw = int(cov.width * ch / cov.height)
    cov = cov.resize((cw, ch), Image.LANCZOS).convert('RGBA'); x = (W - cw) // 2; y = 240
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rectangle([x, y + 18, x + cw, y + ch + 18], fill=(0, 0, 0, 200))
    bg.alpha_composite(sh.filter(ImageFilter.GaussianBlur(22))); bg.alpha_composite(cov, (x, y))
    d = ImageDraw.Draw(bg)
    def center(t, f, yy, col, track=0):
        tw = sum(d.textlength(c, font=f) for c in t) + track * (len(t) - 1); xx = W / 2 - tw / 2
        for c in t:
            d.text((xx + 2, yy + 4), c, font=f, fill=(0, 0, 0)); d.text((xx, yy), c, font=f, fill=col)
            xx += d.textlength(c, font=f) + track
    center("NOW ON", font('CormorantGaramond[wght].ttf', 70, 600), 1300, CREAM, 14)
    center("AMAZON KINDLE", font('CormorantGaramond[wght].ttf', 104, 700), 1375, CREAM, 8)
    d.line([(500, 1520), (580, 1520)], fill=TERRA, width=3)
    center("Link in bio", font('CormorantGaramond-Italic[wght].ttf', 58, 500), 1545, CREAM)
    bg.convert('RGB').save(path, quality=95)


def finish(name):
    cover, subs = SCENES[name]
    raw = os.path.join(SC, name + '-raw.mp4'); out = os.path.join(SC, name + '.mp4')
    tmp = tempfile.mkdtemp(dir='/tmp/claude-0/s/982989681100/scratchpad')
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                         '-of', 'csv=p=0', raw]).decode())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(dur - 0.1), '-i', raw, '-frames:v', '1',
                    f'{tmp}/last.png'], check=True)
    end_png(f'{tmp}/last.png', cover, f'{tmp}/end.jpg')
    inputs = ['-i', raw, '-loop', '1', '-t', str(END), '-i', f'{tmp}/end.jpg']
    chain = f"[0:v]scale={W}:{H}:flags=lanczos,setsar=1,fps=30[v0]"; last = 'v0'
    for i, (a, b, t) in enumerate(subs):
        p = f'{tmp}/s{i}.png'; sub_png(t, p); inputs += ['-loop', '1', '-framerate', '30', '-t', str(dur), '-i', p]
        k = i + 2
        chain += (f";[{k}:v]format=rgba,fade=t=in:st={a}:d=0.15:alpha=1,fade=t=out:st={b - 0.15}:d=0.15:alpha=1[o{i}]"
                  f";[{last}][o{i}]overlay=0:0:enable='between(t,{a},{b})'[v{i + 1}]")
        last = f'v{i + 1}'
    chain += (f";[1:v]scale={W}:{H},setsar=1,fps=30,format=yuv420p,fade=t=in:st=0:d=0.5[ec]"
              f";[{last}]format=yuv420p[vm];[vm][ec]concat=n=2:v=1:a=0[vout]"
              f";[0:a]apad=pad_dur={END},afade=t=out:st={dur}:d={END - 0.3}[aout]")
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', chain,
                    '-map', '[vout]', '-map', '[aout]', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p',
                    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '4', '-i', out, '-frames:v', '1',
                    os.path.join(SC, name + '-cover.jpg')], check=True)
    print('ok', out)


if __name__ == '__main__':
    for n in sys.argv[1:] or [n for n in SCENES if os.path.exists(os.path.join(SC, n + '-raw.mp4'))]:
        finish(n)
