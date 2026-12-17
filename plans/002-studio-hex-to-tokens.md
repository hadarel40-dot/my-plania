# 002 · Replace raw studio hex in instances with the tokens from 001

**Blocking status:** none. Depends on plan 001 (must be executed and merged first).

## Problem
Rule B-1 / B-3 (red/orange). After 001 the tokens exist, but ~900 arbitrary hex classes remain in `video-editor/components/studio/*.tsx` and `video-editor/app/studio/**/*.tsx`. Example, `app/studio/board/page.tsx:124`:
```
border-l border-[#E3D9CC] bg-[#F0E8DF]
```

## Target
Use the same map as plan 001 (table "from → to"), plus:

| from | to |
|---|---|
| `[#9A8C85]` | `faint` |
| `[#FFFDFB]` | `paper` |
| `[#E4D8CC]` | `page` |
| `[#B5848E]` | `rose` |

`border-l border-[#E3D9CC] bg-[#F0E8DF]` → `border-l border-line bg-sheet`.

Hex values not in either table (e.g. `#F6E7A6`, `#F7E4E7`, `#F7C9D6`, `#FFFFFF`, `#D9CFC4`): leave as is and list them, with file:line, in the PR description. Do not invent tokens for them.

## Repo conventions
`components/studio/ui.tsx` after plan 001 is the reference: `bg-card`, `text-muted`, `border-line`.

## Steps
1. For each row of both tables, replace `-[#HEX]` with `-token` in class strings only (case-insensitive hex), in `video-editor/components/studio/` and `video-editor/app/studio/`. Keep any `/NN` opacity suffix.
2. Do not replace hex inside `style={{ … }}`, `rgba()`, SVG `fill`/`stroke` attributes, canvas code or `lib/` files: those are not Tailwind classes.
3. `cd video-editor && npx tsc --noEmit && npm run build`.

## Scope bounds
- Not `components/editor/`, not `lib/studio/carousel-render.ts` (canvas drawing, needs real hex), not `sites/`.

## Verification
- `grep -rnoE '\[#(5E1D1D|6A6158|E3D9CC|FAF6F1|2A2622)\]' video-editor/components/studio video-editor/app/studio` → no output.
- Screenshots of `/studio`, `/studio/board`, `/studio/library`, `/studio/carousel`, `/studio/performance` at 390×844 before/after: identical.
