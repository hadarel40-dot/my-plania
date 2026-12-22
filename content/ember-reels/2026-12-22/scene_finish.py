"""Finish the Canva scenes: burned-in subtitles + Amazon Kindle end card.
Input: <name>-raw.mp4. Output: <name>.mp4 (1080x1920). Run: python3 scene_finish.py [name ...]
"""
import os, sys, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from word_quotes import HERE, W, H, font, end_card
END = 3.8

SCENES = {
    'dihi-then-watch': ('cover-dihi.jpg', [
        (0.25, 1.5, "You don't dance."), (1.95, 3.05, "I don't dance."), (3.15, 4.6, "Then watch."),
        (8.6, 9.6, "Nora."), (9.7, 10.5, "Stop."), (10.55, 11.35, "Why?"), (11.5, 12.7, "Because I'm not a saint.")]),
    'fitb-what-do-you-sing': ('cover-fitb.jpg', [
        (0.0, 0.95, "You're bleeding."), (1.0, 1.66, "I know."), (2.25, 3.45, "It'll get dirty."),
        (3.8, 5.3, "Then it'll get dirty."), (7.7, 8.95, "What do you sing,"), (9.1, 10.5, "when nobody's paying you?")]),
    'dihi-play-a-game': ('cover-dihi.jpg', [
        (1.05, 2.35, "I want to play a game."), (3.0, 4.05, "I don't play games."), (4.25, 5.4, "One question."),
        (5.65, 6.9, "Only the truth."), (7.3, 8.75, "How did you know my name?"), (9.4, 11.1, "I saw a picture of you once."),
        (11.9, 13.05, "A long time ago.")]),
    'fitb-i-have-a-name': ('cover-fitb.jpg', [
        (1.15, 2.8, "Take care of yourself,\nBakersfield."), (3.5, 4.6, "I have a name."), (5.35, 6.35, "I'm sure you do."),
        (7.1, 8.6, "But you didn't tell me\nwhat it is."), (9.3, 10.95, "You didn't tell me yours either."), (12.75, 13.6, "Eli.")]),
}


def sub_png(text, path):
    f = font('PlayfairDisplay', 62, 600); lay = Image.new('RGBA', (W, H)); sh = lay.copy()
    d, ds = ImageDraw.Draw(lay), ImageDraw.Draw(sh); lines = text.replace("'", '’').split('\n'); y = int(H * .70) - 41 * len(lines)
    for ln in lines:
        x = W / 2 - f.getlength(ln) / 2
        ds.text((x, y + 4), ln, font=f, fill=(0, 0, 0, 255), stroke_width=7, stroke_fill=(0, 0, 0, 255))
        d.text((x, y), ln, font=f, fill=(255, 255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0, 255)); y += 82
    sh = sh.filter(ImageFilter.GaussianBlur(9)); sh.alpha_composite(lay); sh.save(path)


def finish(name):
    cover, subs = SCENES[name]; raw = f'{HERE}/{name}-raw.mp4'; out = f'{HERE}/{name}.mp4'; tmp = tempfile.mkdtemp()
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', raw]).decode().strip().strip(','))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(dur - .15), '-i', raw, '-frames:v', '1', '-vf', f'scale={W}:{H}', f'{tmp}/last.png'], check=True)
    Image.fromarray(end_card(np.asarray(Image.open(f'{tmp}/last.png').convert('RGB')), cover)).save(f'{tmp}/end.png')
    inp = ['-i', raw, '-loop', '1', '-t', str(END), '-i', f'{tmp}/end.png']
    ch = f'[0:v]scale={W}:{H}:flags=lanczos,setsar=1,fps=30[v0]'
    for i, (a, b, t) in enumerate(subs):
        sub_png(t, f'{tmp}/s{i}.png'); inp += ['-loop', '1', '-framerate', '30', '-t', str(dur), '-i', f'{tmp}/s{i}.png']
        ch += f";[{i+2}:v]format=rgba,fade=t=in:st={a}:d=0.12:alpha=1,fade=t=out:st={b-.12}:d=0.12:alpha=1[o{i}];[v{i}][o{i}]overlay=0:0:enable='between(t,{a},{b})'[v{i+1}]"
    ch += (f';[1:v]setsar=1,fps=30,format=yuv420p,fade=t=in:st=0:d=0.5[ec];[v{len(subs)}]format=yuv420p[vm];[vm][ec]concat=n=2:v=1:a=0[vo]'
           f';[0:a]apad=pad_dur={END},afade=t=out:st={dur-.3}:d={END-1}[ao]')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inp, '-filter_complex', ch, '-map', '[vo]', '-map', '[ao]', '-c:v', 'libx264', '-crf', '19',
                    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', str(dur + END), '-movflags', '+faststart', out], check=True)
    print('ok', out)


if __name__ == '__main__':
    for n in sys.argv[1:] or SCENES: finish(n)
