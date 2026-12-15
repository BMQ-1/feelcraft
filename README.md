<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg" />
  <img alt="Feelcraft v2.0 — Design-Engineering Skill for AI Coding Agents" src="./assets/hero-light.svg" width="100%" />
</picture>

<br />
<br />

<p>
  <strong>Full-spectrum UI/UX design-engineering, fluid interaction physics, visual hierarchy &amp; WCAG 2.2 accessibility skill for AI coding agents.</strong>
</p>

<p>
  <code>v2.3.0</code> &nbsp;&middot;&nbsp;
  <code>MIT</code> &nbsp;&middot;&nbsp;
  <code>WCAG 2.2 AA</code> &nbsp;&middot;&nbsp;
  <code>Zero Dependencies</code> &nbsp;&middot;&nbsp;
  <code>Claude &middot; Cursor &middot; Codex &middot; Antigravity</code>
</p>

<p>
  <a href="#quick-install">Install</a> &nbsp;&middot;&nbsp;
  <a href="#how-it-works">Fast Path</a> &nbsp;&middot;&nbsp;
  <a href="#modular-blueprints--split-code-kits">Blueprints</a> &nbsp;&middot;&nbsp;
  <a href="#split-code-kits">Code Kits</a> &nbsp;&middot;&nbsp;
  <a href="#dual-auditors-static--live-dom">Auditors</a>
</p>

</div>

<p align="center">
  <img src="./assets/divider-kinematic.svg" width="100%" alt="" />
</p>

## Why Feelcraft v2.3

Most UI prompts either dump vague aesthetic advice or force one rigid house style onto every product. Feelcraft separates **non-negotiable functional invariants** from **proposed visual pattern menus** — and pairs **Strip → Anchor → Vary** with a **Slop-vs-Brand Gate (Rule of 3)** so it never fights a real brand or falls into one repetitive AI template.

| Functional Invariants (Always Enforced) | Proposed Pattern Menus (Flexible Options) |
| :--- | :--- |
| **WCAG 2.2 AA Contrast &amp; Use of Color** (`>= 4.5:1` normal, `>= 3.0:1` large; never color alone) | **Strip → Anchor → Vary** (1-line Domain Thesis locking Surface, Type, Density &amp; 1 Accent) |
| **3 Independent A11y Media Queries** (`prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast`) | **Slop-vs-Brand Gate (Rule of 3)** (one cliché can be brand; stacking 3+ triggers Strip &amp; Re-Anchor) |
| **Motor Ergonomics &amp; Touch Parity** (`>= 44×44px` touch / `36×36px` desktop, `:focus-visible`, `@media (hover: hover)`) | **State-Machine First** (`Empty`, `Loading`, `Populated`, `Error+Retry`, `In-Flight` defined before UI code) |
| **Interruptible Fluid Physics &amp; Zero-FOUC Theme** (`< 300ms` compositor, `grabOffset`, `scroll-snap-type`, blocking `<head>` theme init) | **Proposed Pattern Menus** (OTP `3+3` vs `6` uniform vs single spaced; `Outer >= 2× Inner` heuristic; Change Blindness cues) |
| **Semantic Forms &amp; Safe Mutations** (`<form onSubmit>`, `enterkeyhint`, persistent labels, `scroll-margin-top`, pause Toast/Undo on hover/focus/`document.hidden`) | **Honest UI &amp; Brand Precedence** (no fake live dots or vanity stats; honors existing `DESIGN.md` / editorial / playful brands) |

<p align="center">
  <img src="./assets/divider-contour.svg" width="100%" alt="" />
</p>

## Built for Every Surface

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/use-cases-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/use-cases-light.svg" />
  <img alt="Feelcraft v2.0 Use-Case Bento across SaaS, Landing Pages, Mobile, E-Commerce, AI Chat, and Desktop/CLI" src="./assets/use-cases-light.svg" width="100%" />
</picture>
</div>

<br />

| Surface | Default Mode | Primary Focus | Key Blueprints |
| :--- | :--- | :--- | :--- |
| **SaaS &amp; Dashboards** | `Operate` | Data tables, 8 sidebar architectures, `Cmd+K`, optimistic undo, zero-CLS skeletons | [03](./feelcraft/references/03-visual-hierarchy-and-materials.md) &middot; [04](./feelcraft/references/04-components-and-microinteractions.md) |
| **Marketing &amp; Portfolios** | `Showcase` | `h1`/`h2 >= 1.5×` display hierarchy, `100svh` hero, optical logo balance, OG meta tags | [03](./feelcraft/references/03-visual-hierarchy-and-materials.md) &middot; [06](./feelcraft/references/06-kinetic-atlas.md) |
| **Mobile Web &amp; Native** | `Operate` / `Showcase` | Thumb-zone Fitts, `100svh`/`100dvh`, swipe-back/sheets, rubber-banding, haptics, tap-to-top | [02](./feelcraft/references/02-fluid-physics-and-gestures.md) &middot; [05](./feelcraft/references/05-accessibility-and-surfaces.md) |
| **E-Commerce &amp; Feeds** | `Operate` | Same-bounds skeletons, LQIP/BlurHash, sticky purchase bar, upfront total, eased image scrims | [03](./feelcraft/references/03-visual-hierarchy-and-materials.md) &middot; [04](./feelcraft/references/04-components-and-microinteractions.md) &middot; [05](./feelcraft/references/05-accessibility-and-surfaces.md) |
| **AI / Chat / Agentic** | `Operate` | `< 50ms` ack, `isUserScrolledUp` stream lock, `Stop` abort, tool cards, transparent disclaimers | [01](./feelcraft/references/01-cognitive-and-ux-foundations.md) &middot; [05](./feelcraft/references/05-accessibility-and-surfaces.md) |
| **Desktop Shells &amp; CLI/TUI** | `Operate` | Window safe zones, `120Hz` (`< 8ms`) frame budget, `< 50ms` terminal ack, `--dry-run` / `NO_COLOR` | [05](./feelcraft/references/05-accessibility-and-surfaces.md) |

<p align="center">
  <img src="./assets/divider-kinematic.svg" width="100%" alt="" />
</p>

## How It Works

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/architecture-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/architecture-light.svg" />
  <img alt="Feelcraft v2.0 3-Tier Fast Path and 6-Pass Architecture" src="./assets/architecture-light.svg" width="100%" />
</picture>
</div>

<br />

### 3-Tier Fast Path (Zero Over-Ceremony)

| Scope Tier | When to Use | What Feelcraft Runs |
| :--- | :--- | :--- |
| **1. Fast Fix** | 10-line bug fix, spacing tweak, or single component | Tier 1 Universal rules + only the 1–2 relevant passes. Skips `DESIGN.md`, routing, and Pass 6 ceremony. |
| **2. Feature / Screen** | New page, flow, modal, or component redesign | Use-Case Routing + relevant passes + quick `375 / 768 / 1440px` &amp; keyboard check. |
| **3. Greenfield / Audit** | New multi-screen app or full codebase review | All 6 passes (Color &amp; Materials, Typography &amp; Optical Craft, Ergonomics &amp; A11y, Perceived Speed, Fluid Physics, Additive Subtraction &amp; Visual QA) + static/DOM auditors. |

<p align="center">
  <img src="./assets/divider-contour.svg" width="100%" alt="" />
</p>

## Quick Install

Install globally with **zero cloning** — every method below pulls Feelcraft directly from GitHub:

```bash
# Universal CLI (installs across your coding agents)
npx skills add BMQ-1/feelcraft -g
```

**macOS / Linux / Git Bash** (auto-detects Antigravity, Codex, Claude Code, Cursor &amp; `.agents`):

```bash
curl -fsSL https://raw.githubusercontent.com/BMQ-1/feelcraft/main/install.sh | bash
```

**Windows PowerShell** (auto-detects Antigravity, Codex, Claude Code, Cursor &amp; `.agents`):

```powershell
irm https://raw.githubusercontent.com/BMQ-1/feelcraft/main/install.ps1 | iex
```

**Zero-Clone Rules Drop-In (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules/feelcraft.mdc`, web/IDE system prompts):**
Open or copy [UNIVERSAL-ADAPTERS.md](./feelcraft/adapters/UNIVERSAL-ADAPTERS.md) directly from the [raw URL](https://raw.githubusercontent.com/BMQ-1/feelcraft/main/feelcraft/adapters/UNIVERSAL-ADAPTERS.md), or append it to your project rules in one line:

```bash
curl -fsSL https://raw.githubusercontent.com/BMQ-1/feelcraft/main/feelcraft/adapters/UNIVERSAL-ADAPTERS.md >> AGENTS.md
```

### Check &amp; Update

- **Universal CLI (`npx skills`):** If you installed via `npx skills add`, check with `npx -y skills check` and update with `npx -y skills update`.
- **Shell / PowerShell installers:** Re-run the `curl` or `irm` one-liner above — both installers detect your installed version and report `Updated Feelcraft vOld -> vNew` (or `already on latest`).
- **Opt-in version checker (works globally with zero repo clone):**
  ```bash
  # macOS / Linux / Git Bash
  node ~/.agents/skills/feelcraft/scripts/check-update.mjs
  ```
  ```powershell
  # Windows PowerShell
  node "$HOME\.agents\skills\feelcraft\scripts\check-update.mjs"
  ```
- **Release alerts:** Click **Watch → Custom → Releases** on GitHub to get notified whenever a new version ships.

<details>
<summary>Invocation examples (Antigravity, Claude Code, Codex, Cursor)</summary>

- **Antigravity / Claude Code:** `/feelcraft` or *"Build a billing settings screen using feelcraft"*
- **OpenAI Codex:** `$feelcraft` or *"Use $feelcraft to audit and polish this app"*
- **Audit any codebase:** *"Run feelcraft in audit mode on this repo"*
- **Project-local install:** `npx skills add BMQ-1/feelcraft`

</details>

<p align="center">
  <img src="./assets/divider-kinematic.svg" width="100%" alt="" />
</p>

## Modular Blueprints &amp; Split Code Kits

### 6 Reference Blueprints

| # | Blueprint | Focus | File |
| :- | :--- | :--- | :--- |
| **01** | **Cognitive &amp; UX Foundations** | 19 cognitive laws (incl. Serial Position, Recognition over Recall, Zeigarnik drafts, Safe Defaults, Common Region/Connectedness), 8 Design Foundations, Wayfinding 4Q, Additive Subtraction &amp; use-case playbook | [01-cognitive-and-ux-foundations.md](./feelcraft/references/01-cognitive-and-ux-foundations.md) |
| **02** | **Fluid Physics &amp; Gestures** | Frequency-gated `< 300ms` timing, Apple spring presets &amp; exponential momentum projection, dimension-aware rubber-banding, `grabOffset`, interruptibility, `100svh`/`100dvh`, velocity-gated chrome &amp; theme switches | [02-fluid-physics-and-gestures.md](./feelcraft/references/02-fluid-physics-and-gestures.md) |
| **03** | **Visual Hierarchy &amp; Materials** | Same-hue neutral ramps, `DESIGN.md` token extraction, "No Accidental Near-Matches", translucent glass + `mask-image` scroll fades, optical alignment &amp; logo balance, eased scrims, typography precision &amp; responsive layouts | [03-visual-hierarchy-and-materials.md](./feelcraft/references/03-visual-hierarchy-and-materials.md) |
| **04** | **Components &amp; Micro-Interactions** | Data tables, forms/wizards (live password strength + 1s peek, explained disabled states), overlays, toast stacking, 8 sidebars, Undo Queue, OTP split, Safe Triangle, connected steppers, swipe-to-action, slide/type-to-confirm &amp; stack notes | [04-components-and-microinteractions.md](./feelcraft/references/04-components-and-microinteractions.md) |
| **05** | **Accessibility &amp; Surfaces** | 3-query a11y, WCAG 1.4.1, landmarks, roving `tabindex`, `200%` zoom/`320px` reflow, RTL, vestibular/multimodal safety &amp; adapters for Mobile, API, CLI/TUI, AI/Chat, Desktop, SaaS, Landing &amp; E-Commerce | [05-accessibility-and-surfaces.md](./feelcraft/references/05-accessibility-and-surfaces.md) |
| **06** | **Kinetic Craft Atlas** | Optional `Showcase` motifs (gliding pills, directional hovers, 6-wedge `atan2` radial wheels, rubber scrubbers, arc lift, shared-element container transforms), 8 context surfaces &amp; 5 battery-safe backdrops | [06-kinetic-atlas.md](./feelcraft/references/06-kinetic-atlas.md) |

### Split Code Kits

Core `Operate` tokens and primitives stay lean and cleanly separated from optional `Showcase` layers:

| File | Layer | Contents |
| :--- | :--- | :--- |
| [feelcraft/SKILL.md](./feelcraft/SKILL.md) | Entry | Lean (`<= 16 KB`) progressive-disclosure workflow: 3-Tier Fast Path, Strip → Anchor → Vary, State-Machine First, 14 API Traps &amp; Quick Reference |
| [feelcraft/adapters/STACK-RECIPES.md](./feelcraft/adapters/STACK-RECIPES.md) | Recipes | Copy-paste integration for Next.js + Tailwind v4, shadcn/Radix/Base UI, Sonner + `UndoMutationQueue`, React Native/Expo, Vue/Svelte |
| [feelcraft/resources/feelcraft.css](./feelcraft/resources/feelcraft.css) | Core CSS | 45 `--fc-*` tokens (incl. `--fc-page-gutter`), same-hue ramps, `.fc-glass`, `.fc-scroll-fade`, `.fc-anchor-target`, `.fc-snap-x` / `.fc-snap-stop-always`, 3-query a11y, bleed nav, eased scrims &amp; theme switches |
| [feelcraft/resources/feelcraft-showcase.css](./feelcraft/resources/feelcraft-showcase.css) | Showcase CSS | Optional layer: directional hover wipe, async submit pill, rubber scrubber, artboard stage &amp; 6-wedge radial wheel |
| [feelcraft/examples/feelcraft-primitives.tsx](./feelcraft/examples/feelcraft-primitives.tsx) | Core TSX | 22 exports: Safe Triangle, `OtpInput`, `UndoMutationQueue` (with hover/focus/hidden pause), `projectMomentum`, `rubberBandApple`, `relativeSpringVelocity`, `createVelocityTracker`, `computeGrabOffset`, `useVelocityChrome`, `useHoldToConfirm` &amp; theme switchers |
| [feelcraft/examples/feelcraft-showcase.tsx](./feelcraft/examples/feelcraft-showcase.tsx) | Showcase TSX | 7 exports: ray-intersected directional hover (`detectBoxEntryEdge`, `bindDirectionalHover`), `computeRubberScrub` &amp; radial `atan2` wheel solvers |
| [feelcraft/agents/openai.yaml](./feelcraft/agents/openai.yaml) | Manifest | OpenAI Codex UI metadata manifest |
| [evals/README.md](./evals/README.md) | Evals | Reproducible before/after A/B LLM benchmark suite (`evals/prompts.json` + `evals/score-eval.mjs`) |

<p align="center">
  <img src="./assets/divider-contour.svg" width="100%" alt="" />
</p>

## Dual Auditors (Static + Live DOM)

Feelcraft ships two zero-dependency auditors designed to catch real accessibility and physics bugs without punishing intentional brand aesthetics.

### 1. Static Heuristic Hint Scanner (`audit-feelcraft.mjs`)

Scans plain CSS, CSS Modules, Tailwind v3/v4, React, Vue, Svelte, and HTML after stripping comments, and cleanly separates:
- **Hard Errors (affect score):** Universal engineering &amp; accessibility bugs (`focus-ring-removed`, `state-border-width-shift`, `transition-all`, `layout-animation`, `hover-only-trap`, `hover-font-weight`, `thin-small-text`, `animate-presence-sync`, `blocking-confirm`, `linear-spatial`, `scale-zero-entrance`).
- **Advisory Hints (`0%` score penalty):** Contextual, aesthetic, and **2nd-gen slop-stacking** leads (`100dvh`, `hover:scale-105`, `duration-500`, brand gradients/glows, tracked uppercase, emoji, fake pulsing green status dots) reported for human judgment without tanking your score.

```bash
node feelcraft/scripts/audit-feelcraft.mjs /path/to/your/project
node feelcraft/scripts/audit-feelcraft.mjs /path/to/your/project --json
```

### 2. Live Browser DOM Inspector &amp; Automated URL Runner (`audit-dom-runtime.js` / `audit-live-url.mjs`)

Inject [feelcraft/scripts/audit-dom-runtime.js](./feelcraft/scripts/audit-dom-runtime.js) via Playwright `page.evaluate()`, Chrome DevTools, or Puppeteer — or run the zero-hard-dependency Playwright CLI [feelcraft/scripts/audit-live-url.mjs](./feelcraft/scripts/audit-live-url.mjs) to test `375×812` &amp; `1440×900` × light/dark, dark-mode reload FOUC, modern-CSS WCAG 2.2 AA contrast (`rgb()`, `oklch()`, `color-mix()`), hit targets, horizontal overflow, wrapped `<button>` labels, thin small text, and 3-query a11y media support:

```bash
node feelcraft/scripts/audit-live-url.mjs http://localhost:3000 --out ./audit-shots
```

<p align="center">
  <img src="./assets/divider-kinematic.svg" width="100%" alt="" />
</p>

## Deep Dives

<details>
<summary>14 LLM API-Trap Guardrails (bugs AI coding agents repeatedly make)</summary>

1. **Motion `damping` != Apple damping ratio** — In Motion/Framer Motion, `damping` is a raw physics coefficient; use `{ type: 'spring', bounce: 0, duration: 0.4 }` by default and `bounce: 0.2` only after a flick.
2. **Momentum projection != `v² / (2a)`** — Use Apple's exponential decay `(v / 1000) * d / (1 - d)` (`d = 0.998`) to pick snap targets.
3. **CSS transitions / `@keyframes` break mid-flight interruptibility** — Use velocity-carrying springs starting from the live presentation transform for gesture-driven UI.
4. **Never snap dragged elements to pointer center** — Preserve `grabOffset = e.clientY - rect.top` with `setPointerCapture`.
5. **Never flush undo queues on `visibilitychange`** — Pause timers when `document.hidden` / hovered / focused, flush `keepalive: true` commits only on `pagehide`/`beforeunload`, and roll back UI on `!res.ok`.
6. **Never `scale()` dense small-text cards or shift hover `font-weight`** — Scaling `<= 13px` text blurs glyphs (image-only thumbnails are fine); `translate(-50%, -50%)` causes subpixel blur.
7. **Reject accidental near-matches** — Adjacent widths, grays, radii, and `h1`/`h2` vs. body should be equal or clearly distinct (`>= 15%` / `>= 1.5×`).
8. **Use `100svh` for scrollable mobile heroes (`100dvh` only for fixed app shells)** — Prevents address-bar scroll jump on landing pages while allowing pinned mobile chat/app shells.
9. **Never animate arrow-key selection movement** — Set `transition: none` on keyboard-driven highlight moves in `Cmd+K` menus and listboxes.
10. **Hover parent, move child (`.box:hover .box-inner`)** — Prevents hitbox flicker when translating elements on hover.
11. **Use `AnimatePresence mode="popLayout"`, not `mode="sync"`** — Keeps in-place swaps layout-stable without jumping.
12. **Never initialize dark mode only inside React `useEffect` / hydration** — Use a tiny blocking `<script>` in `<head>` before first paint to eliminate dark-mode reload flash (FOUC).
13. **Never build forms with `<div>` + `<button onClick>` instead of `<form onSubmit>`** — Bare `<div>` wrappers silently break native `Enter`-to-submit and browser autofill semantics.
14. **Never mutate `border-width` on state change or strip `outline` on `box-shadow` rings** — Mutating `border-width` on `:focus`/`:hover` shifts layout (`state-border-width-shift`); pair `ring-2` with `outline-2 outline-transparent` so `forced-colors` keeps focus visible.

</details>

<details>
<summary>What's new in Feelcraft v2.3.0</summary>

- **5 Code-Changing Cognitive Laws (`01-`):** Added Serial Position Effect, Recognition Over Recall (active filter chips, explicit target names in confirmations), Zeigarnik Effect (draft persistence + resume), Default Effect (safe, honest smart defaults), and Common Region / Uniform Connectedness (grouping without card-box bloat).
- **Zero Geometry-Shift &amp; `forced-colors` Integrity:** Added `state-border-width-shift` Hard Error to `audit-feelcraft.mjs`, `outline-2 outline-transparent` `forced-colors` ring guardrail in `05-` &amp; `STACK-RECIPES.md`, and Single-Source-of-Truth unread/notification badge rules + unread row cue menu in `04-`.
- **Layout &amp; Carousel Polish:** Added shared `--fc-page-gutter` + `padding >= gap` container discipline and `.fc-snap-stop-always` (`scroll-snap-stop: always` vs. `normal` carousel menu) in `02-`, `03-`, and `feelcraft.css`.
- **v2.2.x Foundation:** Lean `<= 16 KB` `SKILL.md`, `audit-live-url.mjs` Playwright runner, `STACK-RECIPES.md`, `evals/` benchmark suite, and opt-in `check-update.mjs` version checker.

</details>

---

## Credits &amp; License

Synthesizes foundational work by Frank Thomas &amp; Ollie Johnston (*The Illusion of Life*), Apple Human Interface &amp; WWDC (*Designing Fluid Interfaces*, *The Details of UI Typography*), Jon Yablonski (*Laws of UX*), Emil Kowalski (*Animations on the Web*), Raphael Salaja (`userinterface.wiki`), Paco Coursey (`next-themes`), and Ben Kamens (diagonal submenu triangle).

Released under the [MIT License](./LICENSE).
