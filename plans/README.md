# unslop plans

Audit date: 2026-12-17 · commit audited: `17873b5` · detector: unslop 1.0.3 (`scripts/detect.mjs`)
**Canon: not verified.** The UNSLOP canon server (oleg.design) was blocked by this environment's network, so these findings are detector + judgement only. This is not a pass.

## Decisions for the owner (blocked until decided)
- **003** keep the inverted zinc/violet palette and document it (A), or migrate the editor to semantic tokens (B).
- Login copy ("עורך הווידאו החכם", "…עושה את השאר ✨"): see the note in 005.

## Execution order
| # | Plan | Flags | Depends on | Status | Commit |
|---|---|---|---|---|---|
| 001 | studio-semantic-tokens | TOUCHES-DS | – | open | |
| 007 | reduced-motion | TOUCHES-DS | – | open | |
| 004 | editor-selected-chip-contrast | – | – | open | |
| 006 | shared-sheet-dialog | TOUCHES-DS | 001 | open | |
| 002 | studio-hex-to-tokens | – | 001 | open | |
| 005 | login-invite-surface | – | 001 | open | |
| 003 | editor-palette-remap | REQUIRES-APPROVAL, TOUCHES-DS | 001 | blocked | |
