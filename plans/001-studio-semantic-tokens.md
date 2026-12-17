# 001 · Semantic colour tokens for the studio (design-system source)

**Blocking status:** `TOUCHES-DS` (file: `video-editor/app/globals.css`, `@theme` block; component: `video-editor/components/studio/ui.tsx`). No `REQUIRES-APPROVAL`: no colour changes value, only where it is defined.

## Problem
- Rule B-1 / DS (red). The studio palette exists only as raw hex. `#5E1D1D` appears 193 times across 35 files; `#6A6158` 118 times; `#E3D9CC` 115 times.
- `video-editor/components/studio/ui.tsx:10` exports a palette object that nothing uses (0 references to `C.`):
  ```ts
  export const C = { page: "#E4D8CC", sheet: "#F0E8DF", card: "#FAF6F1", ink: "#5E1D1D", muted: "#6A6158", line: "#E3D9CC", butter: "#EFD9DD", green: "#3E6B4F", bad: "#A3402F" };
  ```
- The primitives in the same file hardcode the hex values directly, e.g. `ui.tsx:66`:
  `"border-[#5E1D1D] bg-[#5E1D1D] text-[#FAF6F1] ... hover:bg-[#4A1517]"`

## Target
Add these tokens at the end of the `@theme { … }` block in `video-editor/app/globals.css` (before the closing `}` after `--radius-xl`). Tailwind v4 turns each `--color-X` into `bg-X`, `text-X` and `border-X` utilities.

```css
  /* סטודיו: צבעים סמנטיים. המקור היחיד לפלטה של הסטודיו */
  --color-wine: #5E1D1D;
  --color-wine-deep: #4A1517;
  --color-ink: #2A2622;
  --color-ink-soft: #4E4540;
  --color-muted: #6A6158;
  --color-faint: #9A8C85;
  --color-line: #E3D9CC;
  --color-line-strong: #DDD4C6;
  --color-page: #E4D8CC;
  --color-sheet: #F0E8DF;
  --color-card: #FAF6F1;
  --color-paper: #FFFDFB;
  --color-tint: #F2ECE4;
  --color-blush: #EFD9DD;
  --color-blush-line: #E3C3CA;
  --color-blush-hover: #E8C9CF;
  --color-rose: #B5848E;
  --color-ok: #3E6B4F;
  --color-ok-deep: #335A42;
  --color-ok-ink: #2C4F39;
  --color-ok-tint: #DCE8DF;
  --color-bad: #A3402F;
  --color-bad-ink: #8A3324;
  --color-bad-tint: #F3DCD5;
  --color-gold: #B9A16A;
```

Then in `video-editor/components/studio/ui.tsx` replace every arbitrary hex class with the token utility, using exactly this map (also for `/NN` opacity suffixes, e.g. `border-[#5E1D1D]/50` → `border-wine/50`):

| from | to |
|---|---|
| `[#5E1D1D]` | `wine` |
| `[#4A1517]` | `wine-deep` |
| `[#2A2622]` | `ink` |
| `[#4E4540]` | `ink-soft` |
| `[#6A6158]` | `muted` |
| `[#E3D9CC]` | `line` |
| `[#DDD4C6]` | `line-strong` |
| `[#F0E8DF]` | `sheet` |
| `[#FAF6F1]` | `card` |
| `[#F2ECE4]` | `tint` |
| `[#EFD9DD]` | `blush` |
| `[#E3C3CA]` | `blush-line` |
| `[#E8C9CF]` | `blush-hover` |
| `[#3E6B4F]` | `ok` |
| `[#335A42]` | `ok-deep` |
| `[#2C4F39]` | `ok-ink` |
| `[#DCE8DF]` | `ok-tint` |
| `[#A3402F]` | `bad` |
| `[#8A3324]` | `bad-ink` |
| `[#F3DCD5]` | `bad-tint` |
| `[#B9A16A]` | `gold` |

Example, `ui.tsx:66` before → after:
```
"border-[#5E1D1D] bg-[#5E1D1D] text-[#FAF6F1] shadow-[0_6px_16px_-10px_rgba(94,29,29,0.9)] hover:bg-[#4A1517]"
"border-wine bg-wine text-card shadow-[0_6px_16px_-10px_rgba(94,29,29,0.9)] hover:bg-wine-deep"
```

Replace the unused `C` object (line 10) with a comment pointing to the tokens:
```ts
/** הצבעים של הסטודיו מוגדרים כטוקנים ב-app/globals.css (bg-wine, text-muted, border-line וכו'). */
```
Before deleting `C`, run `grep -rn "\bC\.\|{ C\b\|, C }" video-editor --include=*.tsx --include=*.ts`. If anything imports `C`, keep the object and stop: report back.

In `globals.css`, also replace the three raw `#5E1D1D` uses in the `.studio` rules (`.s-accent`, `h1, h2`, the nav border-top) with `var(--color-wine)`.

## Repo conventions
The editor already consumes colours from `@theme` (`globals.css:9-49`) via utilities such as `text-zinc-500` (`components/editor/ui.tsx:9`). Follow that: tokens in `@theme`, utilities in components. Comments in Hebrew, matching the file.

## Steps
1. Add the token block to `@theme` in `video-editor/app/globals.css` exactly as above.
2. Replace the three `#5E1D1D` literals in the `.studio` rules of `globals.css` with `var(--color-wine)`.
3. In `video-editor/components/studio/ui.tsx`, apply the map to every class string. Leave `rgba(...)` inside `shadow-[…]` unchanged.
4. Replace the `C` export as described (after the grep check).
5. `cd video-editor && npx tsc --noEmit && npm run build`.

## Scope bounds
- Only `app/globals.css` and `components/studio/ui.tsx`. The other 34 files are plan 002.
- Do not change any colour value. Do not touch the `zinc`/`violet` remaps (plan 003).

## Verification
- `grep -n '#[0-9A-Fa-f]\{6\}' video-editor/components/studio/ui.tsx` shows only hex inside `shadow-[…rgba]` (none expected) and no `[#` class.
- Render `/studio` before and after (Playwright screenshot at 390×844 and 1280×800): Btn (all five variants), Panel with `tone="butter"`, Tag (all tones), Note, Meter, StatTile must be pixel-identical. Any diff is a mapping mistake.
- Callers: every component that imports from `@/components/studio/ui` keeps compiling (`tsc`).
