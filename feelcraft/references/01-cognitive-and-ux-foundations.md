# 01 · Cognitive & UX Foundations

Every rule in this reference translates human perception, motor control, and cognitive psychology into concrete interface and systems engineering constraints (drawing on foundational HCI research by Paul Fitts, William Edmund Hick, George A. Miller, Walter J. Doherty, Jon Postel, Jakob Nielsen, Hedwig von Restorff, Larry Tesler, Clark Hull, Masaaki Kurosu, and Daniel Kahneman, alongside *Principles of Great Design*).

---

## 1. Core Cognitive & Ergonomic Laws

### 1. Fitts's Law & Expanded Hit Slop
> *Target acquisition speed depends directly on how large the target is and how close it sits to the pointer or thumb.*

- **Rule:** Primary actions must be sizable and positioned near the user's active pointer path or natural thumb arc. Compact visual controls (`16px–24px` close icons, action buttons, checkboxes, resize handles) must expand their invisible clickable/tappable area to at least **`44×44px`** on touch screens and **`32×32px` to `36×36px`** on desktop.
- **Predictive Hit-Target Expansion:** For high-frequency sequential inputs (virtual keys, stepper arrows, media controls), expand the invisible hit target of the next likely action without distorting visual layout.
- **Web CSS Implementation:**
  ```css
  .icon-btn {
    position: relative;
  }
  .icon-btn::after {
    content: "";
    position: absolute;
    inset: -8px; /* Expands a 28px visual button to a 44px hit target */
  }
  ```
- **React Native / Expo Implementation:**
  ```tsx
  <Pressable hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} onPress={onClose}>
    <CloseIcon size={20} />
  </Pressable>
  ```
- **Distance Optimization:** Place contextual actions near the selected item (inline action bars, selection-anchored toolbars, context menus, or mobile bottom sheets) rather than forcing full-screen pointer travel to a distant corner.

---

### 2. Hick's Law
> *Decision latency grows logarithmically with the number and complexity of simultaneous options.*

- **Rule:** Never crowd a primary surface with a dozen equal-weight buttons. Present **1 primary action** and **at most 1–2 secondary actions**; tuck power actions and rare settings behind progressive disclosure or a **`Cmd+K` / `Ctrl+K` Command Menu**.
- **Onboarding & Forms:** Break complex configurations into focused stages or sensible defaults rather than rendering 20 form fields at once. Show 3 recent share targets instead of a 12-icon wall.

---

### 3. Miller's Law
> *Working memory comfortably holds roughly 5 to 7 distinct items at one time.*

- **Rule:** Group navigation links, menu items, settings rows, and dashboard metrics into visual clusters of **5 to 7 items**, separated by clear whitespace (`16px–24px` between clusters vs. `2px–6px` within a cluster).
- **String Chunking:** Visually group long digit sequences (payment cards `4242 •••• •••• 4242`, phone numbers `(613) 555-0199`, 6-digit verification codes `123 456`).

---

### 4. Doherty Threshold (`<400ms`)
> *Human flow state requires the system to acknowledge and respond to actions within 400 milliseconds.*

- **Response Budget Tiers:**
  - **`0–100ms` (Immediate):** Tactile press feedback (`pointerdown` / `:active`), hover highlights, local tab switches, **Optimistic UI mutations**.
  - **`100–300ms` (Snappy):** **Stale-While-Revalidate (SWR)** reads, **hover-intent prefetched** routes, live-as-you-type search results, popover/drawer transitions.
  - **`300–400ms` (Flow Ceiling):** Hard cutoff before rendering a layout-matched **Skeleton Loader**.
  - **`>400ms` (Asynchronous):** Provide immediate optimistic state or progressive streaming/skeletons; never freeze the interface or flash a blank container.

---

### 5. Postel's Law (The Robustness Principle)
> *Accept flexible, forgiving input from humans; emit strict, normalized output from your system.*

- **Rule:** Never throw validation errors at users for formatting habits your parser can normalize automatically.
- **Concrete Applications:**
  - **Credit cards, phones, IBANs, tax IDs:** Accept spaces, dots, hyphens, parentheses, and pasted formatting (`613.555 0199` → `(613) 555-0199`); strip non-digits silently and format the display cleanly.
  - **One-Time Codes (OTP):** Accept a full 6-digit paste into any digit box, strip whitespace, and configure `autocomplete="one-time-code"`.
  - **Search & Command Palettes (Forgiving Fuzzy Search):** Trim leading/trailing spaces, ignore case, accents, and punctuation, and tolerate minor typos (e.g., fuzzy matching so `"sneekers"` still finds `"sneakers"`) instead of dead-ending at `"0 results"`.
  - **APIs & CLIs:** Normalize input strings at schema boundaries while emitting strict canonical types in responses.

---

### 6. Jakob's Law
> *Users bring mental models built across every other app they use daily; honor standard interaction conventions.*

- **Rule:** Preserve established platform mechanics:
  - `Esc` dismisses modals, popovers, and command menus.
  - `Cmd+K` / `Ctrl+K` or `/` focuses search or the command palette.
  - Clicking the backdrop or swiping down dismisses a bottom sheet.
  - Hardware/browser back gestures close temporary overlays or trigger **Predictive Back**.
  - Standard bottom tab bars on mobile; trailing primary commit button in desktop modal footers.
  - Preserve native scroll physics—never hijack scroll velocity (`scroll-jacking`).

---

### 7. Von Restorff Effect (Isolation Principle)
> *Among a group of similar elements, the single visually distinct item captures immediate attention and recall.*

- **Rule:** If everything shouts, nothing is heard. Keep ~90% of the chrome in quiet tinted neutrals so the **single primary CTA** or **single critical metric** carries the high-contrast accent and reads in `<50ms`. Strip competing colored badges and rainbow icon boxes.

---

### 8. Staging the Focus
> *Guide the user's attention to one unmistakable focal point at a time.*

- **Rule:** When a modal, popover, or guided step opens, quiet the background layer (scrim + subtle push-back), auto-focus the primary input, and prevent unrelated background animations from competing for peripheral vision.

---

### 9. Peak-End Rule
> *Users evaluate an experience primarily by its most intense moment (the peak) and its final state (the end).*

- **Rule:** Concentrate your richest tactile and visual polish in two moments:
  1. **The Peak Moment:** The core value delivery of the product (completing a deployment, confirming a transfer, publishing an artifact).
  2. **The End State:** The completion receipt, celebratory onboarding finish (not a bare `"Setup complete / OK"` alert), zero-inbox empty state, or final CLI summary table. Make the ending crisp, reassuring, and memorable.

---

### 10. Tesler's Law (Conservation of Complexity & Auto-Derivation)
> *Every system has an irreducible core of complexity; absorb it in software rather than pushing it onto the user.*

- **Rule:** Whenever one input can deterministically answer or narrow downstream fields, **auto-derive them** instead of forcing redundant typing. Always keep derived values editable in case the user needs to override them.
- **Concrete Auto-Derivations:**
  - **Postal / ZIP code → City, State & Timezone:** Typing `27011` immediately populates `Cary`, `NC` (hide or collapse city/state until needed or pre-filled).
  - **Work email / Domain → Company name & Brand avatar:** Entering `alex@acme.io` pre-fills workspace name `Acme` and fetches the domain icon.
  - **URL paste → Page title & metadata:** Pasting a link auto-fetches its canonical title and favicon.
  - **Locale / Browser defaults → Currency, date format & country dial code:** Infer automatically without asking.

---

### 11. Goal Gradient Effect (30–40% Endowed Progress)
> *Motivation and completion speed accelerate as users perceive themselves closer to the finish line.*

- **Rule:** Never start an onboarding checklist or multi-step setup at a demoralizing `0%`. Credit steps the user has already accomplished (e.g., *Account created*, *Workspace initialized*, *Email verified*) so the progress bar opens at **`30–40%` endowed progress** and shows a short, concrete path to `100%`.
- Pair with a **connected progress stepper** (`220ms` fill between nodes; see [04-components-and-microinteractions.md](04-components-and-microinteractions.md)) so every completed step delivers visible forward momentum.

---

### 12. Aesthetic-Usability Effect
> *Visually cohesive, well-proportioned interfaces are perceived as faster, more trustworthy, and easier to use.*

- **Rule:** Visual craft is not superficial decoration—it directly governs perceived reliability and user patience. Clean alignment, intentional contrast, crisp typography, and calm surface hierarchy make complex tools feel effortless before the user clicks a single button. Conversely, misaligned controls, mixed gray temperatures, or choppy motion make even bug-free software feel broken.

---

### 13. Change Blindness (Distant-Update Cue Menu)
> *A silent state change outside the user's immediate focal point (e.g., a top-right cart badge ticking `0 -> 1` after tapping `+` at the bottom) often goes completely unseen.*

- **Proposed Cue Menu (choose the lightest cue that fits your surface):**
  - **Inline confirmation:** Morph the clicked button briefly (`Add -> Added` for `~1.2s`) right where the user's eye already rests.
  - **Subtle target pulse:** Apply a single `160–220ms` scale/highlight pulse on the distant badge or counter.
  - **Scoped toast (`role="status"`):** Pair with an Undo or View link when the mutation moves an item off-screen.

---

### 14. Honest Labor Illusion (Transparent Real Waits)
> *During unavoidable multi-second operations (`>1s` AI reasoning, search fan-out, payment verification), exposing real intermediate progress builds trust far better than a mute spinner.*

- **Rule:** Stream real backend/pipeline milestones (`"Searching flights..."`, `"Checking availability..."`, `"Verifying payment..."`) so the user sees genuine work happening.
- **Honesty Guardrail:** **Never** inject artificial `setTimeout` delays or fake progress steps to manufacture an illusion of work. If an operation finishes in `80ms`, show the result in `80ms`.

---

### 15. Serial Position Effect
> *Users recall and locate the first and last items in a sequence far faster than items buried in the middle.*

- **Rule:** In horizontal navigation bars, mobile bottom tab bars (`3–5` items), and action menus, anchor the **core destination first** (`inline-start`) and the **primary commit or account/profile action last** (`inline-end`). Place secondary or less-frequent destinations in the middle.

---

### 16. Recognition Over Recall
> *Recognizing a visible option, constraint, or target takes a fraction of the cognitive effort required to remember it from a prior screen.*

- **Concrete Applications:**
  - **Visible Active Filters:** Show active search/table filters as removable chips with a 1-click `×` clear—never hide active filters behind a collapsed popover badge.
  - **Explicit Confirmation Targets:** Name the exact resource in destructive prompts (*"Delete `prod-api-key`?"*, never *"Delete this item?"*).
  - **Upfront Units & Constraints:** Display currency, units (`ms`, `GB`), and password/input rules before the user triggers an error.

---

### 17. Zeigarnik Effect (Unfinished-Task Recovery)
> *People remember incomplete tasks and feel sharp frustration when interrupted work vanishes.*

- **Rule:** Persist in-progress form, composer, and multi-step wizard drafts locally (`localStorage` / IndexedDB / server draft) keyed by route or entity ID, and surface a quiet **"Resume draft"** affordance (with a clear *Discard* option) when the user returns.

---

### 18. Default Effect & Status Quo Bias
> *Most users keep pre-selected defaults; defaults are an ethical and ergonomic design decision.*

- **Rule:** Pre-select the **safest, most common, privacy-respecting** option so the happy path takes minimal effort. **Never** pre-check paid add-ons, marketing opt-ins, auto-renewing upsells, or destructive toggles.

---

### 19. Common Region & Uniform Connectedness
> *Elements enclosed in one subtle boundary—or joined by an explicit visual line—are immediately parsed as a unified group.*

- **Rule:** Group atomic controls or related metadata inside **one shared subtle region** rather than boxing every single link or row in its own bordered card. Use **explicit visual connectors** (stepper progress lines, file-tree guide rails, reply thread lines) whenever parent-child or sequential relationships matter.

---

## 2. The 8 Design Foundations

Great interfaces balance human needs for **safety/predictability**, **understanding**, **achievement**, and **joy** across eight foundational pillars:

1. **Purpose:** Every screen, panel, and control must earn its place by serving a specific user goal. Remove vanity chrome that serves neither orientation nor action.
2. **Agency:** Keep the user in control. Prefer reversible **Undo** (`5s` grace window) over interrupting flow with repetitive *"Are you sure?"* dialogs; reserve confirmation modals for genuinely irreversible, high-stakes actions.
3. **Responsibility:** Respect privacy and attention. Request permissions in context (never on cold launch), avoid dark patterns, and for AI/automated features provide clear previews, sources, and human override controls.
4. **Familiarity:** Use honest metaphors plus behavioral and positional consistency. If a control sits in the top-end corner on one view, keep it there across sibling views.
5. **Flexibility:** Adapt gracefully across screen sizes, input methods (pointer, touch, keyboard, voice), accessibility preferences, and user workflows without breaking core ergonomics.
6. **Simplicity ≠ Minimalism:** Stripping away labels, borders, or status indicators can *increase* cognitive load. Simplicity means making the common path obvious—sometimes *adding* a plain label, inline preview, or unit hint simplifies far more than hiding it behind a mystery icon.
7. **Craft:** Nothing is arbitrary. Every spacing token, alignment axis, timing curve, and fallback state should have a defensible reason.
8. **Delight:** Emerges naturally when the other seven foundations work together smoothly—responsive gestures, zero-jitter numbers, instant feedback—not bolted-on confetti or gratuitous animations.

---

## 3. Wayfinding 4Q, Specific Labels & Feedback Taxonomy

### The 4 Wayfinding Questions
Every view must answer four questions within one glance:
1. **Where am I?** — Distinct active nav indicator, clear view title, or breadcrumb trail.
2. **Where can I go?** — Visible primary destinations organized by Miller's Law (5–7 clusters). **Pair primary and bottom-tab navigation icons with concise visible labels** by default so users never guess what an icon means (reserve icon-only buttons for universally unambiguous toolbar actions with tooltips).
3. **What's there?** — **Specific navigation labels** (*Progress*, *Library*, *Deployments*, *Billing*) instead of vague buckets (*Home*, *Dashboard*, *Stuff*, *More*), paired with consistent grouping and spatial mapping.
4. **How do I get out?** — Unambiguous Back button, Close affordance, or `Esc` escape hatch that never strands the user.

### The 4 Feedback Types
Match visual urgency to the exact semantic category—never use the same toast or banner for all four:
- **Status (Ambient):** Non-blocking inline indicators (*Saved*, *Syncing…*, *Online*) that never steal focus.
- **Completion:** Crisp confirmation with recovery when reversible (e.g., `Archived · Undo` toast with `role="status"`).
- **Warning:** Preventable risk surfaced *before* commitment (e.g., unsaved changes, approaching quota limit).
- **Error:** Inline, specific, and actionable (*"Card declined — try another card or update billing ZIP"*, never `"Something went wrong"`).

---

## 4. State-Machine First, Additive Subtraction & Signifiers

### State-Machine First (Pre-Code Discipline)
Before writing JSX/CSS for any non-trivial view or widget, define its **5 core states** and edge data up front so error/empty/loading states are never bolted on as afterthoughts:
1. **Empty:** Plain-language reason + 1 direct recovery CTA.
2. **Loading:** Layout-matched skeleton or real milestone stream (`>400ms` threshold).
3. **Populated:** Real-world data including edge cases (long names, missing avatars, `0` values, overflow).
4. **Error + Retry:** Specific inline message + non-destructive retry preserving user input.
5. **In-Flight / Optimistic:** Immediate local state + disabled double-submit lock + rollback on failure.

### The Additive Subtraction Pass
Before shipping any screen, run a 60-second **Additive Subtraction** audit:
1. Mentally (or in a duplicate frame) **strip the screen to a blank canvas**.
2. **Add elements back one by one** in strict order of user priority (primary data/content → primary CTA → essential orientation → secondary controls).
3. For every element, ask: *"Can this be removed and the screen still remain immediately intuitive?"*
4. **If there is any doubt, cut it** (or move it into progressive disclosure / `Cmd+K`).

### Zero-Tutorial Intuitive Signifiers
Rely on self-evident physical affordances rather than multi-step tooltip tours that users immediately dismiss:
- A subtle **grab handle** at the top of a sheet signals vertical drag.
- **Peeking or stacked cards** signal horizontal swipe.
- **Pinch-to-zoom** on media and **inline edit-on-click** work without instructional banners.

---

## 5. Copy, Tone & Plausible Data Hygiene

- **Specific, Quiet Copy:** Headlines state clearly what the view or product does.
- **No Exclamation Marks or Greeting Banners:** Ban `Welcome back, Alex! 👋` and `Success!!`. Title views by their real context (`October 2026`, `Production Deployments`, `Billing & Usage`).
- **No Trailing Periods on UI Controls:** Headings, buttons, badges, nav items, and single-phrase tooltips end without a period. Keep periods only on multi-sentence body paragraphs.
- **Ban AI Hype Vocabulary & 2nd-Gen Copy Clichés:**
  - Avoid *Supercharge*, *Unleash*, *Unlock*, *Seamless*, *Revolutionize*, *Game-changing*, *Next-gen*, *Magic*, or slapping *AI-Powered* onto every label.
  - **No Fabricated Vanity Stats:** Never invent fake social proof or unverified metrics (`10x faster`, `99.99% uptime`, `12K+ teams`) as filler copy.
  - **Vary Copy Cadence:** Avoid stacking staccato two-word AI punchlines (*"Less noise. More signal. Zero friction."*) or repetitive dot-separated triads (*"Design · Build · Ship"*) across every section—write natural, domain-specific prose.
- **Settings & User-Agency Checklist (Account / Preferences Surfaces):**
  - Offer **granular per-category notification toggles** rather than all-or-nothing opt-outs.
  - Provide self-service **Export my data** and **Delete account** (paired with type-to-confirm; see [04-components-and-microinteractions.md](04-components-and-microinteractions.md)).
  - Surface a **copyable app version / build number** for effortless bug reports.
- **Plausible Data & Comparative Deltas:**
  - Every metric change states what it compares against (`+12.4% vs last 30 days` or `3 fewer incidents vs last week`, never a bare `+12%`).
  - Sample data uses realistic names, timestamps, and domain figures formatted consistently (`$48,210` and `$124,860`, never mixing `$48,210` with `$124,860.40`, and never `[X]`, `Foo Bar`, or `123,456`).

---

## 6. Multi-Use-Case Playbook

Apply cognitive laws proportionally to the product's surface rather than forcing one layout style everywhere:

| Use Case | Default Mode | Primary Laws & Foundations | CTA & Density Budget | Deep Reference |
| :--- | :--- | :--- | :--- | :--- |
| **SaaS / Operate** (Dashboards, Admin, IDEs, CRUD) | `Operate` | Hick, Miller, Doherty (`<400ms`), Tesler auto-derivation, Agency (Undo), Wayfinding 4Q | `90%` quiet chrome; 1 primary CTA; `32–36px` controls; `Cmd+K` for power actions | [03-visual-hierarchy-and-materials.md](03-visual-hierarchy-and-materials.md), [04-components-and-microinteractions.md](04-components-and-microinteractions.md) |
| **Marketing / Landing / Portfolio** | `Showcase` | Aesthetic-Usability, Von Restorff, Peak-End, Additive Subtraction | 1 unmistakable hero CTA; `60–75ch` copy; deliberate display contrast (`>= 1.5×`) | [03-visual-hierarchy-and-materials.md](03-visual-hierarchy-and-materials.md), [06-kinetic-atlas.md](06-kinetic-atlas.md) |
| **Mobile Web / Native (iOS & Android)** | `Operate` / Hybrid | Fitts (bottom thumb zone, `>= 44px`), Jakob (tab bar, swipe-back), Zero-tutorial signifiers | 3–5 bottom tabs; `100svh` full-screen sections; velocity-gated chrome hiding | [02-fluid-physics-and-gestures.md](02-fluid-physics-and-gestures.md), [05-accessibility-and-surfaces.md](05-accessibility-and-surfaces.md) |
| **E-commerce / Content & Media Feeds** | Hybrid | Doherty (instant filter/search), Goal Gradient (checkout steps), Postel (address/card), Peak-End (receipt) | Clear price/availability hierarchy; sticky add-to-cart; optimistic cart updates | [03-visual-hierarchy-and-materials.md](03-visual-hierarchy-and-materials.md), [04-components-and-microinteractions.md](04-components-and-microinteractions.md) |
| **AI / Chat / Agentic Surfaces** | `Operate` | Responsibility (previews, disclaimers, citations), Agency (`Stop` abort, edit/retry), Doherty (streaming) | Auto-scroll lock when user scrolls up; clear tool-call status cards; no hype copy | [05-accessibility-and-surfaces.md](05-accessibility-and-surfaces.md) |
| **Desktop Shells & CLI / TUI** | `Operate` | Jakob (keyboard shortcuts, native chrome), Postel (forgiving flags/input), Peak-End (clean summary table) | Zero-latency keyboard navigation (`transition: none`); crisp tabular output; `--json` / exit codes | [05-accessibility-and-surfaces.md](05-accessibility-and-surfaces.md) |
