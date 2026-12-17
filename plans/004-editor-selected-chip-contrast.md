# 004 · Selected chips in the editor: white text on cream

**Blocking status:** none.

## Problem
Rule D-4 (orange), confirmed as a real contrast bug. Because of the remap in `globals.css`, `violet-500` is `#1f1b16` and the page is light, so `bg-violet-500/15` is a pale tan, and `text-white` on it is unreadable. Current code, `video-editor/components/editor/clip-controls.tsx:118`:
```tsx
className={cn("rounded-full border px-3 py-1 text-xs", on ? "border-violet-500 bg-violet-500/15 text-white" : "border-zinc-700 text-zinc-300 hover:border-zinc-500")}
```
Same pattern at:
- `components/editor/music-library.tsx:125`
- `components/editor/caption-inspector.tsx:234`
- `components/editor/voice-card.tsx:40`
- `components/editor/smart-tab.tsx:331`, `:348`, `:373`, `:545`

## Target
In the *selected* branch only, replace `text-white` with `text-zinc-100` (in this theme: `#1f1b16`, the ink colour) and add `font-semibold` so selection is not carried by colour alone:
```tsx
on ? "border-violet-500 bg-violet-500/15 font-semibold text-zinc-100" : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
```

## Repo conventions
Unselected chips already use `text-zinc-300` / `text-zinc-400` (ink tones in this theme). `components/editor/ui.tsx:19` IconButton uses `bg-violet-600 text-white` on a *solid* ink background: that one is correct, do not change it.

## Steps
1. Open each listed line. If the string contains `bg-violet-500/15` (or `bg-violet-500/10`, `/20`) together with `text-white`, replace `text-white` with `font-semibold text-zinc-100`.
2. If a listed line has `text-white` on a solid `bg-violet-500`/`bg-violet-600`/gradient background, leave it.
3. `cd video-editor && npx tsc --noEmit`.

## Scope bounds
Only the 8 lines listed. No other class on those lines changes.

## Verification
- Open the editor with a project, select a clip (clip-controls), open captions → templates (caption-inspector), music library, voice card, smart tab. Selected chip text must be dark and readable; WCAG contrast of `#1f1b16` on the chip ≥ 4.5:1.
- `grep -rn 'violet-500/15 text-white' video-editor/components` → no output.
