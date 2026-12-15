#!/usr/bin/env node
/**
 * Feelcraft Live URL Auditor (`audit-live-url.mjs`)
 * Zero-hard-dependency Node ESM CLI that dynamically loads Playwright (or playwright-core)
 * to run `audit-dom-runtime.js` across viewports x light/dark schemes, detect dark-mode
 * reload FOUC, and optionally capture PNG screenshots.
 *
 * Usage:
 *   node feelcraft/scripts/audit-live-url.mjs <url> [--out <dir>] [--json] [--viewports 375x812,1440x900]
 */

import fs from 'node:fs';
import path from 'node:path';

const USAGE = `Feelcraft Live URL Auditor (audit-live-url.mjs)

Usage:
  node feelcraft/scripts/audit-live-url.mjs <url> [options]

Options:
  --out <dir>              Save PNG screenshots (<WxH>-<scheme>.png) to <dir>
  --json                   Output structured JSON report
  --viewports <list>       Comma-separated WxH pairs (default: 375x812,1440x900)
  --help, -h               Show this help message

Exit codes:
  0  Audit passed (zero hard errors / zero dark-mode FOUC)
  1  Audit failed (hard errors or invalid CLI arguments)
  2  Playwright is not installed (optional peer dependency)
`;

function parseArgs(argv) {
  const args = argv.slice(2);
  const opts = {
    url: null,
    outDir: null,
    json: false,
    help: false,
    viewportsRaw: '375x812,1440x900',
  };

  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (token === '--help' || token === '-h') {
      opts.help = true;
    } else if (token === '--json') {
      opts.json = true;
    } else if (token === '--out') {
      if (i + 1 >= args.length || args[i + 1].startsWith('--')) {
        throw new Error('Missing value for --out <dir>.');
      }
      opts.outDir = args[++i];
    } else if (token.startsWith('--out=')) {
      opts.outDir = token.slice('--out='.length);
    } else if (token === '--viewports') {
      if (i + 1 >= args.length || args[i + 1].startsWith('--')) {
        throw new Error('Missing value for --viewports <list>.');
      }
      opts.viewportsRaw = args[++i];
    } else if (token.startsWith('--viewports=')) {
      opts.viewportsRaw = token.slice('--viewports='.length);
    } else if (token.startsWith('-')) {
      throw new Error(`Unknown option: ${token}`);
    } else if (!opts.url) {
      opts.url = token;
    } else {
      throw new Error(`Unexpected argument: ${token}`);
    }
  }

  return opts;
}

function parseViewports(raw) {
  const parts = String(raw || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) {
    throw new Error('At least one viewport (e.g. 375x812) is required.');
  }
  return parts.map((p) => {
    const m = p.match(/^(\d+)x(\d+)$/i);
    if (!m) {
      throw new Error(`Invalid viewport "${p}". Expected format WxH (e.g. 375x812).`);
    }
    const width = Number(m[1]);
    const height = Number(m[2]);
    if (width < 200 || height < 200) {
      throw new Error(`Viewport "${p}" is too small (min 200x200).`);
    }
    return { label: `${width}x${height}`, width, height };
  });
}

async function loadPlaywright() {
  for (const pkg of ['playwright', 'playwright-core']) {
    try {
      const mod = await import(pkg);
      const chromium = mod.chromium || mod.default?.chromium;
      if (chromium) return { pkg, chromium };
    } catch {
      // Try next candidate
    }
  }
  return null;
}

/**
 * Samples effective page background luminance (0 = black, 1 = white) in the browser
 * using a 1x1 canvas so modern CSS colors (oklch, color-mix, rgb/rgba) resolve accurately.
 */
async function sampleBackgroundLuminance(page) {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const parseRgba = (str) => {
      if (!str || str === 'transparent' || str === 'none') return { r: 0, g: 0, b: 0, a: 0 };
      if (!ctx) return null;
      try {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = 'rgba(0, 0, 0, 0)';
        ctx.fillStyle = str;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
        return { r, g, b, a: a / 255 };
      } catch {
        return null;
      }
    };

    const blend = (fg, bg) => {
      const a = fg.a + bg.a * (1 - fg.a);
      if (a <= 0) return { r: 255, g: 255, b: 255, a: 1 };
      return {
        r: Math.round((fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a),
        g: Math.round((fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a),
        b: Math.round((fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a),
        a,
      };
    };

    const htmlBg = parseRgba(getComputedStyle(document.documentElement).backgroundColor) || { r: 0, g: 0, b: 0, a: 0 };
    const bodyBg = document.body
      ? parseRgba(getComputedStyle(document.body).backgroundColor) || { r: 0, g: 0, b: 0, a: 0 }
      : { r: 0, g: 0, b: 0, a: 0 };

    // Browser default canvas is white unless color-scheme: dark is applied
    const scheme = getComputedStyle(document.documentElement).colorScheme || '';
    const base = scheme.includes('dark') && !scheme.startsWith('light')
      ? { r: 18, g: 18, b: 18, a: 1 }
      : { r: 255, g: 255, b: 255, a: 1 };

    const effective = blend(bodyBg, blend(htmlBg, base));
    const lin = [effective.r, effective.g, effective.b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    const luminance = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
    return {
      luminance: Number(luminance.toFixed(3)),
      rgb: `rgb(${effective.r}, ${effective.g}, ${effective.b})`,
    };
  });
}

function summarizeRun(domReport, fouc) {
  const s = domReport?.summary || {};
  const hardErrors =
    (s.smallHitTargets || 0) +
    (s.lowContrastText || 0) +
    (s.motionViolations || 0) +
    ((s.horizontalOverflowPx || 0) > 1 ? 1 : 0) +
    (s.wrappedButtons || 0) +
    (s.thinSmallText || 0) +
    (s.a11yMediaQueryWarnings || 0) +
    (fouc?.detected ? 1 : 0);

  const advisories =
    (s.missingTabularNums || 0) +
    (s.unbalancedHeadings || 0) +
    (s.nonConcentricCorners || 0) +
    (s.chunkyScrollbars || 0) +
    (s.nearMatchHeadings || 0) +
    (s.wideProseMeasure || 0) +
    (s.a11yMediaQueryAdvisories || 0);

  return { hardErrors, advisories };
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv);
  } catch (err) {
    console.error(`Error: ${err.message}\n`);
    console.error(USAGE);
    process.exit(1);
  }

  if (opts.help) {
    console.log(USAGE);
    process.exit(0);
  }

  if (!opts.url) {
    console.error('Error: Missing required <url> argument.\n');
    console.error(USAGE);
    process.exit(1);
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(opts.url);
    if (!['http:', 'https:', 'file:'].includes(parsedUrl.protocol)) {
      throw new Error('URL must use http:, https:, or file: protocol.');
    }
  } catch (err) {
    console.error(`Error: Invalid URL "${opts.url}": ${err.message}`);
    process.exit(1);
  }

  let viewports;
  try {
    viewports = parseViewports(opts.viewportsRaw);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  const pw = await loadPlaywright();
  if (!pw) {
    const installHint = 'npm i -D playwright && npx playwright install chromium';
    if (opts.json) {
      console.log(JSON.stringify({
        error: 'playwright_not_installed',
        message: `Playwright is not installed. Run: ${installHint}`,
        install: installHint,
      }, null, 2));
    } else {
      console.error(`Playwright is not installed. Run: ${installHint}`);
    }
    process.exit(2);
  }

  const domAuditorPath = new URL('./audit-dom-runtime.js', import.meta.url);
  const domAuditorSource = fs.readFileSync(domAuditorPath, 'utf8');

  let outDirResolved = null;
  if (opts.outDir) {
    outDirResolved = path.resolve(opts.outDir);
    fs.mkdirSync(outDirResolved, { recursive: true });
  }

  let browser;
  try {
    browser = await pw.chromium.launch({ headless: true });
  } catch (err) {
    const hint = 'npx playwright install chromium';
    if (opts.json) {
      console.log(JSON.stringify({
        error: 'browser_launch_failed',
        message: err?.message || 'Failed to launch Chromium.',
        install: hint,
      }, null, 2));
    } else {
      console.error(`Failed to launch Chromium. Try: ${hint}`);
    }
    process.exit(2);
  }

  const runs = [];
  const schemes = ['light', 'dark'];

  try {
    for (const vp of viewports) {
      for (const colorScheme of schemes) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          colorScheme,
        });
        const page = await context.newPage();
        try {
          await page.emulateMedia({ colorScheme });
          await page.goto(parsedUrl.href, { waitUntil: 'domcontentloaded', timeout: 30000 });

          let fouc = { checked: false, detected: false, initialLuminance: null, settledLuminance: null };
          if (colorScheme === 'dark') {
            const initialBg = await sampleBackgroundLuminance(page);
            await page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
            await page.waitForTimeout(250);
            const settledBg = await sampleBackgroundLuminance(page);
            const delta = Math.abs(initialBg.luminance - settledBg.luminance);
            const detected = initialBg.luminance > 0.5 && settledBg.luminance < 0.2 && delta > 0.35;
            fouc = {
              checked: true,
              detected,
              initialLuminance: initialBg.luminance,
              settledLuminance: settledBg.luminance,
              initialRgb: initialBg.rgb,
              settledRgb: settledBg.rgb,
            };
          } else {
            await page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
            await page.waitForTimeout(150);
          }

          const domReport = await page.evaluate((src) => (0, eval)(src), domAuditorSource);
          const { hardErrors, advisories } = summarizeRun(domReport, fouc);

          let screenshotPath = null;
          if (outDirResolved) {
            const fileName = `${vp.label}-${colorScheme}.png`;
            screenshotPath = path.join(outDirResolved, fileName);
            await page.screenshot({ path: screenshotPath, fullPage: true });
          }

          runs.push({
            viewport: vp.label,
            colorScheme,
            fouc,
            hardErrors,
            advisories,
            screenshot: screenshotPath,
            summary: domReport.summary,
            details: domReport.details,
          });
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }

  const totalHardErrors = runs.reduce((acc, r) => acc + r.hardErrors, 0);
  const totalAdvisories = runs.reduce((acc, r) => acc + r.advisories, 0);
  const foucFailures = runs.filter((r) => r.fouc.detected).length;
  const passed = totalHardErrors === 0;

  if (opts.json) {
    console.log(JSON.stringify({
      url: parsedUrl.href,
      driver: pw.pkg,
      passed,
      totals: {
        runs: runs.length,
        hardErrors: totalHardErrors,
        advisories: totalAdvisories,
        foucFailures,
      },
      runs,
    }, null, 2));
    process.exit(passed ? 0 : 1);
  }

  console.log(`\nFEELCRAFT LIVE URL AUDIT REPORT (${pw.pkg})`);
  console.log(`URL:         ${parsedUrl.href}`);
  console.log(`Status:      ${passed ? 'PASS' : 'FAIL'}`);
  console.log(`Hard Errors: ${totalHardErrors} (FOUC failures: ${foucFailures})`);
  console.log(`Advisories:  ${totalAdvisories}\n`);

  for (const r of runs) {
    const tag = r.hardErrors === 0 ? '[PASS]' : '[FAIL]';
    const foucLabel = r.fouc.checked
      ? (r.fouc.detected
        ? `FOUC DETECTED (lum ${r.fouc.initialLuminance} -> ${r.fouc.settledLuminance})`
        : `no FOUC (lum ${r.fouc.initialLuminance} -> ${r.fouc.settledLuminance})`)
      : 'n/a';
    console.log(
      `  ${tag} ${r.viewport.padEnd(9, ' ')} ${r.colorScheme.padEnd(5, ' ')} | errors: ${String(r.hardErrors).padStart(2, ' ')} | advisories: ${String(r.advisories).padStart(2, ' ')} | dark-fouc: ${foucLabel}`
    );
    if (r.screenshot) {
      console.log(`         screenshot: ${r.screenshot}`);
    }
  }

  process.exit(passed ? 0 : 1);
}

main().catch((err) => {
  console.error(`Audit failed: ${err?.message || err}`);
  process.exit(1);
});
