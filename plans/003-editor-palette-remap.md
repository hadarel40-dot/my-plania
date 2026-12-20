# 003 · The editor's palette names lie (zinc is inverted, "violet" is ink)

**Blocking status:** `REQUIRES-APPROVAL` + `TOUCHES-DS` (`video-editor/app/globals.css` lines 9-49).

## Decision needed before Step 1
The editor was built dark and re-skinned light by redefining Tailwind's own palette in `@theme`:
```css
--color-zinc-100: #1f1b16;   /* "100" is now the darkest ink */
--color-zinc-950: #ece7de;   /* "950" is now the page background */
--color-violet-500: #1f1b16; /* "violet" is now near-black ink */
--color-blue-500: #c9a227;   /* "blue" is now gold */
```
It works on screen, but every class reads as the opposite of what it does, which has already produced real bugs (plan 004: `text-white` on a "violet" chip is white on cream; plan 005: a gradient heading from `violet-200` to the *un-remapped* `fuchsia-200`). It also needs a CSS hack (`globals.css`, `[class~="from-violet-600"] { color: #fbf8f2 }`) to fix text on dark gradients.

- **Route A — keep the remap, document it.** Add a comment table in `globals.css` mapping each remapped name to its real role, and add a lint/grep check in CI that forbids `text-white` and `fuchsia-200/300` in `components/editor`. Cost: ~1 hour. Tradeoff: the names keep lying; every new screen risks the same bugs.
- **Route B — migrate the editor to the semantic tokens from plan 001** (`ink`, `muted`, `line`, `card`, `wine`…) and delete the `zinc`/`violet`/`fuchsia`/`blue`/`sky` overrides. 712 palette classes in ~60 files. Cost: several days, must go file-by-file with screenshot comparison. Tradeoff: one design language for studio and editor; the editor would also take the studio's wine accent instead of today's black/gold, which is a visible design change.

Owner chooses A or B (or "B later, A now"). Do not start without that choice.

## Repo conventions
Plan 001 defines the semantic tokens. Comments in Hebrew.

## Steps (Route A)
1. Above the `--color-zinc-50` line add a Hebrew comment table: zinc-50…300 = ink (dark→soft), zinc-400…600 = muted text, zinc-700…800 = lines, zinc-900 = card, zinc-950 = page; violet-500/600 = ink buttons; violet-100/200/800/900/950 = butter backgrounds; blue-400…600 = gold.
2. Add `video-editor/scripts/check-palette.sh`: `grep -rnE 'text-white|(from|to|via)-fuchsia-(100|200|300)' components/editor app/login app/invite && exit 1 || exit 0`, and call it from the `lint` script in `package.json`.

## Steps (Route B)
Write a separate plan per area (timeline, inspectors, smart-tab, projects, login) after approval; do not execute from this plan.

## Scope bounds
No colour values change under Route A.

## Verification
Route A: `npm run lint` passes on the current tree after plan 004 is merged and fails if `text-white` is re-added to `components/editor/clip-controls.tsx`.
