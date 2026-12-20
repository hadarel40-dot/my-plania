# 005 · Login and invite pages still wear the old dark "AI" look

**Blocking status:** none for the visual fix. Copy is out of scope (see bottom).

## Problem
Rules D-3 (orange), E-3 (orange), plus judgement. `video-editor/app/login/page.tsx:70-76`:
```tsx
<div className="w-full max-w-sm space-y-6 rounded-3xl border border-zinc-800/80 bg-zinc-900/60 p-8 shadow-2xl shadow-violet-950/40 backdrop-blur-xl">
  <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-900/50">
    <Clapperboard className="size-7 text-white" />
  </div>
  <h1 className="bg-gradient-to-l from-violet-200 to-fuchsia-200 bg-clip-text text-xl font-bold text-transparent">עורך הווידאו החכם</h1>
```
Glass card + gradient icon tile + gradient-clipped heading: the standard generated-UI signature. On this light theme the heading runs from butter `#f6e7a6` (remapped violet-200) to Tailwind's default pink (fuchsia-200 is not remapped): pale on a cream page, close to unreadable. `app/invite/[token]/page.tsx:40` has the same card.

## Target
Match the studio's card (`components/studio/ui.tsx` Panel, after plan 001):
- Card: `w-full max-w-sm space-y-6 rounded-2xl border border-line bg-card p-8 shadow-[0_1px_2px_rgba(31,27,22,0.06)]`
- Icon tile: replace with the brand logo `<img src="/brand/planias-logo.png" alt="" className="mx-auto h-12 w-auto" />` (file exists at `video-editor/public/brand/planias-logo.png`), remove `Clapperboard` import if unused.
- Heading: `<h1 className="s-serif text-2xl text-wine">` with the same text. Wrap the page root in `className="studio …"` so `.s-serif` applies.

## Steps
1. Execute only after plan 001 is merged (needs `border-line`, `bg-card`, `text-wine`).
2. Apply the Target to `app/login/page.tsx:69-76` and to the card div at `app/invite/[token]/page.tsx:40` (and its icon/heading if the same pattern appears).
3. Add `studio` to the outer div's className on both pages.
4. `npx tsc --noEmit && npm run build`.

## Scope bounds
- Do not change any text, button behaviour or Supabase logic.
- Inputs/buttons inside the form: leave as they are.

## Verification
Screenshot `/login` and `/invite/x` at 390×844 and 1280×800. Heading contrast against `bg-card` ≥ 4.5:1. No gradient, no `backdrop-blur`.

## Out of scope, owner decision (not part of this plan)
The tagline "מעלים סרטונים, והעורך עושה את השאר ✨" and the name "עורך הווידאו החכם" are generic. Changing them is a copy decision for the owner.
