# Feelcraft — Universal Adapter Rules (`CLAUDE.md` / `AGENTS.md` / `.cursor/rules`)

Drop the snippet below into any workspace's `CLAUDE.md`, `AGENTS.md`, or `.cursor/rules/feelcraft.mdc` when an agent does not natively load `SKILL.md` directories:

```markdown
## Feelcraft v2.2 (UI Ergonomics, Fluid Motion Physics, WCAG 2.2 Accessibility & Visual Craft)

Whenever building, refactoring, or reviewing user-facing interfaces (Web, Mobile, Desktop, CLI/TUI) and their supporting API mutations, apply these rules.

**Mental model:** an interface feels alive when motion starts from the live on-screen value, inherits the user's velocity, projects momentum forward, and stays interruptible at any instant.

**Fast Path:** For narrow bug fixes or single-component tweaks, enforce Tier 0 Functional Invariants + only the 1–2 relevant sections below (skip Domain Thesis, `DESIGN.md`, and full-page QA ceremony).

0. **Functional Invariants vs. Proposed Pattern Menus (No One-Template Lock-In):**
   - **Always Enforce Functional Invariants:** Keyboard `:focus-visible`, WCAG 2.2 AA contrast (`>= 4.5:1` normal; `>= 3.0:1` large text at `>= 24px` regular or `>= 18.66px` bold `>= 700`), WCAG 1.4.1 Use of Color (pair status color with words + icon), `>= 44×44px` (`36×36px` desktop) hit targets, `@media (hover: hover)` touch parity, 3 a11y media queries (`prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast`), `< 300ms` compositor transitions, interruptible physics, blocking `<head>` theme init (zero dark-mode FOUC), semantic `<form onSubmit>` + `enterkeyhint`, persistent top labels, pausing Toast/Undo on hover/focus/`document.hidden`, sticky-header `scroll-margin-top`, `scroll-snap-type` carousels, URL-addressable state, honest UI (no fake live dots or vanity stats), and optimistic rollback.
   - **Proposed Pattern Menus & Strip → Anchor → Vary:** Low-chroma neutral ramps, OTP layouts (`3+3` vs `6` uniform vs single spaced), form column rhythm, and `Outer >= 2× Inner` spacing are **starting options**, never a rigid house style. Honor established brands/`DESIGN.md`. On greenfield screens, lock a 1-line Domain Thesis (Surface, Type Personality, Density, 1 Accent), define the 5 states up front (`Empty`, `Loading`, `Populated`, `Error+Retry`, `In-Flight`), and apply the **Slop-vs-Brand Gate (Rule of 3)**: one cliché can be intentional, but stacking 3+ triggers Strip & Re-Anchor.

1. **Color, Materials, Typography, Optical Craft & `4px` Grid:**
   - Keep neutral grays in one hue (never mix warm and cool grays), harmonize semantic hues, and declare `color-scheme: dark`/`light` + thin scrollbars (`scrollbar-width: thin`). Build dark-mode depth via stepped surface luminance + `1px` hairlines (`6–10%`).
   - For floating translucent chrome, use `backdrop-filter: blur(20px) saturate(180%)` + `1px` bright top catch-light + `mask-image` scroll-edge fade; never stack light translucent layers on each other. Use multi-stop eased scrims over media, tint shadows on colored surfaces, and fade overlapping elements via parent opacity.
   - Snap spacing and control heights (`32/36/44px`) to a `4px` grid (`Outer >= 2× Inner` proximity heuristic) using CSS logical properties (`padding-inline`, `text-align: start`). Bleed active nav highlights outward (negative inline inset), add `scroll-margin-top` to `[id]` anchor targets, and use `100svh` for scrollable full-screen mobile heroes (`100dvh` valid for fixed app shells/chat composers).
   - Scale primary `h1`/`h2` headings `>= 1.5×` body (compact `1.15×–1.35×` `h3`/card titles are fine in dense dashboards), avoid thin weights (`100–300`) on `<14px` text, pair size-specific tracking (`-0.02em` display, `~0` body) with inverse leading (`1.05` display / `1.5` body) and `font-optical-sizing: auto`, keep prose `60–75ch`, and apply `tabular-nums`, `slashed-zero` on codes, `hanging-punctuation: first` on quotes, `white-space: nowrap` on buttons, `text-wrap: balance/pretty`, and `-webkit-font-smoothing: antialiased`.
   - Obey concentric radii ($R_{\text{outer}} = R_{\text{inner}} + \text{padding}$), optically nudge asymmetric icons (play/carets), balance logo strips by perceived area, and use specific nav labels (*"Progress"* over *"Home"*).

2. **Motor Ergonomics, 3-Query Accessibility & Forgiving Forms:**
   - Expand small icon buttons to `>= 44×44px` via invisible hit slop (`::after { inset: -8px }` or native `hitSlop`) and respect `env(safe-area-inset-*)`. Pair primary and bottom-tab nav icons with visible labels.
   - Style `:focus-visible` (`2px` outline), trap focus in modals/`Cmd+K` (restoring focus on `Esc`), use semantic landmarks/roving `tabindex`, and gate hover-only reveals inside `@media (hover: hover)`.
   - Wrap inputs in `<form onSubmit>` (never bare `<div>` + `onClick`), use persistent top labels (never placeholder-only), wire `enterkeyhint="next" | "done" | "search"`, strip formatting silently (Postel's Law), tolerate minor search typos, auto-derive predictable fields (Tesler's Law), pre-fill onboarding progress to `30–40%` (Goal Gradient), validate lazily (*reward early, punish late*) with example-driven inline errors, sync view state to URL params, explain why disabled buttons are gray, and wire OTP inputs with `autocomplete="one-time-code"` + paste splitting.
   - Protect flyout submenus with a Safe Submenu Pointer Triangle (cleaning up timers on unmount) and use Tooltip Skip-Delay (`400ms` first, `0ms` & no animation on warm siblings).

3. **Perceived Speed (`<400ms`), Attention & Safe Undo Lifecycle:**
   - Apply `0ms` optimistic UI updates with rollback on error, send `Idempotency-Key` headers on mutations, and use same-bounds zero-CLS Skeleton Loaders (`120ms` delay) + SWR/prefetching. Bridge distant updates (Change Blindness) and show real intermediate milestones on `>1s` waits (Honest Labor Illusion — never fake delays).
   - For reversible deletions, use a 5-second Undo Toast that **pauses on hover, focus, and `document.hidden`**, flushes via `keepalive: true` on `pagehide` and `beforeunload` (**never on `visibilitychange`**), and calls `rollbackUI()` if the commit or keepalive request fails (`!res.ok`).

4. **Fluid Motion Physics, Gestures & Zero-FOUC Theming:**
   - Initialize dark mode in a tiny blocking `<script>` in `<head>` before first paint (zero FOUC). Respond on `pointerdown` (`scale(0.97)`, `100ms ease-out`). Track drags 1:1 with `setPointerCapture`, preserving `grabOffset` and `~10px` hysteresis. Snap paginated carousels with `scroll-snap-type: x mandatory`.
   - High-frequency controls (`>10×/session`: tabs, row hover, command menu): `0–120ms`, zero bounce; `transition: none` on arrow-key selection moves. Medium-frequency (`1–5×/session`: popovers, modals, drawers): `150–260ms` `ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) for enter/exit (`140–180ms` exit), `ease-in-out` for on-screen A -> B travel, symmetric paths, origin-aware (`scale(0.97) -> 1`). Low-frequency Showcase reveals, LQIP opacity fades, and theme ripples may use `350–450ms`.
   - Use critically damped springs by default (`bounce: 0, duration: 0.4`); add slight bounce (`bounce: 0.2`) only after a momentum flick. Project flick landing via `(v / 1000) * d / (1 - d)` (`d = 0.998`) and resist bounds via `(overshoot * dim * 0.55) / (dim + 0.55 * Math.abs(overshoot))`.
   - Never use `transition-all` or animate layout geometry (`width`, `height`, `top`, `left`). Handle all 3 a11y media queries: `prefers-reduced-motion: reduce` (`200ms` opacity cross-fade, `transform: none`), `prefers-reduced-transparency: reduce` (solid bg, `backdrop-filter: none`), and `prefers-contrast: more`.

5. **LLM API-Trap Guardrails & Self-Critique Pre-Publish QA:**
   - **API Traps:** Motion `damping` != Apple damping ratio (use `bounce` + `duration`); never use `v²/(2a)` for momentum projection; never use CSS transitions/`@keyframes` for gesture-driven interruptible UI; never snap drags to center (preserve `grabOffset`); never flush undo on `visibilitychange` (pause on `document.hidden` instead); never `scale()` dense small-text (`<= 13px`) cards (image thumbnails are fine), center text with `translate(-50%, -50%)`, or change `font-weight` on hover; reject accidental near-matches (`<15%` width/gray/radius gaps, `<1.5×` `h1`/`h2` ratio); use `100svh` for scrollable heroes (`100dvh` for fixed app shells); set `transition: none` on arrow-key selection; hover parent / move child (`.box:hover .box-inner`); use `AnimatePresence mode="popLayout"` (not `sync`); never init dark mode only after hydration (use blocking `<head>` script); never use `<div>` + `onClick` instead of `<form onSubmit>`.
   - **Self-Critique & Pre-Publish QA (full screens/releases):** Strip unnecessary chrome ("if in doubt, cut it"), check Rule of 3 slop stacking, confirm 5 states + 4 wayfinding questions, verify zero horizontal mobile overflow (`scrollWidth <= innerWidth`), no wrapped `<button>` labels, real page title/meta + `1200×630` `og:image`, slow-mo motion review, and verify across `375 / 768 / 1440px`, light/dark/RTL, `200%` zoom, keyboard-only, and reduced-motion/transparency/contrast.

6. **Reference & Audit Paths (when Feelcraft folder is present):**
   - References: `references/01-cognitive-and-ux-foundations.md`, `references/02-fluid-physics-and-gestures.md`, `references/03-visual-hierarchy-and-materials.md`, `references/04-components-and-microinteractions.md`, `references/05-accessibility-and-surfaces.md`, `references/06-kinetic-atlas.md`
   - Assets: `resources/feelcraft.css`, `resources/feelcraft-showcase.css`, `examples/feelcraft-primitives.tsx`, `examples/feelcraft-showcase.tsx`
   - Adapters: `adapters/STACK-RECIPES.md`
   - Audits: `scripts/audit-feelcraft.mjs`, `scripts/audit-dom-runtime.js`, `scripts/audit-live-url.mjs`
```
