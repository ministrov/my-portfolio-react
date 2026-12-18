---
name: project-sticky-showcase-decomp
description: StickyShowcase split traps — test mocks motion/react with only useReducedMotion, global getBoundingClientRect stub; baseline fractions are approximate
metadata:
  type: project
---

The S05-T12 split of `src/components/stickyShowcase/` (component → `showcasePosition.js` pure math + `useStickyShowcase.js` hook) has two traps that are invisible from the source alone.

**Test mock constrains imports.** `StickyShowcase.test.jsx` does `vi.mock('motion/react', () => ({ useReducedMotion: ... }))` — the module exports _only_ `useReducedMotion`. Any other import from `motion/react` in the component or the hook (`m`, `AnimatePresence`, …) crashes the 5 existing tests. The hook is the only file may import from `motion/react`, and only `useReducedMotion`.

**jsdom geometry is one-field.** The tests stub `Element.prototype.getBoundingClientRect` to return `{ top: -500 }` globally and spy `offsetHeight` by class. So the pure module must read only `top` from the rect and only `offsetHeight` for heights; relying on `height`, `bottom` or `getBoundingClientRect().height` silently breaks.

**Baseline fractions are approximate.** In `plan.md` the T12 lead's scroll measurements are labelled by fraction of distance (e.g. "0.5 → 1.4995 / 1"); the subpixel offset means the actual `continuousIndex` is slightly below the label (1.4995, not 1.5). To prove parity, feed the measured `continuousIndex` back (`scrolled = continuous / (count-1) * distance`), not `fraction * distance` — the latter lands on exact 1.5 and rounds to 2, which looks like a regression but is not.

**Why:** these were the actual failure modes when doing the split. **How to apply:** before touching this directory, keep `motion/react` imports to `useReducedMotion` only, keep `showcasePosition` DOM-free, and compare against the measured continuous indices. See [[project_jsdom_test_traps]] and [[project_animated_background_decomp]].
