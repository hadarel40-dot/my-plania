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

## Content bank on hadarelifergan.com

Finished reels and carousels go into the "תוכן" tab of the site's admin area
(Base44 app "Plania's", entity `ContentPost`) and are published to Instagram from there.
To add or schedule one, follow `.claude/skills/ig-schedule/SKILL.md`.
