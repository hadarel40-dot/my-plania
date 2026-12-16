# my-plania

## שפה

כל ההודעות למשתמשת נכתבות בעברית: סיכומים, הסברים, שאלות ומה שהיא צריכה לעשות.

## Instagram skills (ig-*)

The voice profile lives in the repo at `.claude/instagram/voice.md`. The ig-* skills look for
`~/.claude/instagram/voice.md`, but in cloud sessions that file does not persist. At the start
of any ig-* task, copy `.claude/instagram/voice.md` to `~/.claude/instagram/voice.md` (or read
the repo copy directly). Write any voice updates back to the repo copy, and do the same for
`swipe.md` and other files the skills keep under `~/.claude/instagram/`.

All Instagram output is in Hebrew.

## Reel editor (reel-editor)

The skill `.claude/skills/reel-editor/` edits reels from raw footage (brand, style, cleanup,
storyboard, edit). Its memory lives in the repo under `.claude/reel-editor/` (brand, styles,
learned fixes, history): update it there and commit it after every reel. Raw footage and renders
go in `reels/` (git-ignored).
