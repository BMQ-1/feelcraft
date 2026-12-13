---
name: feelcraft
description: Frontend design engineering, fluid interaction physics, visual hierarchy, and WCAG 2.2 accessibility skill for Web, Mobile, Desktop, and CLI/TUI interfaces. Use when building, refining, or auditing dashboards, landing pages, forms, data tables, e-commerce feeds, AI chat UIs, gesture-driven UI, spring animations, drag/swipe/sheet interactions, translucent materials, typography, visual polish, or perceived performance. Separates universal engineering standards (keyboard focus, hit targets, touch parity, reduced motion/transparency/contrast, optimistic rollback, forgiving inputs) from default greenfield visual scaffolds.
license: MIT
metadata:
  logo: logo.svg
  version: 2.0.0
---

# Feelcraft

## Initial Response

If the user invokes this skill on its own with no request attached, reply only with:
> I'm ready to build, refine, or audit fluid, accessible interfaces across Web, Mobile, Desktop, or CLI/TUI — share your screen, component, or target directory.

Otherwise, start directly on the request.

---

**Feelcraft** is a design-engineering skill for building, refining, and auditing **Web UIs**, **Mobile Apps**, **Desktop Shells**, and **CLI/TUI tools** (plus the frontend-adjacent API endpoints that back them).

**Fluid-interaction mental model:** an interface feels alive when motion starts from the live on-screen value, inherits the user's velocity, projects momentum forward, and stays interruptible at any instant.

Rules are split into two tiers so aesthetic defaults never override an intentional brand or editorial system:

1. **Universal Engineering & Accessibility Rules (Always Enforced):**
   Keyboard `:focus-visible`, WCAG 2.2 AA contrast (`>= 4.5:1` normal; `>= 3.0:1` large text at `>= 24px` regular or `>= 18.66px` bold `>= 700`), WCAG 1.4.1 Use of Color (never color alone), `>= 44×44px` (`36×36px` desktop) hit targets, `@media (hover: hover)` touch parity, `prefers-reduced-motion` / `prefers-reduced-transparency` / `prefers-contrast` safety, `< 300ms` compositor transitions (`transform`, `opacity`), interruptible physics, forgiving inputs (Postel's Law), and optimistic mutations with rollback.
2. **Default Greenfield Visual Scaffolds (Overrideable by Brand / Editorial Direction):**
   Low-chroma neutral ramps (`Graphite`, `Warm Stone`, `Deep Ink`), single-accent budgets, `400–600` UI font weights, and sentence-case labels are **starting defaults when no brand system is specified**. Whenever a project has an established brand palette (including green, purple, gradients, or playful styles) or calls for editorial/Swiss/brutalist/display typography (`700–800` headings, tracked kickers), **honor that direction**.

---

## Step 0: Scope Fast Path, Surface Mode & Direction

1. **Pick Your Scope Tier (Fast Path First — Avoid Over-Ceremony):**
   - **Bug fix / small tweak / single component:** Apply **Tier 1 Universal rules** + only the 1–2 relevant passes. Skip `DESIGN.md`, Use-Case Routing, and Pass 6 ceremony.
   - **New screen / feature / redesign:** Use the Use-Case Routing table + relevant passes + quick viewport/keyboard check.
   - **Greenfield app / full audit:** Run all 6 passes + static/DOM auditors.
2. **Identify Surface Mode:**
   - **`Operate` Mode** (dashboards, SaaS workspaces, editors, settings, data tables, forms, CLI/TUI): Quiet precision, static backgrounds, fast keyboard/pointer ergonomics, restrained micro-feedback.
   - **`Showcase / Experience` Mode** (landing pages, portfolios, launches, studios): Expressive editorial typography (`700–800` display weights), up to 1 battery-safe backdrop (`DPR <= 2`, `<= 30fps`, paused offscreen, frozen on reduced motion), and 1–2 focal details from [references/06-kinetic-atlas.md](references/06-kinetic-atlas.md) ([resources/feelcraft-showcase.css](resources/feelcraft-showcase.css), [examples/feelcraft-showcase.tsx](examples/feelcraft-showcase.tsx)).
3. **Route by Use Case:**

   | Use Case | Default Mode | Primary Focus & Key References |
   | :--- | :--- | :--- |
   | **SaaS / Dashboards / Tools** | `Operate` | Data tables, 8 sidebars, `Cmd+K`, optimistic undo, zero-CLS skeletons ([03](references/03-visual-hierarchy-and-materials.md), [04](references/04-components-and-microinteractions.md)) |
   | **Marketing / Landing / Portfolio** | `Showcase` | Display hierarchy (`>= 1.5×`), `100svh` hero, optical logo balance, 1–2 kinetic motifs, OG meta tags ([03](references/03-visual-hierarchy-and-materials.md), [06](references/06-kinetic-atlas.md)) |
   | **Mobile Web / Native Apps** | `Operate` / `Showcase` | Thumb-zone Fitts, `100svh`/`100dvh`, swipe-back/sheets, rubber-banding, haptics, tap-to-top ([02](references/02-fluid-physics-and-gestures.md), [05](references/05-accessibility-and-surfaces.md)) |
   | **E-commerce / Content Feeds** | `Operate` | Same-bounds skeletons, LQIP/BlurHash, sticky purchase bar, upfront total, velocity-gated chrome ([03](references/03-visual-hierarchy-and-materials.md), [04](references/04-components-and-microinteractions.md), [05](references/05-accessibility-and-surfaces.md)) |
   | **AI / Chat / Agentic UIs** | `Operate` | `<50ms` ack, `isUserScrolledUp` stream lock, `Stop` abort, tool cards, transparent previews/disclaimers ([01](references/01-cognitive-and-ux-foundations.md), [05](references/05-accessibility-and-surfaces.md)) |
   | **Desktop Shells / CLI / TUI** | `Operate` | Window safe zones, `120Hz` (`<8ms`) frame budget, `<50ms` terminal ack, `--dry-run` / `NO_COLOR` ([05](references/05-accessibility-and-surfaces.md)) |

4. **Extract or Select Visual Direction:**
   - Adopt existing design tokens, CSS variables, or `DESIGN.md` whenever present. For multi-screen greenfield builds, capture core tokens in CSS variables (or a brief `DESIGN.md`) first; skip for single-component edits.
   - When no brand exists, pick a domain-matched same-hue neutral ramp + 1 accent from [references/03-visual-hierarchy-and-materials.md](references/03-visual-hierarchy-and-materials.md). Only use `ask_question` when 2–3 distinct greenfield directions fit equally well.

---

## The 6 Engineering Passes (`BUILD` & `REFINEMENT`)

### Pass 1: Color, Contrast, Materials, Surface Depth & `4px` Grid
*Reference: [references/03-visual-hierarchy-and-materials.md](references/03-visual-hierarchy-and-materials.md) · Core CSS: [resources/feelcraft.css](resources/feelcraft.css)*

- **WCAG 2.2 AA Contrast & Same-Hue Discipline:** Normal text requires **`>= 4.5:1`**; large text (`>= 24px` or `>= 18.66px` bold `>= 700`) requires **`>= 3.0:1`**. Keep neutral grays in one hue (never mix warm and cool grays), harmonize semantic hues to the palette, and pair status color with words + icon (WCAG 1.4.1).
- **Luminance Depth, Materials & Rendering:** Build dark-mode depth via stepped surface luminance (`Canvas -> Card -> Raised`) and `1px` hairlines (`6–10%`). For floating glass chrome, use `backdrop-filter: blur(20px) saturate(180%)` + `1px` top catch-light; never stack light translucent layers on each other, and fade scroll edges with `mask-image`. Use multi-stop eased scrims over media, tint shadows on colored surfaces, and fade overlapping elements via parent opacity.
- **`4px` Grid, Alignment & Native Chrome:** Snap spacing and control heights (`32/36/44px`) to `4px` (`Inner Gap < Outer Gap`) with CSS logical properties (`padding-inline`, `text-align: start`). Bleed active nav highlights outward (negative inline inset) so icons and text stay aligned on one axis. Set `color-scheme: light`/`dark`, thin scrollbars, and `100svh` for scrollable full-screen hero sections (`100dvh` is valid for fixed app shells/chat composers).

### Pass 2: Typography, Optical Craft, Geometry, Icons & Copy
*Reference: [references/03-visual-hierarchy-and-materials.md](references/03-visual-hierarchy-and-materials.md)*

- **Precision Typography:** Use `400–600` weights for dense `Operate` controls/tables; `700–800` for editorial/display headlines. Avoid thin weights (`100–300`) on `< 14px` text. Scale primary `h1`/`h2` display headings `>= 1.5×` body (compact `h3`/card titles at `1.15×–1.35×` differentiated by weight/color are fine in dense dashboards). Pair size-specific tracking (`-0.02em` display, `~0` body) with inverse leading (`~1.05` display vs `1.5` body), `font-optical-sizing: auto`, `rem`/`em` scaling, and `60–75ch` prose measure.
- **Typographic Utilities:** Apply `tabular-nums` to numeric columns/counters/prices, `slashed-zero` to access codes, `hanging-punctuation: first` to pull quotes, `white-space: nowrap` to buttons, `text-wrap: balance`/`pretty`, and `-webkit-font-smoothing: antialiased` on `body`.
- **Concentric Corners, Optical Alignment & Icons:** Obey $R_{\text{outer}} = R_{\text{inner}} + \text{padding}$ (min `4px` inner). Optically nudge asymmetric shapes (play triangles, carets) and balance logo strips by perceived area. Use one consistent line-icon set (`16–18px`, `1.5px` stroke) in `Operate` chrome rather than decorative emoji; match icon size to text (`16/16px`) or make it clearly larger (`>= 1.5×`). Use specific nav labels (*"Progress"* over *"Home"*), include metric baselines (`+12.4% vs last 30 days`), and avoid AI hype copy.

### Pass 3: Motor Ergonomics, Accessibility & Input Forgiveness
*References: [references/01-cognitive-and-ux-foundations.md](references/01-cognitive-and-ux-foundations.md), [references/04-components-and-microinteractions.md](references/04-components-and-microinteractions.md), [references/05-accessibility-and-surfaces.md](references/05-accessibility-and-surfaces.md) · Helpers: [examples/feelcraft-primitives.tsx](examples/feelcraft-primitives.tsx)*

- **Hit Slop, Safe Areas & Navigation Labels:** Ensure `>= 44×44px` touch (`36×36px` desktop) hit targets (`::after { inset: -8px }` or native `hitSlop`) and respect `env(safe-area-inset-*)`. Pair primary and bottom-tab nav icons with concise visible text labels (reserve icon-only for unambiguous toolbar actions with tooltips).
- **Keyboard Focus, Landmarks & 3-Query A11y:** Style `:focus-visible` (`2px` outline, `2px` offset), trap focus in modals/`Cmd+K` (restoring focus on `Esc`), use landmarks/roving `tabindex`/`aria-expanded`/`aria-controls`, and mark toasts with `role="status"` / `aria-live="polite"`. Gate hover-only reveals in `@media (hover: hover) and (pointer: fine)` and support `prefers-reduced-motion`, `prefers-reduced-transparency`, and `prefers-contrast: more`.
- **Forgiving Inputs & Explained Disabled States:** Strip formatting silently (Postel's Law), tolerate minor search typos, auto-derive predictable fields (Tesler's Law: ZIP -> City/State) + standard `autocomplete` tokens, pre-fill onboarding progress to `30–40%` (Goal Gradient), validate lazily (*reward early, punish late*), support live password strength + optional 1s last-char peek, and wire `OtpInput` with `one-time-code` + active-index paste split. **Explain disabled buttons ("Says why gray")** via a concise hint or tooltip instead of leaving a mute gray brick, style disabled controls with `--fc-bg-raised` + `--fc-ink-muted`, protect submenus (`useSafeTriangleSubmenu`), and use **Tooltip Skip-Delay** (`400ms` first, `0ms` & zero animation on warm siblings).

### Pass 4: Perceived Speed & Mutation Safety (Doherty `<400ms`)
*Reference: [references/04-components-and-microinteractions.md](references/04-components-and-microinteractions.md) · Helpers: [examples/feelcraft-primitives.tsx](examples/feelcraft-primitives.tsx)*

- **Optimistic Updates & Safe 5-Second Undo Queue:** Update UI in `0ms` with snapshot rollback on error. Replace `window.confirm()` on reversible deletions with a **5-second Undo Toast** (`UndoMutationQueue`), flushing `fetch(..., { keepalive: true })` only on `pagehide`/`beforeunload` (**never `visibilitychange`**) and invoking `rollbackUI()` on `!res.ok`. Reserve hold-to-confirm (`~1.2s`), slide-to-confirm (mobile), or type-to-confirm strictly for irreversible destructive actions.
- **Idempotency & Zero-CLS Loading:** Send `Idempotency-Key` headers while locking duplicate submit clicks at fixed button width. Use SWR, hover prefetching, same-bounds **Skeleton Loaders** (`CLS = 0`, `120ms` delay, crossfading into content), explicit media `aspect-ratio` + LQIP/BlurHash, `filter: blur(2px)` on icon crossfades (copy -> check), and choreographed empty-state transitions (`collapse 200ms -> rise 220ms`).

### Pass 5: Fluid Motion Physics, Gestures & Interruptibility
*References: [references/02-fluid-physics-and-gestures.md](references/02-fluid-physics-and-gestures.md), [references/06-kinetic-atlas.md](references/06-kinetic-atlas.md) · Helpers: [examples/feelcraft-primitives.tsx](examples/feelcraft-primitives.tsx)*

- **Direct Manipulation & Interruptible Springs:** Respond on `pointerdown` (`scale(0.97)`, `100ms ease-out`). Track drags 1:1 via `setPointerCapture` + `grabOffset` + `(pos, t)` velocity ring buffer + `~10px` hysteresis. Never lock input mid-transition; read the live presentation value, blend velocity into critically damped springs (add slight bounce only after a momentum flick), project flick landing with Apple's exponential decay (`projectMomentum`), and resist boundaries with `rubberBandApple` (exact formulas in [02-fluid-physics-and-gestures.md](references/02-fluid-physics-and-gestures.md) & Quick Reference below).
- **Frequency-Gated Timing & Compositor Discipline:**
  - **High-frequency (`>10×/session`):** `0–120ms`, zero bounce/stagger; `transition: none` on arrow-key selection movement.
  - **Medium-frequency (`1–5×/session`):** `150–260ms` `ease-out` enter (`140–180ms` exit), **`ease-in-out`** for on-screen A -> B travel, symmetric paths, origin-aware `scale(0.97) -> 1`.
  - **Low-frequency (`<1×/session`):** `350–450ms` is valid for intentional Showcase reveals, LQIP opacity fades, theme ripples (`440ms`), and `360ms` error shakes; sync audio/haptics on the causal frame.
  - Avoid `transition-all` and layout-geometry animation (`width`, `height`, `top`, `left`); use `interpolate-size: allow-keywords` + `grid-template-rows: 0fr -> 1fr` fallback, `.theme-switching` for instant toggles, and avoid vestibular hazards (`~0.2 Hz` oscillations, full-viewport moving backdrops).

### Pass 6: Additive Subtraction, Pre-Publish & Visual QA
*References: [references/01-cognitive-and-ux-foundations.md](references/01-cognitive-and-ux-foundations.md), [references/03-visual-hierarchy-and-materials.md](references/03-visual-hierarchy-and-materials.md), [references/05-accessibility-and-surfaces.md](references/05-accessibility-and-surfaces.md)*

- **Additive Subtraction & Wayfinding:** Mentally strip the screen to blank and add elements back one by one — if an element isn't needed for clarity or action, cut it. Confirm the 4 wayfinding questions (*Where am I? Where can I go? What's there? How do I get out?*) and remove accidental near-matches (`<15%` adjacent width/gray/radius differences).
- **Pre-Publish & Visual Matrix (for full screens/releases):**
  - Confirm **zero horizontal mobile overflow** (`scrollWidth <= innerWidth`, `overflow-wrap: anywhere` on long strings), **no wrapped `<button>` labels**, real `<title>` / `<meta name="description">` / `og:image`, and inspect key motion in **slow-mo**.
  - Verify across `375 / 768 / 1440px`, light/dark/RTL, `200%` zoom (`320px` reflow), keyboard-only traversal, and `prefers-reduced-motion` / `prefers-reduced-transparency` / `prefers-contrast`.

---

## LLM API-Trap Guardrails

Avoid these 11 recurring implementation bugs:

1. **Motion `damping` != Apple damping ratio:** In Motion / Framer Motion, `damping` is a raw physics coefficient, not Apple's `0–1` damping ratio. Use `{ type: 'spring', bounce: 0, duration: 0.4 }` by default, and `bounce: 0.2` only after a momentum flick.
2. **Momentum projection != `v² / (2a)`:** Use Apple's exponential-decay projection `(v / 1000) * d / (1 - d)` (`d = 0.998`, or `0.99` snappier), not textbook constant deceleration.
3. **CSS transitions / `@keyframes` break mid-flight interruptibility:** Use velocity-carrying springs from the live presentation transform for gesture-driven drawers, sheets, and draggables.
4. **Never snap dragged elements to the pointer center:** Capture `grabOffset = e.clientY - rect.top` on `pointerdown` with `setPointerCapture`.
5. **Never flush undo queues on `visibilitychange`:** Flush `keepalive: true` commits only on `pagehide` and `beforeunload`, and call `rollbackUI()` on `!res.ok`.
6. **Never `scale()` dense small-text cards or shift hover `font-weight`:** Scaling cards with `<= 13px` text blurs glyphs (image-only thumbnails/avatars are fine); `translate(-50%, -50%)` causes subpixel blur; hover `font-weight` shifts cause reflow jitter.
7. **Reject accidental near-matches:** If adjacent widths, grays, radii, or icon/text sizes aren't identical, make them clearly distinct (`>= 15%` apart; `h1`/`h2 >= 1.5×` body).
8. **Use `100svh` for scrollable mobile heroes (`100dvh` only for fixed app shells):** `100dvh` jumps while scrolling as the browser address bar hides/shows, though it is valid for fixed non-scrolling app shells and chat composers.
9. **Never animate arrow-key selection movement:** Set `transition: none` on keyboard-driven highlight moves in `Cmd+K` menus and listboxes.
10. **Hover parent, move child (`.box:hover .box-inner`):** Never move the hovered element's own hitbox out from under the cursor (causes enter/leave flicker).
11. **Use `AnimatePresence mode="popLayout"`, not `mode="sync"`, for in-place swaps:** `mode="sync"` keeps exiting nodes in layout flow and makes incoming items jump.

---

## Auditing Workflow (`AUDIT` Mode)

1. **Static Heuristic Hint Scanner:**
   ```bash
   node <skill-folder>/scripts/audit-feelcraft.mjs <target-directory>
   ```
   Strips comments across plain CSS, CSS Modules, Tailwind v3/v4, React/Vue/Svelte/HTML; separates **Hard Errors** (universal a11y/perf/UX bugs that affect score) from **Advisory Hints** (contextual/aesthetic leads with 0 score penalty).
2. **Live Browser DOM Inspector:**
   Inject [scripts/audit-dom-runtime.js](scripts/audit-dom-runtime.js) via `page.evaluate()` to measure hit targets, modern-CSS WCAG 2.2 AA contrast (`rgb()`, `oklch()`, `color-mix()`), `h1`/`h2` near-match ratios, prose measure (`>80ch`), horizontal overflow, wrapped `<button>` labels, thin small text, concentric radii, `tabular-nums`, chunky scrollbars, and motion/a11y media queries.
3. **Reference Blueprints & Assets:**
   - References: [01-cognitive-and-ux-foundations.md](references/01-cognitive-and-ux-foundations.md) · [02-fluid-physics-and-gestures.md](references/02-fluid-physics-and-gestures.md) · [03-visual-hierarchy-and-materials.md](references/03-visual-hierarchy-and-materials.md) · [04-components-and-microinteractions.md](references/04-components-and-microinteractions.md) · [05-accessibility-and-surfaces.md](references/05-accessibility-and-surfaces.md) · [06-kinetic-atlas.md](references/06-kinetic-atlas.md)
   - Stylesheets: [resources/feelcraft.css](resources/feelcraft.css) (core) · [resources/feelcraft-showcase.css](resources/feelcraft-showcase.css) (optional Showcase)
   - Primitives: [examples/feelcraft-primitives.tsx](examples/feelcraft-primitives.tsx) (core) · [examples/feelcraft-showcase.tsx](examples/feelcraft-showcase.tsx) (optional Showcase)

---

## Quick Reference

| Need | Technique | Concrete Value |
| :--- | :--- | :--- |
| Normal / Large text contrast | WCAG 2.2 AA alpha-composited | `>= 4.5:1` normal · `>= 3.0:1` (`>= 24px` or `>= 18.66px` bold) |
| Status & urgency cues | WCAG 1.4.1 Use of Color | Explicit status word + icon, never color alone |
| Hit target / Hit slop | Fitts's Law minimum + `::after` | `>= 44×44px` touch · `>= 36×36px` desktop · `inset: -8px` |
| Primary nav & disabled UI | Discoverability & clarity | Icons + visible labels on primary/bottom nav · explain why disabled buttons are gray |
| Spacing, radii & nav bleed | `4px` grid + concentric + bleed | `Inner < Outer` · $R_{\text{outer}} = R_{\text{inner}} + \text{pad}$ · negative inline bleed on active nav |
| No accidental near-matches | Deliberate visual contrast | Widths/grays/radii `>= 15%` apart or equal · `h1`/`h2 >= 1.5×` body (`h3` `1.15–1.35×` OK) |
| Type scale, weight & tracking | Inverse leading + optical sizing | Display `-0.02em` / `1.05` · body `0` / `1.5` · avoid `100–300` weight on `<14px` |
| Prose, digits, codes & quotes | Typographic precision | `60–75ch` · `tabular-nums` · `slashed-zero` · `hanging-punctuation: first` |
| Buttons & mobile viewport | Layout resilience | `white-space: nowrap` · `scrollWidth <= innerWidth` · `100svh` hero (`100dvh` fixed shell) |
| Optical craft & depth | Visual weight + eased scrims | Nudge asymmetric icons · area-balanced logos · multi-stop scrims · group opacity |
| Translucent floating chrome | `backdrop-filter` + catch-light | `blur(20px) saturate(180%)` · `1px` bright top edge · `mask-image` scroll fade |
| Press feedback | Instant on `pointerdown` (`:active`) | `transform: scale(0.97)` · `100ms ease-out` |
| Hover-lift anti-flicker | Hover parent, move child | `.box:hover .box-inner` (never move hovered hitbox off cursor) |
| 1:1 drag tracking | Pointer Events + `setPointerCapture` | Preserve `grabOffset` · `~10px` hysteresis · `(pos, t)` ring buffer |
| High-freq & keyboard motion | Tabs, row hover, `Cmd+K` arrows | `0–120ms` pointer · `transition: none` on arrow-key selection |
| Medium-freq & A -> B motion | Enter/exit vs on-screen travel | `150–260ms` `ease-out` enter (`140–180ms` exit) · `ease-in-out` A -> B travel |
| Low-freq Showcase / fades | Intentional peak & LQIP motion | `350–450ms` OK for Showcase reveals, LQIP opacity fades & theme ripples (`440ms`) |
| Default UI spring | Critically damped, no overshoot | Apple `damping 1.0, response 0.3–0.4` · Motion `bounce: 0, duration: 0.4` |
| Momentum / flick spring | Slight bounce only after flick | Apple `damping 0.8, response 0.3–0.4` · Motion `bounce: 0.2, duration: 0.4` |
| Flick landing point | Apple exponential projection | `current + (v / 1000) * d / (1 - d)`, `d = 0.998` |
| Boundary resistance | Dimension-aware rubber-banding | `(overshoot * dim * 0.55) / (dim + 0.55 * Math.abs(overshoot))` |
| In-place swaps & icon morphs | Layout-stable transitions | `AnimatePresence mode="popLayout"` · `filter: blur(2px)` on icon crossfade |
| Optimistic undo safety | 5s Undo Toast + keepalive flush | Flush on `pagehide` / `beforeunload` (never `visibilitychange`) + rollback on `!res.ok` |
| Accessibility media queries | 3 independent CSS signals | `prefers-reduced-motion` (`200ms` opacity fade) · `prefers-reduced-transparency` · `prefers-contrast: more` |
| Pre-publish & Visual QA | Viewport + meta + motion check | `375 / 768 / 1440px` · light/dark/RTL · `200%` zoom · OG meta tags · slow-mo review |
