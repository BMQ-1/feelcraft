---
name: feelcraft
description: Frontend design engineering, fluid interaction physics, visual hierarchy, and WCAG 2.2 accessibility skill for Web, Mobile, Desktop, and CLI/TUI interfaces. Use when building, refining, or auditing dashboards, landing pages, forms, data tables, e-commerce feeds, AI chat UIs, gesture-driven UI, spring animations, drag/swipe/sheet interactions, translucent materials, typography, visual polish, or perceived performance. Separates functional engineering invariants (keyboard focus, hit targets, touch parity, reduced motion/transparency/contrast, zero-FOUC theming, semantic forms, optimistic rollback) from proposed visual pattern menus so agents never fall into one rigid template.
license: MIT
metadata:
  logo: logo.svg
  version: 2.3.1
---

# Feelcraft

## Initial Response

If invoked on its own with no request attached, reply only with:
> I'm ready to build, refine, or audit fluid, accessible interfaces across Web, Mobile, Desktop, or CLI/TUI — share your screen, component, or target directory.

Otherwise, start directly on the request.

---

**Mental model:** an interface feels alive when motion starts from the live on-screen value, inherits the user's velocity, projects momentum forward, and stays interruptible at any instant.

Rules are split into two tiers so aesthetic defaults never override a real brand or lock every app into one template:

1. **Functional Invariants (Always Enforced):**
   Keyboard `:focus-visible`, WCAG 2.2 AA contrast (`>= 4.5:1` normal; `>= 3.0:1` large `>= 24px`/`>= 18.66px` bold), WCAG 1.4.1 (never color alone), `>= 44×44px` touch (`36×36px` desktop) hit targets, `@media (hover: hover)` touch parity, 3 a11y media queries (`reduced-motion`, `reduced-transparency`, `contrast: more`), `< 300ms` compositor transitions, interruptible physics, blocking `<head>` dark-mode init (zero FOUC), semantic `<form onSubmit>` + `enterkeyhint`, persistent labels, pausing Toast/Undo on hover/focus/`document.hidden`, `scroll-margin-top`, `scroll-snap-type` carousels, URL-addressable state, honest UI, and optimistic rollback.
2. **Proposed Pattern Menus (Flexible Options — Never One Rigid Template):**
   Neutral ramps (`Graphite`, `Warm Stone`, `Deep Ink`), OTP slot layouts (`3+3` vs `6` uniform vs single chunked), form column rhythm, `Outer >= 2× Inner` spacing, Change Blindness / Honest Labor Illusion cues, and 2nd-gen slop-stacking checks are **starting options**. Always honor an established brand palette, `DESIGN.md`, or editorial/brutalist/playful direction.

---

## Step 0: Fast Path, Strip → Anchor → Vary & State-Machine First

1. **Scope Fast Path (Zero Over-Ceremony):**
   - **Bug fix / small tweak / single component:** Enforce **Tier 1 Functional Invariants** + only the 1–2 relevant passes. Skip Domain Thesis, `DESIGN.md`, routing, and Pass 6 ceremony.
   - **New screen / feature / redesign:** Run **Strip → Anchor → Vary** + **State-Machine First** + relevant passes + quick viewport/keyboard check.
   - **Greenfield app / full audit:** Run all 6 passes + **Self-Critique Gate** + static/live auditors.
2. **Strip → Anchor → Vary & Slop-vs-Brand Gate (Rule of 3):**
   - **Rule of 3:** One visual cliché can be an intentional brand choice; **stacking 3+ unprompted clichés** (fake pulsing live dots, `→` on every button, pill above every heading, 3-icon-card rows, `Instrument Serif`/cream/staccato copy) triggers **Strip & Re-Anchor**.
   - **Anchor:** Before writing greenfield CSS, write a 1-line **Domain Thesis** locking **Surface**, **Type Personality**, **Density**, and **1 Accent**, then **Vary** section rhythm.
3. **State-Machine First:** Define all **5 states** (`Empty`, `Loading`, `Populated`, `Error + Retry`, `In-Flight / Optimistic`) + edge data (long names/URLs, zero counts, missing avatars) before writing UI code.
4. **Use-Case Routing & Progressive Disclosure:**

   | Use Case | Mode | Read These Blueprints When Building |
   | :--- | :--- | :--- |
   | **SaaS / Dashboards / Tools** | `Operate` | [03 Visual & Materials](references/03-visual-hierarchy-and-materials.md) · [04 Components](references/04-components-and-microinteractions.md) |
   | **Marketing / Landing / Portfolio** | `Showcase` | [03 Visual & Materials](references/03-visual-hierarchy-and-materials.md) · [06 Kinetic Atlas](references/06-kinetic-atlas.md) |
   | **Mobile Web / Native Apps** | `Operate`/`Showcase` | [02 Fluid Physics](references/02-fluid-physics-and-gestures.md) · [05 A11y & Surfaces](references/05-accessibility-and-surfaces.md) |
   | **E-commerce / Content Feeds** | `Operate` | [03 Visual & Materials](references/03-visual-hierarchy-and-materials.md) · [04 Components](references/04-components-and-microinteractions.md) · [05 Surfaces](references/05-accessibility-and-surfaces.md) |
   | **AI / Chat / Agentic UIs** | `Operate` | [01 UX Foundations](references/01-cognitive-and-ux-foundations.md) · [05 A11y & Surfaces](references/05-accessibility-and-surfaces.md) |
   | **Desktop Shells / CLI / TUI** | `Operate` | [05 A11y & Surfaces](references/05-accessibility-and-surfaces.md) |
   | **Framework Wiring** | Any | [STACK-RECIPES.md](adapters/STACK-RECIPES.md) (Next.js/TW v4, shadcn/Radix/Base UI, Sonner, RN/Expo, Vue/Svelte) |

   *(Adopt existing tokens/`DESIGN.md` first. Only use `ask_question` when 2–3 greenfield directions fit equally well.)*

---

## The 6 Engineering Passes (`BUILD` & `REFINEMENT`)

- **Pass 1 — Color, Materials, Depth & `4px` Grid** *(Read [03-visual-hierarchy-and-materials.md](references/03-visual-hierarchy-and-materials.md); CSS: [resources/feelcraft.css](resources/feelcraft.css))*
  Enforce WCAG 2.2 AA + 1.4.1 (words + icon) and same-hue grays. Stepped dark-mode luminance + `1px` hairlines; floating glass uses `blur(20px) saturate(180%)` + `1px` catch-light + `mask-image` scroll fades (never stack light glass). Use multi-stop eased scrims, tinted shadows on colored surfaces, parent-level group opacity, `4px` logical spacing (shared `--fc-page-gutter`, `padding >= gap`, `Outer >= 2× Inner`), negative-bleed active nav, `color-scheme`, thin scrollbars, `scroll-margin-top` on `[id]`, and `100svh` scrollable heroes (`100dvh` fixed shells).
- **Pass 2 — Typography, Optical Craft, Icons & Copy** *(Read [03-visual-hierarchy-and-materials.md](references/03-visual-hierarchy-and-materials.md))*
  `400–600` weights for `Operate` (`700–800` display); avoid `100–300` on `<14px`. Scale `h1`/`h2 >= 1.5×` body (`h3` `1.15–1.35×` OK in dense dashboards). Apply inverse leading, size-specific tracking, `font-optical-sizing: auto`, `60–75ch` measure, `tabular-nums`, `slashed-zero`, `hanging-punctuation: first`, `white-space: nowrap` buttons, `text-wrap: balance`/`pretty`, and `-webkit-font-smoothing: antialiased`. Obey concentric radii ($R_{\text{outer}} = R_{\text{inner}} + \text{pad}$), optically nudge asymmetric icons, area-balance logo strips, use one line-icon set in `Operate` chrome, write specific nav labels with metric baselines, and never fabricate vanity stats or fake pulsing live dots.
- **Pass 3 — Ergonomics, Accessibility & Forgiving Forms** *(Read [01-cognitive-and-ux-foundations.md](references/01-cognitive-and-ux-foundations.md) for Serial Position, Recognition over Recall, Zeigarnik drafts, Safe Defaults & Common Region; [04-components-and-microinteractions.md](references/04-components-and-microinteractions.md); [05-accessibility-and-surfaces.md](references/05-accessibility-and-surfaces.md); Helpers: [examples/feelcraft-primitives.tsx](examples/feelcraft-primitives.tsx))*
  Enforce `>= 44×44px` touch (`36×36px` desktop) hit targets, `env(safe-area-inset-*)`, icons + visible labels on primary/bottom nav, `:focus-visible` (pair `box-shadow` rings with `outline-transparent` for `forced-colors`; never mutate `border-width` on state change), modal focus traps, landmarks/roving `tabindex`, `@media (hover: hover)`, and all 3 a11y media queries. Wrap inputs in `<form onSubmit>` with persistent top labels, `enterkeyhint`, Postel/Tesler forgiveness, lazy `blur` validation with examples, URL-synced view state, explained disabled buttons (*"Says why gray"*), `useSafeTriangleSubmenu`, and Tooltip Skip-Delay (`400ms` first, `0ms` & no anim warm). Pick from Proposed Menus for form rhythm and OTP layout (`3+3` vs `6` uniform vs single chunked, `one-time-code` + paste-split + optional auto-submit).
- **Pass 4 — Perceived Speed, Attention & Mutation Safety** *(Read [04-components-and-microinteractions.md](references/04-components-and-microinteractions.md))*
  Apply `0ms` optimistic UI + `Idempotency-Key` + width-locked submit. **Zero Dead-Pause Navigation:** never `await` network data before starting a route/drawer/detail transition (or wait for `onAnimationComplete` to hydrate); open immediately (`<= 100ms`) with known optimistic shell data + same-bounds skeletons and hydrate in parallel. Derive unread badges from a single source of truth (hide at `0`, clear optimistically). Replace `window.confirm()` on reversible deletes with a 5s Undo Toast (`UndoMutationQueue`): **pause on `:hover`, `:focus-within`, and `document.hidden`**, flush `keepalive: true` only on `pagehide`/`beforeunload`, and call `rollbackUI()` on `!res.ok`. Use hold/slide/type-to-confirm for irreversible deletes, SWR, delayed (`120ms`) skeletons, `aspect-ratio` + LQIP, `filter: blur(2px)` icon crossfades, choreographed empty states, Change Blindness cues, and Honest Labor Illusion milestones (never fake delays).
- **Pass 5 — Fluid Motion Physics, Gestures & Zero-FOUC Theming** *(Read [02-fluid-physics-and-gestures.md](references/02-fluid-physics-and-gestures.md); Showcase: [06-kinetic-atlas.md](references/06-kinetic-atlas.md), [feelcraft-showcase.css](resources/feelcraft-showcase.css), [feelcraft-showcase.tsx](examples/feelcraft-showcase.tsx))*
  Respond on `pointerdown` (`scale(0.97)`, `100ms`). Track drags 1:1 with `setPointerCapture` + `grabOffset` + velocity ring buffer + `~10px` hysteresis; snap carousels via `scroll-snap-type: x mandatory` (`scroll-snap-stop: always` for 1-at-a-time decks, `normal` for browse rails). Keep transitions interruptible from live presentation values using critically damped springs (slight bounce only after flick), Apple `projectMomentum`, and `rubberBandApple`. Gate timing by frequency (`0–120ms` high / `transition: none` arrows; `150–260ms` `ease-out` enter/exit & `ease-in-out` A→B; `350–450ms` OK for low-freq Showcase/LQIP/theme ripples). Init dark mode in a blocking `<head>` script (zero FOUC), avoid `transition-all`/layout animation, and prevent vestibular hazards.
- **Pass 6 — Self-Critique Gate, Additive Subtraction & Pre-Publish QA** *(Read [01-cognitive-and-ux-foundations.md](references/01-cognitive-and-ux-foundations.md) & [05-accessibility-and-surfaces.md](references/05-accessibility-and-surfaces.md))*
  Strip unnecessary chrome (*"if in doubt, cut it"*), verify Rule of 3 slop-stacking, all 5 states, 4 wayfinding questions, zero near-matches, zero horizontal mobile overflow (`scrollWidth <= innerWidth`), no wrapped `<button>` labels, real `<title>`/description/`1200×630` `og:image`, slow-mo motion review, and `375 / 768 / 1440px` × light/dark/RTL × `200%` zoom × keyboard-only × 3 a11y media queries.

---

## LLM API-Trap Guardrails

1. **Motion `damping` != Apple damping ratio:** Use `{ type: 'spring', bounce: 0, duration: 0.4 }` by default; `bounce: 0.2` only after a flick.
2. **Momentum projection != `v² / (2a)`:** Use Apple exponential decay `(v / 1000) * d / (1 - d)` (`d = 0.998`).
3. **CSS transitions / `@keyframes` break interruptibility:** Use velocity-carrying springs from the live presentation transform for gesture-driven UI.
4. **Never snap dragged elements to center:** Capture `grabOffset = e.clientY - rect.top` with `setPointerCapture`.
5. **Never flush undo on `visibilitychange`:** Pause on `document.hidden`/hover/focus; flush `keepalive: true` only on `pagehide`/`beforeunload` + rollback on `!res.ok`.
6. **Never `scale()` dense small-text cards or shift hover `font-weight`:** Causes glyph blur/reflow (image-only thumbnails OK); avoid `translate(-50%, -50%)` on text.
7. **Reject accidental near-matches:** Adjacent widths/grays/radii should be equal or `>= 15%` apart; `h1`/`h2 >= 1.5×` body.
8. **Use `100svh` for scrollable heroes (`100dvh` only for fixed app shells):** Avoids mobile address-bar scroll jump.
9. **Never animate arrow-key selection:** Set `transition: none` on keyboard moves in `Cmd+K`/listboxes.
10. **Hover parent, move child (`.box:hover .box-inner`):** Prevents hitbox enter/leave flicker.
11. **Use `AnimatePresence mode="popLayout"`, not `mode="sync"`:** Keeps in-place swaps layout-stable.
12. **Never init dark mode only after hydration:** Use a blocking `<script>` in `<head>` before first paint (zero FOUC).
13. **Never build forms with `<div>` + `<button onClick>`:** Wrap in `<form onSubmit>` so `Enter` submits natively.
14. **Never mutate `border-width` on state change or strip `outline` on `box-shadow` rings:** Mutating `border-width` shifts layout; pair `ring-2` with `outline-2 outline-transparent` for `forced-colors`.
15. **Never `await` data before starting navigation/drawer transitions (or wait for `onAnimationComplete` to hydrate):** Open immediately (`<= 100ms`) with known shell data + skeletons and hydrate in parallel.

---

## Auditing Workflow (`AUDIT` Mode)

1. **Static Scanner:** `node <skill-folder>/scripts/audit-feelcraft.mjs <target-dir>` — strips comments across CSS/TW/React/Vue/Svelte/HTML; separates **Hard Errors** from `0%`-penalty **Advisory Hints** (including 2nd-gen slop-stacking).
2. **Live Browser DOM Inspector:** Inject [scripts/audit-dom-runtime.js](scripts/audit-dom-runtime.js) via `page.evaluate()`, OR run the automated Playwright runner:
   ```bash
   node <skill-folder>/scripts/audit-live-url.mjs <url> [--out <dir>] [--json]
   ```
   Tests `375×812` & `1440×900` × light/dark, dark-mode reload FOUC, modern CSS Color 4 contrast, hit targets, overflow, wrapped buttons, and a11y media queries.

---

## Quick Reference

| Need | Technique | Concrete Value |
| :--- | :--- | :--- |
| Text contrast & status | WCAG 2.2 AA + 1.4.1 | `>= 4.5:1` normal · `>= 3.0:1` large · words + icon (never color alone) |
| Hit targets & nav labels | Fitts + discoverability | `>= 44×44px` touch (`36×36px` desktop) · `inset: -8px` · icons + labels on primary nav |
| Semantic forms & disabled | Native submit + clarity | `<form onSubmit>` · top labels · `enterkeyhint` · explain why disabled buttons are gray |
| Grid, proximity & radii | `4px` grid + concentric | `Outer >= 2× Inner` heuristic · $R_{\text{outer}} = R_{\text{inner}} + \text{pad}$ · bleed active nav |
| Sticky anchor & snap | CSS scroll invariants | `scroll-margin-top: calc(var(--fc-header-h, 64px) + 24px)` · `scroll-snap-type: x mandatory` |
| Hierarchy & typography | Inverse leading + optical | `h1`/`h2 >= 1.5×` · display `-0.02em`/`1.05` · body `0`/`1.5` · no `100–300` `<14px` |
| Precision text & buttons | Readability + resilience | `60–75ch` · `tabular-nums` · `slashed-zero` · `white-space: nowrap` · `100svh` hero |
| Translucent chrome | `backdrop-filter` + mask | `blur(20px) saturate(180%)` · `1px` top catch-light · `mask-image` scroll fade |
| Zero dark-mode FOUC | Pre-paint `<head>` script | Synchronous theme class/attr script before first paint |
| Press, hover & drag | Instant + 1:1 tracking | `:active scale(0.97)` `100ms` · `.box:hover .box-inner` · `grabOffset` + `~10px` hysteresis |
| Timing & keyboard nav | Frequency-gated | `0–120ms` high (`transition: none` arrows) · `150–260ms` `ease-out` / `ease-in-out` A→B |
| Springs & momentum | Critically damped + decay | Default `bounce: 0, duration: 0.4` · flick `bounce: 0.2` · `project(v, 0.998)` |
| Boundary resistance | Dimension-aware rubber | `(overshoot * dim * 0.55) / (dim + 0.55 * Math.abs(overshoot))` |
| Swaps, icons & undo | Layout-stable + safe | `mode="popLayout"` · `blur(2px)` icon crossfade · pause toast on hover/focus/hidden |
| A11y & Pre-publish QA | 3 queries + Rule of 3 | `reduced-motion/transparency` + `contrast: more` · `375/768/1440px` · `1200×630` `og:image` |
