---
name: reel-editor
description: >-
  Edit an Instagram Reel end to end from raw footage, in one request: saves the
  user's brand (logo, colours, fonts), learns an editing style from a reel they
  like and stores it as a style file, cleans the raw take (silences, stutters,
  repeated takes), shows an 8-frame storyboard with the line under each frame
  for approval, then cuts the 1080x1920 reel with burned-in Hebrew captions and
  exports it for Instagram. Remembers brand, styles and every correction for the
  next reel. Use when the user uploads a video and says "ערוך לי ריל", "תערוך",
  "edit this reel", "זה המותג שלי", "תפרק את הריל הזה לחוקי עריכה", "קובץ סגנון",
  "סטוריבורד", "תוריד שתיקות", or sends raw footage and wants a finished reel.
---

# reel-editor

The five steps from "3 hours on one reel" to "Claude edits, I approve", in one skill:

1. **Brand, once**: logo, colours, fonts, saved for every reel.
2. **Style, from a reel you like**: a reel becomes editing rules, saved as a style file.
3. **The raw take**: pick the good takes, drop silences and repeats.
4. **Storyboard before editing**: 8 frames, the line under each one. Fix here, not after hours of work.
5. **Edit and fixes**: edit by the style file, export for Instagram, fix in words ("the captions are too big").

The user speaks Hebrew. Every message to her is in Hebrew, short, with no technical jargon.

## Where things live

| What | Where |
|------|-------|
| Engine (ffmpeg + Whisper + Pillow) | `.claude/skills/reel-editor/reel.py` (run with `-h`) |
| Memory: brand | `.claude/reel-editor/brand.json` + `brand.md` + `assets/` (logo, fonts) |
| Memory: styles | `.claude/reel-editor/styles/<name>.json` + `<name>.md` |
| Memory: what was learned | `.claude/reel-editor/learned.md` |
| Memory: past reels | `.claude/reel-editor/history.md` |
| Work for this reel | `reels/<YYYY-MM-DD>-<slug>/` inside the repo (raw files are git-ignored) |

Memory is in the repo, because cloud sessions forget everything else. After every step that
changes memory, commit and push it (see the end).

## Before anything

```bash
R=.claude/skills/reel-editor/reel.py
python3 -c "import faster_whisper" 2>/dev/null || pip install -q faster-whisper
cat .claude/reel-editor/brand.md .claude/reel-editor/learned.md; ls .claude/reel-editor/styles/
```

Read `.claude/instagram/voice.md` too: it says which account (@hadarelifergan or @plania.il) and
how she talks. If it is not clear which account the reel is for, ask (in the batched question below).

**Getting her files.** Files she attaches in the chat land under `/root/.claude/uploads/`. The chat
takes files up to 30MB; for longer footage ask for a Google Drive link and download it with the
Google Drive tools (`download_file_content`) or from `drive.usercontent.google.com`. Copy every file
into the reel's work folder before touching it.

## Decide what is missing, then ask once

Check memory first and only ask for what is not there. Batch everything into ONE message, in Hebrew.
Typical first-time questions:

- לאיזה חשבון הריל? (@hadarelifergan / @plania.il)
- יש לוגו, צבעים וגופן? (אם לא, עובדים עם ברירת מחדל ואפשר להוסיף אחר כך)
- יש ריל שאהבת את העריכה שלו? (אם יש סגנון שמור, שאלי אם להשתמש בו)
- כמה ארוך הריל אמור לצאת בערך? מה הטקסט שיופיע על המסך בהתחלה (ההוק)?
- מוזיקה ברקע? (יש 6 רצועות חופשיות ב-`video-editor/public/music/`: chill-lofi, energetic-dance,
  happy-upbeat, cinematic-epic, romantic-piano, pop-groove)

If she already said "just edit", skip the questions and use what memory has plus the defaults.

## Step 1: brand (once)

When she sends a logo / colours / fonts ("זה המותג שלי. תשמור את זה לכל ריל"):

1. Copy the files to `.claude/reel-editor/assets/` (logo as PNG with transparency if possible; if the
   logo has a white background, remove it with Pillow: near-white pixels to transparent).
2. Write `brand.json`:
   ```json
   {"name": "...", "account": "@...", "logo": ".claude/reel-editor/assets/logo.png",
    "logo_corner": "top-right", "logo_width": 0.16, "logo_opacity": 0.9,
    "font_file": ".claude/reel-editor/assets/<font>.ttf",
    "colors": {"primary": "#...", "secondary": "#...", "text": "#FFFFFF"}}
   ```
   No font file: leave `font_file` out (the default is Assistant ExtraBold, a good Hebrew font).
   The brand colours feed the style: hook box colour and caption highlight come from `colors`
   unless the style file says otherwise.
3. Write `brand.md`: the same in words, plus anything she said ("never put the logo over my face").

## Step 2: style from a reel she loves

She uploads a reel she likes ("תפרק את הריל הזה לחוקי עריכה... תשמור את זה כקובץ סגנון"):

```bash
python3 $R analyze ref.mp4 -o reels/_styles/<name>
python3 $R transcribe ref.mp4 -o reels/_styles/<name>/transcript.json
```

Then LOOK at the images it made (Read tool): `shots.jpg` (one frame per shot), `timeline.jpg`,
`full_1..3.jpg` (full size, to read the captions). From the numbers and the pictures, work out:

- **Cuts**: avg/shortest/longest shot, cuts per 10 seconds, jump cuts or B-roll.
- **Captions**: where (fraction of height), how big (px at 1080 wide), colour, outline or box,
  words per caption, is the current word highlighted and in what colour.
- **On-screen text**: hook text at the start? box? position?
- **Zoom**: punch-ins on cuts? how often?
- **Colour**: warm/cool, contrast, saturation.
- **Sound**: music under the voice? `silence_share` near 0 = tight cutting, no breaths.
- **Shape**: how long is the hook, when does the payoff land, is there a CTA at the end.

Write two files:
- `.claude/reel-editor/styles/<name>.json`: only the keys that differ from the defaults
  (see `DEFAULT_STYLE` in `reel.py`): `cut`, `pace`, `captions`, `hook_text`, `color`, `audio`.
- `.claude/reel-editor/styles/<name>.md`: the rules in plain Hebrew, so she can read them, plus the
  things the engine cannot do automatically (B-roll choices, structure). Show her this file in short.

Never copy the reference creator's words, music or footage into her reel. Only the rules.

## Step 3: the raw take

```bash
python3 $R probe raw*.mp4
python3 $R transcribe raw1.mp4 raw2.mp4 -o transcript.json      # ~1x real time on CPU
python3 $R clean raw1.mp4 raw2.mp4 -t transcript.json -s .claude/reel-editor/styles/<name>.json -o edl.json
```

`clean` writes `edl.json`: `keep` (the segments that stay, in order, each with its text) and
`removed` (what was dropped and why: retake / stutter / filler). Then YOU edit it, because the
script cannot judge content:

- Read the kept text start to end as one script. Does it make sense? Is the best take kept?
  When she repeated a sentence, the later take is usually the better one; check by the words.
- Reorder `keep` if the strongest line should open the reel (the hook goes first).
- Cut anything off-topic, and lines that repeat an idea already said.
- Fix Whisper mistakes in a segment with `"caption": "הטקסט הנכון"` (overrides the words shown).
- Add on-screen texts: `"texts": [{"text": "...", "start": 0, "end": 2.5}]` (seconds on the
  final timeline). The first one is the hook, written for the eye, max ~7 words.
- Optional: per segment `"zoom": 1.15` to force a punch-in, `1.0` to block one.
- B-roll with no talking: `"mute_source": true` in the edl (or `"mute": true` per segment) drops the clips' own sound; add music.
- Music: `"music": {"file": "video-editor/public/music/chill-lofi.mp3", "volume": 0.12}`.

Target length: what she asked for; otherwise what the style says; otherwise 20-45 seconds.
No transcript (no speech, music-only footage): `clean` falls back to silence detection.

## Step 4: storyboard, before editing

```bash
python3 $R storyboard edl.json -s <style.json> -o storyboard.jpg
```

Look at it yourself first (Read). Then send it to her with SendUserFile, and in Hebrew, short:
the reel length, the 8 frames in one line each, what was cut ("הורדתי 2 טייקים חוזרים ו-14 שניות
שקט"), and one question: "מאשרת, או לתקן משהו?". Wait for her answer. Fix in `edl.json`, and show a
new storyboard only if the change was big.

## Step 5: edit, export, fixes

```bash
python3 $R render edl.json -s <style.json> -b .claude/reel-editor/brand.json -o preview.mp4 --preview   # fast check
python3 $R frames preview.mp4 -n 12 -o check.jpg      # LOOK at it before sending
python3 $R render edl.json -s <style.json> -b .claude/reel-editor/brand.json -o reel.mp4               # final
```

Output is Instagram-ready: 1080x1920, 30fps, H.264 high, AAC 48k, loudness -14 LUFS, faststart.
Before sending, check `check.jpg` for: captions not over the face, not cut at the edges, logo not
over captions, hook readable. Then send `reel.mp4` with SendUserFile (display: attach) and tell
her in one or two lines what she got.

**Drive limits (the Google Drive connector):** it downloads files only up to 10MB and uploads only up to
about 7MB. To put a reel in her Drive, make a copy that fits: `python3 $R shrink reel.mp4 -o reel_drive.mp4`
(two-pass, ~6.3MB; fine for reels up to ~30s). A raw file over 10MB cannot be fetched from Drive: ask her
to send it in the chat (up to 30MB), or to share that one file by link, then fetch it from
`drive.usercontent.google.com/download?id=<id>&export=download&confirm=t`, and remind her to unshare it.

**Fixes in words.** "הכתוביות גדולות מדי" means change only that: `captions.size` in the style
(e.g. 88 to 72), re-render, nothing else. Common mappings:

| She says | Change |
|----------|--------|
| כתוביות גדולות / קטנות | `captions.size` -/+ 12 to 16 |
| כתוביות נמוכות / גבוהות | `captions.y` (0 top, 1 bottom) |
| יותר מילים בכל כתובית | `captions.words_per_chunk` |
| בלי צבע על המילה | `captions.highlight: null` |
| קצב איטי / מהיר | `cut.max_gap`, `cut.pad_after`, trim segments |
| בלי זומים | `pace.punch_zoom_every: 0` |
| מוזיקה חזקה | `music.volume` in edl |
| הלוגו מפריע | `brand.logo_corner` / `logo_width` / `--no-logo` |
| להוריד את המשפט על X | remove that segment from `keep` |

If the fix is a lasting preference (not about this reel only), save it into the style JSON and add
a line to `learned.md` ("2026-12-16: captions 72 not 88, she said too big"). Ask only if unsure.

## Remember everything for the next reel

After the reel is approved:
1. Append to `.claude/reel-editor/history.md`: date, account, topic, style, length, what she fixed.
2. Commit memory (brand, styles, learned, history; never the raw video) and push to the branch.

## Nightly run from Drive

A scheduled task edits whatever she drops into the Drive folder "עורך ריילים / 1 צילומים לעריכה" and
leaves the finished reel, storyboard and notes in "2 ריילים מוכנים". The playbook, folder IDs and rules
are in `.claude/reel-editor/nightly.md`; what was already edited is in `drive-processed.json`. When she
approves or fixes a nightly reel in chat, update its line in `history.md` and save lasting fixes as usual.

## Notes

- Captions are drawn with Pillow (right to left, correct Hebrew order, mixed English) and laid over
  the video as one transparent layer. Do not switch to ASS/libass: it scrambles Hebrew word order
  when one word is highlighted.
- Default Whisper model `ivrit-ai/whisper-large-v3-turbo-ct2` (best for Hebrew, ~1.6GB, first
  download ~30s). Downloads need `HF_HUB_DISABLE_XET=1` (the script sets it). `--model small` is
  faster and weaker.
- Frame and phone rotation are handled by ffmpeg; landscape footage is centre-cropped to 9:16.
  If the face is off-centre in landscape footage, say so before rendering.
