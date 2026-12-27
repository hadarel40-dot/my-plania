"""Almost-kiss scenes in the style of "Not tonight": few words, no opening text, subtitles, short end card.
Input: <name>-raw.mp4. Output: <name>.mp4 (1080x1920). Run: python3 almost_kiss_scenes.py [name ...]
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '2026-12-23'))
import hook_scenes
hook_scenes.HERE = HERE
hook_scenes.SCENES = {
    'dihi-let-go': ('cover-dihi.jpg', None, [
        (0.7, 1.6, "Sorry."), (2.85, 4.8, "I didn't ask you\nto let go."), (8.75, 9.6, "Nora."), (10.1, 11.25, "I'm not a saint.")]),
    'dihi-invite-me-in': ('cover-dihi.jpg', None, [
        (0.45, 2.45, "They told me\nnot to let you in."), (3.65, 4.7, "I know."), (9.1, 9.75, "So."), (10.55, 11.55, "Will you invite me in?")]),
    'fitb-half-an-inch': ('cover-fitb.jpg', None, [
        (0.5, 1.55, "Vivian."), (7.1, 8.15, "You need to go home."), (9.85, 10.8, "I know.")]),
}

if __name__ == '__main__':
    for n in sys.argv[1:] or hook_scenes.SCENES: hook_scenes.finish(n)
