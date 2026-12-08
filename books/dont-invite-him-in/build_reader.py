#!/usr/bin/env python3
"""Build the online reader (reader/index.html) from book.html.

book.html is the single source: the PDF is printed from it, and this script
turns its chapter sections into a web reader that remembers the reading spot.
"""
import re, pathlib, html

ROOT = pathlib.Path(__file__).resolve().parent
src = (ROOT / "book.html").read_text(encoding="utf-8")
sections = re.findall(r'<section class="chapter( next)?">(.*?)</section>', src, re.S)

chapters, toc = [], []
n = 0
for is_next, body in sections:
    num = re.search(r'<div class="num">(.*?)</div>', body).group(1)
    title = re.search(r'<h2>(.*?)</h2>', body).group(1)
    cid = "coming" if is_next else f"ch-{n}"
    if not is_next:
        n += 1
    body = body.replace('<p class="first">', '<p class="first">')
    chapters.append(f'<section class="chap{" next" if is_next else ""}" id="{cid}" data-title="{html.escape(num + " · " + title)}">{body}</section>')
    toc.append((cid, num, title, bool(is_next)))

toc_html = "".join(
    f'<li><a href="#{cid}" data-c="{cid}"><span class="tn">{num}</span><span class="tt">{title}</span>'
    f'<span class="badge new" hidden>חדש</span><span class="badge here" hidden>את כאן</span></a></li>'
    for cid, num, title, _ in toc
)
count = sum(1 for t in toc if not t[3]) - 1  # without prologue
last = [t for t in toc if not t[3]][-1]

tpl = (ROOT / "reader_template.html").read_text(encoding="utf-8")
out = (tpl.replace("{{CHAPTERS}}", "\n".join(chapters))
          .replace("{{TOC}}", toc_html)
          .replace("{{COUNT}}", str(count))
          .replace("{{LAST}}", f"{last[1]}: {last[2]}"))
(ROOT / "reader").mkdir(exist_ok=True)
(ROOT / "reader" / "index.html").write_text(out, encoding="utf-8")
print("chapters:", len(toc), "->", ROOT / "reader" / "index.html")
