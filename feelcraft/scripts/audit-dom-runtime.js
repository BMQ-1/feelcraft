/**
 * Feelcraft Live Browser DOM Auditor (`scripts/audit-dom-runtime.js`)
 * Inject into any live webpage via Playwright `page.evaluate()`, Puppeteer,
 * Chrome DevTools MCP, or the browser console to measure rendered UX craft:
 *   1. Fitts's Law / Hit Slop failures (interactive targets < 32x32px)
 *   2. Missing `tabular-nums` on elements rendering digits/prices/timers
 *   3. Multi-line `h1-h4` headings missing `text-wrap: balance`
 *   4. Concentric Corner Radius violations (`R_inner > R_outer - padding`)
 *   5. Motion violations (`transition-property: all`, any duration > 320ms, infinite loops)
 *   6. Chunky unstyled native scrollbars in scrollable containers
 *   7. WCAG 2.2 AA text contrast failures (modern CSS Color 4: rgb/rgba, oklch, color-mix)
 *   8. Heading/body near-match ratio (< 1.5x)
 *   9. Overly wide prose measure (> 80ch)
 *  10. Horizontal viewport overflow (`documentElement.scrollWidth > window.innerWidth`)
 *  11. Wrapped multi-line `<button>` text labels
 *  12. Thin font weights (< 400) on small text (< 14px)
 *  13. Accessibility media query awareness (`prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast`)
 */

(() => {
  const results = {
    smallHitTargets: [],
    missingTabularNums: [],
    unbalancedHeadings: [],
    nonConcentricCorners: [],
    motionViolations: [],
    chunkyScrollbars: [],
    lowContrastText: [],
    nearMatchHeadings: [],
    wideProseMeasure: [],
    horizontalOverflow: {
      hasOverflow: false,
      overflowPx: 0,
      viewportWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      offenders: [],
    },
    wrappedButtons: [],
    thinSmallText: [],
    a11yMediaQueries: {
      activeUserPreferences: {
        reducedMotion: Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
        reducedTransparency: Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-transparency: reduce)').matches),
        moreContrast: Boolean(window.matchMedia && window.matchMedia('(prefers-contrast: more)').matches),
      },
      stylesheetSupport: {
        prefersReducedMotion: false,
        prefersReducedTransparency: false,
        prefersContrast: false,
        unreadableCrossOriginSheets: 0,
      },
      usesBackdropFilter: false,
      warnings: [],
      advisories: [],
    },
  };

  const describeEl = (el) => {
    const tag = el.tagName.toLowerCase();
    const id = el.id ? `#${el.id}` : '';
    const cls = typeof el.className === 'string' && el.className.trim()
      ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
      : '';
    const text = (el.textContent || '').trim().slice(0, 28);
    return `${tag}${id}${cls}${text ? ` ("${text}")` : ''}`;
  };

  // Shared 1x1 2D canvas for modern CSS Color 4 parsing (`rgb(r g b / a)`, `oklch()`, `color-mix()`, etc.)
  // and `0`-glyph measurement for prose `ch` width.
  const scratchCanvas = document.createElement('canvas');
  scratchCanvas.width = 1;
  scratchCanvas.height = 1;
  const scratchCtx = scratchCanvas.getContext('2d', { willReadFrequently: true });
  const colorCache = new Map();

  const parseAlphaToken = (token) => {
    if (token === undefined || token === '') return 1;
    const t = token.trim();
    if (t.endsWith('%')) {
      const pct = parseFloat(t);
      return Number.isFinite(pct) ? Math.max(0, Math.min(1, pct / 100)) : 1;
    }
    const num = parseFloat(t);
    return Number.isFinite(num) ? Math.max(0, Math.min(1, num)) : 1;
  };

  const parseColorToRgba = (str) => {
    if (!str || typeof str !== 'string') return null;
    const key = str.trim();
    if (!key || key === 'none') return null;
    if (colorCache.has(key)) return colorCache.get(key);

    let parsed = null;
    if (key === 'transparent') {
      parsed = { r: 0, g: 0, b: 0, a: 0 };
    } else {
      // Legacy comma syntax: rgb(r, g, b) / rgba(r, g, b, a)
      const legacy = key.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+%?))?\s*\)$/i);
      if (legacy) {
        parsed = {
          r: Math.round(Number(legacy[1])),
          g: Math.round(Number(legacy[2])),
          b: Math.round(Number(legacy[3])),
          a: parseAlphaToken(legacy[4]),
        };
      } else {
        // Modern space-separated syntax: rgb(r g b / a) / rgba(r g b / a)
        const modern = key.match(/^rgba?\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/i);
        if (modern) {
          parsed = {
            r: Math.round(Number(modern[1])),
            g: Math.round(Number(modern[2])),
            b: Math.round(Number(modern[3])),
            a: parseAlphaToken(modern[4]),
          };
        } else if (scratchCtx) {
          // 2D canvas fallback resolves oklch(), oklab(), color-mix(), hsl(), color(display-p3 ...), hex, named colors
          try {
            scratchCtx.clearRect(0, 0, 1, 1);
            scratchCtx.fillStyle = 'rgba(0, 0, 0, 0)';
            scratchCtx.fillStyle = key;
            const resolved = scratchCtx.fillStyle;
            const isExplicitTransparent = /^rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/i.test(resolved);
            if (!isExplicitTransparent || /\/\s*0%?|\b0\s*\)$/.test(key)) {
              scratchCtx.fillRect(0, 0, 1, 1);
              const data = scratchCtx.getImageData(0, 0, 1, 1).data;
              parsed = {
                r: data[0],
                g: data[1],
                b: data[2],
                a: data[3] / 255,
              };
            }
          } catch {
            parsed = null;
          }
        }
      }
    }

    colorCache.set(key, parsed);
    return parsed;
  };

  const relativeLuminance = ({ r, g, b }) => {
    const lin = [r, g, b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  };

  const contrastRatio = (c1, c2) => {
    const l1 = relativeLuminance(c1);
    const l2 = relativeLuminance(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  const blendRgba = (fg, bg) => {
    const a = fg.a + bg.a * (1 - fg.a);
    if (a <= 0) return { r: 255, g: 255, b: 255, a: 1 };
    return {
      r: Math.round((fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a),
      g: Math.round((fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a),
      b: Math.round((fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a),
      a,
    };
  };

  const resolveEffectiveBg = (el) => {
    const layers = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const bg = parseColorToRgba(window.getComputedStyle(cur).backgroundColor);
      if (bg && bg.a > 0) {
        layers.push(bg);
        if (bg.a >= 0.99) break;
      }
      cur = cur.parentElement;
    }
    const rootScheme = window.getComputedStyle(document.documentElement).colorScheme;
    let acc = rootScheme && rootScheme.includes('dark')
      ? { r: 15, g: 16, b: 18, a: 1 }
      : { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) {
      acc = blendRgba(layers[i], acc);
    }
    return acc;
  };

  const parseDurationsMs = (str) =>
    (str || '0s').split(',').map((s) => {
      const t = s.trim();
      if (t.endsWith('ms')) return parseFloat(t) || 0;
      if (t.endsWith('s')) return (parseFloat(t) || 0) * 1000;
      return 0;
    });

  const measureChWidth = (cs, fontSize) => {
    if (!scratchCtx) return fontSize * 0.52;
    try {
      scratchCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const w = scratchCtx.measureText('0').width;
      return w > 2 ? w : fontSize * 0.52;
    } catch {
      return fontSize * 0.52;
    }
  };

  const isVisible = (cs) =>
    cs.display !== 'none' &&
    cs.visibility !== 'hidden' &&
    parseFloat(cs.opacity) > 0;

  // 1. Fitts's Law / Hit Slop on visible interactive controls + Wrapped `<button>` text
  document.querySelectorAll('button, a[href], input, select, [role="button"], [tabindex="0"]').forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const cs = window.getComputedStyle(el);
    if (!isVisible(cs)) return;
    const after = window.getComputedStyle(el, '::after');
    const hasAfterPseudo = after.content !== 'none' && after.content !== '';
    const afterInset = hasAfterPseudo && parseFloat(after.top) < 0 ? Math.abs(parseFloat(after.top)) * 2 : 0;
    const effectiveW = rect.width + afterInset;
    const effectiveH = rect.height + afterInset;

    if (effectiveW < 32 || effectiveH < 32) {
      results.smallHitTargets.push({
        element: describeEl(el),
        size: `${Math.round(effectiveW)}x${Math.round(effectiveH)}px`,
        fix: 'Add invisible hit slop (`::after { content: ""; position: absolute; inset: -8px; }`) or increase padding to >=36x36px (44x44px touch).',
      });
    }

    // Check wrapped multi-line `<button>` / `[role="button"]` text (skip buttons with intentional block children)
    if (
      (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') &&
      !el.querySelector('div, p, h1, h2, h3, h4, h5, h6, ul, ol')
    ) {
      const btnText = (el.textContent || '').trim();
      if (btnText) {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let maxLines = 1;
        while (walker.nextNode()) {
          const tn = walker.currentNode;
          if (!(tn.nodeValue || '').trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(tn);
          const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
          if (rects.length > 1) {
            const distinctLines = new Set(rects.map((r) => Math.round(r.top / 4))).size;
            if (distinctLines > maxLines) maxLines = distinctLines;
          }
        }
        if (maxLines > 1) {
          results.wrappedButtons.push({
            element: describeEl(el),
            lines: maxLines,
            fix: 'Add `white-space: nowrap` to button labels or shorten copy so buttons never wrap onto multiple lines.',
          });
        }
      }
    }
  });

  // 2. Tabular Numbers + WCAG Contrast + Thin Small Text on visible text nodes
  if (document.body) {
    const textWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const checkedParents = new Set();
    while (textWalker.nextNode()) {
      const node = textWalker.currentNode;
      const text = (node.nodeValue || '').trim();
      if (!text) continue;
      const el = node.parentElement;
      if (!el || checkedParents.has(el)) continue;
      checkedParents.add(el);

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const cs = window.getComputedStyle(el);
      if (!isVisible(cs)) continue;

    const fontSize = parseFloat(cs.fontSize) || 14;
    const fontWeight = parseInt(cs.fontWeight, 10) || (cs.fontWeight === 'bold' ? 700 : 400);

      const isNumericContainer = Boolean(
        el.matches('td, th, time, output, [data-numeric]') ||
        el.closest('td, th, time, output, [data-numeric]')
      );
      const isShortNumericNode =
        text.length <= 24 &&
        (/(\$\d|€\d|£\d|\d+%|\d{1,2}:\d{2})/.test(text) ||
          /^[\s+\-~$€£¥]*\d[\d,.:/%]*(\s*(ms|s|min|hr|hrs|px|%|k|M|B|USD|EUR))?$/.test(text));
      if (isNumericContainer || isShortNumericNode) {
        if (/\d/.test(text) && !cs.fontVariantNumeric.includes('tabular-nums') && !cs.fontFamily.toLowerCase().includes('mono')) {
          results.missingTabularNums.push({
            element: describeEl(el),
            sample: text.slice(0, 24),
            fix: 'Add `font-variant-numeric: tabular-nums` (`tabular-nums`).',
          });
        }
      }

    // Thin font weights (< 400) on small text (< 14px)
    if (fontSize < 14 && fontWeight < 400) {
      results.thinSmallText.push({
        element: describeEl(el),
        fontSize: `${Math.round(fontSize * 10) / 10}px`,
        fontWeight,
        fix: 'Use `font-weight >= 400` on text smaller than 14px; thin weights (100-300) lose legibility at small sizes.',
      });
    }

    const fg = parseColorToRgba(cs.color);
    if (fg && fg.a > 0) {
      const bg = resolveEffectiveBg(el);
      const effectiveFg = fg.a < 1 ? blendRgba(fg, bg) : fg;
      const ratio = contrastRatio(effectiveFg, bg);
      // WCAG 2.2 SC 1.4.3 Large Text: >= 18pt (24px) regular OR >= 14pt (~18.66px) bold (>=700)
      const isLargeText = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const minRatio = isLargeText ? 3.0 : 4.5;
      if (ratio < minRatio) {
        results.lowContrastText.push({
          element: describeEl(el),
          ratio: Number(ratio.toFixed(2)),
          required: minRatio,
          fontSize: `${Math.round(fontSize * 10) / 10}px`,
          fontWeight,
          fix: 'Increase text contrast to meet WCAG AA >=4.5:1 (>=3.0:1 for large text: >=24px or >=18.66px bold).',
        });
      }
    }
  }
  }

  // 3. Multi-line Balanced Headlines (`h1-h4`) + Heading/Body Near-Match Ratio (< 1.5x)
  const bodyFontSize = (document.body && parseFloat(window.getComputedStyle(document.body).fontSize)) || 16;
  document.querySelectorAll('h1, h2, h3, h4').forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const cs = window.getComputedStyle(el);
    if (!isVisible(cs)) return;
    const fontSize = parseFloat(cs.fontSize) || bodyFontSize;
    const lh = parseFloat(cs.lineHeight) || fontSize * 1.25;
    const isMultiLine = rect.height > lh * 1.45;
    if (isMultiLine && cs.textWrap !== 'balance') {
      results.unbalancedHeadings.push({
        element: describeEl(el),
        fix: 'Add `text-wrap: balance` (`text-balance`).',
      });
    }

    // Check heading/body near-match ratio on top headings (`h1-h2`; skip `h3` for dense dashboards)
    if (el.tagName === 'H1' || el.tagName === 'H2') {
      const ratio = fontSize / bodyFontSize;
      if (ratio < 1.5) {
        results.nearMatchHeadings.push({
          element: describeEl(el),
          ratio: Number(ratio.toFixed(2)),
          headingPx: `${Math.round(fontSize * 10) / 10}px`,
          bodyPx: `${Math.round(bodyFontSize * 10) / 10}px`,
          fix: 'Scale primary headings (H1/H2) to >= 1.5x body size (avoid timid near-matches) or demote to a styled label.',
        });
      }
    }
  });

  // 4. Prose Measure (> 80ch on paragraphs and blockquotes; skip `li` with flex/grid layouts)
  document.querySelectorAll('p, blockquote').forEach((el) => {
    const text = (el.textContent || '').trim();
    if (text.length < 90) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const cs = window.getComputedStyle(el);
    if (!isVisible(cs)) return;
    const fontSize = parseFloat(cs.fontSize) || 16;
    const lh = parseFloat(cs.lineHeight) || fontSize * 1.5;
    if (rect.height <= lh * 1.45) return; // single-line item, not wrapped prose
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const contentW = Math.max(0, rect.width - padX);
    const chPx = measureChWidth(cs, fontSize);
    const approxCh = contentW / chPx;
    if (approxCh > 80) {
      results.wideProseMeasure.push({
        element: describeEl(el),
        measuredCh: Math.round(approxCh),
        fix: 'Constrain prose line length to 60ch-75ch (`max-width: 68ch`) for comfortable reading.',
      });
    }
  });

  // 5. Horizontal Viewport Overflow (`documentElement.scrollWidth > window.innerWidth`)
  const overflowPx = Math.round(document.documentElement.scrollWidth - window.innerWidth);
  if (overflowPx > 1) {
    results.horizontalOverflow.hasOverflow = true;
    results.horizontalOverflow.overflowPx = overflowPx;
    const offenders = [];
    document.querySelectorAll('body *').forEach((el) => {
      if (offenders.length >= 10) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      if (rect.right > window.innerWidth + 1 || rect.left < -1) {
        const cs = window.getComputedStyle(el);
        if (!isVisible(cs)) return;
        offenders.push({
          element: describeEl(el),
          rightPx: Math.round(rect.right),
          overflowByPx: Math.round(Math.max(rect.right - window.innerWidth, -rect.left)),
          fix: 'Add `min-width: 0`, `max-width: 100%`, or `overflow-wrap: anywhere` so content never causes horizontal scroll.',
        });
      }
    });
    results.horizontalOverflow.offenders = offenders;
  }

  // 6. Concentric Nested Border Radii + Motion + Backdrop-Filter usage
  let activeBackdropFilterCount = 0;
  document.querySelectorAll('*').forEach((el) => {
    const cs = window.getComputedStyle(el);

    // Track translucent glass (`backdrop-filter`) on visible elements for reduced-transparency awareness
    const bf = cs.backdropFilter || cs.webkitBackdropFilter || 'none';
    if (bf !== 'none' && isVisible(cs)) {
      results.a11yMediaQueries.usesBackdropFilter = true;
      activeBackdropFilterCount++;
    }

    // Concentric corners
    const rOuter = parseFloat(cs.borderTopLeftRadius) || 0;
    const pad = parseFloat(cs.paddingTop) || parseFloat(cs.paddingLeft) || 0;
    if (rOuter >= 10 && pad >= 4 && pad <= 32) {
      Array.from(el.children).forEach((child) => {
        const ccs = window.getComputedStyle(child);
        const rInner = parseFloat(ccs.borderTopLeftRadius) || 0;
        if (rInner <= 0 || rInner >= 999) return;
        const expected = Math.max(4, rOuter - pad);
        if (Math.abs(rInner - expected) > 4 && rInner >= rOuter) {
          results.nonConcentricCorners.push({
            parent: describeEl(el),
            child: describeEl(child),
            measured: `R_outer=${rOuter}px, padding=${pad}px, R_inner=${rInner}px`,
            expected: `R_inner should be ~${expected}px (R_outer - padding)`,
          });
        }
      });
    }

    // Motion transitions & animations
    const prop = cs.transitionProperty;
    const maxTransMs = Math.max(0, ...parseDurationsMs(cs.transitionDuration));
    const maxAnimMs = Math.max(0, ...parseDurationsMs(cs.animationDuration));

    const isOpacityOnly = prop.trim() === 'opacity';
    const maxAllowedMs = isOpacityOnly ? 450 : 320;

    if (prop === 'all' && maxTransMs > 0) {
      results.motionViolations.push({
        element: describeEl(el),
        issue: `transition-property: all (${Math.round(maxTransMs)}ms)`,
        fix: 'Restrict transition to compositor properties (transform, scale, opacity, color, background-color, border-color).',
      });
    } else if (maxTransMs > maxAllowedMs) {
      results.motionViolations.push({
        element: describeEl(el),
        issue: `Slow functional UI transition (${Math.round(maxTransMs)}ms > ${maxAllowedMs}ms ceiling)`,
        fix: 'Reduce duration to 150ms-260ms with cubic-bezier(0.22, 1, 0.36, 1) (opacity-only fades allow up to 450ms).',
      });
    }

    if (
      cs.animationName !== 'none' &&
      cs.animationIterationCount === 'infinite' &&
      !/skeleton|shimmer|spin/i.test(`${cs.animationName} ${el.className}`)
    ) {
      results.motionViolations.push({
        element: describeEl(el),
        issue: `Decorative infinite animation (${cs.animationName}, ${Math.round(maxAnimMs)}ms)`,
        fix: 'Remove decorative looping animations; reserve motion for state transitions or loading indicators.',
      });
    }
  });

  // 7. Unstyled Chunky Scrollbars
  document.querySelectorAll('body, main, aside, nav, section, header, div').forEach((el) => {
    const cs = window.getComputedStyle(el);
    if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && el.scrollHeight > el.clientHeight) {
      const sbWidth = el.offsetWidth - el.clientWidth;
      if (sbWidth >= 14 && cs.scrollbarWidth !== 'thin') {
        results.chunkyScrollbars.push({
          element: describeEl(el),
          scrollbarWidthPx: sbWidth,
          fix: 'Set `color-scheme: dark` (for dark mode) and `scrollbar-width: thin` + `::-webkit-scrollbar` 8px pill thumb.',
        });
      }
    }
  });

  // 8. Accessibility Media Query Awareness (`prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast`)
  const scanRules = (rules) => {
    if (!rules) return;
    for (const rule of rules) {
      const mediaText = rule.conditionText || (rule.media && rule.media.mediaText) || '';
      if (mediaText) {
        if (/prefers-reduced-motion/i.test(mediaText)) results.a11yMediaQueries.stylesheetSupport.prefersReducedMotion = true;
        if (/prefers-reduced-transparency/i.test(mediaText)) results.a11yMediaQueries.stylesheetSupport.prefersReducedTransparency = true;
        if (/prefers-contrast/i.test(mediaText)) results.a11yMediaQueries.stylesheetSupport.prefersContrast = true;
      }
      if (rule.cssRules && rule.cssRules.length > 0) {
        scanRules(rule.cssRules);
      }
    }
  };

  for (const sheet of Array.from(document.styleSheets || [])) {
    try {
      scanRules(sheet.cssRules);
    } catch {
      results.a11yMediaQueries.stylesheetSupport.unreadableCrossOriginSheets++;
    }
  }

  const mqSupport = results.a11yMediaQueries.stylesheetSupport;
  const mqActive = results.a11yMediaQueries.activeUserPreferences;
  if (results.a11yMediaQueries.usesBackdropFilter && !mqSupport.prefersReducedTransparency) {
    results.a11yMediaQueries.warnings.push(
      'Page renders `backdrop-filter` glass surfaces without a `@media (prefers-reduced-transparency: reduce)` solid-surface fallback.'
    );
  }
  if (mqActive.reducedTransparency && activeBackdropFilterCount > 0) {
    results.a11yMediaQueries.warnings.push(
      `User prefers reduced transparency, but ${activeBackdropFilterCount} element(s) still render active \`backdrop-filter\`.`
    );
  }
  if (!mqSupport.prefersContrast) {
    results.a11yMediaQueries.advisories.push(
      'Advisory: No `@media (prefers-contrast: more)` rule detected in readable stylesheets; consider adding high-contrast border/surface fallbacks.'
    );
  }
  if (!mqSupport.prefersReducedMotion) {
    results.a11yMediaQueries.warnings.push(
      'No `@media (prefers-reduced-motion: reduce)` rule detected in readable stylesheets.'
    );
  }

  return {
    summary: {
      smallHitTargets: results.smallHitTargets.length,
      missingTabularNums: results.missingTabularNums.length,
      unbalancedHeadings: results.unbalancedHeadings.length,
      nonConcentricCorners: results.nonConcentricCorners.length,
      motionViolations: results.motionViolations.length,
      chunkyScrollbars: results.chunkyScrollbars.length,
      lowContrastText: results.lowContrastText.length,
      nearMatchHeadings: results.nearMatchHeadings.length,
      wideProseMeasure: results.wideProseMeasure.length,
      horizontalOverflowPx: results.horizontalOverflow.overflowPx,
      wrappedButtons: results.wrappedButtons.length,
      thinSmallText: results.thinSmallText.length,
      a11yMediaQueryWarnings: results.a11yMediaQueries.warnings.length,
      a11yMediaQueryAdvisories: results.a11yMediaQueries.advisories.length,
    },
    details: {
      smallHitTargets: results.smallHitTargets.slice(0, 12),
      missingTabularNums: results.missingTabularNums.slice(0, 12),
      unbalancedHeadings: results.unbalancedHeadings.slice(0, 10),
      nonConcentricCorners: results.nonConcentricCorners.slice(0, 10),
      motionViolations: results.motionViolations.slice(0, 12),
      chunkyScrollbars: results.chunkyScrollbars.slice(0, 8),
      lowContrastText: results.lowContrastText.slice(0, 12),
      nearMatchHeadings: results.nearMatchHeadings.slice(0, 10),
      wideProseMeasure: results.wideProseMeasure.slice(0, 10),
      horizontalOverflow: results.horizontalOverflow,
      wrappedButtons: results.wrappedButtons.slice(0, 10),
      thinSmallText: results.thinSmallText.slice(0, 10),
      a11yMediaQueries: results.a11yMediaQueries,
    },
  };
})();
