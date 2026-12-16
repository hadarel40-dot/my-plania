#!/usr/bin/env python3
"""reel.py - the engine behind the reel-editor skill.

Subcommands (run with -h for options):
  probe       duration / size / fps of a video
  transcribe  word-level Hebrew transcript (faster-whisper)
  analyze     break a reference reel into editing rules: shots, pace, frames
  clean       propose a cut list (EDL): drop silences, stutters and repeated takes
  storyboard  N frames from the EDL, each with the line under it, on one image
  render      edit the final 1080x1920 reel from EDL + style + brand
  frames      contact sheet of a finished video, to check it

All files are JSON so Claude can read and edit them between steps.
"""
import argparse
import difflib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
FONT_DIR = os.path.join(HERE, "fonts")
DEFAULT_FONT_FILE = os.path.join(FONT_DIR, "Assistant-ExtraBold.ttf")
DEFAULT_FONT_NAME = "Assistant ExtraBold"
W, H = 1080, 1920

DEFAULT_STYLE = {
    "name": "default",
    "cut": {"max_gap": 0.30, "pad_before": 0.08, "pad_after": 0.12, "min_segment": 0.35,
            "drop_retakes": True},
    "pace": {"avg_shot": 2.5, "punch_zoom_every": 2, "punch_zoom_scale": 1.12},
    "captions": {"on": True, "words_per_chunk": 3, "max_chars": 22, "size": 88,
                 "color": "#FFFFFF", "highlight": "#FFD23F", "outline": "#000000",
                 "outline_width": 6, "box": False, "box_color": "#000000", "y": 0.68,
                 "font": None},
    "hook_text": {"size": 96, "color": "#FFFFFF", "box_color": "#000000", "box": True, "y": 0.18},
    "color": {"contrast": 1.05, "saturation": 1.1, "brightness": 0.0, "warmth": 0.0},
    "audio": {"loudnorm": True, "music_volume": 0.12},
    "fps": 30,
}


# ---------------------------------------------------------------- helpers
def run(cmd, quiet=True):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-3000:])
        raise SystemExit(f"command failed: {' '.join(cmd[:6])} ...")
    return r


def load_json(path, default=None):
    if path and os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    if default is not None:
        return default
    raise SystemExit(f"missing file: {path}")


def save_json(obj, path):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)


def deep_merge(base, over):
    out = json.loads(json.dumps(base))
    for k, v in (over or {}).items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = deep_merge(out[k], v)
        else:
            out[k] = v
    return out


def probe(path):
    r = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", path])
    d = json.loads(r.stdout)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in d["streams"] if s["codec_type"] == "audio"), None)
    info = {"path": path, "duration": float(d["format"].get("duration", 0)), "has_audio": a is not None}
    if v:
        w, h = int(v["width"]), int(v["height"])
        rot = 0
        for sd in v.get("side_data_list", []) or []:
            if "rotation" in sd:
                rot = int(sd["rotation"])
        rot = int(v.get("tags", {}).get("rotate", rot))
        if abs(rot) % 180 == 90:
            w, h = h, w
        num, den = (v.get("avg_frame_rate") or "30/1").split("/")
        info.update({"width": w, "height": h, "fps": round(float(num) / float(den or 1), 3) if float(den or 1) else 30})
    return info


def norm_word(w):
    return re.sub(r"[^\w]", "", w.lower())


# ---------------------------------------------------------------- transcribe
def cmd_transcribe(a):
    os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
    from faster_whisper import WhisperModel
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    out = {"model": a.model, "files": {}}
    for path in a.files:
        info = probe(path)
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", "16000",
                              "-f", "f32le", "-"], capture_output=True).stdout
        import numpy as np
        audio = np.frombuffer(pcm, dtype=np.float32)
        segs, _ = model.transcribe(audio, language=a.lang, word_timestamps=True,
                                   vad_filter=False, beam_size=5,
                                   condition_on_previous_text=False)
        words, lines = [], []
        for s in segs:
            lines.append({"s": round(s.start, 2), "e": round(s.end, 2), "text": s.text.strip()})
            for w in s.words or []:
                txt = w.word.strip()
                if txt:
                    words.append({"w": txt, "s": round(w.start, 3), "e": round(w.end, 3),
                                  "p": round(w.probability, 2)})
        out["files"][path] = {"duration": info["duration"], "lines": lines, "words": words}
        print(f"{path}: {len(words)} words, {info['duration']:.1f}s", file=sys.stderr)
    save_json(out, a.out)
    print(a.out)


# ---------------------------------------------------------------- analyze
def cmd_analyze(a):
    os.makedirs(a.out, exist_ok=True)
    info = probe(a.file)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", a.file, "-vf",
                        f"select='gt(scene,{a.threshold})',showinfo", "-an", "-f", "null", "-"],
                       capture_output=True, text=True)
    cuts = [float(m) for m in re.findall(r"pts_time:([\d.]+)", r.stderr)]
    bounds = [0.0] + cuts + [info["duration"]]
    shots = [round(bounds[i + 1] - bounds[i], 2) for i in range(len(bounds) - 1) if bounds[i + 1] - bounds[i] > 0.05]
    # loudness + silence share (tells talking-head vs music-led)
    r2 = subprocess.run(["ffmpeg", "-hide_banner", "-i", a.file, "-af", "silencedetect=n=-35dB:d=0.3",
                         "-vn", "-f", "null", "-"], capture_output=True, text=True)
    sil = sum(float(x) for x in re.findall(r"silence_duration: ([\d.]+)", r2.stderr))
    # one frame per shot (max 16) + evenly spaced frames for caption reading
    mids = [(bounds[i] + bounds[i + 1]) / 2 for i in range(len(bounds) - 1)]
    if len(mids) > 16:
        step = len(mids) / 16
        mids = [mids[int(i * step)] for i in range(16)]
    sheet = contact_sheet(a.file, mids, os.path.join(a.out, "shots.jpg"), cols=4)
    even = [info["duration"] * (i + 0.5) / 12 for i in range(12)]
    sheet2 = contact_sheet(a.file, even, os.path.join(a.out, "timeline.jpg"), cols=4)
    # three full-size frames to read caption font/size/position exactly
    full = []
    for i, t in enumerate([info["duration"] * f for f in (0.08, 0.4, 0.75)]):
        p = os.path.join(a.out, f"full_{i + 1}.jpg")
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", a.file, "-frames:v", "1", "-q:v", "3", p])
        full.append(p)
    res = {
        "file": a.file, "duration": round(info["duration"], 2),
        "size": f"{info.get('width')}x{info.get('height')}", "fps": info.get("fps"),
        "shots": len(shots), "avg_shot": round(sum(shots) / len(shots), 2) if shots else None,
        "shortest_shot": min(shots) if shots else None, "longest_shot": max(shots) if shots else None,
        "cuts_at": [round(c, 2) for c in cuts], "shot_lengths": shots,
        "silence_share": round(sil / info["duration"], 2) if info["duration"] else None,
        "images": {"one_per_shot": sheet, "timeline": sheet2, "full_frames": full},
    }
    save_json(res, os.path.join(a.out, "analysis.json"))
    print(json.dumps({k: v for k, v in res.items() if k not in ("cuts_at", "shot_lengths")}, ensure_ascii=False, indent=2))


def contact_sheet(video, times, out, cols=4, labels=None, tile_w=270):
    from PIL import Image, ImageDraw
    tmp = tempfile.mkdtemp()
    tiles = []
    for i, t in enumerate(times):
        p = os.path.join(tmp, f"{i}.jpg")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, t):.3f}", "-i", video,
                        "-frames:v", "1", "-vf", f"scale={tile_w}:-2", p])
        if os.path.exists(p):
            tiles.append((Image.open(p).convert("RGB"), i, t))
    if not tiles:
        raise SystemExit("no frames extracted")
    th = max(t[0].height for t in tiles)
    cap_h = 0 if not labels else 120
    rows = math.ceil(len(tiles) / cols)
    sheet = Image.new("RGB", (cols * (tile_w + 10) + 10, rows * (th + cap_h + 40) + 10), "#111111")
    d = ImageDraw.Draw(sheet)
    font_small = pil_font(22)
    for k, (img, i, t) in enumerate(tiles):
        x = 10 + (k % cols) * (tile_w + 10)
        y = 10 + (k // cols) * (th + cap_h + 40)
        sheet.paste(img, (x, y + 30))
        d.text((x, y + 2), f"#{i + 1}  {t:.1f}s", fill="#FFD23F", font=font_small)
        if labels:
            draw_rtl(d, labels[i], x, y + 36 + th, tile_w, pil_font(24))
    sheet.save(out, quality=88)
    shutil.rmtree(tmp, ignore_errors=True)
    return out


def pil_font(size, path=None):
    from PIL import ImageFont
    return ImageFont.truetype(path or DEFAULT_FONT_FILE, size)


def draw_rtl(d, text, x, y, width, font, fill="#FFFFFF"):
    """Wrap and draw Hebrew text right-aligned inside [x, x+width] (Pillow+raqm does the bidi)."""
    words, lines, cur = text.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if d.textlength(test, font=font, direction="rtl") > width and cur:
            lines.append(cur); cur = w
        else:
            cur = test
    if cur:
        lines.append(cur)
    for n, ln in enumerate(lines[:4]):
        tw = d.textlength(ln, font=font, direction="rtl")
        d.text((x + width - tw, y + n * (font.size + 4)), ln, fill=fill, font=font, direction="rtl")


# ---------------------------------------------------------------- clean
def cmd_clean(a):
    style = deep_merge(DEFAULT_STYLE, load_json(a.style, {}) if a.style else {})
    c = style["cut"]
    tr = load_json(a.transcript) if a.transcript else {"files": {}}
    keep, removed = [], []
    for path in a.files:
        info = probe(path)
        words = tr["files"].get(path, {}).get("words")
        if not words:
            segs = silence_segments(path, info["duration"])
            for s, e in segs:
                keep.append({"src": path, "in": round(s, 3), "out": round(e, 3), "text": ""})
            continue
        # 1. group words into phrases split on pauses
        phrases, cur = [], [words[0]]
        for w in words[1:]:
            if w["s"] - cur[-1]["e"] > c["max_gap"]:
                phrases.append(cur); cur = [w]
            else:
                cur.append(w)
        phrases.append(cur)
        # 2. drop retakes: a phrase that the next phrase(s) restate -> keep the later take
        drop = set()
        if c.get("drop_retakes", True):
            texts = [" ".join(norm_word(w["w"]) for w in p) for p in phrases]
            for i in range(len(phrases)):
                for j in range(i + 1, min(i + 4, len(phrases))):
                    a_, b_ = texts[i], texts[j]
                    if not a_ or not b_:
                        continue
                    ratio = difflib.SequenceMatcher(None, a_, b_).ratio()
                    starts_same = a_.split()[:2] == b_.split()[:2] and len(a_.split()) >= 2
                    if ratio > 0.6 or (starts_same and len(b_) >= len(a_) * 0.7):
                        drop.add(i)
                        removed.append({"src": path, "in": phrases[i][0]["s"], "out": phrases[i][-1]["e"],
                                        "text": " ".join(w["w"] for w in phrases[i]),
                                        "why": f"retake of #{j} (similarity {ratio:.2f})"})
                        break
        # 3. within a phrase, drop stutters (same word twice in a row) and fillers
        fillers = set(a.fillers.split(",")) if a.fillers else {"אמ", "אממ", "אה", "אהה", "אממם", "ממ", "אהם"}
        for i, p in enumerate(phrases):
            if i in drop:
                continue
            kept = []
            for k, w in enumerate(p):
                nw = norm_word(w["w"])
                if nw in fillers:
                    removed.append({"src": path, "in": w["s"], "out": w["e"], "text": w["w"], "why": "filler"})
                    continue
                if k + 1 < len(p) and nw and nw == norm_word(p[k + 1]["w"]):
                    removed.append({"src": path, "in": w["s"], "out": w["e"], "text": w["w"], "why": "stutter"})
                    continue
                kept.append(w)
            if not kept:
                continue
            # split again where a removed word left a hole
            run_ = [kept[0]]
            for w in kept[1:]:
                if w["s"] - run_[-1]["e"] > 0.12:
                    keep.append(seg_from(path, run_, c, info)); run_ = [w]
                else:
                    run_.append(w)
            keep.append(seg_from(path, run_, c, info))
        # remove too-short segments
    keep = [k for k in keep if k["out"] - k["in"] >= c["min_segment"]]
    # fix overlaps caused by padding
    for i in range(1, len(keep)):
        if keep[i]["src"] == keep[i - 1]["src"] and keep[i]["in"] < keep[i - 1]["out"]:
            mid = (keep[i]["in"] + keep[i - 1]["out"]) / 2
            keep[i - 1]["out"] = keep[i]["in"] = round(mid, 3)
    for i, k in enumerate(keep):
        k["id"] = i + 1
    total_in = sum(probe(p)["duration"] for p in a.files)
    total_out = sum(k["out"] - k["in"] for k in keep)
    edl = {"files": a.files, "transcript": a.transcript, "keep": keep, "removed": removed,
           "texts": [], "music": None,
           "stats": {"raw_seconds": round(total_in, 1), "edited_seconds": round(total_out, 1),
                     "segments": len(keep)}}
    save_json(edl, a.out)
    print(f"{a.out}: {len(keep)} segments, {total_in:.1f}s -> {total_out:.1f}s, removed {len(removed)} bits")
    for k in keep:
        print(f"  [{k['id']:>2}] {k['in']:7.2f}-{k['out']:7.2f}  {k['text']}")


def seg_from(path, ws, c, info):
    return {"src": path, "in": round(max(0, ws[0]["s"] - c["pad_before"]), 3),
            "out": round(min(info["duration"], ws[-1]["e"] + c["pad_after"]), 3),
            "text": " ".join(w["w"] for w in ws)}


def silence_segments(path, dur, noise="-35dB", d=0.4):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", f"silencedetect=n={noise}:d={d}",
                        "-vn", "-f", "null", "-"], capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    segs, t = [], 0.0
    for s, e in zip(starts, ends + [dur] * (len(starts) - len(ends))):
        if s - t > 0.3:
            segs.append((max(0, t - 0.05), s + 0.1))
        t = e
    if dur - t > 0.3:
        segs.append((max(0, t - 0.05), dur))
    return segs or [(0, dur)]


# ---------------------------------------------------------------- timeline mapping
def timeline(edl):
    """Map each keep segment to output time and collect the words that land in it."""
    tr = load_json(edl["transcript"]) if edl.get("transcript") and os.path.exists(edl["transcript"]) else {"files": {}}
    out, t = [], 0.0
    for k in edl["keep"]:
        dur = k["out"] - k["in"]
        words = []
        for w in tr["files"].get(k["src"], {}).get("words", []):
            if w["s"] >= k["in"] - 0.05 and w["e"] <= k["out"] + 0.05:
                words.append({"w": w["w"], "s": t + max(0, w["s"] - k["in"]), "e": t + min(dur, w["e"] - k["in"]),
                              "seg": k.get("id")})
        if k.get("caption") is not None:  # manual caption override for this segment
            words = [{**w, "seg": k.get("id")} for w in spread_words(k["caption"], t, t + dur)]
        out.append({**k, "t0": t, "t1": t + dur, "words": words})
        t += dur
    return out, t


def spread_words(text, t0, t1):
    ws = text.split()
    if not ws:
        return []
    step = (t1 - t0) / len(ws)
    return [{"w": w, "s": t0 + i * step, "e": t0 + (i + 1) * step} for i, w in enumerate(ws)]


def chunk_words(words, n, max_chars):
    chunks, cur = [], []
    for w in words:
        if cur and (len(cur) >= n or len(" ".join(x["w"] for x in cur + [w])) > max_chars
                    or w["s"] - cur[-1]["e"] > 0.6 or w.get("seg") != cur[-1].get("seg") or re.search(r"[.?!,]$", cur[-1]["w"])):
            chunks.append(cur); cur = []
        cur.append(w)
    if cur:
        chunks.append(cur)
    return chunks


# ---------------------------------------------------------------- storyboard
def cmd_storyboard(a):
    edl = load_json(a.edl)
    style = deep_merge(DEFAULT_STYLE, load_json(a.style, {}) if a.style else {})
    segs, total = timeline(edl)
    n = a.frames
    times = [total * (i + 0.5) / n for i in range(n)]
    tmp = tempfile.mkdtemp()
    from PIL import Image, ImageDraw
    tiles, labels = [], []
    for i, t in enumerate(times):
        seg = next(s for s in segs if s["t0"] <= t <= s["t1"] + 1e-6)
        src_t = seg["in"] + (t - seg["t0"])
        p = os.path.join(tmp, f"{i}.jpg")
        vf = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},scale=300:-2"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{src_t:.3f}", "-i", seg["src"],
                        "-frames:v", "1", "-vf", vf, p])
        line = seg.get("text") or ""
        hook = next((x["text"] for x in edl.get("texts", []) if x["start"] <= t <= x["end"]), None)
        labels.append((line, hook, t, seg["id"]))
        tiles.append(Image.open(p).convert("RGB"))
    tw, th = tiles[0].size
    cols = 4
    rows = math.ceil(n / cols)
    cap = 170
    sheet = Image.new("RGB", (cols * (tw + 16) + 16, rows * (th + cap + 50) + 16), "#141414")
    d = ImageDraw.Draw(sheet)
    for i, img in enumerate(tiles):
        x = 16 + (i % cols) * (tw + 16)
        y = 16 + (i // cols) * (th + cap + 50)
        line, hook, t, sid = labels[i]
        d.text((x, y), f"{i + 1}   {t:.1f}s   seg {sid}", fill="#FFD23F", font=pil_font(26))
        sheet.paste(img, (x, y + 40))
        if hook:
            draw_rtl(d, "טקסט: " + hook, x, y + 46 + th, tw, pil_font(24), fill="#7FD8FF")
            draw_rtl(d, line, x, y + 80 + th, tw, pil_font(24))
        else:
            draw_rtl(d, line, x, y + 46 + th, tw, pil_font(24))
    sheet.save(a.out, quality=90)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"{a.out}  ({n} frames, reel length {total:.1f}s)")


# ---------------------------------------------------------------- render
HEB = re.compile(r"[\u0590-\u05FF]")


def hex_rgba(h, a=255):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def rtl_units(words):
    """Group consecutive non-Hebrew words (e.g. 'Claude Code') so they keep their own order."""
    units, split = [], []
    for w in words:  # trailing punctuation of an English word belongs to the RTL flow
        m = re.match(r"^(.*[A-Za-z0-9])([.,!?:;]+)$", w["w"])
        if m and not HEB.search(w["w"]):
            split += [{**w, "w": m.group(1)}, {**w, "w": m.group(2), "punct": True}]
        else:
            split.append(w)
    for w in split:
        if w.get("punct"):
            units.append({"text": w["w"], "idx": [w["i"]], "latin": False, "glue": True})
            continue
        latin = not HEB.search(w["w"]) and re.search(r"[A-Za-z]", w["w"])
        if latin and units and units[-1]["latin"]:
            units[-1]["idx"].append(w["i"]); units[-1]["text"] += " " + w["w"]
        else:
            units.append({"text": w["w"], "idx": [w["i"]], "latin": bool(latin)})
    return units


def draw_line_rtl(d, words, font, cx, cy, colors, stroke, stroke_fill, box=None, pad=22):
    """Lay out one line right-to-left, centred on (cx, cy). colors[i] per word."""
    space = d.textlength(" ", font=font)
    units = rtl_units(words)
    widths = [d.textlength(u["text"], font=font, direction="ltr" if u["latin"] else "rtl") for u in units]
    total = sum(widths) + space * (len(units) - 1 - sum(1 for u in units if u.get("glue")))
    asc, desc = font.getmetrics()
    top = cy - (asc + desc) / 2
    if box:
        d.rounded_rectangle([cx - total / 2 - pad, top - pad * 0.6, cx + total / 2 + pad, top + asc + desc + pad * 0.4],
                            radius=pad, fill=box)
    x = cx + total / 2
    for u, wdt in zip(units, widths):
        if u.get("glue"):
            x += space
        x -= wdt
        d.text((x, top), u["text"], font=font, fill=colors[u["idx"][0]],
               direction="ltr" if u["latin"] else "rtl", stroke_width=stroke, stroke_fill=stroke_fill)
        x -= space
    return total


def wrap_words(d, words, font, max_w):
    """Greedy wrap, then narrow the width as far as the line count allows (no lonely last word)."""
    lines = _greedy(d, words, font, max_w)
    lo, hi = max_w * 0.4, max_w
    for _ in range(12):
        mid = (lo + hi) / 2
        if len(_greedy(d, words, font, mid)) == len(lines):
            hi = mid
        else:
            lo = mid
    return _greedy(d, words, font, hi)


def _greedy(d, words, font, max_w):
    lines, cur = [], []
    for w in words:
        test = cur + [w]
        if cur and d.textlength(" ".join(x["w"] for x in test), font=font) > max_w:
            lines.append(cur); cur = [w]
        else:
            cur = test
    if cur:
        lines.append(cur)
    return lines


def render_state(state, style, brand, path, size):
    from PIL import Image, ImageDraw
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cs, hs = style["captions"], style["hook_text"]
    font_file = brand.get("font_file") if brand.get("font_file") and os.path.exists(brand["font_file"]) else DEFAULT_FONT_FILE
    cap_font_file = cs.get("font") if cs.get("font") and os.path.exists(cs["font"]) else font_file
    for hook in state["hooks"]:
        f = pil_font(hs["size"], font_file)
        lines, i = [], 0
        for para in hook["text"].split("\n"):  # "\n" in the text forces a line break
            ws = []
            for w in para.split():
                ws.append({"w": w, "i": i}); i += 1
            if ws:
                lines += wrap_words(d, ws, f, W * 0.82)
        y0 = H * hook.get("y", hs["y"]) - (len(lines) - 1) * f.size * 0.62
        for n, ln in enumerate(lines):
            draw_line_rtl(d, ln, f, W / 2, y0 + n * f.size * 1.25, {w["i"]: hex_rgba(hs["color"]) for w in ln},
                          0 if hs.get("box") else 6, hex_rgba("#000000"),
                          box=hex_rgba(hs["box_color"], 235) if hs.get("box") else None)
    ch = state["caption"]
    if ch:
        f = pil_font(cs["size"], cap_font_file)
        ws = [{"w": w["w"], "i": i} for i, w in enumerate(ch["words"])]
        colors = {i: hex_rgba(cs["color"]) for i in range(len(ws))}
        if ch.get("active") is not None and cs.get("highlight"):
            colors[ch["active"]] = hex_rgba(cs["highlight"])
        lines = wrap_words(d, ws, f, W * 0.84)
        y0 = H * cs["y"] - (len(lines) - 1) * f.size * 0.6
        for n, ln in enumerate(lines):
            draw_line_rtl(d, ln, f, W / 2, y0 + n * f.size * 1.2, colors,
                          0 if cs.get("box") else cs["outline_width"], hex_rgba(cs["outline"]),
                          box=hex_rgba(cs["box_color"], 220) if cs.get("box") else None)
    img.save(path)


def build_text_track(segs, edl, style, brand, work):
    """Captions + on-screen texts as a transparent PNG sequence (concat list). Returns list path or None."""
    cs = style["captions"]
    events = []  # (start, end, kind, payload)
    if cs.get("on", True):
        words = [w for s in segs for w in s["words"]]
        chunks = chunk_words(words, cs["words_per_chunk"], cs["max_chars"])
        for ci, ch in enumerate(chunks):
            start, end = ch[0]["s"], ch[-1]["e"]
            nxt = chunks[ci + 1][0]["s"] if ci + 1 < len(chunks) else end + 0.3
            if nxt - end < 0.35:
                end = nxt
            for wi, w in enumerate(ch):
                ws = start if wi == 0 else w["s"]
                we = ch[wi + 1]["s"] if wi + 1 < len(ch) else end
                events.append((ws, we, "cap", {"words": ch, "active": wi if len(ch) > 1 else None, "id": ci}))
    for hi, x in enumerate(edl.get("texts", [])):
        events.append((x["start"], x["end"], "hook", {**x, "id": hi}))
    if not events:
        return None
    total = segs[-1]["t1"]
    pts = sorted({0.0, total, *[min(total, max(0, e[0])) for e in events], *[min(total, max(0, e[1])) for e in events]})
    entries, cache = [], {}
    for a_, b_ in zip(pts, pts[1:]):
        if b_ - a_ < 1e-3:
            continue
        mid = (a_ + b_) / 2
        cap = next((e[3] for e in events if e[2] == "cap" and e[0] <= mid < e[1]), None)
        hooks = [e[3] for e in events if e[2] == "hook" and e[0] <= mid < e[1]]
        key = (cap and (cap["id"], cap["active"]), tuple(h["id"] for h in hooks))
        if key not in cache:
            p = os.path.join(work, f"txt_{len(cache):04d}.png")
            render_state({"caption": cap, "hooks": hooks}, style, brand, p, (W, H))
            cache[key] = p
        entries.append((cache[key], b_ - a_))
    lst = os.path.join(work, "text.txt")
    with open(lst, "w") as f:
        for p, dur in entries:
            f.write(f"file '{p}'\nduration {dur:.4f}\n")
        f.write(f"file '{entries[-1][0]}'\n")
    return lst


def resolve_style(style_path, brand):
    """Defaults < brand colours < style file."""
    user = load_json(style_path, {}) if style_path else {}
    style = deep_merge(DEFAULT_STYLE, user)
    colors = brand.get("colors") or {}
    if colors.get("primary"):
        if "highlight" not in user.get("captions", {}):
            style["captions"]["highlight"] = colors["primary"]
        if "box_color" not in user.get("hook_text", {}):
            style["hook_text"]["box_color"] = colors["primary"]
    if colors.get("text") and "color" not in user.get("hook_text", {}):
        style["hook_text"]["color"] = colors["text"]
    return style


def cmd_render(a):
    edl = load_json(a.edl)
    brand = load_json(a.brand, {}) if a.brand else {}
    style = resolve_style(a.style, brand)
    segs, total = timeline(edl)
    fps = style.get("fps", 30)
    scale = 0.5 if a.preview else 1.0
    ow, oh = int(W * scale) // 2 * 2, int(H * scale) // 2 * 2
    work = tempfile.mkdtemp()
    text_list = build_text_track(segs, edl, style, brand, work)
    pace, col = style["pace"], style["color"]

    inputs, fc, vl, al = [], [], [], []
    for i, s in enumerate(segs):
        dur = s["t1"] - s["t0"]
        inputs += ["-ss", f"{s['in']:.3f}", "-t", f"{dur:.3f}", "-i", s["src"]]
        z = s.get("zoom")
        if z is None:
            every = pace.get("punch_zoom_every") or 0
            z = pace.get("punch_zoom_scale", 1.0) if every and (i % every == every - 1) else 1.0
        zw, zh = int(W * z) // 2 * 2, int(H * z) // 2 * 2
        fc.append(f"[{i}:v]scale={zw}:{zh}:force_original_aspect_ratio=increase,crop={W}:{H},"
                  f"setsar=1,fps={fps},settb=AVTB,setpts=PTS-STARTPTS[v{i}]")
        if probe(s["src"])["has_audio"] and not (edl.get("mute_source") or s.get("mute")):
            fd = min(0.02, dur / 4)
            fc.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS,"
                      f"afade=t=in:d={fd},afade=t=out:st={max(0, dur - fd):.3f}:d={fd}[a{i}]")
        else:
            fc.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{dur:.3f}[a{i}]")
        vl.append(f"[v{i}][a{i}]")
    n = len(segs)
    fc.append(f"{''.join(vl)}concat=n={n}:v=1:a=1[vc][ac]")
    warm = col.get("warmth", 0)
    grade = f"eq=contrast={col['contrast']}:saturation={col['saturation']}:brightness={col['brightness']}"
    if warm:
        grade += f",colorbalance=rm={warm * 0.1:.3f}:bm={-warm * 0.1:.3f}"
    fc.append(f"[vc]{grade}[vs]")
    last_v = "vs"
    extra = n
    if text_list:
        inputs += ["-f", "concat", "-safe", "0", "-i", text_list]
        fc.append(f"[{extra}:v]format=rgba,setpts=PTS-STARTPTS[tx]")
        fc.append(f"[{last_v}][tx]overlay=0:0:eof_action=pass:format=auto[vt]")
        last_v, extra = "vt", extra + 1
    logo = brand.get("logo")
    if logo and os.path.exists(logo) and not a.no_logo:
        lw = int(W * brand.get("logo_width", 0.16))
        op = brand.get("logo_opacity", 0.9)
        m = 48
        pos = {"top-left": f"{m}:{m + 40}", "top-right": f"W-w-{m}:{m + 40}",
               "bottom-left": f"{m}:H-h-{m + 220}", "bottom-right": f"W-w-{m}:H-h-{m + 220}"}[brand.get("logo_corner", "top-left")]
        inputs += ["-i", logo]
        fc.append(f"[{extra}:v]scale={lw}:-1,format=rgba,colorchannelmixer=aa={op}[lg]")
        fc.append(f"[{last_v}][lg]overlay={pos}[vl]")
        last_v, extra = "vl", extra + 1
    fc.append(f"[{last_v}]scale={ow}:{oh},format=yuv420p[vout]")
    last_a = "ac"
    music = a.music or (edl.get("music") or {}).get("file")
    if music and os.path.exists(music):
        mv = (edl.get("music") or {}).get("volume", style["audio"]["music_volume"])
        inputs += ["-stream_loop", "-1", "-i", music]
        fc.append(f"[{extra}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{total:.3f},"
                  f"volume={mv},afade=t=out:st={max(0, total - 1.5):.3f}:d=1.5[mu]")
        fc.append("[ac]asplit[ac1][ac2]")
        fc.append("[mu][ac2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[mud]")
        fc.append("[ac1][mud]amix=inputs=2:duration=first:normalize=0[am]")
        last_a, extra = "am", extra + 1
    if style["audio"].get("loudnorm", True):
        fc.append(f"[{last_a}]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]")
    else:
        fc.append(f"[{last_a}]anull[aout]")
    script = os.path.join(work, "graph.txt")
    with open(script, "w") as f:
        f.write(";\n".join(fc))
    cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex_script", script,
           "-map", "[vout]", "-map", "[aout]", "-r", str(fps),
           "-c:v", "libx264", "-preset", "veryfast" if a.preview else "medium",
           "-crf", "26" if a.preview else "18", "-profile:v", "high", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-t", f"{total:.3f}", a.out]
    run(cmd)
    if a.keep_work:
        print("work dir:", work)
    else:
        shutil.rmtree(work, ignore_errors=True)
    print(f"{a.out}  {total:.1f}s  {ow}x{oh}  {n} segments")


def cmd_frames(a):
    info = probe(a.file)
    times = [info["duration"] * (i + 0.5) / a.n for i in range(a.n)]
    print(contact_sheet(a.file, times, a.out, cols=4))


def cmd_shrink(a):
    """Two-pass re-encode to fit a size limit (the Drive connector uploads only ~7MB)."""
    dur = probe(a.file)["duration"]
    vb = int(a.mb * 8 * 1024 * 1024 / dur - 160000)
    if vb < 600000:
        raise SystemExit(f"{dur:.0f}s cannot fit in {a.mb}MB at a watchable quality")
    work = tempfile.mkdtemp()
    log = os.path.join(work, "pass")
    run(["ffmpeg", "-v", "error", "-y", "-i", a.file, "-c:v", "libx264", "-b:v", str(vb), "-pass", "1",
         "-passlogfile", log, "-preset", "medium", "-an", "-f", "mp4", os.devnull])
    run(["ffmpeg", "-v", "error", "-y", "-i", a.file, "-c:v", "libx264", "-b:v", str(vb), "-pass", "2",
         "-passlogfile", log, "-preset", "medium", "-profile:v", "high", "-pix_fmt", "yuv420p",
         "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", a.out])
    shutil.rmtree(work, ignore_errors=True)
    print(f"{a.out}  {os.path.getsize(a.out) / 1048576:.1f}MB")


def cmd_probe(a):
    for f in a.files:
        print(json.dumps(probe(f), ensure_ascii=False))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = p.add_subparsers(dest="cmd", required=True)

    x = sp.add_parser("probe"); x.add_argument("files", nargs="+"); x.set_defaults(fn=cmd_probe)

    x = sp.add_parser("transcribe")
    x.add_argument("files", nargs="+")
    x.add_argument("-o", "--out", default="transcript.json")
    x.add_argument("--model", default="ivrit-ai/whisper-large-v3-turbo-ct2",
                   help="faster-whisper model. 'small' is faster but weaker in Hebrew")
    x.add_argument("--lang", default="he")
    x.set_defaults(fn=cmd_transcribe)

    x = sp.add_parser("analyze"); x.add_argument("file"); x.add_argument("-o", "--out", default="style-analysis")
    x.add_argument("--threshold", type=float, default=0.3); x.set_defaults(fn=cmd_analyze)

    x = sp.add_parser("clean"); x.add_argument("files", nargs="+")
    x.add_argument("-t", "--transcript"); x.add_argument("-s", "--style")
    x.add_argument("--fillers", help="comma separated filler words to drop")
    x.add_argument("-o", "--out", default="edl.json"); x.set_defaults(fn=cmd_clean)

    x = sp.add_parser("storyboard"); x.add_argument("edl"); x.add_argument("-s", "--style")
    x.add_argument("-n", "--frames", type=int, default=8); x.add_argument("-o", "--out", default="storyboard.jpg")
    x.set_defaults(fn=cmd_storyboard)

    x = sp.add_parser("render"); x.add_argument("edl"); x.add_argument("-s", "--style"); x.add_argument("-b", "--brand")
    x.add_argument("--music"); x.add_argument("--preview", action="store_true", help="540x960, fast")
    x.add_argument("--no-logo", action="store_true"); x.add_argument("--keep-work", action="store_true")
    x.add_argument("-o", "--out", default="reel.mp4"); x.set_defaults(fn=cmd_render)

    x = sp.add_parser("shrink"); x.add_argument("file"); x.add_argument("--mb", type=float, default=6.3)
    x.add_argument("-o", "--out", default="reel_drive.mp4"); x.set_defaults(fn=cmd_shrink)

    x = sp.add_parser("frames"); x.add_argument("file"); x.add_argument("-n", type=int, default=12)
    x.add_argument("-o", "--out", default="frames.jpg"); x.set_defaults(fn=cmd_frames)

    a = p.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
