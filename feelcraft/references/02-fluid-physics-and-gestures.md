# 02 · Fluid Physics, Motion Choreography & Gestures

Synthesizes Apple's *Designing Fluid Interfaces* (WWDC 2018), Disney's 12 Principles of Animation, and modern web design-engineering rules (`CSS`, Pointer Events, `requestAnimationFrame`, and spring libraries like Motion/Framer Motion).

**Core Mental Model:** An interface feels alive when motion starts from the **live on-screen presentation value**, inherits the user's **release velocity**, **projects momentum** forward, and remains **interruptible and redirectable at any instant**.

---

## 1. Frequency of Use (The Master Damper)
> *The more often an element is used, the less animation it should have.*

Classify interaction frequency before adding any motion:
- **High Frequency (`>10×/session`):** Command menu items, arrow-key list selection, table sorting, sidebar switching, text editing, sliders.
  - **Treatment:** `0ms–120ms`. Instant state swaps or ultra-fast opacity/color crossfades. **Zero bounce, zero stagger, skip hover animations on daily-use rows.**
  - **Keyboard Rule:** Never animate anything moved by arrow keys (`transition: none` on `Cmd+K` / listbox active highlight).
- **Medium Frequency (`1–10×/session`):** Opening a dialog, expanding an accordion, dismissing a toast, sliding a drawer/popover.
  - **Treatment:** `150ms–260ms` (`<300ms` ceiling) with `var(--fc-ease-out)` (`cubic-bezier(0.22, 1, 0.36, 1)`). Exits **20–30% faster** (`140ms–180ms`).
- **Low Frequency (`<1×/session`):** First-time onboarding, checkout success, wrong passcode shake (`360ms`), milestone celebration, Showcase reveals, theme ripples (`440ms`), or LQIP opacity fades.
  - **Treatment:** `250ms–450ms` (`350–450ms` is valid for intentional low-frequency Showcase reveals, theme ripples, and opacity-only image/LQIP fades) with purposeful secondary action or subtle overshoot.

---

## 2. Snappy Timing (`<300ms`) & Easing Split

- **Standard Token Scale (`resources/feelcraft.css`):**
  - `--fc-duration-instant: 0ms` (high-frequency & arrow-key swaps)
  - `--fc-duration-micro: 100ms` (button `:active` press, toggle thumb, hover state)
  - `--fc-duration-fast: 160ms` (tooltip, dropdown menu, exit animations)
  - `--fc-duration-base: 220ms` (modal enter, popover, toast slide-in)
  - `--fc-duration-limit: 280ms` (drawer, sheet, shared view transition)
- **Easing Split Rule (Ban `linear` on spatial motion):**
  - **Entering or Exiting the screen:** Always use **`ease-out`** (`--fc-ease-out`), **never `ease-in`** (`ease-in` feels sluggish at the start).
  - **Moving from A → B already on screen** (segmented thumb, sliding indicator, moving card): Use **`ease-in-out`** (`--fc-ease-in-out` or custom `cubic-bezier(0.645, 0.045, 0.355, 1)`) so it accelerates and decelerates like a physical object.
  - Reserve `linear` strictly for continuous spinners or opacity/color scrubs.

```css
:root {
  --fc-ease-out:        cubic-bezier(0.22, 1, 0.36, 1);
  --fc-ease-out-expo:   cubic-bezier(0.16, 1, 0.3, 1);
  --fc-ease-in-out:     cubic-bezier(0.65, 0, 0.35, 1);
  --fc-ease-in-exit:    cubic-bezier(0.4, 0, 1, 1);
  --fc-ease-spring-low: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

---

## 3. Instant Response & 1:1 Direct Manipulation

### Kill Input Latency
- **Respond on `pointerdown`, never wait for `click`/up:** Highlight or compress buttons (`:active { transform: scale(0.97); transition: transform 100ms ease-out; }`) the instant pressed.
- **Audit the input path:** Eliminate unnecessary debounces, artificial timers, transition waits, and mobile `300ms` tap delays (`touch-action: manipulation`).
- **Continuous feedback:** Update drags, sliders, and drawers `1:1` with the pointer throughout the gesture — never animate only after release.

### 1:1 Tracking & `grabOffset`
- **Preserve where the user grabbed (`computeGrabOffset`):** Never snap a dragged element's center to the pointer on `pointerdown`. Capture `grabOffset = { x: e.clientX - rect.left, y: e.clientY - rect.top }`.
- **Use `setPointerCapture(e.pointerId)`** so tracking never drops when the pointer leaves element bounds.
- **Track a short `(position, timestamp)` velocity ring buffer (`createVelocityTracker`):** Keep the last `~100ms` of `pointermove` samples to compute accurate release velocity in `px/s`.

---

## 4. Interruptibility — The #1 Fluid Principle

- **Never lock input during a transition:** A closing sheet or modal grabbed mid-flight must immediately follow the finger and redirect — never finish closing first, then reopen.
- **Animate from the live *presentation* value, never the logical target:** On interrupt, read the element's live on-screen transform and start the new animation from there.
- **Blend velocity on reversal (no "brick wall"):** Replacing an animation with a zero-velocity one creates a jarring stop. Use a velocity-carrying spring that re-targets smoothly.
- **Decompose 2D motion into independent X and Y springs:** A single spring on 2D distance desyncs when X and Y carry different velocities.
- **Avoid CSS transitions and `@keyframes` for gesture-driven UI** — they cannot inherit release velocity or redirect cleanly mid-flight.

---

## 5. Springs, Velocity Handoff & Momentum Projection

### Apple Spring Presets (`dampingRatio` + `response`) & Motion API Trap
Think in two designer-friendly parameters: **damping ratio** (`1.0` = critically damped, no overshoot; `< 1.0` = bounces) and **response** (seconds to settle, not a fixed duration).

| Interaction | Apple `dampingRatio` | Apple `response` | Motion / Framer Motion |
| :--- | :--- | :--- | :--- |
| **Default UI / Move / PiP** | `1.0` (no bounce) | `0.4s` | `{ type: 'spring', bounce: 0, duration: 0.4 }` |
| **Rotation** | `0.8` | `0.4s` | `{ type: 'spring', bounce: 0.2, duration: 0.4 }` |
| **Drawer / Sheet flick** | `0.8` | `0.3s` | `{ type: 'spring', bounce: 0.2, duration: 0.3 }` |

- **Default rule:** Start all UI at **critically damped (`bounce: 0`)**. Reserve overshoot (`damping ~0.8` / `bounce: 0.2`) **only** when a physical flick or drag carried momentum.
- **LLM API Trap:** Motion/Framer Motion's `damping` option is a raw physics coefficient (e.g., `20–40`), **not** Apple's `0–1` damping ratio. Always use Motion's `bounce` + `duration` API when mapping Apple spring specs.

### Velocity Handoff (`relativeSpringVelocity`)
Pass the pointer's release velocity into the spring so there is no visible seam between dragging and settling:
- **Motion / Framer Motion:** Accepts raw `px/s` directly via `{ velocity: releaseVelocity }`.
- **Normalized spring APIs (SwiftUI / UIKit / custom):** Normalize by remaining distance:
  $$\text{relativeVelocity} = \frac{\text{gestureVelocity}}{\text{targetValue} - \text{currentValue}}$$

### Momentum Projection (`projectMomentum` — Ban `v² / (2a)`)
Never snap to the nearest target from the *release point*. Project the resting position using Apple's exponential-decay formula, pick the snap point nearest the projected endpoint, then hand off release velocity:

```ts
// decelerationRate: 0.998 = normal iOS scroll feel; 0.99 = snappier
export function projectMomentum(velocityPxPerSec: number, decelerationRate = 0.998): number {
  return (velocityPxPerSec / 1000) * (decelerationRate / (1 - decelerationRate));
}
```
> **API Trap:** Do **not** use textbook constant-deceleration `v² / (2·decel)` — it diverges from native scroll/sheet feel.

---

## 6. Rubber-Banding & Gesture Feel Checklist

### Dimension-Aware Rubber-Banding (`rubberBandApple`)
At boundaries, apply progressive resistance instead of a hard stop (a hard stop reads as frozen):
```ts
// Progressive resistance scaled to container dimension (Apple standard coeff = 0.55)
export function rubberBandApple(overshoot: number, dimension: number, coeff = 0.55): number {
  return (overshoot * dimension * coeff) / (dimension + coeff * Math.abs(overshoot));
}
```
*(For fixed-cap carousel over-pull, hyperbolic `84 * (over / (over + 150))` in `applyRubberBand` is also available.)*

### Gesture Feel Checklist
- **Tap:** Highlight on `pointerdown`, commit on `pointerup`, add `~10px` hysteresis/hit padding, and allow **cancel-by-dragging-away** (and re-arming if dragged back).
- **Drag / Swipe:** Require a `~10px` movement threshold before committing to an axis/direction, then track `1:1`.
- **Parallel gesture detection:** Evaluate plausible gestures from the first move and confidently cancel losers once intent is clear. Avoid final-state-only events (`swipeleft`) that starve continuous feedback.
- **No unnecessary disambiguation delays:** Double-tap detection unavoidably delays single taps; pay that cost only where double-tap genuinely exists.
- **Velocity-Gated Chrome Hiding (`useVelocityChrome`):** Hide/reveal mobile headers and tab bars based on scroll **speed + direction** (fast scroll down hides chrome; slow scroll or upward scroll preserves/reveals it), not raw scroll offset alone.

---

## 7. Origin Awareness, Spatial Consistency & Anti-Flicker

- **Symmetric Paths:** Enter and exit along the same spatial path (slide in from right → dismiss to right).
- **Origin-Aware Entrances (`scale(0.95–0.97)`, Never `scale(0)`):** Set `transform-origin` to the trigger element (Radix exposes `--radix-popover-content-transform-origin`; Base UI exposes `--transform-origin`). Start at `scale(0.95–0.97)` + `opacity: 0`.
- **Hover Parent, Move Child (Anti-Flicker):** Never translate/shift the hovered element itself under the cursor — if it moves away from the pointer, `:hover` oscillates and flickers. Always bind `:hover` on a static parent and transform the inner child:
  ```css
  .card:hover .card-inner { transform: translateY(-2px); }
  ```
- **Mobile Full-Screen Height (`100svh` vs `100dvh`):** Use `min-height: 100svh` (with `100vh` fallback) for scrollable mobile heroes and marketing sections so address-bar collapse/expand never causes jarring layout jumps. `100dvh` remains valid for fixed full-viewport app shells or chat composers that intentionally resize around the browser chrome/keyboard.

---

## 8. GPU Text Crispness, Frame Smoothness & Choreography

### GPU Text Rasterization Guardrails
1. **Lock `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;`** on `body` so GPU layer promotion never flips text between LCD subpixel and grayscale antialiasing mid-hover.
2. **Never `scale()` cards containing dense small text (`<= 13px`)** on hover/click — bilinear resampling blurs glyphs. Animate `border-color`, `background-color`, or scale a background `::before` pseudo-element instead. *(Image-only thumbnails, media posters, and avatars without dense text may scale subtly on hover inside `overflow: hidden` frames.)*
3. **Never center dialogs/tooltips with `transform: translate(-50%, -50%)`** (odd pixel sizes put glyphs on `.5px` subpixels). Always center with Flexbox or CSS Grid.
4. **Never change `font-weight` on `:hover`/`:active`** (causes horizontal reflow jitter).

### Frame Smoothness & `will-change`
- Target `60fps` / `120Hz` (never drop below `24fps`). Drive custom loops via `requestAnimationFrame`.
- Animate **only compositor properties** (`transform`, `opacity`). Never use `transition: all` or animate `width`/`height`/`top`/`left`.
- **1px Shaky Animation Fix:** If a transform animation jitters by 1px as the browser swaps CPU↔GPU rendering, add `will-change: transform` strictly on that measured element (never globally).

### Classic Choreography Principles
- **Squash & Stretch:** Restrained `2–3%` (`scale(0.97)` on compact buttons; `15%` horizontal stretch on pressed switch thumbs).
- **Anticipation & Follow-Through:** Slight wind-up (`scale(0.96)` or `translateY(-2px)`) before major actions; inner headers/badges settle `30–50ms` after their parent container.
- **Capped Staggering:** `20–35ms` (`stagger(0.07)` on small icon clusters), capped at `<= 200–250ms` total (`min(var(--index, 0), 7) * 28ms`).
- **Exaggerated Error Feedback (`360ms`):** Horizontal shake (`0 -> -10px -> 10px -> -6px -> 6px -> -3px -> 0`) on invalid passcodes/submissions.
- **Arcs:** Offset X and Y timing curves (or use Showcase arc-lift in [06-kinetic-atlas.md](06-kinetic-atlas.md)) for elements traveling across both axes.

---

## 9. High-Craft CSS & Interaction Mechanics

1. **Directional Stepper & Wizard Slides:** Slide incoming step from direction of travel (`translateX(20px -> 0)` forward; `translateX(-20px -> 0)` back).
2. **Smooth `height: auto` Accordions:** Set `:root { interpolate-size: allow-keywords; }` with a Safari/Firefox fallback (`display: grid; grid-template-rows: 0fr -> 1fr; transition: grid-template-rows 240ms var(--fc-ease-out)`).
3. **Standalone `scale` Guardrail:** When using CSS `scale: 0.97`, include `scale` in `transition-property: transform, scale, opacity` so it doesn't snap in `0ms`.
4. **Three Proportional Theme Switcher Modes:**
   - **Mode A — Instant `0ms` (`switchThemeInstant`):** Adds `.theme-switching` for 2 `rAF` ticks; best for dense `Operate` tools.
   - **Mode B — Synchronized `.fc-theme-crossfade` (`switchThemeCrossfade`, `~320ms`):** Temporary transition class removed after completion so steady-state hovers stay crisp.
   - **Mode C — Radial Origin-Ripple (`switchThemeRipple`, `~440ms`):** Captures pointer `(x, y)` and farthest corner radius into `--fc-vt-x`, `--fc-vt-y`, `--fc-vt-r` for `document.startViewTransition`. Always falls back to Mode A when unsupported or `prefers-reduced-motion: reduce`.
5. **Tooltip Skip-Delay Warmup (`tooltipWarmup`):** Delay the **first** tooltip `400ms`; once warm, show adjacent tooltips with **`0ms` delay and zero entrance animation**.
6. **Zero Dark-Mode FOUC (4-Line Blocking `<head>` Theme Init):** Never wait for client JS hydration to apply `.dark` — run a tiny synchronous script in `<head>` before stylesheets paint so dark-mode users never see a white flash:
   ```html
   <script>
     try {
       const t = localStorage.getItem('theme');
       if (t === 'dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches))
         document.documentElement.classList.add('dark');
     } catch {}
   </script>
   ```
7. **Carousel Scroll Snap (`.fc-snap-x` / `.fc-snap-item` + `scroll-snap-stop` Pattern Menu):** Paginated horizontal carousels and card strips must land cleanly on a whole card — never half-clipped between two cards. Use native CSS scroll snapping (`scroll-snap-type: x mandatory; scroll-snap-align: start;`) or pair custom drag carousels with `projectMomentum(v, 0.998)` to snap to the nearest whole card index.
   - **Pattern Menu (`scroll-snap-stop`):** Opt into `.fc-snap-stop-always` (`scroll-snap-stop: always`) for 1-at-a-time photo galleries, story viewers, or onboarding decks so a fast flick never skips 5 slides at once; keep the default `scroll-snap-stop: normal` for long horizontal browse rails (e.g., product shelves, media carousels) where fast scrubbing is desirable.
8. **Parallel Transition + Hydration (Zero Dead-Pause Navigation):** Start route, drawer, or detail transitions immediately (`<= 100ms` after tap) with front-loaded `ease-out` motion using already-known optimistic shell data + same-bounds skeletons. Never `await` network data before moving, and never block fetching or rendering on `onAnimationComplete` — hydrate incoming content in parallel while the transition is still in flight.
