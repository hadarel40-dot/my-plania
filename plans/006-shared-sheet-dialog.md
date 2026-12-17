# 006 · One Sheet primitive for the 10 hand-rolled modals

**Blocking status:** `TOUCHES-DS` (component: `video-editor/components/studio/ui.tsx`, new export `Sheet`).

## Problem
Rule B-8a (red) + judgement. Ten files build their own overlay with `fixed inset-0` + `onClick={onClose}` + `stopPropagation`. Most have `role="dialog"` but none set `aria-modal`, and only 4 places handle Escape. Example, `video-editor/components/studio/calendar-connect.tsx:38-39`:
```tsx
<div className="fixed inset-0 z-50 flex items-end justify-center bg-[#2A2622]/40 backdrop-blur-[2px] sm:items-center ..." onClick={...}>
  <div className="w-full max-w-md rounded-t-3xl bg-[#FFFDFB] p-5 shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="חיבור ליומן">
```
Studio overlays: `components/studio/calendar-connect.tsx:38`, `components/studio/carousel-view.tsx:529`, `app/studio/own-video/page.tsx:58`, `app/studio/board/page.tsx:123`.

## Target
Add to `video-editor/components/studio/ui.tsx`:
```tsx
export function Sheet({ label, onClose, children, className, side = "bottom" }: { label: string; onClose: () => void; children: ReactNode; className?: string; side?: "bottom" | "start" }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className={cn("fixed inset-0 z-[80] flex bg-ink/40 backdrop-blur-[2px]", side === "bottom" ? "items-end justify-center sm:items-center" : "justify-start")} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}
        className={cn(side === "bottom" ? "w-full rounded-t-3xl bg-paper p-5 shadow-2xl sm:rounded-3xl" : "h-[100dvh] w-full max-w-lg overflow-y-auto overscroll-contain border-l border-line bg-sheet p-5", className)}>
        {children}
      </div>
    </div>
  );
}
```
Add `useEffect` to the React import at the top of the file.

## Steps
1. Execute after plan 001 (uses `bg-ink`, `bg-paper`, `bg-sheet`, `border-line`).
2. Add `Sheet` as above.
3. Replace the two wrapper divs in each of the 4 studio files with `<Sheet label="<existing aria-label>" onClose={<existing close handler>} className="<inner div's width/max-h/flex classes>" side=…>` — `side="start"` only for `app/studio/board/page.tsx`. Keep inner content unchanged.
4. If a file already has its own Escape listener, delete it (Sheet handles it).
5. `npx tsc --noEmit && npm run build`.

## Scope bounds
Only the 4 studio files. The editor overlays (`components/editor/drive-import.tsx:103`, `export-dialog.tsx:99`, `storyboard-sheet.tsx:29`, `preview.tsx:117`) and the nav drawers (`components/studio/nav.tsx:67,131`, `app/studio/layout.tsx:46`) are not part of this plan.

## Verification
For each of the 4: opens, Escape closes, clicking the backdrop closes, clicking inside does not, body does not scroll behind it, screen reader announces a modal dialog with its label. Screenshot at 390×844 matches before (except backdrop colour token, same value).
