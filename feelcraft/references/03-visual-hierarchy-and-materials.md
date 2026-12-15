# 03 · Visual Hierarchy, Materials & Responsive Layout

> **Design System Precedence Rule:** Separate **universal engineering & accessibility rules** (WCAG 2.2 AA contrast, `:focus-visible`, `@media (hover: hover)`, `tabular-nums`, `4px` spacing alignment, `color-scheme`, same-hue gray discipline) from **default greenfield visual scaffolds** (color ramps, single-accent budgets, and restrained `Operate` heading weights). Whenever a project already has an established brand system, design tokens, or intentional editorial direction, **honor the project's brand system**. Use the scaffolds below for greenfield apps or unstyled prototypes so the interface avoids generic LLM gradient/glow clichés.

*(Note: Component interaction blueprints—modals, forms, tables, empty states—live in [04-components-and-microinteractions.md](04-components-and-microinteractions.md); WCAG 2.2, RTL, and platform adapters live in [05-accessibility-and-surfaces.md](05-accessibility-and-surfaces.md).)*

---

## 1. Color, Neutral Ramps & `DESIGN.md` Token Extraction

### A. Lightweight `DESIGN.md` Token-Extraction Workflow
Before choosing colors or typography in an existing repository, spend 30 seconds extracting the project's real visual language:
1. **Scan existing sources:** Check CSS custom properties (`:root`), Tailwind config / `@theme` blocks, theme files (`tokens.json`, `theme.ts`), and font imports.
2. **Capture a compact `DESIGN.md` (optional for multi-screen work):** Record 5 concise blocks—*Surface & Ink Ramp*, *Brand & Semantic Accents*, *Typography Scale & Families*, *Radii & Spacing Scale*, and *Mode (`Operate` vs `Showcase`)*.
3. **Map onto tokens:** Alias `--fc-*` tokens in [feelcraft.css](../resources/feelcraft.css) to the project's existing tokens rather than inventing a parallel palette.

### B. Domain Thesis Archetypes (Breaking Out of 1-Template Defaults)
Before writing CSS on a greenfield screen, write a 1-line **Domain Thesis** locking 4 axes—*Surface, Type Personality, Density, 1 Accent*—so the product looks unmistakably native to its domain instead of defaulting to one generic AI look:

| Domain | Surface & Temperature | Type Personality | Density | Example Accent |
| :--- | :--- | :--- | :--- | :--- |
| **Developer / Systems / IDE** | Deep Ink dark (`#090B10`) or crisp Graphite | Geometric sans + crisp monospace | Compact (`32–36px`) | Cobalt `#2563EB` or Signal Vermilion `#E03C1F` |
| **Editorial / Publishing / Craft** | Warm paper (`#F6F3EC`) or stark white | Expressive serif headline + neutral sans body | Airy (`60–75ch`) | Terracotta `#C2410C` or Deep Forest `#166534` |
| **Fintech / Enterprise SaaS** | Crisp neutral light (`#F8F9FA`) + `#FFFFFF` cards | High-legibility grotesk + `tabular-nums` | Balanced (`36–40px`) | Slate Navy `#1D4ED8` or Brand Primary |
| **Consumer / Media / Commerce** | High-contrast white or photo-led dark canvas | Bold display (`700–800`) + friendly humanist sans | Touch-first (`44–48px`) | Brand Primary (never dimmed on imagery) |

*(These are starting archetypes, not rigid buckets—always honor an existing brand system first.)*

### C. Domain-Matched Tinted Neutral Ramps (Greenfield Scaffolds)
When starting greenfield without pre-existing tokens, pick **one cohesive neutral ramp** with low chroma matched to the product's domain:

| Role | Graphite (Technical / SaaS) | Warm Stone (Human / Editorial / Craft) | Deep Ink (Systems / Developer / Night) |
| :--- | :--- | :--- | :--- |
| **Dark: Base Canvas** | `#0F1012` | `#12110F` | `#090B10` |
| **Dark: Surface / Card** | `#16181C` | `#191715` | `#10141D` |
| **Dark: Raised / Hover / Input** | `#1F2228` | `#23201D` | `#181E2B` |
| **Dark: Primary Ink (`>=10:1`)** | `#EDEDEF` | `#F2EDE4` | `#EEF1F7` |
| **Dark: Secondary Ink (`>=5.5:1`)** | `#A2A6B0` | `#ABA397` | `#A0A8B8` |
| **Dark: Muted Ink (`>=4.5:1`)** | `#7E838F` | `#877F73` | `#788196` |
| **Light: Base Canvas** | `#F8F9FA` | `#F6F3EC` | `#F4F6FA` |
| **Light: Surface / Card** | `#FFFFFF` | `#FCFBF8` | `#FFFFFF` |
| **Light: Raised / Hover / Input** | `#EFF1F4` | `#ECE7DD` | `#E9EEF5` |
| **Light: Primary Ink (`>=10:1`)** | `#141518` | `#1C1915` | `#0E131F` |
| **Light: Secondary Ink (`>=5.5:1`)** | `#4E525B` | `#595147` | `#465063` |
| **Light: Muted Ink (`>=4.5:1`)** | `#6E737E` | `#756C60` | `#667185` |

### D. Same-Hue Neutral Gray Discipline & Harmonized Semantic Colors
- **Never Mix Warm and Cool Grays:** Every neutral background, border, muted label, and divider must sit on the **same hue angle** (e.g., all cool slate-tinted or all warm stone-tinted). Pairing a warm stone border (`#ECE7DD`) with a cool blue-gray caption (`#64748B`) is an immediate AI-slop tell.
- **Palette-Harmonized Semantic Colors:** Preserve universal semantic meaning (green = success, amber = warning, red = danger) while tuning hue, saturation, and lightness to harmonize with your neutral ramp (e.g., desaturated sage-emerald `#4CC38A` on dark graphite rather than raw `#00FF00`). Never rely on color alone for urgency or errors—pair with explicit words and an icon (WCAG 1.4.1; see [05-accessibility-and-surfaces.md](05-accessibility-and-surfaces.md)).
- **WCAG 2.2 AA Contrast:** Normal text (`< 24px` regular or `< 18.66px` bold) must reach **`>= 4.5:1`**; large text (`>= 24px` regular or `>= 18.66px` bold `>= 700`) and UI component borders/icons must reach **`>= 3.0:1`**.

### E. Von Restorff Accent Budget & Anti-Slop Guardrails (1st-Gen & 2nd-Gen)
- **90% Quiet Chrome (`Operate` mode):** Keep navigation, borders, and surfaces in the neutral ramp so the single primary CTA or critical metric stands out in `<50ms`. Choose a domain-appropriate accent (Cobalt `#2563EB`, Signal Vermilion `#E03C1F`, Cinema Amber `#D97706`, Brass `#B45309`, Terracotta `#C2410C`, or the user's brand primary).
- **Intentional vs. Unprompted Green & Purple:** Use green/purple freely for semantic states or when they belong to the user's actual brand. When unprompted, avoid default multi-stop indigo-purple-cyan or neon emerald-cyan washes.
- **1st-Gen Unprompted LLM Clichés (Greenfield `Operate` Defaults):**
  *(Never let these override an intentional brand palette, marketing hero accent, editorial kicker, or consumer reaction bar.)*
  1. Multi-stop neon gradients (`from-indigo-500 via-purple-500 to-pink-500`).
  2. Low-contrast gradient text (`bg-clip-text text-transparent`) on functional headings.
  3. Colored neon box-shadow glows (`shadow-purple-500/50`) replacing surface hierarchy.
  4. Decorative blurry color orbs floating behind dark cards.
  5. Rainbow icon boxes (every nav icon wrapped in a different saturated square).
  6. Pure `#000000` canvas paired with pure `#FFFFFF` body copy (causes OLED halation; prefer `#090B10`–`#12110F` with `#EDEDEF` ink).
- **2nd-Gen AI-Slop Stacking Guardrail (Rule of 3):**
  - *One subtle motif on its own is fine; **stacking 3 or more** makes an interface immediately read as AI-generated.* When 3+ of the following appear together on one screen, stop incremental polishing and run **Strip → Anchor → Vary**:
    1. **Fake live pulsing green dots** (`animate-pulse` on static marketing badges when nothing is actually live).
    2. **Arrows (`->`) appended to every button** across the page.
    3. **Pill badges stacked above every section headline** + `01 / 02 / 03` numbered boxes.
    4. **Cookie-cutter 3-icon-card rows** (`Fast / Secure / Scalable`) or colored left-accent stripes on every card.
    5. **Default "fake-editorial" combo** (`Instrument Serif` + cream background + single italicized headline word + staccato 2-word sentences).
    6. **Gratuitous scroll-reveal fade-up** on every single section below the fold.

---

## 2. The 5 "No Accidental Near-Matches" Rules

> *Almost the same size looks like a mistake.*

When two nearby visual properties are slightly different (`<15%` apart), the human eye reads the mismatch as an accidental bug rather than hierarchy. Enforce deliberate contrast across all five axes:

| Axis | Accidental Near-Match (Avoid) | Deliberate Contrast (Use) |
| :--- | :--- | :--- |
| **1. Adjacent Proportions** | Sibling cards at `172px` vs `185px` (`7%` apart) | Strictly equal (`50/50`) **or** clearly asymmetric (`>= 15%` gap, e.g., `66/34` or `2.5×`) |
| **2. Heading / Body Ratio** | Primary `h1`/`h2` at `17px` over `15px` body (`1.13×`) | Primary **`h1`/`h2` display & page titles `>= 1.5×`** body (`24–28px` over `15–16px`); compact `h3`/card titles may sit at `1.15×–1.35×` when clearly differentiated by weight/color in dense `Operate` views |
| **3. Neutral Grays** | Two near-identical grays (`#5B5A60` vs `#6F6F75`) | Reuse the exact same role token **or** separate clearly (`>=10:1` vs `>=5.5:1` vs `>=4.5:1`) |
| **4. Corner Radii** | Mixing `16px`, `14px`, and `12px` on sibling cards | Unify sibling radii **or** compute nested radii concentrically ($R_{\text{inner}} = \max(4\text{px}, R_{\text{outer}} - P)$) |
| **5. Icon-to-Text Size** | `17px` icon next to `15px` label | Match cleanly (`16px` icon / `16px` text) **or** make the icon clearly featured (`32px–36px`) |

---

## 3. Translucent Materials, Depth & Rendering Craft

### A. Luminance Depth & `1px` Hairlines
- **Dark Mode:** Avoid heavy black drop-shadows. Build elevation via surface luminance steps (`Canvas -> Surface -> Raised`), a **`1px` hairline border** (`rgba(237, 237, 239, 0.08)`), and a subtle top catch-light (`inset 0 1px 0 rgba(255, 255, 255, 0.06)`).
- **Light Mode:** Pair crisp `1px` hairlines (`rgba(20, 21, 24, 0.08)`) with soft, tight neutral shadows (`0 1px 2px rgba(0, 0, 0, 0.05)`).

### B. Translucent Glass Materials (`.fc-glass`)
- **Core Recipe:** Translucent surface (`rgba(255, 255, 255, 0.65)` in light mode; `rgba(22, 24, 28, 0.68)` in dark mode) + `backdrop-filter: blur(20px) saturate(180%)` + `1px` bright top catch-light border (`inset 0 1px 0 rgba(255, 255, 255, 0.25)`).
- **Material Weight Hierarchy:** Use heavier, darker translucent materials for structural chrome (sidebars, floating toolbars) and lighter materials for transient interactive controls. Larger surfaces warrant stronger blur and deeper context-aware shadows.
- **Never Stack Light-on-Light Glass:** Placing a light translucent popover over another light translucent panel washes out edges and fails legibility. Step to a solid surface or deeper contrast scrim instead.
- **Vibrancy Over Blur:** Text sitting on blurred glass needs higher contrast, slightly heavier weight (`500` over `400`), and subtle tracking support. Place saturated accent fills on a **solid layer** rather than muddy semi-transparent text.
- **Scroll-Edge `mask-image` Fades (`.fc-scroll-fade`):** Replace hard `1px` hairline dividers at the top/bottom of scrolling feeds and sidebars with a soft `mask-image: linear-gradient(...)` fade so content dissolves cleanly beneath floating chrome.
- **Modal Push-Back vs. Non-Blocking Panels:** Blocking modals use a dimmed backdrop scrim plus a subtle background scale-down (`scale(0.97)` / progressive push-back for stacked sheets). Non-blocking inspector panels use translucency and spatial offset without a scrim.
- **Accessibility Fallbacks:** Always pair `.fc-glass` with `@media (prefers-reduced-transparency: reduce)` (solid background, `backdrop-filter: none`) and `@media (prefers-contrast: more)` (strong border + high contrast), built into [feelcraft.css](../resources/feelcraft.css).

### C. Eased Scrims, Tinted Shadows & Group Opacity
- **Multi-Stop Eased Scrim Gradients (`.fc-scrim-eased`):** Never place a 2-stop `linear-gradient(transparent, rgba(0,0,0,0.8))` over photography—the linear slope creates a visible banding edge. Use a multi-stop eased curve (`0% → 19% → 34% → 47% → 65% → 100%`) so text legibility blends seamlessly into the image.
- **Tinted Shadows on Colored Surfaces:** Neutral gray/black shadows look muddy on saturated or colored surfaces. Tint shadows with a darker, higher-chroma shade of the surface hue (e.g., `0 12px 28px -8px color-mix(in srgb, var(--surface-color) 45%, black)`).
- **Group-Opacity Fading:** When fading overlapping elements (avatar stacks, layered badges, icon+text locks), apply `opacity` to the **parent wrapper** (with `isolation: isolate` if needed)—never to individual children—so overlapping areas do not expose double-alpha seams.

---

## 4. Typography Precision

- **Font Pairing (Max 2–3 Families):** One crisp UI sans (grotesk/humanist, or `system-ui` when native feel wins), one monospace partner for code/`<kbd>`/IDs/hashes, and an optional editorial serif/display face when the brand warrants it.
- **Contextual Weight Hierarchy:**
  - `Operate` workspaces: `400` (Regular) and `500` (Medium) for body/controls/tables, `600` (SemiBold) for section titles (use `.fc-operate` wrapper—never override global `h1–h4` when `Showcase` headings need `700–800`).
  - `Showcase` / Editorial: `700–800` is encouraged for deliberate display headlines; never slap `font-bold` on every card label and badge.
- **No Thin Weights (`100–300`) on Small Text:** Light/Thin strokes break up and fail contrast below `18px`. Keep body, captions, and UI labels at **`>= 400`**.
- **Readable Prose Measure (`60–75ch`):** Constrain long-form paragraphs (`max-width: 65ch`) so the eye tracks line returns comfortably instead of scanning edge-to-edge across wide monitors.
- **Inverse Leading & Optical Tracking:**
  - Display headings (`>= 28px`): tight leading (`1.05–1.15`) + slight negative tracking (`-0.02em` to `-0.03em`).
  - Body text (`14px–16px`): generous leading (`1.45–1.6`) + neutral tracking (`0`).
  - Small captions (`11px–13px`): `0` to `+0.01em` tracking (**never negative tracking** on small text, and never smaller than `11px`).
- **Optical Sizing & Dynamic Scaling:** Enable `font-optical-sizing: auto` and author type scales and spacing in `rem`/`em` so browser zoom and OS Dynamic Type scale cleanly.
- **Micro-Typographic Polish:**
  - `font-variant-numeric: tabular-nums` (`.fc-tabular`) on numbers, prices, timers, and table columns.
  - `font-variant-numeric: slashed-zero` (`.fc-code-slashed`) on access codes, API keys, and confirmation strings so `0` and `O` never collide.
  - `hanging-punctuation: first` (`.fc-quote-hang`) on pull quotes so opening marks hang cleanly outside the left text axis.
  - `white-space: nowrap` (`.fc-btn`) on buttons so labels never wrap onto two awkward lines on small phones.
  - `text-wrap: balance` on multi-line headings, `text-wrap: pretty` on paragraphs, and `-webkit-font-smoothing: antialiased` on `body`.
- **Case Discipline:** Default to **Sentence case** (`Create project`, `Paid this month`) for controls and menus in `Operate` chrome; tracked uppercase (`uppercase tracking-wider`) is welcome for intentional editorial kickers, mono metadata tags, or table headers where it fits the brand language.

---

## 5. Optical Craft, Alignment & Iconography

### A. Fewer Alignment Lines & Negative-Bleed Active Nav
- **Fewer Alignment Lines:** Audit every view by drawing imaginary vertical guides down the screen. Eliminate stray indents—align kickers, headings, body copy, list items, and buttons onto the fewest possible shared vertical axes.
- **Negative-Bleed Active Nav Highlights (`.fc-nav-item-bleed`):** When a sidebar or list row gets a background pill on `:hover` or `aria-current="page"`, bleed the pill outward with negative horizontal margin (`margin-inline: -8px; padding-inline: 8px;`). That keeps icons and labels locked on the exact same vertical line as inactive items instead of jumping sideways.

### B. Optical Geometry Adjustments
- **Asymmetric Icon Center-of-Mass Nudge:** Geometric centering looks wrong on directional shapes. Nudge play triangles (`▶`), right-pointing carets, and paper-plane icons `1px–2px` toward their visual center of mass (`translateX(1px)` or `padding-inline-start: 2px`) inside circular or square containers.
- **Optical-Area Logo Strips:** In partner/customer logo clouds (e.g., wide wordmarks alongside square emblems), never force identical height (`height: 24px` makes wide wordmarks massive and square marks tiny). Normalize by **perceived visual area** ($\text{width} \times \text{height} \approx \text{constant}$) using per-logo scale factors (`0.8×–1.25×`).

### C. Iconography & Visual Restraint
- **Zero Emoji in `Operate` UI Chrome (Greenfield Default):** Avoid using emoji (`✨`, `🚀`, `👋`, `🔥`, `⚡`, `💡`) as navigation icons, button prefixes, or badges in technical/productivity chrome—while allowing intentional emoji in consumer reaction bars, chat surfaces, or playful brand moments.
- **One Consistent Vector Set:** Stick to a single icon family (Lucide, Phosphor, SF Symbols, or Material Symbols) at consistent size (`16px` or `18px`) and stroke (`1.5px` or `1.75px`).
- **Ink-Matched Icons:** Match icon color to adjacent text (`Secondary` or `Muted Ink`) inside a fixed alignment box (`18×18px`, `8px` gap). Use a `6px` circular dot for category color cues instead of coloring the icon.
- **Ban Decorative AI Filler Art:** Remove glowing 3D brains, floating isometric cubes, and stock robots. Let the product's real data, charts, and controls lead.

---

## 6. Spacing, `4px` Grid, Concentric Corners & Native Chrome

- **`4px` Rhythm Scale:** All margins, paddings, gaps, and control dimensions sit on multiples of `4px` (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128px`). Reserve `2px` strictly for micro-optical nudges.
- **Standard Control Heights:** Compact desktop (`32px`), default desktop (`36px–40px`), touch targets & primary CTAs (`44px–48px`).
- **Gestalt Proximity Heuristic (`Outer Gap >= 2× Inner Gap`):** Never space every line and section with identical gaps—even spacing makes unrelated blocks read as one flat wall. As a **proposed starting default**, keep intra-group spacing tight (e.g., `4px–8px` between a label and its field or metadata pair) and separate distinct groups by **at least `2×` the inner gap** (`>= 16px–24px`), flexing freely for dense tables or intentional editorial grids.
- **Spatial Consistency Invariant:**
  - Lock outer page margins across sibling routes to one shared gutter token (`--fc-page-gutter`: `20px` mobile, `28px` `>= 768px` in [feelcraft.css](../resources/feelcraft.css)) so views never jump sideways on navigation.
  - Keep **card padding `>=` internal sibling gap** (`padding: 20px` with `gap: 12px–16px`) so content visually belongs inside its container rather than floating closer to the border than to its own siblings.
- **Proposed Margin & Padding Pattern Menu (Flexible Defaults):**
  - **Asymmetric Control Padding:** Give buttons, pills, and chips wider horizontal breathing room than vertical (`padding-inline ≈ 1.5–2× padding-block`, e.g., `8px 16px`) so labels feel optically balanced.
  - **Proportional Container Padding:** Start containers at `>= 1` line-height of internal padding (`~5–8%` on wide editorial panels), overriding freely for dense operational tables or compact toolbars.
- **Concentric Corners:** Compute nested corner radii mathematically so outer and inner arcs share the same center point:
  $$R_{\text{inner}} = \max(4\text{px},\; R_{\text{outer}} - P)$$
  (Provided via `.fc-concentric-outer` / `.fc-concentric-inner` in [feelcraft.css](../resources/feelcraft.css).)
- **Native Scrollbars & Browser Chrome:** Always set `color-scheme: light` on `:root` and `color-scheme: dark` on `.dark` / `[data-theme="dark"]`, use thin arrow-free scrollbars (`scrollbar-width: thin`), and apply `scrollbar-gutter: stable` on primary scroll containers to prevent horizontal shift.

---

## 7. Responsive Layout Architecture & Z-Index Layering

### A. Viewport Reflow Matrix (`320px`–`1600px`)
- **`320px–639px` (Mobile):** Single-column flow; use **`100svh`** (`.fc-full-screen`, with `100vh` fallback) for **scrollable hero and marketing sections** so retracting browser bars never jump the layout, while **`100dvh`** remains valid for **fixed full-viewport app shells, chat composers, and non-scrolling canvases** that must stay pinned above dynamic mobile toolbars; enforce **zero horizontal overflow** (`documentElement.scrollWidth <= innerWidth`, guarding long URLs with `overflow-wrap: anywhere`).
- **`640px–1023px` (Tablet):** 2-column fluid grids; collapsible drawer sidebar; stacked master-detail views.
- **`1024px–1439px` (Desktop):** Full application shell (collapsible sidebar `220px–260px` + fluid main canvas). Never squeeze a desktop web app into an `800px` marketing column.
- **`1440px–1600px+` (Wide):** Cap primary reading/dashboard canvases at `1440px–1600px` (`max-width: 1200px–1280px` for editorial/landing pages) so line lengths and eye travel remain comfortable.

### B. Container Queries (`@container`)
For reusable cards, stat blocks, and inspector panels that can live in either a narrow sidebar or a wide main grid, use CSS **Container Queries** (`container-type: inline-size`) instead of viewport media queries so components adapt to their actual parent slot.

### C. Core Composition Patterns
- **Bento / Asymmetric Dashboard Grid:** Break the repetitive 3-equal-card template. Pair 3–4 compact `tabular-nums` stat blocks above a wide primary chart (`>= 66%` width) alongside a narrower ranked list or activity table (`<= 34%`). Render **one hero chart per view**; keep stat cards pure numbers (label + `tabular-nums` figure + baseline delta—no decorative mini-sparklines or watermark icons).
- **Split-Pane / Master-Detail:** Rail/sidebar (`220px–260px`) + scrollable list (`280px–360px`) + fluid detail pane, collapsing cleanly into separate mobile routes below `768px`.
- **Landing / Editorial Grid:** 12-column grid with generous vertical cadence (`64px–128px` between sections), strong display-to-body contrast (`>= 1.5×`), and constrained `60–75ch` copy blocks.

### D. Canonical Z-Index Layering Scale
Avoid ad-hoc `z-index: 9999` wars by locking every overlay to a shared scale:

| Layer | Z-Index | Usage |
| :--- | :---: | :--- |
| **Base** | `0` | Normal document flow, cards, tables |
| **Sticky** | `10` | Sticky table headers, section headers |
| **Popover** | `20` | Dropdowns, comboboxes, floating selection toolbars |
| **Chrome** | `30` | Fixed navbars, bottom tab bars, scroll progress hairline |
| **Backdrop** | `40` | Modal/drawer dimmed scrims |
| **Modal / Drawer** | `50` | Dialogs, sheets, command palettes (`Cmd+K`) |
| **Toast** | `60` | Undo toasts, live status alerts |
| **Tooltip** | `70` | Transient hover/focus hints |
