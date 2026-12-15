# Feelcraft A/B Evaluation Harness

Run reproducible before/after evaluations to measure how much [Feelcraft](../feelcraft/SKILL.md) improves AI-generated UI code on real product tasks.

## Benchmark Suite

[prompts.json](prompts.json) defines 4 realistic tasks spanning `Operate` and `Showcase` surfaces:

1. `slop-landing-cleanup` — De-slop an AI-generated developer landing page (`Showcase`).
2. `saas-settings-form` — Multi-section settings form with dirty guard, Undo pause, and type-to-confirm (`Operate`).
3. `mobile-checkout-otp` — Mobile address auto-derivation + 6-digit SMS OTP auto-submit (`Operate`).
4. `data-table-dashboard` — Operational dashboard with `tabular-nums` KPIs, URL-synced filters, and `Cmd+K` (`Operate`).

## Running an A/B Comparison

1. **Baseline (Control):** Run a prompt from [prompts.json](prompts.json) in a clean agent session *without* Feelcraft loaded and save the output into a directory (e.g., `./out/baseline`).
2. **Treatment (Feelcraft):** Run the exact same prompt with [feelcraft/SKILL.md](../feelcraft/SKILL.md) active and save into `./out/feelcraft`.
3. **Score both directories:**

```bash
node evals/score-eval.mjs ./out/baseline --prompt slop-landing-cleanup
node evals/score-eval.mjs ./out/feelcraft --prompt slop-landing-cleanup
```

Add `--json` for CI or spreadsheet aggregation:

```bash
node evals/score-eval.mjs ./out/feelcraft --prompt saas-settings-form --json
```

## Optional Live-DOM Verification

For rendered apps, pair the static scorecard with the Playwright live-DOM runner:

```bash
node feelcraft/scripts/audit-live-url.mjs http://localhost:3000 --out ./out/screenshots
```
