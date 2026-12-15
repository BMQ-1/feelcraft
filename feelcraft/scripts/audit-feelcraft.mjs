#!/usr/bin/env node
/**
 * Feelcraft Static Auditor (`audit-feelcraft.mjs`)
 * Zero-dependency, stack-agnostic static scanner that strips comments before scanning
 * plain CSS, CSS Modules, Tailwind v3/v4, React, Vue, Svelte, HTML, and mobile/native
 * code for UX ergonomics, 3-query accessibility, fluid gesture/interruptibility hints,
 * latency/mutation safety, and motion/styling anti-patterns.
 *
 * Usage: node scripts/audit-feelcraft.mjs [target-dir] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const targetDir = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '.');
const jsonMode = process.argv.includes('--json');

const IGNORE_DIRS = new Set([
  'node_modules', '.git', '.next', '.svelte-kit', '.nuxt', '.output', 'dist', 'build', 'out',
  '.turbo', 'coverage', '.venv', 'vendor', 'target', 'Pods', 'feelcraft'
]);

const CODE_EXTS = new Set([
  '.tsx', '.jsx', '.ts', '.js', '.mjs', '.css', '.scss', '.vue', '.svelte', '.html',
  '.swift', '.kt', '.dart', '.py', '.go', '.rs', '.rb'
]);

const FRONTEND_EXTS = new Set([
  '.css', '.scss', '.html', '.jsx', '.tsx', '.vue', '.svelte'
]);

function walk(dir, files = []) {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return files;
  }
  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, files);
    } else if (CODE_EXTS.has(path.extname(entry.name).toLowerCase())) {
      files.push(fullPath);
    }
  }
  return files;
}

/**
 * Strips comments while preserving line breaks so line numbers remain accurate
 * and comments-only files cannot spoof signal detection or trigger false matches.
 */
function stripCommentsPreservingLines(source, ext) {
  const preserveNewlines = (match) => match.replace(/[^\r\n]/g, ' ');
  let out = source;

  // HTML / Vue / Svelte template comments
  if (ext === '.html' || ext === '.vue' || ext === '.svelte') {
    out = out.replace(/<!--[\s\S]*?-->/g, preserveNewlines);
  }

  // Python / Ruby hash comments and Python docstrings
  if (ext === '.py' || ext === '.rb') {
    if (ext === '.py') {
      out = out.replace(/("""[\s\S]*?"""|'''[\s\S]*?''')/g, preserveNewlines);
    }
    out = out.replace(/(^|\s)#[^\r\n]*/gm, (m, p1) => p1);
    return out;
  }

  // C/JS/TS/CSS family: state-machine scan to strip /* */ and // outside string literals
  const chars = Array.from(out);
  const len = chars.length;
  let i = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;

  while (i < len) {
    const ch = chars[i];
    const next = i + 1 < len ? chars[i + 1] : '';

    if (inSingle) {
      if (ch === '\\') { i += 2; continue; }
      if (ch === "'" || ch === '\n') inSingle = false;
      i++;
      continue;
    }
    if (inDouble) {
      if (ch === '\\') { i += 2; continue; }
      if (ch === '"' || ch === '\n') inDouble = false;
      i++;
      continue;
    }
    if (inTemplate) {
      if (ch === '\\') { i += 2; continue; }
      if (ch === '`') inTemplate = false;
      i++;
      continue;
    }

    // Block comment /* ... */
    if (ch === '/' && next === '*') {
      chars[i] = ' ';
      chars[i + 1] = ' ';
      i += 2;
      while (i < len && !(chars[i] === '*' && chars[i + 1] === '/')) {
        if (chars[i] !== '\n' && chars[i] !== '\r') chars[i] = ' ';
        i++;
      }
      if (i < len) {
        chars[i] = ' ';
        if (i + 1 < len) chars[i + 1] = ' ';
        i += 2;
      }
      continue;
    }

    // Line comment // ... (not supported in pure CSS, valid in JS/TS/SCSS/Swift/Go/Rust)
    if (ext !== '.css' && ch === '/' && next === '/') {
      while (i < len && chars[i] !== '\n' && chars[i] !== '\r') {
        chars[i] = ' ';
        i++;
      }
      continue;
    }

    if (ch === "'") { inSingle = true; i++; continue; }
    if (ch === '"') { inDouble = true; i++; continue; }
    if (ch === '`') { inTemplate = true; i++; continue; }
    i++;
  }

  return chars.join('');
}

const SIGNALS = [
  // Typography & Geometry
  { id: 'tabular-nums', name: 'Tabular Numbers (tabular-nums)', regex: /\btabular-nums\b|font-variant-numeric:\s*[^;\n]*tabular-nums|monospacedDigit\s*\(/, category: 'Typography & Geometry', core: true },
  { id: 'text-balance', name: 'Balanced Headlines (text-wrap: balance/pretty)', regex: /text-wrap:\s*(balance|pretty)|\btext-(balance|pretty)\b/, category: 'Typography & Geometry', core: true },
  { id: 'continuous-corners', name: 'Continuous / Concentric Corners', regex: /corner-shape:\s*squircle|cornerCurve\s*\(|\.continuous\b|borderCurve\s*:|calc\(\s*var\(--[a-z0-9-]*radius/i, category: 'Typography & Geometry', core: true },
  { id: 'dark-scrollbar-polish', name: 'Native Color-Scheme & Thin Scrollbar Styling', regex: /color-scheme:\s*(dark|light)|scrollbar-width:\s*thin|::-webkit-scrollbar\b/, category: 'Typography & Geometry', core: true },
  { id: 'horizontal-overflow-guard', name: 'Horizontal Overflow & Long-Token Guards', regex: /overflow-wrap:\s*(anywhere|break-word)|\b(break-words|wrap-anywhere|min-w-0|overflow-x-clip|overflow-x-hidden)\b|overflow-x:\s*(clip|hidden)|min-width:\s*0\b/, category: 'Typography & Geometry', core: true },

  // Ergonomics, Navigation & Accessibility
  { id: 'tactile-form-controls', name: 'Tactile Form Controls & Tap Highlight Cleanse', regex: /appearance:\s*none|\bappearance-none\b|-webkit-tap-highlight-color|accent-color:/, category: 'Ergonomics & Accessibility', core: true },
  { id: 'hit-slop', name: 'Expanded Hit Slop / >=44px Touch Targets', regex: /\bhitSlop\b|\bafter:-inset-\d|\binset:\s*-\d+px|\bfc-hit-slop\b|\bmin-[wh]-(11|\[44px\])\b|min-(width|height):\s*(44|40|36)px/, category: 'Ergonomics & Accessibility', core: true },
  { id: 'focus-visible-ring', name: 'Keyboard Focus-Visible Ring', regex: /:focus-visible\b|\bfocus-visible:/, category: 'Ergonomics & Accessibility', core: true },
  { id: 'rtl-logical-css', name: 'Bi-Directional / Logical CSS Properties', regex: /\b(padding|margin|inset|border)-inline\b|:dir\(rtl\)|text-align:\s*(start|end)\b|\b(ps|pe|ms|me|start|end|text-start|text-end)-/, category: 'Ergonomics & Accessibility', core: true },
  { id: 'reduced-motion', name: 'Reduced Motion Guard (prefers-reduced-motion)', regex: /prefers-reduced-motion|\bmotion-reduce:|\buseReducedMotion\b|\bisReduceMotionEnabled\b|\baccessibilityReduceMotion\b/, category: 'Ergonomics & Accessibility', core: true },
  { id: 'reduced-transparency', name: 'Reduced Transparency Fallback (prefers-reduced-transparency)', regex: /prefers-reduced-transparency/, category: 'Ergonomics & Accessibility', when: /backdrop-filter|\bbackdrop-blur\b|prefers-reduced-transparency/ },
  { id: 'prefers-contrast', name: 'High Contrast Support (prefers-contrast / forced-colors)', regex: /prefers-contrast|forced-colors|\bcontrast-more:/, category: 'Ergonomics & Accessibility', core: true },
  { id: 'safe-area', name: 'Safe Area Insets (env(safe-area-inset-*))', regex: /env\(\s*safe-area-inset-|\bSafeAreaView\b|\buseSafeAreaInsets\b/, category: 'Ergonomics & Accessibility', when: /position:\s*fixed|\bfixed\b|\bSafeAreaView\b|safe-area-inset/ },
  { id: 'command-menu', name: 'Command Menu (Cmd+K / Ctrl+K)', regex: /\bcmdk\b|<CommandMenu\b|(metaKey|ctrlKey)\s*&&\s*[a-zA-Z.]*key\s*===\s*['"]k['"]/i, category: 'Ergonomics & Accessibility', when: /\bonKeyDown\b|@keydown|on:keydown|addEventListener\s*\(\s*['"]keydown['"]/ },
  { id: 'shortcut-hints', name: 'Keyboard Shortcut Hints (<kbd>)', regex: /<kbd[\s>]/i, category: 'Ergonomics & Accessibility', when: /\bonKeyDown\b|@keydown|on:keydown|addEventListener\s*\(\s*['"]keydown['"]|<kbd[\s>]/ },
  { id: 'safe-triangle', name: 'Safe Triangle Submenu Protection', regex: /\buseSafeTriangleSubmenu\b|\bisPointInSafeTriangle\b|\bfc-safe-triangle\b|clip-path:\s*polygon/, category: 'Ergonomics & Accessibility', when: /submenu|flyout|useSafeTriangleSubmenu|isPointInSafeTriangle/i },
  { id: 'tooltip-skip-delay', name: 'Tooltip Skip-Delay Warmup', regex: /\bskipDelayDuration\b|\bTooltipWarmupCoordinator\b|\btooltipWarmup\b/, category: 'Ergonomics & Accessibility', when: /Tooltip|tooltip/ },

  // Perceived Speed (<400ms)
  { id: 'skeleton-loader', name: 'Skeleton Loaders', regex: /<[A-Z]\w*Skeleton\b|(class|className)=["'][^"']*\b(fc-skeleton|skeleton|shimmer|animate-pulse)\b|\.[a-z0-9_-]*skeleton[a-z0-9_-]*\b|@keyframes\s+[a-z0-9_-]*(skeleton|shimmer)|aria-busy=["']true["']/i, category: 'Perceived Speed (<400ms)', when: /\bfetch\s*\(|useQuery\b|useSWR\b|isLoading\b/ },
  { id: 'optimistic-ui', name: 'Optimistic Updates', regex: /\buseOptimistic\b|\bonMutate\s*:|\brollbackUI\b|\boptimisticUpdate\b/, category: 'Perceived Speed (<400ms)', when: /\bfetch\s*\(|axios\.|useMutation\b|method:\s*['"](POST|PUT|PATCH|DELETE)['"]/ },
  { id: 'swr-cache', name: 'Stale-While-Revalidate (SWR)', regex: /\buseSWR\b|stale-while-revalidate|\bstaleTime\s*:/, category: 'Perceived Speed (<400ms)', when: /\bfetch\s*\(|useQuery\b|useSWR\b|Cache-Control/i },
  { id: 'prefetch', name: 'Pre-rendering / Hover Prefetch', regex: /rel=["']prefetch["']|\brouter\.prefetch\b|\bprefetchRoute\b|(onPointerEnter|@pointerenter|on:pointerenter)[^\n]*prefetch/i, category: 'Perceived Speed (<400ms)', when: /\brouter\.|<Link\b|<NuxtLink\b|createBrowserRouter/ },
  { id: 'blurhash-lqip', name: 'BlurHash / LQIP Placeholders', regex: /\bblurDataURL\b|\bblurhash\b|placeholder=["']blur["']/i, category: 'Perceived Speed (<400ms)', when: /<img\b|<Image\b/ },

  // Motion & Fluid Physics (<300ms)
  { id: 'origin-awareness', name: 'Origin-Aware Transforms (CSS / Radix / Base UI)', regex: /transform-origin:|\borigin-(top|bottom|left|right|\[)|--radix-[a-z-]+-transform-origin|var\(--transform-origin\)/, category: 'Motion & Physics (<300ms)', core: true },
  { id: 'custom-easing', name: 'Custom Cubic-Bezier / Spring Easing', regex: /cubic-bezier\s*\(\s*0\.\d+|\buseSpring\b|\bspring\s*\(/, category: 'Motion & Physics (<300ms)', core: true },
  { id: 'interruptible-gestures', name: 'Interruptible Gestures (grabOffset / setPointerCapture / Momentum)', regex: /\bgrabOffset\b|\bsetPointerCapture\b|\bprojectMomentum\b|\brubberBandApple\b|\brelativeSpringVelocity\b|\bdampingRatio\b|getComputedStyle\([^)]*\)\.transform/, category: 'Motion & Physics (<300ms)', when: /pointerdown|pointermove|onPointerDown|@pointerdown|on:pointerdown|BottomSheet|Drawer|Swipe/i },
  { id: 'swipe-dismiss', name: 'Swipe-to-Dismiss Sheets', regex: /\bshouldDismissSheet\b|\bapplyRubberBand\b|\brubberBandApple\b|\bpresentationDetents\b|\bvaul\b/, category: 'Motion & Physics (<300ms)', when: /bottom-sheet|BottomSheet|Drawer|shouldDismissSheet|presentationDetents|\bvaul\b/i },
  { id: 'view-transitions', name: 'View Transitions / Shared Layout / PopLayout', regex: /\bstartViewTransition\b|view-transition-name:|::view-transition-|\blayoutId=|mode=["']popLayout["']|animate:flip|@starting-style/, category: 'Motion & Physics (<300ms)', when: /startViewTransition|view-transition|layoutId=|AnimatePresence|TransitionGroup|@starting-style/ },
  { id: 'smooth-auto-height', name: 'Smooth Height:Auto (interpolate-size / 0fr grid)', regex: /interpolate-size:\s*allow-keywords|\bgrid-rows-\[0fr\]|grid-template-rows:\s*0fr|calc-size\(\s*auto/, category: 'Motion & Physics (<300ms)', when: /accordion|collapsible|<details|interpolate-size|grid-template-rows:\s*0fr/i },
  { id: 'instant-theme-switch', name: 'Synchronized Theme Switch (Instant / Crossfade / Ripple)', regex: /\.theme-switching\b|\bfc-theme-crossfade\b|\bdisableTransitionOnChange\b|\bswitchTheme(Instant|Crossfade|Ripple)\b/, category: 'Motion & Physics (<300ms)', when: /data-theme|color-scheme:\s*dark|\.dark\b|switchTheme/ },
  { id: 'kinetic-craft-primitives', name: 'Restrained Interactive Craft (CSS / Motion / Vue / Svelte / Primitives)', regex: /@starting-style|\bstarting:|data-starting-style|data-state=["']open["']|<TransitionGroup\b|animate:flip|\bfc-(seg-thumb|hairline-spot|keycap|copy-icon-box|dir-wipe|submit-pill|rubber-track|radial-wheel)\b|\b(glideSegmentedThumb|usePointerSpotlight|bindDirectionalHover|computeRubberScrub|resolveRadialWheelHit)\b/, category: 'Motion & Physics (<300ms)', when: /\bfc-|@starting-style|data-starting-style|TransitionGroup|segmented|spotlight|scrubber|radial/i },

  // Forgiveness & Safety
  { id: 'undo-toast', name: 'Undo Toasts (Non-Blocking Recovery)', regex: /\bUndoMutationQueue\b|\bundoQueue\b|\bonUndo\b|--dry-run\b/, category: 'Forgiveness & Safety', when: /method:\s*['"]DELETE['"]|\bUndoMutationQueue\b|\bundoQueue\b|--dry-run/ },
  { id: 'otp-autofill', name: 'One-Time Code Autofill & Paste Split', regex: /autocomplete=["']one-time-code["']|autoComplete=\{[^}]*one-time-code|\boneTimeCode\b/, category: 'Forgiveness & Safety', when: /\bOtpInput\b|one-time-code|oneTimeCode|verification.*code/i },
  { id: 'idempotency', name: 'Idempotency Keys', regex: /['"]Idempotency-Key['"]|\bidempotencyKey\b|\bidempotency_key\b/, category: 'Forgiveness & Safety', when: /\bfetch\s*\(|axios\.|method:\s*['"](POST|PATCH|DELETE)['"]/ }
];

const ANTI_PATTERNS = [
  // Universal Engineering / A11y / Performance errors (deduct from score)
  { id: 'focus-ring-removed', severity: 'error', name: 'Stripped Keyboard Focus Ring (`outline: none` / `focus:outline-none` without `:focus-visible`)', regex: /^(?!.*focus-visible:).*\bfocus:outline-none\b|:focus(?!-visible)\s*\{[^}\n]*outline:\s*(none|0)\b/g, fix: 'Preserve keyboard focus rings using `:focus-visible` (`focus-visible:outline-2 focus-visible:ring-2`). Never strip focus outlines without a visible keyboard replacement.' },
  { id: 'transition-all', severity: 'error', name: 'Forbidden `transition-all` / `transition: all`', regex: /\btransition-all\b|transition(?:-property)?:\s*all\b/g, fix: 'Specify exact compositor properties (transform, opacity, colors).' },
  { id: 'layout-animation', severity: 'error', name: 'Layout-Thrashing Animation (width/height/top/left/margin/padding)', regex: /transition-property:\s*[^;\n]*(?<!-)\b(width|height|top|left|margin|padding)\b|\btransition-\[(width|height|top|left|margin|padding)\]/g, fix: 'Animate `transform` (scale/translate) or grid-template-rows instead of layout geometry.' },
  { id: 'hover-only-trap', severity: 'error', name: 'Hover-Only Action Reveal (`group-hover:opacity-100` without Touch Fallback)', regex: /\bopacity-0\b[^"\n]*\bgroup-hover:opacity-100\b/g, fix: 'Gate hover-only reveals with `@media (hover: hover)` or keep actions accessible on touch devices.' },
  { id: 'hover-font-weight', severity: 'error', name: 'Font-Weight Change on Hover/Active (Causes Text Reflow Jitter)', regex: /\b(hover|active):font-(medium|semibold|bold)\b|:(hover|active)\s*\{[^}\n]*font-weight:\s*(500|600|700|bold)\b/g, fix: 'Keep font-weight constant across hover/active states; use color or background contrast instead.' },
  { id: 'state-border-width-shift', severity: 'error', name: 'State-Change Border-Width Layout Shift (`focus:border-2` / `hover:border-2`)', regex: /\b(focus|focus-visible|hover|active):border-[248]\b|:(focus|focus-visible|hover|active)\s*\{[^}\n]*border-width:/g, fix: 'Never change border-width on :focus/:hover/:active (causes layout jump). Use outline, box-shadow ring + outline-transparent, or constant border-2 border-transparent at rest.' },
  { id: 'thin-small-text', severity: 'error', name: 'Thin Font Weight on Small Text (`text-xs` + `font-thin/light`)', regex: /\btext-(xs|\[1[0-3]px\])\b[^"'\n]*\bfont-(thin|extralight|light)\b|\bfont-(thin|extralight|light)\b[^"'\n]*\btext-(xs|\[1[0-3]px\])\b/g, fix: 'Avoid font weights < 400 on text smaller than 14px; thin strokes lose legibility at small sizes.' },
  { id: 'animate-presence-sync', severity: 'error', name: 'Layout-Shifting `AnimatePresence mode="sync"` Trap', regex: /<AnimatePresence[^>]*\bmode\s*=\s*["']sync["']/g, fix: 'Use `mode="popLayout"` for in-place element swaps so exiting elements leave layout flow immediately.' },
  { id: 'blocking-confirm', severity: 'error', name: 'Blocking `window.confirm()` Dialog', regex: /\b(window\.)?confirm\s*\(/g, fix: 'Use an Optimistic Update + 5s Undo Toast for reversible actions, or an accessible focus-trapped modal for high-stakes actions.' },
  { id: 'linear-spatial', severity: 'error', name: 'Robotic Linear Easing on Spatial Transform', regex: /transition:[^;\n]*\btransform\b[^;\n]*\blinear\b/g, fix: 'Use slow-in/slow-out (`cubic-bezier(0.22, 1, 0.36, 1)`) instead of linear easing for spatial motion.' },
  { id: 'scale-zero-entrance', severity: 'error', name: 'Cartoonish `scale(0)` / `scale-0` Entrance', regex: /\bscale-0\b|transform:\s*scale\(0\)/g, fix: 'Start entrances from `scale(0.95)` or `scale(0.97)` with `opacity: 0`, never from `scale(0)`.' },

  // Aesthetic / contextual advisories (0 score penalty; review against product direction)
  { id: 'ai-gradient-text', severity: 'advisory', aesthetic: true, name: 'AI Slop Gradient Text (`bg-clip-text text-transparent` / CSS `background-clip: text`)', regex: /\bbg-clip-text\b[^;\n]*\btext-transparent\b|\btext-transparent\b[^;\n]*\bbg-clip-text\b|-webkit-text-fill-color:\s*transparent/g, fix: 'Use solid primary ink from your color ramp instead of gradient text (unless brand-intentional).' },
  { id: 'ai-purple-gradient', severity: 'advisory', aesthetic: true, name: 'AI Slop Multi-Stop Purple/Indigo/Cyan Surface Gradient', regex: /\bfrom-(purple|indigo|violet|fuchsia)-\d00\s+(via-[^\s]+\s+)?to-(cyan|pink|blue|purple|indigo)-\d00\b/g, fix: 'Replace default hue-to-hue gradients with stepped luminance surfaces and 1px hairlines (unless explicitly required by brand).' },
  { id: 'ai-chatgpt-green-slop', severity: 'advisory', aesthetic: true, name: 'AI Slop Emerald/Lime-to-Cyan Multi-Stop Gradient', regex: /\bfrom-(emerald|teal|lime)-[23456]00\s+(via-[^\s]+\s+)?to-(teal|cyan|emerald|lime)-[23456]00\b/gi, fix: 'Reserve green for semantic success/positive states or intentional brand tokens rather than generic multi-stop neon gradients.' },
  { id: 'ai-neon-glow', severity: 'advisory', aesthetic: true, name: 'Colored Neon Shadow / Glow (`shadow-*-500/...`)', regex: /\bshadow-(purple|indigo|violet|fuchsia|cyan|pink|emerald|teal)-[456]00\/[3456789]0\b/g, fix: 'Use luminance steps on dark themes and soft neutral shadows on light themes.' },
  { id: 'ui-emoji-slop', severity: 'advisory', aesthetic: true, name: 'Decorative Emoji in Code / UI Chrome (`✨ 🚀 👋 🔥`)', regex: /[✨🚀👋🔥⚡💡🎉]/g, fix: 'Replace decorative emoji in UI chrome with a consistent 16-18px line-icon set (1.5px stroke).' },
  { id: 'muddy-disabled-accent', severity: 'advisory', aesthetic: true, name: 'Muddy Half-Opacity Disabled Control (`disabled:opacity-40/50`)', regex: /\bdisabled:opacity-[345]0\b|:disabled\s*\{[^}\n]*opacity:\s*0\.[345]\b/g, fix: 'Use neutral raised surface (--fc-bg-raised) + muted ink (--fc-ink-muted) on disabled primary buttons.' },
  { id: 'tracked-uppercase', severity: 'advisory', aesthetic: true, name: 'Wide-Tracked Uppercase Label (`uppercase tracking-widest`)', regex: /\buppercase\s+tracking-widest\b|\btracking-widest\s+uppercase\b/g, fix: 'Prefer sentence case for UI labels unless part of an intentional editorial/Swiss typographic system.' },
  { id: 'ai-hype-copy', severity: 'advisory', aesthetic: true, name: 'AI Hype Copy (`Supercharge`, `Unleash`, `Revolutionize`, `Game-changing`)', regex: /\b(supercharge|unleash|revolutionize|game-changing)\b/gi, fix: 'Write plain, specific product copy stating what the feature actually does.' },
  { id: 'decorative-pulse-dot', severity: 'advisory', aesthetic: true, name: 'Decorative Pulsing Green Status Dot (`animate-pulse` on tiny green/emerald dot)', regex: /(?=.*\banimate-pulse\b)(?=.*\brounded-full\b)(?=.*\b(w-1\.5|w-2|w-2\.5|h-1\.5|h-2|h-2\.5|size-1\.5|size-2|size-2\.5)\b)(?=.*\bbg-(green|emerald)-[3456]00\b).*/g, fix: 'Reserve pulsing status dots for genuinely live telemetry/connections; use a static badge for marketing copy.' },
  { id: 'mobile-100dvh-jump', severity: 'advisory', aesthetic: false, name: 'Potential Mobile Address-Bar Jump (`100dvh` / `h-dvh`)', regex: /\b100dvh\b|\b(min-)?h-dvh\b/g, fix: 'Prefer `100svh` (`h-svh` / `min-h-svh`) for static full-screen hero sections; keep `100dvh` only for intentional sticky-composer/chat shells.' },
  { id: 'hover-scale-blur', severity: 'advisory', aesthetic: false, name: 'Hover Scale or Sub-Pixel Translate (May Cause GPU Text Blur)', regex: /\bhover:scale-105\b|-translate-x-1\/2\s+-translate-y-1\/2|translate\(-50%,\s*-50%\)/g, fix: 'Avoid scaling text-heavy cards on hover or centering text via translate(-50%,-50%); use Flexbox/Grid centering.' },
  { id: 'slow-duration', severity: 'advisory', aesthetic: false, name: 'UI Animation Duration > 350ms', regex: /\bduration-(500|700|1000)\b|transition(?:-duration)?:\s*[^;\n]*\b([4-9]\d\d|\d{4,})ms\b|transition(?:-duration)?:\s*[^;\n]*\b(0\.[4-9]|[1-9](\.\d+)?)s\b/g, fix: 'Keep functional UI transitions under 300ms (150-260ms); longer durations are fine for intentional editorial reveals or opacity fades.' }
];

const files = walk(targetDir);
const hasFrontendFiles = files.some(f => FRONTEND_EXTS.has(path.extname(f).toLowerCase()));
const signalCounts = Object.fromEntries(SIGNALS.map(s => [s.id, 0]));
const signalApplicable = Object.fromEntries(SIGNALS.map(s => [s.id, Boolean(s.core && hasFrontendFiles)]));
const errors = [];
const advisories = [];
let nonEmptyCodeFiles = 0;

for (const file of files) {
  let rawContent = '';
  try {
    rawContent = fs.readFileSync(file, 'utf8');
  } catch {
    continue;
  }

  const ext = path.extname(file).toLowerCase();
  const content = stripCommentsPreservingLines(rawContent, ext);

  // Skip files that contain only comments/whitespace after comment stripping
  if (content.replace(/\s+/g, '').length === 0) {
    continue;
  }
  nonEmptyCodeFiles++;

  for (const sig of SIGNALS) {
    if (!signalApplicable[sig.id] && sig.when && sig.when.test(content)) {
      signalApplicable[sig.id] = true;
    }
    if (sig.regex.test(content)) {
      signalCounts[sig.id]++;
      signalApplicable[sig.id] = true;
    }
  }

  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const anti of ANTI_PATTERNS) {
      anti.regex.lastIndex = 0;
      if (anti.regex.test(line)) {
        const finding = {
          ruleId: anti.id,
          severity: anti.severity,
          aesthetic: Boolean(anti.aesthetic),
          rule: anti.name,
          file: path.relative(targetDir, file),
          line: idx + 1,
          fix: anti.fix
        };
        if (anti.severity === 'error') {
          errors.push(finding);
        } else {
          advisories.push(finding);
        }
      }
    }
  });
}

const applicableList = SIGNALS.filter(s => signalApplicable[s.id]);
const presentCount = applicableList.filter(s => signalCounts[s.id] > 0).length;
const totalPresentAll = SIGNALS.filter(s => signalCounts[s.id] > 0).length;

const rawCoverage = nonEmptyCodeFiles === 0 || applicableList.length === 0
  ? 0
  : Math.round((presentCount / applicableList.length) * 100);

// Only `severity: 'error'` findings deduct from the score; advisories carry 0 penalty.
const uniqueErrorRules = new Set(errors.map(v => v.ruleId)).size;
const violationPenalty = nonEmptyCodeFiles === 0
  ? 0
  : Math.min(100, uniqueErrorRules * 8 + errors.length * 3);

const netScore = Math.max(0, rawCoverage - violationPenalty);

const aestheticAdvisoryRules = Array.from(new Set(advisories.filter(a => a.aesthetic).map(a => a.ruleId)));
const slopStackDetected = aestheticAdvisoryRules.length >= 3;
const slopStackRecommendation = slopStackDetected
  ? `Slop Stack Detected (${aestheticAdvisoryRules.length} tells): run Strip -> Anchor -> Vary instead of incremental polish`
  : null;

if (jsonMode) {
  console.log(JSON.stringify({
    targetDir,
    filesScanned: files.length,
    hasFrontendFiles,
    codeFilesWithExecutableContent: nonEmptyCodeFiles,
    applicableSignals: applicableList.length,
    detectedSignals: totalPresentAll,
    rawCoveragePercent: rawCoverage,
    errorCount: errors.length,
    advisoryCount: advisories.length,
    violationCount: errors.length,
    violationPenaltyPercent: violationPenalty,
    scorePercent: netScore,
    slopStack: {
      detected: slopStackDetected,
      distinctTells: aestheticAdvisoryRules.length,
      rules: aestheticAdvisoryRules,
      recommendation: slopStackRecommendation
    },
    signals: SIGNALS.map(s => ({
      id: s.id,
      name: s.name,
      category: s.category,
      applicable: signalApplicable[s.id],
      matchedFiles: signalCounts[s.id]
    })),
    errors: errors.slice(0, 50),
    advisories: advisories.slice(0, 50),
    violations: errors.slice(0, 50)
  }, null, 2));
  process.exit(0);
}

console.log(`\nFEELCRAFT STATIC AUDIT REPORT (Heuristic Hint Scanner)`);
console.log(`Target:             ${targetDir}`);
console.log(`Files Scanned:      ${files.length} (${nonEmptyCodeFiles} with non-comment code${hasFrontendFiles ? '' : ', no frontend UI files'})`);
console.log(`Applicable Signals: ${presentCount}/${applicableList.length} detected (${rawCoverage}% raw coverage)`);
console.log(`Errors Found:       ${errors.length} (${uniqueErrorRules} distinct rules, -${violationPenalty}% penalty)`);
console.log(`Advisories Found:   ${advisories.length} (0% penalty — contextual hints)`);
console.log(`Net Quality Score:  ${netScore}%\n`);

console.log(`UX, MOTION & ACCESSIBILITY SIGNALS (Comments Stripped):`);
for (const sig of SIGNALS) {
  const count = signalCounts[sig.id];
  const isApp = signalApplicable[sig.id];
  const status = count > 0 ? '[PASS]' : (isApp ? '[MISS]' : '[N/A ]');
  const countStr = String(count).padStart(3, ' ');
  console.log(`  ${status} ${sig.name.padEnd(64, ' ')} (${countStr} files)`);
}

if (errors.length > 0) {
  console.log(`\nERRORS — UNIVERSAL ENGINEERING / A11Y / PERF (${errors.length}):`);
  for (const v of errors.slice(0, 15)) {
    console.log(`  - ${v.file}:${v.line} -> ${v.rule}`);
    console.log(`    Fix: ${v.fix}`);
  }
  if (errors.length > 15) {
    console.log(`  ...and ${errors.length - 15} more.`);
  }
} else {
  console.log(`\nZERO ENGINEERING / A11Y / PERF ERRORS DETECTED.`);
}

if (advisories.length > 0) {
  console.log(`\nADVISORIES — CONTEXTUAL / AESTHETIC HINTS (${advisories.length}, 0% penalty):`);
  for (const v of advisories.slice(0, 15)) {
    console.log(`  - ${v.file}:${v.line} -> ${v.rule}`);
    console.log(`    Hint: ${v.fix}`);
  }
  if (advisories.length > 15) {
    console.log(`  ...and ${advisories.length - 15} more.`);
  }
}

if (slopStackDetected) {
  console.log(`\n[SLOP-STACKING SUMMARY] ${slopStackRecommendation}`);
  console.log(`  Distinct aesthetic tells (${aestheticAdvisoryRules.length}): ${aestheticAdvisoryRules.join(', ')} (0% score penalty).`);
}
