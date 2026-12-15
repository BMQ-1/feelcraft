# 05 · Accessibility, Multimodal Feedback & Multi-Use-Case Surface Adapters

Feelcraft enforces universal WCAG 2.2 AA accessibility across every surface, then adapts interaction ergonomics to the specific platform and product category.

---

## Part I · Deep WCAG 2.2 AA & Multimodal Accessibility

### 1. Three Independent Accessibility Media Queries
Bake all three signals into every component system — never treat reduced motion as "delete all feedback":
- **`@media (prefers-reduced-motion: reduce)`:** Replace slides, springs, parallax, and elastic overshoot with short opacity cross-fades (`transition: opacity 200ms ease; transform: none !important;`) or static state changes. Keep opacity/color cues that aid comprehension.
- **`@media (prefers-reduced-transparency: reduce)`:** Make translucent glass/blur surfaces solid: raise background opacity to opaque and set `backdrop-filter: none`.
- **`@media (prefers-contrast: more)` / `forced-colors: active`:** Use near-solid backgrounds with crisp, defined contrasting borders and ensure custom focus rings remain visible in Windows High Contrast mode.

### 2. WCAG 1.4.1 — Never Communicate Urgency or Status by Color Alone
- Colorblind users cannot rely on red vs. green alone. Always pair semantic color with **explicit status words + an icon**:
  - Bad: Red `"Due Aug 9"` + `"Pay"`
  - Good: `"⚠ Past due"` + `"Pay now"` (or `"✓ Saved"`, `"✕ Card declined"`).

### 3. Semantic Landmarks, Heading Hierarchy & Roving `tabindex`
- **Landmarks:** Structure pages with `<header>`, `<nav aria-label="...">`, `<main>`, `<aside>`, and `<footer>`, plus a skip-to-content link.
- **Heading Hierarchy:** One `<h1>` per view; never skip heading levels (`h1 -> h3`) solely for visual sizing (use utility classes for size).
- **Focus Management & `forced-colors` Focus Ring Trap:** Visible `:focus-visible` (`2px` outline, `2px` offset) on every interactive control — **never remove focus rings**. Never pair `box-shadow` focus rings (e.g., Tailwind `ring-2`) with bare `outline-none` because Windows High Contrast (`forced-colors: active`) strips `box-shadow`, leaving keyboard users blind — always pair `box-shadow` rings with `outline-2 outline-transparent` or use native `:focus-visible` outlines directly. Trap focus inside modals/`Cmd+K` menus and restore focus to the trigger element on `Esc`.
- **Zero State-Change Geometry Shift:** Never mutate `border-width` on `:focus`, `:hover`, `:active`, or selected states (changing `1px` to `2px` shifts layout/text by `1px`). Use `outline`, a `box-shadow` ring + `outline-transparent`, or a constant `border-2 border-transparent` reserved upfront.
- **Roving `tabindex`:** For composite widgets (toolbars, tablists, radio groups, menus, grids), keep `tabIndex={0}` on the single active item and `tabIndex={-1}` on siblings so `Tab` enters/exits the group cleanly while `Arrow` keys move inside it (`transition: none` on arrow-key highlight).

### 4. ARIA Wiring
- **Disclosure & Popovers:** Wire triggers with `aria-expanded`, `aria-controls="<panel-id>"`, and `aria-haspopup`.
- **Form Fields & Errors:** Link helper text and inline errors with `aria-describedby="<err-id>"` and mark invalid fields `aria-invalid="true"`.
- **Live Regions:** Use `role="status"` / `aria-live="polite"` for toasts and async confirmations; reserve `role="alert"` / `aria-live="assertive"` for blocking or destructive errors.

### 5. `200%` Zoom, `320px` Reflow, Zero Horizontal Scroll & RTL
- **Reflow (WCAG 1.4.10):** Every screen must remain usable at `320px` CSS width and `200%` browser zoom with **zero horizontal scroll** (`documentElement.scrollWidth <= window.innerWidth`). Guard long URLs/tokens with `overflow-wrap: anywhere` and keep spacing in `rem`/`em` so Dynamic Type scales proportionally.
- **RTL Parity:** Default to CSS logical properties (`padding-inline`, `margin-inline`, `inset-inline`, `text-align: start`) and mirror directional icons (arrows, chevrons) under `[dir="rtl"]`.

### 6. Vestibular Hazard Guardrails
- **Ban `~0.2 Hz` slow looping oscillations** (one cycle per ~5s is a peak motion-sickness trigger).
- **Ban full-viewport moving backgrounds** and abrupt dark↔light brightness flashes.
- When repositioning large surfaces across the viewport, keep them semi-transparent in transit or fade out/in rather than sliding a full-screen wall.

### 7. Multimodal Feedback (Motion + Audio + Haptics)
Follow Apple's *Designing Audio-Haptic Experiences* triad:
- **Causality:** Fire feedback on the exact causal event (toggle snap, picker detent, commit threshold) and match its physical weight.
- **Harmony:** Sync visual, audio, and haptic cues on the **exact same frame** — never let a CSS transition lag behind a haptic or sound.
- **Utility:** Reserve haptics/sound for meaningful moments (success, error, commit, snap, detent). Over-feedback numbs users to all of it.

---

## Part II · Multi-Use-Case & Platform Surface Adapters

### 1. Mobile Apps & Mobile Web (iOS, Android, Expo, SwiftUI, PWA)
- **Continuous Squircles:** SwiftUI `.clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))`; Expo/iOS `borderCurve: 'continuous'`.
- **Hit Slop & Thumb Zone:** `>= 44×44pt` (iOS) / `48×48dp` (Android); anchor primary actions in the bottom thumb arc; respect `SafeAreaView` / `env(safe-area-inset-*)`.
- **Full-Screen Height (`100svh` vs `100dvh`):** Use `100svh` (with `100vh` fallback) for scrollable mobile heroes/sections so address-bar collapse/expand never jumps the layout; `100dvh` is valid for fixed full-viewport app shells and chat composers that intentionally track chrome/keyboard height.
- **Native Gestures & Velocity:** Run sheet/pan gestures on the UI thread; project snap targets with Apple's exponential decay (`projectMomentum(v, 0.998)`), not naive linear multipliers. Support **interactive 1:1 left-edge swipe-back** and **tap-to-top** on long feeds.
- **Haptic Detents & Tabular Digits:** Pair threshold crossings and picker detents with light system haptics (`UIImpactFeedbackGenerator(.light)` / `Haptics.selectionAsync()`); enable `.monospacedDigit()` / `fontVariant: ['tabular-nums']`.

### 2. SaaS / Enterprise `Operate` Workspaces
- **Quiet Precision:** Static backgrounds, stepped luminance depth + `1px` hairlines, `4px` grid, `400–600` UI weights, `tabular-nums` in all tables/metrics.
- **Speed & Keyboard Power:** `0–120ms` high-frequency transitions, `transition: none` on arrow-key navigation, `Cmd+K` command palette, sticky table headers, optimistic `0ms` mutations with 5s undo toast (`UndoMutationQueue`).
- **Wayfinding:** Every view clearly answers *Where am I? Where can I go? What's there? How do I get out?*

### 3. Marketing, Landing Pages & Portfolios (`Showcase`)
- **Editorial Scale:** Deliberate `700–800` display headlines (`>= 1.5×` body, `-0.02em` tracking, `~1.05` line-height), `100svh` hero framing, readable `60–75ch` copy blocks.
- **Restrained Atmosphere:** At most 1 battery-safe backdrop (`DPR <= 2`, `<= 30fps`, paused offscreen, frozen under `prefers-reduced-motion`) + 1–2 focal motifs from [06-kinetic-atlas.md](06-kinetic-atlas.md).
- **Pre-Publish Polish:** Verify `<title>`, meta description, and `og:image` social preview tags (never ship default `"Create Next App"` metadata).

### 4. E-Commerce & Content Feeds
- **Zero-CLS Media:** Explicit `aspect-ratio` + LQIP/BlurHash placeholders on every product/media card; crossfade skeletons into real content inside identical bounds.
- **Fast Discovery:** Instant filter/search feedback (`<400ms`), velocity-gated chrome hiding (`useVelocityChrome`) on fast downward scroll, elastic overscroll at list ends, `tabular-nums` on prices/counters, and word+icon urgency on stock/shipping states.
- **Sticky Action / Purchase Bar:** On long product detail pages (PDPs), keep price + primary `"Add to cart"` pinned (`position: sticky; bottom: 0`) so users never hunt for the buy button while scrolling specs/reviews.
- **Upfront All-In Total:** Surface subtotal, shipping, and tax early on the cart page/CTA rather than springing surprise fees at the final checkout step.
- **Recently Viewed Persistence:** Keep a lightweight `Recently viewed` strip (`localStorage`) so shoppers can jump back to compared items in one tap.

### 5. AI, Chat & Agentic Streaming UIs
- **Time-to-First-Feedback (`<50ms`):** Acknowledge submission immediately with a quiet phase indicator rather than a fake percentage bar.
- **Respect User Scroll (`isUserScrolledUp`):** Stream tokens progressively (`tabular-nums` on token/latency readouts) and never hijack scroll if the user scrolls up to read earlier output.
- **Interruptible & Responsible:** Always expose an immediate **`Stop`** (`Esc` / `Ctrl+C`) control that aborts cleanly while preserving partial output. Group tool calls in scannable cards and add previews/confirmations/disclaimers before side-effecting or high-risk AI actions.

### 6. Frontend-Supporting API Contracts
- **Doherty (`<400ms`) & Async Handoff:** Target fast p95 reads with `Cache-Control: stale-while-revalidate`. Return `202 Accepted` + operation ID + SSE/poll status for operations `>400ms`.
- **Idempotency & Undo Grace:** Accept `Idempotency-Key` on mutating routes (`POST`/`PATCH`/`DELETE`) so retries and `pagehide`/`beforeunload` keepalive flushes never duplicate records. Back undo with a 5s deferred commit or soft-delete (`deleted_at` + `/restore`).
- **Postel Input Boundaries:** Trim whitespace, apply Unicode NFC, and normalize phone/postal formatting at API schemas instead of rejecting cleanable input.

### 7. CLI, TUI & Developer Tools
- **Doherty in the Terminal (`<50ms`):** Print immediate feedback within `50ms`; lazy-load heavy modules after initial status output.
- **Quiet High-Freq Output:** Zero artificial typing delays or splash banners on `status`/`list`/`diff`. Auto-respect `NO_COLOR` and `--json` when `!process.stdout.isTTY`.
- **Forgiveness & Interruptibility:** Prefer `--dry-run` and logged undo commands (`tool undo <tx-id>`) over `[y/N]` prompt chains. Allow flags before or after positionals, suggest close subcommand typos, right-align numeric columns, and trap `SIGINT` (`Ctrl+C`) to restore cursor visibility cleanly.

### 8. Desktop, Electron, Tauri & Native Shells
- **Window Chrome Safe Zones:** Respect macOS traffic lights (`titleBarStyle: 'hiddenInset'`) and Windows caption button insets.
- **120Hz Frame-Budget Discipline:** Keep pointer-tracking interactions (split-pane resize, canvas pan/zoom, instant filtering) under `8ms`/frame with zero synchronous layout thrashing (batch `getBoundingClientRect` inside `requestAnimationFrame`).

---

## Part III · QA & Code Review Workflow

1. **Static Heuristic Scanner:** Run `node <skill-folder>/scripts/audit-feelcraft.mjs <repo-path>` (comment-stripped scanner with contextual scoping and anti-pattern penalties). Treat matches as diagnostic leads.
2. **Live Browser DOM Inspector:** Inject [scripts/audit-dom-runtime.js](../scripts/audit-dom-runtime.js) via `page.evaluate()` to verify rendered hit targets, alpha-composited WCAG 2.2 AA contrast, concentric radii, `tabular-nums`, `text-wrap`, horizontal overflow, wrapped buttons, and transitions `>320ms` or `transition: all`.
3. **Verification Matrix:** Check `375px / 768px / 1440px`, light + dark + RTL, `200%` zoom, keyboard-only navigation, `prefers-reduced-motion` / `prefers-reduced-transparency`, and slow-motion review of complex motion. File findings with exact code diffs.
