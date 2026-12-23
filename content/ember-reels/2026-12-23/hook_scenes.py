"""Hook-first talking scenes: opening text from frame 1, burned-in subtitles, short Amazon Kindle end card, loud mix.
Input: <name>-raw.mp4. Output: <name>.mp4 (1080x1920). Run: python3 hook_scenes.py [name ...]
"""
import os, sys, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '2026-12-22'))
from word_quotes import W, H, font, end_card
from scene_finish import sub_png
END = 2.4
YELLOW = (255, 214, 64, 255)

# name: cover, (hook end, white line, yellow line) or None for no opening text, subtitles (start, end, text)
SCENES = {
    'dihi-did-you-kill-her': ('cover-dihi.jpg', (3.4, "They say he killed", "his sister."), [
        (0.25, 1.4, "Did you kill her?"), (1.6, 2.5, "I don't know."), (2.7, 4.1, "I woke up on the bridge,"),
        (4.3, 5.8, "with my hands on the wheel."), (6.25, 7.1, "And now?"), (8.1, 10.2, "Someone in this town lied to me."),
        (10.95, 12.45, "I think your mother knows who.")]),
    'dihi-now-you-know': ('cover-dihi.jpg', None, [
        (0.5, 1.85, "Why did you leave?"), (3.3, 5.25, "I didn't want you\nto hear the truth."), (9.1, 10.4, "Not tonight.")]),
    'fitb-leave-los-angeles': ('cover-fitb.jpg', (2.95, "She's lying", "to save him."), [
        (0.05, 0.8, "Go."), (0.9, 2.25, "Leave Los Angeles."), (2.3, 3.3, "And don't call."), (3.75, 4.95, "Who made you say that?"),
        (5.25, 6.2, "Nobody."), (6.4, 7.7, "I want my career."), (7.85, 9.0, "I want my life."), (10.15, 11.0, "Okay.")]),
}


def hook_png(white, yellow, path):
    f = font('PlayfairDisplay', 92, 800); lay = Image.new('RGBA', (W, H)); sh = lay.copy()
    d, ds = ImageDraw.Draw(lay), ImageDraw.Draw(sh)
    for y, text, col in ((236, white, (255, 255, 255, 255)), (344, yellow, YELLOW)):
        text = text.replace("'", '’'); x = W / 2 - f.getlength(text) / 2
        ds.text((x, y + 5), text, font=f, fill=(0, 0, 0, 255), stroke_width=12, stroke_fill=(0, 0, 0, 255))
        d.text((x, y), text, font=f, fill=col, stroke_width=4, stroke_fill=(0, 0, 0, 255))
    sh = sh.filter(ImageFilter.GaussianBlur(12)); sh.alpha_composite(lay); sh.save(path)


def finish(name):
    cover, hook, subs = SCENES[name]; hook_end, white, yellow = hook or (.25, '', '')
    raw, out, tmp = f'{HERE}/{name}-raw.mp4', f'{HERE}/{name}.mp4', tempfile.mkdtemp()
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', raw]).decode().strip().strip(','))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(dur - .15), '-i', raw, '-frames:v', '1', '-vf', f'scale={W}:{H}', f'{tmp}/last.png'], check=True)
    Image.fromarray(end_card(np.asarray(Image.open(f'{tmp}/last.png').convert('RGB')), cover)).save(f'{tmp}/end.png')
    hook_png(white, yellow, f'{tmp}/hook.png')
    inp = ['-i', raw, '-loop', '1', '-t', str(END), '-i', f'{tmp}/end.png', '-loop', '1', '-framerate', '30', '-t', str(dur), '-i', f'{tmp}/hook.png']
    ch = (f'[0:v]scale={W}:{H}:flags=lanczos,setsar=1,fps=30[b];[2:v]format=rgba,fade=t=out:st={hook_end-.2}:d=0.2:alpha=1[h];'
          f"[b][h]overlay=0:0:enable='lt(t,{hook_end if hook else 0})'[v0]")
    for i, (a, b, t) in enumerate(subs):
        sub_png(t, f'{tmp}/s{i}.png'); inp += ['-loop', '1', '-framerate', '30', '-t', str(dur), '-i', f'{tmp}/s{i}.png']
        ch += f";[v{i}][{i+3}:v]overlay=0:0:enable='between(t,{a},{b})'[v{i+1}]"
    ch += (f';[1:v]setsar=1,fps=30,format=yuv420p,fade=t=in:st=0:d=0.25[ec];[v{len(subs)}]format=yuv420p[vm];[vm][ec]concat=n=2:v=1:a=0[vo]'
           f';[0:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad=pad_dur={END},afade=t=out:st={dur-.2}:d={END-.4}[ao]')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inp, '-filter_complex', ch, '-map', '[vo]', '-map', '[ao]', '-c:v', 'libx264', '-crf', '19',
                    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', str(dur + END), '-movflags', '+faststart', out], check=True)
    print('ok', out)


if __name__ == '__main__':
    for n in sys.argv[1:] or SCENES: finish(n)
