# אל תזמיני אותו פנימה

- `book.html` is the single source of the novel. The PDF and the online reader are built from it.
- PDF: rendered from `book.html` with Playwright (A5, Frank Ruhl Libre and Suez One fonts in this folder).
- Online reader: `python3 build_reader.py` writes `reader/index.html` from `book.html` and `reader_template.html`.
  It is published as the artifact with slug `41e02bb1-b5bf-4de7-8ede-a3ea10165acf`
  (https://claude.ai/artifact/98opfpBjyA5415hnt2AEsG). Republish `reader/index.html` there with
  publish_files after each new chapter, so the reader keeps one link and her saved place.
- The reader stores the reading spot in localStorage under `dnihi-reader-v1`; keep that key and
  the `ch-N` chapter ids stable.
- The artifact is shared publicly: republish with shared_live "public" and artifact_title "אל תזמיני אותו פנימה".
