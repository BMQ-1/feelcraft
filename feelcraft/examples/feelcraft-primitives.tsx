/**
 * Feelcraft Core Reference Implementations (`examples/feelcraft-primitives.tsx`)
 * Core Operate-mode UI interaction algorithms and helpers:
 *   1. Amazon Safe Triangle (`Point`, `isPointInSafeTriangle`, `useSafeTriangleSubmenu`)
 *   2. 6-Digit OTP Input (`OtpInput` — Postel paste-split + `one-time-code`)
 *   3. Optimistic Undo Toast Queue (`PendingUndoMutation`, `UndoMutationQueue`, `undoQueue`)
 *   4. Swipe-to-Dismiss Sheet Solver (`applyRubberBand`, `shouldDismissSheet`)
 *   5. Instant Theme Switcher (`switchThemeInstant`)
 *   6. Tooltip Skip-Delay Warmup (`tooltipWarmup`)
 *   7. Gliding Segmented Pill Positioner (`glideSegmentedThumb`)
 *   8. 1px Hairline Proximity Spotlight (`usePointerSpotlight`)
 *   9. Interruptible Hold-to-Confirm Hook (`useHoldToConfirm`)
 *  10. Smooth Theme Transition Modes (`switchThemeCrossfade`, `switchThemeRipple`)
 *  11. Fluid Physics & Gesture Helpers (`projectMomentum`, `rubberBandApple`,
 *      `relativeSpringVelocity`, `createVelocityTracker`, `computeGrabOffset`,
 *      `useVelocityChrome`)
 *
 * Showcase / creative-tool solvers (directional hover wipe, rubber-band
 * scrubber, radial `atan2` wheel) live in `examples/feelcraft-showcase.tsx`.
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';

/* ============================================================================
 * 1. AMAZON SAFE TRIANGLE SOLVER
 * Prevents diagonal cursor travel toward an open submenu from triggering
 * sibling menu items.
 * ========================================================================== */
export interface Point { x: number; y: number; }

export function isPointInSafeTriangle(p: Point, a: Point, b: Point, c: Point): boolean {
  const sign = (p1: Point, p2: Point, p3: Point) =>
    (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  const d1 = sign(p, a, b);
  const d2 = sign(p, b, c);
  const d3 = sign(p, c, a);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

export function useSafeTriangleSubmenu(
  submenuRef: React.RefObject<HTMLElement | null>,
  side: 'auto' | 'right' | 'left' = 'auto'
) {
  const lastMouse = useRef<Point>({ x: 0, y: 0 });
  const currentMouse = useRef<Point>({ x: 0, y: 0 });
  const delayTimer = useRef<number | null>(null);

  const cancelPending = useCallback(() => {
    if (delayTimer.current !== null) {
      window.clearTimeout(delayTimer.current);
      delayTimer.current = null;
    }
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      lastMouse.current = currentMouse.current;
      currentMouse.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelPending();
    };
  }, [cancelPending]);

  const handleRowEnter = useCallback((onActivate: () => void) => {
    cancelPending();
    const menuEl = submenuRef.current;
    if (!menuEl) {
      onActivate();
      return;
    }
    const rect = menuEl.getBoundingClientRect();
    const resolvedSide =
      side === 'auto'
        ? (window.getComputedStyle(menuEl).direction === 'rtl' ? 'left' : 'right')
        : side;

    const edgeX = resolvedSide === 'right' ? rect.left : rect.right;
    const topCorner: Point = { x: edgeX, y: rect.top - 12 };
    const bottomCorner: Point = { x: edgeX, y: rect.bottom + 12 };

    const movingTowardMenu =
      resolvedSide === 'right'
        ? currentMouse.current.x > lastMouse.current.x
        : currentMouse.current.x < lastMouse.current.x;

    const insideCorridor = isPointInSafeTriangle(
      currentMouse.current,
      lastMouse.current,
      topCorner,
      bottomCorner
    );

    if (movingTowardMenu && insideCorridor) {
      delayTimer.current = window.setTimeout(() => {
        delayTimer.current = null;
        onActivate();
      }, 240);
    } else {
      onActivate();
    }
  }, [submenuRef, side, cancelPending]);

  return { handleRowEnter, cancelPending };
}

/* ============================================================================
 * 2. ONE-TIME CODE (OTP) INPUT WITH POSTEL PASTE-SPLIT, OPTIONAL AUTO-SUBMIT
 *    (WITH IN-FLIGHT LOCK + INVALID RESET) & OPTIONAL VISUAL GROUPING
 * ========================================================================== */
export function OtpInput({
  length = 6,
  onComplete,
  autoSubmit = true,
  groupAfter,
  onInvalidCode,
}: {
  length?: number;
  onComplete: (code: string) => void | boolean | Promise<void | boolean>;
  autoSubmit?: boolean;
  /** Optional Pattern Menu grouping (e.g. `3` for 3+3; omit for uniform cells). */
  groupAfter?: number;
  onInvalidCode?: () => void;
}) {
  const [digits, setDigits] = useState<string[]>(Array(length).fill(''));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  const clearAndRefocus = useCallback(() => {
    setDigits(Array(length).fill(''));
    inputsRef.current[0]?.focus();
  }, [length]);

  const triggerComplete = useCallback(
    async (code: string) => {
      if (submittingRef.current) return;
      submittingRef.current = true;
      setIsSubmitting(true);
      try {
        const result = await onComplete(code);
        if (result === false) {
          onInvalidCode?.();
          clearAndRefocus();
        }
      } catch {
        onInvalidCode?.();
        clearAndRefocus();
      } finally {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [onComplete, onInvalidCode, clearAndRefocus]
  );

  const updateDigits = (next: string[], focusIndex?: number) => {
    setDigits(next);
    if (typeof focusIndex === 'number' && focusIndex >= 0 && focusIndex < length) {
      inputsRef.current[focusIndex]?.focus();
    }
    const joined = next.join('');
    if (autoSubmit && joined.length === length && next.every(Boolean)) {
      void triggerComplete(joined);
    }
  };

  const handleChange = (index: number, raw: string) => {
    if (submittingRef.current) return;
    // Allow clearing via mobile soft-keyboard deletion or text selection
    if (raw === '') {
      const next = [...digits];
      next[index] = '';
      updateDigits(next, index);
      return;
    }
    // Postel's Law: strip any non-digit characters silently
    const clean = raw.replace(/\D/g, '');
    if (!clean) return;

    // Handle multi-character autofill or fast typing into a single box
    if (clean.length > 1) {
      const next = [...digits];
      const slice = clean.slice(0, length - index).split('');
      slice.forEach((char, offset) => {
        next[index + offset] = char;
      });
      updateDigits(next, Math.min(index + slice.length, length - 1));
      return;
    }

    const next = [...digits];
    next[index] = clean[0];
    updateDigits(next, index + 1);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (submittingRef.current) return;
    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = '';
        updateDigits(next, index);
      } else if (index > 0) {
        next[index - 1] = '';
        updateDigits(next, index - 1);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;
    const next = [...digits];
    const startIdx = pasted.length >= length ? 0 : index;
    const chars = pasted.slice(0, length - startIdx).split('');
    chars.forEach((ch, offset) => {
      next[startIdx + offset] = ch;
    });
    updateDigits(next, Math.min(startIdx + chars.length, length - 1));
  };

  return (
    <div
      className="flex items-center gap-2"
      role="group"
      aria-label="One-time verification code"
      aria-busy={isSubmitting || undefined}
    >
      {digits.map((digit, i) => (
        <React.Fragment key={i}>
          {typeof groupAfter === 'number' && groupAfter > 0 && i === groupAfter && (
            <span aria-hidden="true" className="px-1 text-current opacity-40 select-none">
              –
            </span>
          )}
          <input
            ref={el => { inputsRef.current[i] = el; }}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            pattern="\d*"
            maxLength={length}
            disabled={isSubmitting}
            value={digit}
            onChange={e => handleChange(i, e.target.value)}
            onKeyDown={e => handleKeyDown(i, e)}
            onPaste={e => handlePaste(i, e)}
            className="w-11 h-12 text-center text-lg font-medium tabular-nums rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fc-accent)]"
          />
        </React.Fragment>
      ))}
    </div>
  );
}

/* ============================================================================
 * 3. OPTIMISTIC UNDO TOAST MANAGER WITH PAUSE/RESUME, `pagehide`/`beforeunload`
 *    KEEPALIVE FLUSH & IDEMPOTENCY KEY
 * Pauses remaining countdown on `:hover`, `:focus-within`, and `document.hidden`
 * (switching tabs preserves the 5s undo grace window) while flushing via
 * `keepalive: true` on actual page unload (`pagehide` / `beforeunload`).
 * ========================================================================== */
export interface PendingUndoMutation {
  idempotencyKey: string;
  commitUrl: string;
  method?: 'DELETE' | 'POST' | 'PATCH';
  payload?: unknown;
  rollbackUI: () => void;
}

interface PendingUndoEntry {
  timer: ReturnType<typeof setTimeout> | null;
  remainingMs: number;
  startedAt: number | null;
  paused: boolean;
  task: PendingUndoMutation;
}

export class UndoMutationQueue {
  private pending = new Map<string, PendingUndoEntry>();

  constructor() {
    if (typeof window !== 'undefined') {
      const flush = () => {
        void this.flushAllKeepalive();
      };
      // Only flush on actual page unload/termination, NEVER on `visibilitychange`.
      window.addEventListener('pagehide', flush);
      window.addEventListener('beforeunload', flush);
    }
    if (typeof document !== 'undefined') {
      // Switching tabs pauses countdowns instead of flushing or expiring silently.
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.pause();
        } else {
          this.resume();
        }
      });
    }
  }

  hasPending(key?: string): boolean {
    return key ? this.pending.has(key) : this.pending.size > 0;
  }

  private armTimer(key: string, entry: PendingUndoEntry): void {
    if (entry.timer !== null) clearTimeout(entry.timer);
    if (entry.remainingMs <= 0) {
      entry.timer = null;
      entry.startedAt = null;
      void this.commit(key);
      return;
    }
    entry.startedAt = Date.now();
    entry.paused = false;
    entry.timer = setTimeout(() => {
      void this.commit(key);
    }, entry.remainingMs);
  }

  /** Pause a single undo timer (e.g. on toast `:hover`/`:focus-within`) or all timers. */
  pause(key?: string): void {
    const keys = key ? [key] : Array.from(this.pending.keys());
    const now = Date.now();
    for (const k of keys) {
      const entry = this.pending.get(k);
      if (!entry || entry.paused) continue;
      if (entry.timer !== null) {
        clearTimeout(entry.timer);
        entry.timer = null;
      }
      if (entry.startedAt !== null) {
        entry.remainingMs = Math.max(0, entry.remainingMs - (now - entry.startedAt));
        entry.startedAt = null;
      }
      entry.paused = true;
    }
  }

  /** Resume a paused undo timer (or all paused timers) with its remaining grace time. */
  resume(key?: string): void {
    if (typeof document !== 'undefined' && document.hidden) return;
    const keys = key ? [key] : Array.from(this.pending.keys());
    for (const k of keys) {
      const entry = this.pending.get(k);
      if (!entry || !entry.paused) continue;
      this.armTimer(k, entry);
    }
  }

  schedule(task: PendingUndoMutation, graceMs = 5000): () => void {
    const existing = this.pending.get(task.idempotencyKey);
    if (existing && existing.timer !== null) clearTimeout(existing.timer);

    const entry: PendingUndoEntry = {
      timer: null,
      remainingMs: Math.max(0, graceMs),
      startedAt: null,
      paused: false,
      task,
    };
    this.pending.set(task.idempotencyKey, entry);

    if (typeof document !== 'undefined' && document.hidden) {
      entry.paused = true;
    } else {
      this.armTimer(task.idempotencyKey, entry);
    }

    // Return the `undo()` handler for the toast button
    return () => {
      const current = this.pending.get(task.idempotencyKey);
      if (!current) return;
      if (current.timer !== null) clearTimeout(current.timer);
      this.pending.delete(task.idempotencyKey);
      current.task.rollbackUI();
    };
  }

  private async commit(key: string): Promise<void> {
    const entry = this.pending.get(key);
    if (!entry) return;
    if (entry.timer !== null) clearTimeout(entry.timer);
    this.pending.delete(key);
    const { task } = entry;
    try {
      const res = await fetch(task.commitUrl, {
        method: task.method ?? 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': task.idempotencyKey,
        },
        body: task.payload ? JSON.stringify(task.payload) : undefined,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } catch {
      task.rollbackUI();
    }
  }

  async flushAllKeepalive(): Promise<void> {
    const deliveries: Promise<void>[] = [];
    for (const [key, entry] of this.pending.entries()) {
      if (entry.timer !== null) clearTimeout(entry.timer);
      this.pending.delete(key);
      const { task } = entry;
      const delivery = fetch(task.commitUrl, {
        method: task.method ?? 'DELETE',
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': task.idempotencyKey,
        },
        body: task.payload ? JSON.stringify(task.payload) : undefined,
      })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
        })
        .catch(() => {
          task.rollbackUI();
        });
      deliveries.push(delivery);
    }
    await Promise.all(deliveries);
  }
}

export const undoQueue = new UndoMutationQueue();

/* ============================================================================
 * 4. RUBBER-BAND DAMPING & SWIPE-TO-DISMISS VELOCITY SOLVER
 * ========================================================================== */
export function applyRubberBand(delta: number, maxStretch = 84): number {
  if (delta >= 0) return delta; // Normal downward drag
  const over = Math.max(0, Math.abs(delta) - 12);
  // Asymptotic hyperbolic resistance: offset = maxStretch * (over / (over + 150))
  return -maxStretch * (over / (over + 150));
}

export function shouldDismissSheet(
  dragOffsetY: number,
  velocityY_pxPerMs: number,
  sheetHeight: number
): boolean {
  const distanceRatio = dragOffsetY / Math.max(sheetHeight, 1);
  // Dismiss on fast downward flick (>0.5 px/ms) or dragging past 35% height
  return (velocityY_pxPerMs > 0.5 && dragOffsetY > 24) || distanceRatio > 0.35;
}

/* ============================================================================
 * 5. INSTANT THEME SWITCHER (Zero Mismatched Color/Background Transition Lag)
 * Temporarily applies `.theme-switching` to `documentElement` across two
 * animation frames so dark/light toggles snap cleanly in 0ms.
 * ========================================================================== */
export function switchThemeInstant(applyThemeChange: () => void) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    applyThemeChange();
    return;
  }
  const root = document.documentElement;
  root.classList.add('theme-switching');
  applyThemeChange();
  // Force style recalc before removing the transition lock
  void window.getComputedStyle(root).opacity;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      root.classList.remove('theme-switching');
    });
  });
}

/* ============================================================================
 * 6. TOOLTIP SKIP-DELAY WARMUP COORDINATOR
 * Delays the first tooltip by 400ms so stray mouse movement doesn't flash popups;
 * once one tooltip opens, adjacent tooltips open in 0ms for the next 350ms.
 * ========================================================================== */
class TooltipWarmupCoordinator {
  private isWarm = false;
  private cooldownTimer: ReturnType<typeof setTimeout> | null = null;

  getDelay(initialDelayMs = 400): number {
    return this.isWarm ? 0 : initialDelayMs;
  }

  notifyOpen() {
    if (this.cooldownTimer) clearTimeout(this.cooldownTimer);
    this.isWarm = true;
  }

  notifyClose(warmWindowMs = 350) {
    if (this.cooldownTimer) clearTimeout(this.cooldownTimer);
    this.cooldownTimer = setTimeout(() => {
      this.isWarm = false;
    }, warmWindowMs);
  }
}

export const tooltipWarmup = new TooltipWarmupCoordinator();

/* ============================================================================
 * 7. GLIDING SEGMENTED PILL POSITIONER
 * Measures active tab offsetLeft/offsetWidth and glides a single thumb element.
 * ========================================================================== */
export function glideSegmentedThumb(
  containerEl: HTMLElement | null,
  thumbEl: HTMLElement | null,
  activeBtnEl: HTMLElement | null
) {
  if (!containerEl || !thumbEl || !activeBtnEl) return;
  thumbEl.style.width = `${activeBtnEl.offsetWidth}px`;
  thumbEl.style.transform = `translateX(${activeBtnEl.offsetLeft}px)`;
}

/* ============================================================================
 * 8. 1px HAIRLINE PROXIMITY SPOTLIGHT (Single rAF Batched Pointer Tracking)
 * Updates `--sx` and `--sy` on sibling cells without causing layout reflow.
 * ========================================================================== */
export function usePointerSpotlight(gridRef: React.RefObject<HTMLElement | null>, cellSelector = '.fc-hairline-spot') {
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || !window.matchMedia('(hover: hover)').matches) return;

    let rafId = 0;
    let lastX = -9999;
    let lastY = -9999;

    const update = () => {
      rafId = 0;
      const cells = grid.querySelectorAll<HTMLElement>(cellSelector);
      cells.forEach((cell) => {
        const rect = cell.getBoundingClientRect();
        cell.style.setProperty('--sx', `${lastX - rect.left}px`);
        cell.style.setProperty('--sy', `${lastY - rect.top}px`);
      });
    };

    const onMove = (e: PointerEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    const onLeave = () => {
      lastX = -9999;
      lastY = -9999;
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    grid.addEventListener('pointermove', onMove, { passive: true });
    grid.addEventListener('pointerleave', onLeave);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      grid.removeEventListener('pointermove', onMove);
      grid.removeEventListener('pointerleave', onLeave);
    };
  }, [gridRef, cellSelector]);
}

/* ============================================================================
 * 9. INTERRUPTIBLE HOLD-TO-CONFIRM ANTICIPATION HOOK
 * Drives progress `0 -> 1` while held; releasing early snaps cleanly back to 0.
 * ========================================================================== */
export function useHoldToConfirm(onConfirm: () => void, holdMs = 1200) {
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const rafRef = useRef<number>(0);

  const cancel = useCallback(() => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    setIsHolding(false);
    setProgress(0);
  }, []);

  const start = useCallback(() => {
    cancel();
    setIsHolding(true);
    const startTime = performance.now();
    const safeHoldMs = Math.max(holdMs, 1);

    const step = (now: number) => {
      const ratio = Math.min(1, (now - startTime) / safeHoldMs);
      setProgress(ratio);
      if (ratio >= 1) {
        setIsHolding(false);
        setProgress(0);
        onConfirm();
        return;
      }
      rafRef.current = window.requestAnimationFrame(step);
    };
    rafRef.current = window.requestAnimationFrame(step);
  }, [cancel, holdMs, onConfirm]);

  useEffect(() => cancel, [cancel]);

  return {
    progress,
    isHolding,
    handlers: {
      onPointerDown: start,
      onPointerUp: cancel,
      onPointerLeave: cancel,
      onPointerCancel: cancel,
    },
  };
}

/* ============================================================================
 * 10. SMOOTH THEME TRANSITION MODES (Crossfade & Origin-Ripple View Transition)
 * Choose proportional to the app: `switchThemeInstant` for dense Operate tools,
 * `switchThemeCrossfade` (~320ms) for celestial/tactile toggles, and
 * `switchThemeRipple` (~440ms radial View Transition) for Showcase surfaces.
 * ========================================================================== */
export function switchThemeCrossfade(applyThemeChange: () => void, durationMs = 320) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    applyThemeChange();
    return;
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    switchThemeInstant(applyThemeChange);
    return;
  }
  const root = document.documentElement;
  root.classList.add('fc-theme-crossfade');
  applyThemeChange();
  window.setTimeout(() => {
    root.classList.remove('fc-theme-crossfade');
  }, durationMs + 20);
}

export function switchThemeRipple(
  applyThemeChange: () => void,
  origin?: { clientX: number; clientY: number } | HTMLElement | null
) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    applyThemeChange();
    return;
  }
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => unknown;
  };
  if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    switchThemeInstant(applyThemeChange);
    return;
  }

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  if (origin && 'clientX' in origin && (origin.clientX || origin.clientY)) {
    x = origin.clientX;
    y = origin.clientY;
  } else if (origin && 'getBoundingClientRect' in origin) {
    const r = origin.getBoundingClientRect();
    x = r.left + r.width / 2;
    y = r.top + r.height / 2;
  }

  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );
  const root = document.documentElement;
  root.style.setProperty('--fc-vt-x', `${x}px`);
  root.style.setProperty('--fc-vt-y', `${y}px`);
  root.style.setProperty('--fc-vt-r', `${maxRadius}px`);
  doc.startViewTransition(applyThemeChange);
}

/* ============================================================================
 * 11. FLUID PHYSICS & GESTURE HELPERS (Apple WWDC / Designing Fluid Interfaces)
 * Exponential momentum projection, dimension-aware rubber-banding, normalized
 * spring velocity handoff, pointer velocity ring buffer, grabOffset capture,
 * and velocity-gated scroll chrome hiding.
 * ========================================================================== */

/**
 * Projects a gesture's resting displacement using Apple's exponential-decay
 * formula (NOT textbook `v^2 / (2a)`).
 * @param velocityPxPerSec Release velocity in px/s.
 * @param decelerationRate 0.998 for normal iOS scroll feel; 0.99 for snappier.
 */
export function projectMomentum(
  velocityPxPerSec: number,
  decelerationRate = 0.998
): number {
  const clamped = Math.min(Math.max(decelerationRate, 0.001), 0.9999);
  return (velocityPxPerSec / 1000) * (clamped / (1 - clamped));
}

/**
 * Dimension-aware progressive boundary resistance (Apple standard coeff = 0.55).
 * Returns a damped offset with the same sign as `overshoot`.
 */
export function rubberBandApple(
  overshoot: number,
  dimension: number,
  coeff = 0.55
): number {
  const safeDim = Math.max(dimension, 1);
  return (overshoot * safeDim * coeff) / (safeDim + coeff * Math.abs(overshoot));
}

/**
 * Normalizes raw gesture velocity (px/s) by remaining distance to the target
 * for spring APIs that expect relative initial velocity (e.g. UIKit / SwiftUI).
 * Note: Motion / Framer Motion take raw px/s directly via `velocity`.
 */
export function relativeSpringVelocity(
  velocity: number,
  current: number,
  target: number
): number {
  const distance = target - current;
  if (Math.abs(distance) < 1e-4) return 0;
  return velocity / distance;
}

/**
 * Tracks a sliding `(position, timestamp)` ring buffer over `windowMs` so
 * gesture release velocity reflects recent finger speed in px/s.
 */
export function createVelocityTracker(windowMs = 100) {
  const samples: Array<{ pos: number; time: number }> = [];

  const prune = (now: number) => {
    const cutoff = now - windowMs;
    while (samples.length > 1 && samples[0].time < cutoff) {
      samples.shift();
    }
  };

  return {
    push(pos: number, time = typeof performance !== 'undefined' ? performance.now() : Date.now()) {
      samples.push({ pos, time });
      prune(time);
    },
    getVelocity(): number {
      if (samples.length < 2) return 0;
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dtSec = (last.time - first.time) / 1000;
      if (dtSec <= 0.001) return 0;
      return (last.pos - first.pos) / dtSec;
    },
    reset() {
      samples.length = 0;
    },
  };
}

/**
 * Captures the pointer offset from an element's top-left corner on `pointerdown`
 * so 1:1 dragging never snaps the element's center to the cursor/finger.
 */
export function computeGrabOffset(
  pointer: { clientX: number; clientY: number },
  rect: Pick<DOMRect, 'left' | 'top'>
): Point {
  return {
    x: pointer.clientX - rect.left,
    y: pointer.clientY - rect.top,
  };
}

/**
 * Velocity-gated scroll chrome visibility hook:
 * - Fast downward scroll past `minScrollY` hides header/tab chrome.
 * - Upward scroll (or scrolling back near top) reveals chrome cleanly.
 * - Slow downward reading preserves current state instead of jittering.
 */
export function useVelocityChrome(options?: {
  hideSpeedPxPerSec?: number;
  revealSpeedPxPerSec?: number;
  minScrollY?: number;
}): boolean {
  const hideSpeed = options?.hideSpeedPxPerSec ?? 480;
  const revealSpeed = options?.revealSpeedPxPerSec ?? 220;
  const minScrollY = options?.minScrollY ?? 64;

  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let lastY = window.scrollY;
    let lastTime = performance.now();

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dtSec = Math.max((now - lastTime) / 1000, 0.001);
      const velocity = (y - lastY) / dtSec; // positive = scrolling down

      if (y <= minScrollY) {
        setIsVisible(true);
      } else if (velocity >= hideSpeed) {
        setIsVisible(false);
      } else if (velocity <= -revealSpeed) {
        setIsVisible(true);
      }

      lastY = y;
      lastTime = now;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [hideSpeed, revealSpeed, minScrollY]);

  return isVisible;
}
