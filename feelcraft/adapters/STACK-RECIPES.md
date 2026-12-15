# Feelcraft — Stack Integration Recipes

Concise, copy-pasteable bridges for wiring Feelcraft invariants, [feelcraft.css](../resources/feelcraft.css), and [feelcraft-primitives.tsx](../examples/feelcraft-primitives.tsx) into real production stacks.

---

## 1. Next.js App Router + Tailwind v4

### Zero Dark-Mode FOUC (`app/layout.tsx`)
Run a blocking inline script in `<head>` before stylesheets paint and set `suppressHydrationWarning` on `<html>` so React never warns when `.dark` is toggled pre-hydration:

```tsx
// app/layout.tsx
const THEME_INIT = `try{const t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch{}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_INIT }} /></head>
      <body>{children}</body>
    </html>
  );
}
```

### Tailwind v4 `@theme` Bridge (`app/globals.css`)
Map Feelcraft's `--fc-*` tokens directly into Tailwind v4 utilities so components use native classes (`bg-canvas`, `text-ink-muted`, `duration-fast`, `ease-fc-out`) without duplicating values:

```css
@import "tailwindcss";
@import "../feelcraft/resources/feelcraft.css";

@theme inline {
  --color-canvas: var(--fc-bg-canvas);
  --color-surface: var(--fc-bg-surface);
  --color-raised: var(--fc-bg-raised);
  --color-ink: var(--fc-ink-primary);
  --color-ink-muted: var(--fc-ink-muted);
  --color-accent: var(--fc-accent);
  --color-hairline: var(--fc-border-hairline);

  --radius-outer: var(--fc-radius-outer);
  --radius-card: var(--fc-radius-card);
  --radius-control: var(--fc-radius-control);

  --ease-fc-out: var(--fc-ease-out);
  --ease-fc-in-out: var(--fc-ease-in-out);
  --transition-duration-fast: var(--fc-duration-fast);
  --transition-duration-base: var(--fc-duration-base);
}
```

### Mobile Viewport Height (`100svh` vs `100dvh`)
- **Scrollable hero / marketing sections:** `min-h-screen min-h-[100svh]` (prevents mobile address-bar collapse/expand layout jumps).
- **Fixed full-viewport app shells / chat composers:** `h-[100dvh]` is valid when the layout intentionally resizes with the software keyboard and browser chrome.

---

## 2. shadcn/ui (Radix UI & Base UI)

### Origin-Aware Popovers & Menus
Never scale popovers from `center` or `scale(0)`. Bind `transform-origin` to the headless primitive's CSS variable and start at `scale(0.95–0.97)`:

```css
/* Radix UI */
[data-radix-popper-content-wrapper] [data-side] {
  transform-origin: var(--radix-popover-content-transform-origin,
    var(--radix-dropdown-menu-content-transform-origin, top center));
}

/* Base UI */
[data-popup] {
  transform-origin: var(--transform-origin);
}
```

### Fix Default Focus-Ring, `forced-colors` & Geometry-Shift Traps
- **Focus rings & `forced-colors` trap:** Replace bare `focus:outline-none` in generated shadcn primitives with `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fc-accent)]`. If you use a `box-shadow` ring (`focus-visible:ring-2`), **never** pair it with bare `outline-none` — Windows High Contrast (`forced-colors: active`) strips `box-shadow`; always pair with `focus-visible:outline-2 focus-visible:outline-transparent` so the OS draws a visible focus outline.
- **Zero state-change geometry shift:** Never mutate `border-width` on `:focus`, `:hover`, `:active`, or selected states (e.g. `focus:border-2` on a `1px` input shifts text by `1px`). Use `outline`, `ring-2` + `outline-transparent`, or reserve a constant `border-2 border-transparent`.
- **Concentric radii:** If a `DialogContent` has `rounded-xl` (`12px`) and `p-2` (`8px`), give inner cards/buttons `rounded-[4px]` ($R_{\text{inner}} = \max(4, R_{\text{outer}} - \text{padding})$).

### Zero-Lag `cmdk` Arrow-Key Navigation
Remove transitions from keyboard-driven command-palette rows so holding `ArrowDown` never smears behind the cursor:

```css
[cmdk-item],
[role="option"] {
  transition: none;
}
```

### In-Place Swaps (`AnimatePresence mode="popLayout"`)
When swapping buttons, badges, or icon states (e.g., `Copy → Check`), use `mode="popLayout"` (never `mode="sync"`) so the exiting node pops out of layout flow immediately without jumping siblings:

```tsx
import { AnimatePresence, motion } from 'motion/react';

<AnimatePresence mode="popLayout" initial={false}>
  <motion.span
    key={copied ? 'check' : 'copy'}
    initial={{ opacity: 0, scale: 0.9, filter: 'blur(2px)' }}
    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
    exit={{ opacity: 0, scale: 0.9, filter: 'blur(2px)' }}
    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
  >
    {copied ? 'Copied' : 'Copy'}
  </motion.span>
</AnimatePresence>
```

---

## 3. Sonner / Custom Toasts + `UndoMutationQueue`

Wire `undoQueue` from [feelcraft-primitives.tsx](../examples/feelcraft-primitives.tsx) so reversible deletions update the UI in `0ms`, pause their 5-second countdown on `:hover`, `:focus-within`, and `document.hidden` (built into `UndoMutationQueue`), and flush via `keepalive: true` on `pagehide`/`beforeunload`:

```tsx
import { toast } from 'sonner';
import { undoQueue } from '../examples/feelcraft-primitives';

export function deleteItemWithUndo(item: { id: string; name: string }, removeLocal: () => void, restoreLocal: () => void) {
  const key = `delete-${item.id}-${crypto.randomUUID()}`;
  removeLocal(); // 0ms optimistic update

  const undo = undoQueue.schedule(
    {
      idempotencyKey: key,
      commitUrl: `/api/items/${item.id}`,
      method: 'DELETE',
      rollbackUI: restoreLocal,
    },
    5000
  );

  toast.custom(
    (t) => (
      <div
        role="status"
        aria-live="polite"
        onPointerEnter={() => undoQueue.pause(key)}
        onPointerLeave={() => undoQueue.resume(key)}
        onFocus={() => undoQueue.pause(key)}
        onBlur={() => undoQueue.resume(key)}
        className="flex items-center gap-3 rounded-lg border px-3.5 py-2.5 shadow-md"
      >
        <span>Deleted "{item.name}"</span>
        <button
          type="button"
          onClick={() => {
            undo();
            toast.dismiss(t);
          }}
          className="font-medium underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Undo
        </button>
      </div>
    ),
    { duration: Infinity } // Queue owns the lifecycle so pause/resume stays exact
  );
}
```

---

## 4. React Native / Expo

Key mobile ergonomics from [02-fluid-physics-and-gestures.md](../references/02-fluid-physics-and-gestures.md) and [05-accessibility-and-surfaces.md](../references/05-accessibility-and-surfaces.md):

```tsx
import { Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { withSpring } from 'react-native-reanimated';

// 1. Expand compact targets >= 44pt/48dp + causal same-frame haptic on press
<Pressable hitSlop={10} onPressIn={() => void Haptics.selectionAsync()} accessibilityRole="button" accessibilityLabel="Bookmark" />

// 2. Keyboard focus chaining (`enterKeyHint` / `returnKeyType`)
<TextInput enterKeyHint="next" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => passwordRef.current?.focus()} />
<TextInput ref={passwordRef} enterKeyHint="done" returnKeyType="done" onSubmitEditing={handleSubmit} />

// 3. Critically damped default spring (use dampingRatio ~0.8 only after a flick)
translateY.value = withSpring(targetY, { duration: 360, dampingRatio: 1.0, velocity: releaseVelocityY });

// 4. Respect notch & home-indicator safe areas
<SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>{/* content */}</SafeAreaView>
```

---

## 5. Vue / Svelte / Vanilla CSS (Zero React Required)

Import [feelcraft.css](../resources/feelcraft.css) directly in your root stylesheet (`@import "./feelcraft.css";`) and compose utilities on plain HTML, Vue, or Svelte templates:

| Utility Class | What It Gives You | Example Usage |
| :--- | :--- | :--- |
| `.fc-glass` | Translucent floating chrome (`blur(20px) saturate(180%)` + `1px` catch-light) with automatic `prefers-reduced-transparency` solid fallback | `<header class="fc-glass sticky top-0">` |
| `.fc-anchor-target` | Offsets in-page `#hash` jumps below sticky headers via `scroll-margin-top: calc(var(--fc-header-h) + 24px)` | `<section id="pricing" class="fc-anchor-target">` |
| `.fc-snap-x` / `.fc-snap-item` | Horizontal carousel scroll-snap so flicks always land on a whole card | `<div class="fc-snap-x"><article class="fc-snap-item">…</article></div>` |
| `.fc-scroll-fade` | Soft `mask-image` fade at scrollable list edges instead of harsh `1px` dividers | `<ul class="fc-scroll-fade overflow-y-auto">` |
| `.fc-nav-item-bleed` | Negative horizontal bleed on active nav rows so icons/text stay vertically aligned | `<a class="fc-nav-item-bleed is-active">` |
| `.fc-hover-lift` | Hover parent, move child (`.fc-hover-lift-inner`) to prevent cursor-edge flicker | `<div class="fc-hover-lift"><div class="fc-hover-lift-inner">…</div></div>` |
| `.fc-kbd-nav` | Sets `transition: none` on arrow-key-selected items (`Cmd+K`, listboxes) | `<li class="fc-kbd-nav" role="option">` |
| `.fc-full-screen` | `100vh` fallback + `100svh` mobile-safe full height without address-bar jumps | `<section class="fc-full-screen">` |

Pure TypeScript physics/gesture solvers (`projectMomentum`, `rubberBandApple`, `relativeSpringVelocity`, `createVelocityTracker`, `computeGrabOffset`, `UndoMutationQueue`, `tooltipWarmup`, `switchThemeInstant/Crossfade/Ripple`) in [feelcraft-primitives.tsx](../examples/feelcraft-primitives.tsx) have **zero React dependencies** and can be copied directly into Vue, Svelte, or vanilla TS modules.
