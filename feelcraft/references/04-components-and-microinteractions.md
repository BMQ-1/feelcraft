# 04 · Production Components, Micro-Interactions & High-Craft Details

Stack-agnostic engineering blueprints for everyday production components, high-craft micro-interactions, and the 20 product details that separate flagship software from generic templates.

Cross-references:
- Motion & gesture math: [02-fluid-physics-and-gestures.md](02-fluid-physics-and-gestures.md)
- Visual hierarchy, materials & depth: [03-visual-hierarchy-and-materials.md](03-visual-hierarchy-and-materials.md)
- WCAG 2.2, 3-query accessibility & platform adapters: [05-accessibility-and-surfaces.md](05-accessibility-and-surfaces.md)
- Core tokens & helpers: [feelcraft.css](../resources/feelcraft.css) · [feelcraft-primitives.tsx](../examples/feelcraft-primitives.tsx)

---

## Part I · Production Component Blueprints

### 1. Data Tables

Dense data tables fail when they jitter on sort, lose context on scroll, choke on 1,000+ rows, or clip horizontally on mobile.

- **Sorting:**
  - Make column header triggers real `<button>` elements inside `<th>` with `aria-sort="ascending" | "descending" | "none"`.
  - Use stable sorting (preserve secondary order on ties) and show a subtle directional icon only on the active column (hovering inactive sortable headers reveals a muted preview icon).
  - Apply `font-variant-numeric: tabular-nums` on every numeric, currency, percentage, and date column, and right-align numeric columns (`text-align: end`) so decimal points align vertically.
- **Filtering, Forgiving Fuzzy Search & Recent Searches:**
  - Filter local datasets live (`<400ms` Doherty threshold); debounce remote queries (`150–250ms`) and abort stale requests via `AbortController`.
  - Support **forgiving fuzzy search**: tolerate minor typos, partial tokens, and case/diacritic differences, highlight matched substrings, display live match count (`"24 of 180 rows"`) in a polite status region, keep every active filter visible as a removable `×` chip (**Recognition Over Recall** — never hide active query/filter state inside collapsed menus), and always provide a 1-click **"Clear filters"** action when results hit zero.
  - **Recent searches (Pattern Menu option):** On search input focus before typing, surface the last `3–5` recent queries for 1-tap re-run with per-item remove (`×`) and `Clear all`.
- **URL-Addressable UI State / Deep Links (Invariant):**
  - Sync meaningful view state — active tab, search query, table filters, sort column/direction, pagination, and open detail drawer/item — to URL params or routes (`URLSearchParams` / router state) so page reload, Back/Forward navigation, and shared links always restore the exact screen and state.
- **Sticky Headers & Leading Columns:**
  - Use `position: sticky; inset-block-start: 0; z-index: 2` on `<thead> th` and `position: sticky; inset-inline-start: 0; z-index: 1` on the primary identifier column (corner intersection cell gets `z-index: 3`) with an opaque surface token so scrolling cells never bleed through.
  - Show a subtle edge shadow or `mask-image` fade only when scrolled away from the edge (`scrollLeft > 0` / `scrollTop > 0`).
- **Virtualization:**
  - Virtualize whenever rendered rows exceed ~100–150 rows (or >2,000 DOM nodes).
  - Lock row height (or cache measured heights), overscan `5–10` rows above/below the viewport, and set `aria-rowcount` on the table/grid and `aria-rowindex` on rows so screen readers announce true position.
  - Keep keyboard focus stable during virtualized scroll and never animate row-hover backgrounds (`transition: none` on high-frequency rows).
- **Mobile Collapse (`<640px`):**
  - Choose one explicit strategy — never allow silent right-edge clipping:
    1. **Card-stack transformation:** Convert each row into a stacked key-value card with the primary identifier as card title, key metric top-right, and secondary fields in a 2-column grid.
    2. **Priority columns + horizontal scroll wrapper:** Pin the leading identifier column, wrap the table in an `overflow-x: auto; overscroll-behavior-x: contain` container with a visible scroll-edge fade, and keep the page itself at zero horizontal overflow (`scrollWidth <= innerWidth`).

---

### 2. Forms & Multi-Step Wizards

- **Semantic Forms & `enterkeyhint` Focus Chaining (Invariant):**
  - Always wrap interactive inputs in a real `<form onSubmit>` with an explicit `<button type="submit">` so native `Enter` submission, password managers, and assistive tech work reliably (never simulate forms with bare `<div>` + `onClick`).
  - Set `enterkeyhint="next"` (or native `returnKeyType="next"`) on intermediate fields and advance focus to the next input on `Enter`; set `enterkeyhint="done"` / `"send"` / `"search"` on the final field so mobile and keyboard users flow through multi-field forms without hunting for each box.
- **Form Craft — Invariant + Proposed Pattern Menu *(options, not a single mandatory recipe)*:**
  - **Invariants:** Persistent top labels above inputs (never placeholder-only labels), mark the minority (`(Optional)` when most fields are required, or required when most are optional), keep button labels single-line (`white-space: nowrap`), and lock button width during loading states.
  - **Layout & Copy Pattern Menu (choose per density and domain):**
    - *Flow:* Single-column vertical flow (`max-width: 560px–640px`) for calm consumer/onboarding forms **or** compact paired fields for semantically coupled groups (City + State + ZIP, Expiry + CVC) in high-density tools.
    - *Example-driven inline errors:* Show concrete valid examples (`"Use format name@domain.com"`, `"At least 8 characters"`) instead of vague `"Invalid input"`.
    - *Action-verb submit labels:* Name the exact outcome (`"Create workspace"`, `"Send invite"`, `"Save changes"`) rather than generic `"Submit"`.
  - **Explain disabled buttons ("Says why gray"):** Never leave users guessing why a primary button is disabled. Prefer keeping the control discoverable/focusable (`aria-disabled="true"`) or pairing any disabled button with a concise reason pill/tooltip right beside it (e.g., *"Pick a time first"*, *"Add at least 1 recipient"*).
  - **Smart defaults & standard `autocomplete` tokens:** Pre-select the 80% safe default option where possible, and wire standard HTML `autocomplete` attributes (`name`, `email`, `tel`, `street-address`, `address-level2`, `postal-code`, `country`, `one-time-code`) so browser/OS autofill completes the form in one tap.
  - **Live `0ms` customization preview on `input`:** For settings, theme/appearance pickers, density sliders, or card/message editors, update the preview live on every `input` event (`0ms`) rather than forcing a Save → Reload round-trip.
- **Inline vs. Summary Errors:**
  - **Reward early, validate late:** Never show red errors while a user is typing their first attempt. Validate on `blur` (once touched) or on submit; once a field is invalid, clear or revalidate **live on `input`** so the error disappears the instant they fix it.
  - **Inline errors:** Bind via `aria-invalid="true"` and `aria-describedby="<field>-error"`. Always pair color with an icon and concrete fix text (WCAG 1.4.1 — never color alone, e.g., `"Use at least 8 characters"` not `"Invalid"`).
  - **Error summary (on submit with multiple errors):** Render a top-of-form alert summary (`role="alert"`, `tabindex="-1"`, focused on submit) listing each failing field as a clickable anchor that focuses the exact input.
- **Zero State-Change Geometry Shift (Invariant):**
  - Never mutate `border-width` (or `padding` / `font-weight`) on `:focus`, `:hover`, `:active`, or `[aria-selected]` — changing `1px` to `2px` border adds `+2px`/`+4px` box height and makes every field/button below jump. Use native `:focus-visible` `outline`, a `box-shadow` ring paired with `outline-2 outline-transparent` (preserving Windows High Contrast / `forced-colors` visibility), or reserve constant border width (`border-2 border-transparent` at rest, changing only `border-color`).
- **Autosave, Zeigarnik Draft Persistence & Dirty-State Guard:**
  - For long forms, composers, or multi-step wizards, persist unfinished drafts and current step state (**Zeigarnik Draft Persistence** — local storage or server draft) on blur or `800–1200ms` idle debounce, surfacing a quiet non-blocking status (`Saving…` → `Saved 12:04`) and a clear *"Resume draft"* / *"2 steps left"* cue on return so interrupted work is never lost.
  - For explicit-save forms, track `isDirty`: guard in-app route changes with an inline confirmation dialog and attach `beforeunload` only while `isDirty === true` (remove immediately on save/reset).
- **Live Password Strength + 1s Last-Character Peek:**
  - Evaluate strength and requirement checkmarks live as the user types (length, character mix, common-password check) — never wait until submit.
  - **Last-character peek (~1s):** Briefly reveal the most recently typed character for `1000ms` before masking it to `•` (immediately masking the previous character as soon as the next key is pressed) so users catch typos on mobile and desktop without exposing the full password. Always pair with an accessible `Show / Hide` password toggle (`aria-pressed`).
- **Tesler's Law Auto-Derivation:**
  - Absorb complexity whenever one field can deterministically answer others — pre-fill derived fields automatically while keeping them editable:
    - Postal/ZIP code → auto-populate City + State/Region.
    - Work email domain → infer Company name + domain favicon/avatar.
    - Pasted URL → fetch page title + metadata preview.
    - Card BIN prefix → detect card network + format spacing automatically.
- **Multi-Step Wizards:**
  - Chunk long forms into `3–5` focused steps (Miller's Law) with a **Connected Stepper** (see Part III §4).
  - Apply the **Goal Gradient Effect** on onboarding wizards: start the progress indicator partially filled (`30–40%` endowed progress for already-completed steps like *"Account created"*).
  - Preserve entered values when navigating Back/Next, validate per-step before advancing, and end with a clear completion state (Peak-End Rule).

---

### 3. Overlays, Modals & Drawers

- **Portal & Layering:**
  - Render modals, popovers, tooltips, and drawers into a top-level portal (or native `<dialog>` / Popover API top layer) so parent `overflow: hidden`, `transform`, or `z-index` contexts never clip them.
  - Define an explicit z-index scale (`base: 0`, `sticky: 10`, `dropdown: 20`, `drawer: 30`, `modal: 40`, `toast: 50`, `tooltip: 60`) — never scatter arbitrary `z-index: 9999`.
- **Collision & Flipping (Popovers / Menus):**
  - Anchor `transform-origin` to the trigger edge. Automatically flip across the axis (`bottom → top`, `right → left`) and shift along the cross-axis with `8px–12px` viewport padding so menus never clip off-screen.
  - Constrain tall menus with `max-height: min(360px, var(--available-height))` and `overflow-y: auto`.
- **Focus & Dismissal Contract:**
  - Modal dialogs must trap keyboard focus (`Tab` / `Shift+Tab`), mark background content `inert` (or `aria-hidden="true"`), close on `Escape` and backdrop click (unless high-stakes unsaved edits exist), and restore focus to the invoking trigger on close.
  - Lock background page scroll without layout shift (`scrollbar-gutter: stable` or padding compensation).
- **Nested Modals:**
  - Avoid nesting modals wherever possible (prefer in-modal step transitions or a side drawer). If a confirmation dialog must open over an existing modal, cap depth at **2**, dim the lower modal's scrim progressively, and scale the lower modal slightly back (`scale(0.97)`).
- **Modal Push-Back Depth:**
  - When a full-height sheet or modal opens over the primary workspace, push the background canvas subtly back and down (`transform: scale(0.96); border-radius: 14px; transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1)`) behind a dimmed scrim so spatial hierarchy feels physical.
  - Non-blocking panels and popovers use translucency/elevation and offset **without** a dimming scrim.
  - Under `prefers-reduced-motion: reduce`, skip the push-back scale and use a `180ms` opacity crossfade.
- **Zero Dead-Pause Opening (Parallel Transition + Hydration):**
  - Never `await fetch(...)` before opening a drawer, modal, or detail view (and never defer fetching/rendering until `onAnimationComplete`). Open immediately (`<= 100ms`) with already-known optimistic shell data (title, cover, counts) + same-bounds skeletons, and hydrate arriving content in parallel while the transition runs.

---

### 4. Toast Stacking

- **Visible Stack & Expansion:**
  - Cap visible toasts at **3** stacked at a consistent viewport corner (`bottom-end` on desktop, `top-center` or above bottom bar on mobile, respecting `env(safe-area-inset-*)`).
  - Collapse older toasts behind the newest with stepped scale (`1.0`, `0.95`, `0.90`) and `8px–10px` vertical peek; fan them out cleanly (`gap: 8px`) on pointer hover or keyboard focus.
- **Timing & Pause Rules (Invariant):**
  - Auto-dismiss passive info/success toasts after `3500–4500ms`; keep **Undo** toasts open for **`5000ms`**; keep critical error toasts with recovery actions open until dismissed (or `>= 7000ms`).
  - **Pause toast & undo timers** on `:hover` (`pointerenter`), `:focus-within` (`focusin`), and when the tab is backgrounded (`document.hidden`), resuming cleanly on leave/blur/visible so users never lose an Undo window mid-read.
- **Accessibility & Dismissal:**
  - Use `role="status"` (`aria-live="polite"`) for non-critical updates and `role="alert"` (`aria-live="assertive"`) only for urgent failures. Never steal keyboard focus when a toast appears.
  - Support swipe-to-dismiss (horizontal on desktop/mobile, upward if top-anchored) plus a `>=36×36px` hit-slop close button.
- **Single-Source-of-Truth Unread & Notification Badges (Invariant):**
  - Derive every unread/notification badge count directly from the underlying list/store state (never maintain a separate manual counter that drifts out of sync).
  - Hide the badge cleanly at `0` (never render a stuck `"0"` pill), and decrement/clear optimistically (`0ms`) the moment an item is opened or marked read (with rollback on error).
  - **Unread Row Visual Cue — Proposed Pattern Menu *(choose one per product tone)*:**
    1. **`6px` accent dot** beside the leading edge of unread rows, OR
    2. **Subtle surface tint** differentiating unread rows from read rows, OR
    3. **Title weight shift** (e.g., `600` unread vs `400` read — kept constant across hover/active to avoid reflow).

---

### 5. System States: Error, Offline, Permission & Empty

| State | Required Elements | Anti-Pattern to Avoid |
| :--- | :--- | :--- |
| **Error** | Plain-language cause + 1 primary recovery CTA (`Retry`, `Reload`, `Edit filters`) + secondary copyable error ID/code for support. | Generic *"Something went wrong"* dead ends or raw stack traces. |
| **Offline** | Non-blocking top/bottom status pill (`Offline · changes saved locally`), verified via failed network request + `online`/`offline` events; disable non-queueable actions with clear reason; auto-reconcile on reconnect. | Full-screen modal blocker that wipes in-progress work or silently drops clicks. |
| **Permission / Access** | State *which* resource and permission level is missing, who can grant it, and provide 1-click `Request access` or `Switch account`. | Bare `403 Forbidden` screen with no escape hatch. |
| **Empty (First-Use)** | Concise explanation of what will live here + 1 primary creation CTA + optional starter template or sample import. | Blank white canvas or decorative illustration with no CTA. |
| **Empty (Filtered)** | Echo the active query/filter (`No issues matching "billing"`), suggest loosening constraints, and provide 1-click `Clear filters`. | Reusing the first-use onboarding empty state when a search returns 0 rows. |

---

### 6. Primary Navigation & The 8 Side Navigation Architectures

- **Icon + visible label default:** Primary navigation and mobile bottom tab bars must pair icons with visible short labels — never ship mystery-meat icon-only bottom tabs. Reserve icon-only strips for dense canvas **Icon Rails** backed by instant **Tooltip Skip-Delay**.
- **Optional FAB speed-dial (`+` → `×`):** When a mobile surface needs 2–4 related creation actions without crowding the bottom bar, rotate the primary `+` FAB `45deg` into `×` (`180ms cubic-bezier(0.22, 1, 0.36, 1)`) and fan out labeled mini-actions with `40ms` stagger (collapsing cleanly on `Esc` or backdrop tap).

Never default to the same static 260px sidebar for every product. Match the side navigation architecture to the product's density, viewport, and workflow:

| # | Pattern | Mechanics & Motion | Best For |
| :- | :--- | :--- | :--- |
| **1** | **Overlay Drawer** | Slides over the viewport (`translateX(-100% -> 0)`) with a dimmed backdrop (`opacity: 0 -> 0.4`). | Simple mobile apps, secondary settings drawers, narrow viewports. |
| **2** | **Push Drawer** | Main content container translates/resizes aside (`translateX(260px)`) as the drawer enters so no page content is covered. | Document editors, AI co-pilot sidecars, split-pane inspection tools. |
| **3** | **Reveal Menu** | Main page canvas scales down (`scale(0.94) translateX(240px)`) with rounded corners (`16px`), revealing the navigation layer sitting beneath it. | Consumer mobile/tablet apps wanting spatial depth and physical layering. |
| **4** | **Icon Rail** | Persistent slim (`56px–64px`) vertical icon strip with instant **Tooltip Skip-Delay** labels on hover. | Canvas-first tools (Figma, IDEs, video editors, trading terminals) where horizontal space is sacred. |
| **5** | **Expanding Rail** | Docks as a slim `60px` icon rail at rest; smoothly expands to `220px` on hover-intent or toggle to reveal text labels. | Apps balancing maximum workspace width with label discoverability. |
| **6** | **Accordion Sidebar** | Single-column (`240px–260px`) sidebar with inline collapsible category groups animated via `:root { interpolate-size: allow-keywords }`. | Documentation portals, knowledge bases, nested folder/project trees. |
| **7** | **Two-Level Sidebar** | Dual-column hierarchy: a narrow primary Icon Rail (`56px`) on the far left paired with a `220px` context-specific sub-page list beside it. | Large SaaS platforms and multi-workspace tools (Linear, Slack, Discord, Notion). |
| **8** | **Floating Panel** | Detached card sidebar inset `8px–12px` from the viewport top/bottom/left edges with concentric rounded corners (`12px–16px`) and subtle border hairline. | Spatial web apps, map/canvas dashboards, lightweight modern tools. |

---

### 7. Native Share & Settings User-Agency *(Proposed Pattern Menu — pick what fits the product)*

- **Native Share (`navigator.share` + Copy Fallback):**
  - Invoke `navigator.share({ title, text, url })` when available on mobile/desktop shells, falling back cleanly to `navigator.clipboard.writeText(url)` + a subtle `"Link copied"` confirmation (never hide share behind a dead button on unsupported browsers).
- **Settings & User-Agency Options (for account-backed apps):**
  - **Granular notification toggles by category** (e.g., Timers / Mentions / Digests / Marketing) instead of an all-or-nothing master switch.
  - **Self-service data export** (`.csv`, `.json`, or `.zip`) so users own their data with zero lock-in.
  - **Self-service account deletion** in Settings paired with **type-to-confirm** (see Part III §3).
  - **Copyable build/version number** in Settings footer (1-click copy for bug reports).

---

## Part II · 20 High-Craft Product Engineering Details

### 1. Skeleton Loaders (Zero Layout Shift)
- **Rule:** Never show a centered spinner on an empty page when the layout shape is known. Render quiet neutral placeholder blocks matching the exact `height`, `padding`, and `border-radius` of the real rows/cards (`CLS = 0`).
- **Avoid Slop:** Use a subtle opacity wave (`opacity: 0.5 -> 0.85` over `1.6s ease-in-out`), not a harsh white glare streak. Delay skeleton appearance by `120ms` so cached `<120ms` responses never flash a skeleton for 1 frame. Crossfade into real content in the **same bounds** (see Part III §5).

### 2. Optimistic Updates with Rollback
- **Rule:** Update UI state immediately (`0ms`) when the user triggers a mutation (star, toggle, rename, archive, reorder). Snapshot the prior state and revert with a clear toast only if the request fails.
  ```ts
  async function toggleStar(itemId: string, nextValue: boolean) {
    const prev = store.get(itemId);
    store.set(itemId, { ...prev, starred: nextValue }); // 0ms optimistic
    try {
      await api.patch(`/items/${itemId}`, { starred: nextValue });
    } catch {
      store.set(itemId, prev); // Rollback on failure
      toast.error("Couldn't update star. Reverted.");
    }
  }
  ```

### 3. Command Menu (`Cmd+K` / `Ctrl+K`)
- **Rule:** Every dense application or dashboard should expose a keyboard-first Command Menu (`Cmd+K` on macOS, `Ctrl+K` on Windows/Linux) for navigation, actions, theme toggling, and search.
- **Details:** Auto-focus the search input on open, navigate items with `ArrowUp`/`ArrowDown` (wrapping at bounds, with **`transition: none`** on arrow-key highlight movement so rapid keystrokes never lag), trigger with `Enter`, close with `Esc`, and filter fuzzily in `<16ms`.

### 4. Shortcut Hints (`<kbd>`)
- **Rule:** Teach power users keyboard velocity passively by placing subtle mono keycap badges (`<kbd>`) inside tooltips, menu rows, and primary buttons (e.g., `New Issue` `C`, `Search` `⌘K`, `Save` `⌘S`).
  ```css
  kbd {
    font-family: var(--fc-font-mono, ui-monospace, monospace);
    font-size: 11px;
    line-height: 1;
    padding: 3px 5px;
    border-radius: 4px;
    background: rgba(128, 128, 128, 0.12);
    border: 1px solid rgba(128, 128, 128, 0.22);
    box-shadow: inset 0 -1px 0 rgba(0, 0, 0, 0.18);
  }
  ```

### 5. Undo Toasts (Optimistic Non-Blocking Recovery)
- **Rule:** Replace blocking *"Are you sure you want to delete this?"* confirmation modals on reversible actions with immediate optimistic removal + a bottom toast containing an **`Undo`** action (`5000ms` window).
- **Implementation (`UndoMutationQueue` in [feelcraft-primitives.tsx](../examples/feelcraft-primitives.tsx)):** Either soft-delete on the server (`deleted_at` restored on Undo) or buffer the destructive network call for `5000ms`, **pausing the countdown on `:hover`, `:focus-within`, and `document.hidden`**, flushing pending mutations via `fetch(..., { keepalive: true })` on actual page unload (`pagehide` and `beforeunload`) — **never on `visibilitychange`** (switching tabs must preserve the 5-second undo window) — and invoking `rollbackUI()` if the commit or keepalive response fails (`!res.ok`).

### 6. Stale-While-Revalidate (SWR)
- **Rule:** When revisiting a view or tab, render in-memory or local-storage cached data immediately (`0ms`), then fetch fresh data in the background and reconcile silently without blanking the screen.

### 7. Pre-rendering & Hover-Intent Prefetching
- **Rule:** When a user's cursor enters a navigation link or table row and dwells for `80ms` (`onPointerEnter`), prefetch the route chunk and data payload before `mousedown`/`click` occurs — giving a `100–250ms` head start that makes navigation feel instantaneous.

### 8. BlurHash & LQIP Placeholders
- **Rule:** Never allow images to pop in from blank rectangles. Set an explicit `aspect-ratio` on every image container and render a decoded BlurHash, CSS radial color average, or tiny base64 Low-Quality Image Placeholder (LQIP) that crossfades (`180ms`) into the decoded image on `onload`.

### 9. View Transitions (Shared-Element Continuity)
- **Rule:** Use the Web **View Transitions API** (`document.startViewTransition`) or shared layout IDs (`layoutId`) when morphing an item from a list/grid into a detail view, or switching active tab pills.
  ```ts
  function navigateWithTransition(updateDOM: () => void) {
    if (!document.startViewTransition) return updateDOM();
    document.startViewTransition(() => updateDOM());
  }
  ```

### 10. Swipe-to-Dismiss Sheets
- **Rule:** Bottom sheets and mobile drawers must track touch drag (`pointermove` with `setPointerCapture` and preserved `grabOffset`), follow the finger 1:1 downward, apply **rubber banding** when pulled upward past the top snap point, and dismiss when either:
  - Drag distance exceeds `35%` of sheet height, OR
  - Downward release velocity exceeds `0.5 px/ms` (or projected endpoint crosses the dismiss threshold).

### 11. Interruptible Animations
- **Rule:** All interactive transitions must support mid-flight reversal. Animate from the live on-screen *presentation* value using CSS `transition` properties or velocity-carrying spring solvers rather than non-cancellable `@keyframes` for state toggles, drawers, and hover expansions.

### 12. Predictive Back
- **Rule:** On Android / mobile shells and swipe-back web drawers, tie back-swipe gesture progress (`0.0 -> 1.0`) to a live scale-down (`1.0 -> 0.92`) and peek of the underlying screen so the user sees where they are going before committing the back gesture (see Part III §11 for full 1:1 left-edge swipe-back mechanics).

### 13. Hit Slop (Expanded Invisible Touch Targets)
- **Rule:** Every icon button, close `×`, checkbox, tree chevron, or resize handle smaller than `44×44px` gets an invisible hit expansion (`::after { content: ""; position: absolute; inset: -8px; }` or React Native `hitSlop={10}`).

### 14. Safe Area Insets
- **Rule:** Fixed headers, bottom tab bars, floating action buttons, and sheets must pad by hardware safe areas (`viewport-fit=cover` + `env(safe-area-inset-*)`):
  ```css
  .bottom-bar {
    padding-bottom: max(12px, env(safe-area-inset-bottom));
    padding-left: max(16px, env(safe-area-inset-left));
    padding-right: max(16px, env(safe-area-inset-right));
  }
  ```

### 15. One-Time Code (OTP) Ergonomics — Invariants + Visual Layout Menu
- **Invariants (Always Enforced):**
  - Support native SMS/Email autofill (`autocomplete="one-time-code"`), numeric keypad (`inputmode="numeric"`), and pasting a multi-digit code into any box (`onPaste` strips non-digits via `.replace(/\D/g, '').slice(0, length)` and distributes across boxes).
  - Support optional `autoSubmit` on final digit with an in-flight submission lock (preventing duplicate requests) and clean focus/clear reset on verification error.
  ```html
  <input
    type="text"
    inputmode="numeric"
    autocomplete="one-time-code"
    pattern="\d{6}"
    maxlength="6"
  />
  ```
- **Visual Layout Pattern Menu *(choose one — never a single mandatory recipe)*:**
  1. **`3+3` grouped boxes:** Visual gap or separator after the 3rd digit for scannable 6-digit codes.
  2. **`6` uniform boxes:** Equal-spaced individual cells for compact auth cards.
  3. **Single chunked input:** One semantic `<input>` with wide `letter-spacing` and `tabular-nums slashed-zero` for maximum screen-reader and autofill reliability.

### 16. Tabular Numbers (`tabular-nums`) & Slashed Zeros
- **Rule:** Every number that changes, animates, or sits in a list, table, timer, or price tag must use monospaced tabular figures so `1` and `8` occupy identical horizontal width and never cause layout jitter. Add `slashed-zero` on access codes, license keys, and IDs so `0` and `O` are unmistakable:
  ```css
  .num, table td, time, .price, .counter, .badge {
    font-variant-numeric: tabular-nums;
  }
  .code-token, .otp-digit {
    font-variant-numeric: tabular-nums slashed-zero;
  }
  ```

### 17. Balanced Headlines (`text-wrap: balance` & `pretty`)
- **Rule:** Eliminate awkward single-word orphans on the last line of headings, hero titles, card titles, and tooltips:
  ```css
  h1, h2, h3, h4, .balance-text {
    text-wrap: balance;
  }
  p, li, .body-copy {
    text-wrap: pretty;
  }
  ```

### 18. Continuous & Concentric Corners
- **Rule:** When a rounded child element ($R_{\text{inner}}$) sits inside a rounded parent container ($R_{\text{outer}}$) separated by padding ($P$), their radii must be concentric:
  $$R_{\text{outer}} = R_{\text{inner}} + P \quad (\text{or } R_{\text{inner}} = \max(4\text{px}, R_{\text{outer}} - P))$$
  - Example: Outer card `border-radius: 20px` with `padding: 8px` → inner image or button uses `border-radius: 12px`. Never put a `16px` child inside a `16px` parent with `12px` padding.

### 19. Idempotency Keys (Duplicate-Mutation Guard)
- **Rule:** Every state-mutating request (checkout, form submit, create item, webhook trigger) must prevent double execution:
  1. Generate an `Idempotency-Key` (UUID v4 or hash of user + action + payload window) at the moment the user initiates the intent.
  2. Immediately lock/disable duplicate submit triggers while `inFlight === true` (keeping button width stable via an inline indicator so the button does not shrink).
  3. On retry after a network timeout, reuse the *same* `Idempotency-Key` so the server returns the original result instead of creating a duplicate record.

### 20. Safe Submenu Pointer Triangle (Diagonal Hover Corridor)
- **Rule:** When a hover menu or sidebar row opens a flyout submenu to its right/bottom, moving the cursor diagonally toward the submenu crosses neighboring sibling rows. Without protection, the submenu immediately closes or switches.
- **Implementation Options:**
  1. **Geometric Triangle Check:** Record previous cursor coordinates $(x_0, y_0)$ and top/bottom corners of the open submenu $(x_{\text{top}}, y_{\text{top}})$, $(x_{\text{bot}}, y_{\text{bot}})$. While the current cursor $(x, y)$ lies inside that triangle and moves toward the submenu (`dx > 0`), suppress sibling `mouseenter` switching for `250ms`.
  2. **CSS Invisible Bridge Polygon:** Render an invisible `clip-path: polygon(...)` hit bridge extending from the active trigger item to the leading edge of the submenu popover.

---

## Part III · High-Craft Micro-Interactions (Exact Timings & Mechanics)

Every micro-interaction below must respect `prefers-reduced-motion: reduce` (replace spatial motion with a `<=200ms` opacity crossfade or instant state update).

### 1. Warm Tooltip Skip-Delay
- **Mechanics:** First tooltip hover waits `350–400ms` (`delayDuration`) so incidental cursor sweeps don't flash noise. Once a tooltip opens, enter a `500ms` warm window (`skipDelayDuration`): moving to any sibling tooltip opens it in **`0ms` with no entrance animation** (instant swap).

### 2. Copy → Check Icon Crossfade (`filter: blur(2px)`)
- **Mechanics:** Morph the outgoing Copy icon into the incoming Check icon over `160–200ms cubic-bezier(0.22, 1, 0.36, 1)`:
  - Outgoing icon: `opacity: 1 -> 0`, `transform: scale(1 -> 0.82)`, `filter: blur(0px -> 2px)`.
  - Incoming icon: `opacity: 0 -> 1`, `transform: scale(0.82 -> 1)`, `filter: blur(2px -> 0px)`.
  - Why `blur(2px)`: hides the mid-frame overlap where two crisp stroke icons briefly collide. Hold the check state for `1600ms` and announce `"Copied"` in an `sr-only` polite live region.

### 3. High-Stakes Confirmation Escalation (Hold / Slide / Type-to-Confirm)
Choose the confirmation mechanic proportional to irreversibility (never default to a blocking `window.confirm()`). Always apply **Recognition Over Recall** by naming the explicit target entity in confirmation copy (e.g., *"Delete `acme-prod`?"* rather than *"Delete this item?"*):
- **Hold-to-confirm (`~1.2s`):** For irreversible single-item or credential actions (e.g., revoking an API key, permanent row deletion) where an Undo toast isn't possible:
  - Fill a background progress sweep via `transform: scaleX(0 -> 1)` (`transform-origin: left center`, `1200ms linear`) on `pointerdown` or `Space`/`Enter` keydown.
  - Releasing before `1200ms` (`pointerup`, `pointerleave`, `pointercancel`, `keyup`) cancels cleanly and snaps the bar back in `150ms ease-out`.
  - On completion, fire the action + crisp haptic tick / confirmation state.
- **Slide-to-confirm (mobile high-stakes commits):** For high-stakes mobile commits (payments, order dispatch, irreversible sends), track a 1:1 horizontal thumb drag across a pill track, fire a detent haptic at `>=90%` travel to commit, and spring back if released early. Always provide an accessible tap/keyboard alternative for motor-impaired users.
- **Type-to-confirm (catastrophic deletes):** For irreversible workspace, project, or account deletion, require typing the exact resource name (e.g., `acme-prod`) with live match feedback before enabling the destructive button (paired with *"Type `acme-prod` to enable"* guidance).

### 4. Connected Steppers (`220ms`)
- **Mechanics:** When advancing from step $N$ to step $N+1$:
  1. Fill the connector track between nodes via `transform: scaleX(0 -> 1)` (or `scaleY` for vertical steppers) from the leading edge over **`220ms cubic-bezier(0.22, 1, 0.36, 1)`**.
  2. On connector completion (or `160ms` overlap), transition the destination node ring/fill and checkmark (`140ms ease-out`).
  - Going backward reverses the connector fill (`scaleX(1 -> 0)`, `180ms`) cleanly with zero jump.

### 5. Same-Bounds Skeleton Crossfade
- **Mechanics:** Render skeleton and real content in the exact same grid cell (`display: grid; > * { grid-area: 1 / 1; }`) or locked bounding dimensions. When data resolves, crossfade skeleton `opacity: 1 -> 0` and content `opacity: 0 -> 1` over `180ms ease-out`, then unmount the skeleton on `transitionend`. Guarantees `CLS = 0` and eliminates the jarring skeleton-pop.

### 6. Swipe-to-Action Rows
- **Mechanics:** Set `touch-action: pan-y` on list rows so vertical scroll stays native. On horizontal drag (`>10px` direction lock):
  - Track finger 1:1 (`translateX`), uncovering the trailing/leading action tray (e.g., Archive / Snooze / Delete) proportionally behind the row.
  - Reveal the primary action icon with slight scale-in (`0.85 -> 1.0`) as drag approaches the commit threshold (`~80px` or `35%` row width), firing a single detent haptic tick on threshold crossing.
  - Releasing past threshold commits (or snaps open to reveal multi-action buttons); releasing below springs back (`dampingRatio: 1.0, response: 0.25`). Always expose the same actions via keyboard/menu for non-touch parity.

### 7. Selection-Anchored Floating Toolbar
- **Mechanics:** Listen to `selectionchange` (or `pointerup`/`keyup`) inside rich-text or document surfaces. When a non-collapsed range exists:
  - Measure `range.getBoundingClientRect()`, position the toolbar `8px` above the selection center (flip below if near top viewport edge; clamp horizontally with `12px` gutter).
  - Enter with `transform-origin: bottom center`, `scale(0.97) translateY(4px) -> scale(1) translateY(0)`, `opacity: 0 -> 1` over `150ms ease-out`.
  - Keep `onMouseDown={(e) => e.preventDefault()}` on toolbar buttons so clicking Bold/Link does not collapse the user's text selection.

### 8. Multi-Drag Card Stack + Count Badge
- **Mechanics:** When dragging `N > 1` selected rows/cards:
  - Gather the selection into a compact drag preview showing the lead card on top of `1–2` fanned backing cards (`rotate(±3deg)`, `translateY(4px, 8px)`, `scale(0.96, 0.92)`).
  - Attach a high-contrast `tabular-nums` count badge (`N`) at the top-trailing corner (`scale(0.85 -> 1)`, `150ms`). Preserve pointer `grabOffset` so the stack never snaps awkwardly under the cursor.

### 9. Choreographed Empty State (`collapse 200ms → rise 220ms`)
- **Mechanics:** When the final item in a list or queue is archived/deleted:
  1. **Collapse outgoing item (`200ms`):** Transition the row's opacity (`1 -> 0`) and container height (`grid-template-rows: 1fr -> 0fr` over `200ms ease-out`).
  2. **Rise empty state (`220ms`):** After the collapse finishes (or at `180ms` handoff), animate the empty-state block in from `translateY(8px); opacity: 0` to `translateY(0); opacity: 1` over `220ms cubic-bezier(0.22, 1, 0.36, 1)`.
  - Staging prevents the empty state from flashing underneath or colliding with the exiting row.

### 10. Tap-to-Top
- **Mechanics:** On long scrollable feeds and lists, tapping the top navigation/status header (when no interactive control inside it was clicked) smoothly scrolls the active scroll container to `top: 0` (`scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })`). Immediately yield/cancel if the user initiates a wheel or touch gesture mid-scroll.

### 11. Interactive 1:1 Left-Edge Swipe-Back
- **Mechanics:** Start tracking only when `pointerdown` occurs within `20–24px` of the leading viewport edge (right edge in RTL) and horizontal delta exceeds vertical delta (`>10px` lock):
  - Translate the current view 1:1 with the pointer (`translateX(dx)`), while scaling the underlying previous view from `0.94 -> 1.0` and lifting its scrim (`opacity: 0.25 -> 0`) proportionally to `progress = dx / viewportWidth`.
  - On `pointerup`, commit back navigation if `progress > 0.35` OR release velocity `vx > 0.5 px/ms`; otherwise spring back to `0` from the live presentation position.

### 12. In-Place Element Swaps: `AnimatePresence mode="popLayout"` (Not `mode="sync"`)
- **API Trap:** When swapping elements in place (status pills, button labels, filter chips, step panels) with Motion / Framer Motion, **never use `mode="sync"`** — it leaves both exiting and entering elements in normal layout flow simultaneously, causing the incoming element to jump sideways or downward until the exit completes.
- **Fix:** Use `<AnimatePresence mode="popLayout" initial={false}>` so exiting elements are popped out of document flow immediately while animating out, allowing incoming elements to settle into exact final bounds without layout shift.

### 13. Odometer Digit-Roll Counters
- **Mechanics:** For live metrics, prices, unread counts, and vote totals, avoid hard-swapping digits:
  - Render each digit position in an `overflow: hidden; height: 1em; font-variant-numeric: tabular-nums` mask containing a vertical stack of digits `0–9`.
  - Translate changed columns via `transform: translateY(calc(var(--digit) * -1em))` over `200–240ms cubic-bezier(0.22, 1, 0.36, 1)`.
  - Animate only the digits that actually changed; under `prefers-reduced-motion: reduce`, swap text immediately with `transition: none`.

---

## Part IV · Modern Stack Notes

All blueprints above are stack-agnostic. Use native platform primitives first, then map to your framework:

- **Tailwind CSS v4:**
  - Define design tokens in CSS-first `@theme { --ease-out-quart: cubic-bezier(0.22, 1, 0.36, 1); }` instead of JS config.
  - Built-in utilities cover `tabular-nums`, `text-balance`, `text-pretty`, `size-*`, and `starting:` (`@starting-style`) for zero-JS entry animations.
  - Define a fine-pointer hover variant so hover reveals never trap touch devices:
    ```css
    @custom-variant hover-fine {
      @media (hover: hover) and (pointer: fine) {
        &:hover { @slot; }
      }
    }
    ```
- **Radix UI & Base UI (Headless Primitives):**
  - **Origin-aware popovers:** Bind `transform-origin` directly to the library's computed variable:
    - Radix: `transform-origin: var(--radix-popover-content-transform-origin);` (or `--radix-dropdown-menu-content-transform-origin`)
    - Base UI: `transform-origin: var(--transform-origin);`
  - **Warm tooltips:** Wrap app root in `<Tooltip.Provider delayDuration={380} skipDelayDuration={500}>`.
  - **Interruptible CSS states:** Animate `data-state="open|closed"` (Radix) or `data-starting-style` / `data-ending-style` (Base UI) with CSS `transition` so rapid open/close toggles reverse mid-flight.
- **Vue 3, Svelte 5 & Vanilla Web Platform Equivalents:**
  - **Vue 3:** Use `<Transition>` / `<TransitionGroup>` with `position: absolute` on `.-leave-active` (the exact equivalent of `popLayout`) and `useEventListener` / Pointer Events for 1:1 gestures.
  - **Svelte 5:** Pair `animate:flip={{ duration: 220 }}` with `in:fly` / `out:fade` for choreographed lists and `$state` snapshots for `0ms` optimistic updates.
  - **Vanilla HTML/CSS:** Native `<dialog>` + `::backdrop`, Popover API (`popover="auto"`), `@starting-style` + `transition-behavior: allow-discrete` for zero-JS modal/popover entry/exit, CSS Anchor Positioning (`position-anchor`, `position-try-fallbacks`), and `interpolate-size: allow-keywords` for smooth `height: auto` accordions.
