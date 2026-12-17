# 007 · Respect "reduce motion" in the editor and studio

**Blocking status:** `TOUCHES-DS` (`video-editor/app/globals.css`).

## Problem
Rule G-9 (orange). No `prefers-reduced-motion` anywhere under `video-editor/`. The app uses `animate-spin`, the `slide` keyframe (`globals.css:161`), progress-bar `transition-[width] duration-500` (`components/editor/smart-tab.tsx:493`) and press-scale on every button (`globals.css`, `button:not(:disabled):active`). (`sites/hadarelifergan/Social.jsx` already uses framer-motion's `useReducedMotion`: fine.)

## Target
Append to the end of `video-editor/app/globals.css`:
```css
/* מי שביקשה פחות תנועה במכשיר: בלי אנימציות ומעברים, חוץ מסימני טעינה */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .animate-spin { animation-duration: 1.5s !important; animation-iteration-count: infinite !important; }
  button:not(:disabled):active { transform: none; }
}
```
The spinner keeps turning (slowly) because it is the only sign of work in progress.

## Steps
1. Append the block. 2. `npm run build`.

## Scope bounds
Only `globals.css`. Do not touch Remotion compositions (`remotion/`): video output must not depend on the viewer's OS setting.

## Verification
Chrome DevTools → Rendering → emulate `prefers-reduced-motion: reduce`: buttons do not scale on press, progress bars jump instead of sliding, loaders still spin. Without emulation: unchanged.
