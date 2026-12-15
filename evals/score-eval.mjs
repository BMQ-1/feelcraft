#!/usr/bin/env node
/**
 * Feelcraft Eval Scorecard Runner (`evals/score-eval.mjs`)
 * Runs `feelcraft/scripts/audit-feelcraft.mjs --json` against any generated
 * output directory and produces a structured A/B benchmark scorecard.
 *
 * Usage:
 *   node evals/score-eval.mjs <target-dir> [--prompt <id>] [--json]
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AUDIT_SCRIPT = fileURLToPath(
  new URL('../feelcraft/scripts/audit-feelcraft.mjs', import.meta.url)
);
const PROMPTS_FILE = fileURLToPath(new URL('./prompts.json', import.meta.url));

function printUsage() {
  console.log(`Usage: node evals/score-eval.mjs <target-dir> [--prompt <id>] [--json]

Options:
  --prompt <id>  Evaluate against a specific prompt ID from evals/prompts.json
  --json         Print machine-readable JSON scorecard
  --help, -h     Show this help message`);
}

const rawArgs = process.argv.slice(2);
if (rawArgs.length === 0 || rawArgs.includes('--help') || rawArgs.includes('-h')) {
  printUsage();
  process.exit(0);
}

let targetArg = null;
let promptId = null;
let jsonMode = false;

for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i];
  if (arg === '--json') {
    jsonMode = true;
  } else if (arg === '--prompt') {
    promptId = rawArgs[++i] ?? null;
    if (!promptId) {
      console.error('Error: --prompt requires a prompt ID.');
      process.exit(1);
    }
  } else if (!arg.startsWith('-') && !targetArg) {
    targetArg = arg;
  } else {
    console.error(`Error: Unknown argument "${arg}".`);
    process.exit(1);
  }
}

if (!targetArg) {
  console.error('Error: Missing <target-dir>.');
  printUsage();
  process.exit(1);
}

const targetDir = resolve(process.cwd(), targetArg);
if (!existsSync(targetDir)) {
  console.error(`Error: Target directory does not exist: ${targetArg}`);
  process.exit(1);
}

const promptsData = JSON.parse(readFileSync(PROMPTS_FILE, 'utf8'));
let selectedPrompt = null;
if (promptId) {
  selectedPrompt = promptsData.prompts.find((p) => p.id === promptId) ?? null;
  if (!selectedPrompt) {
    const validIds = promptsData.prompts.map((p) => p.id).join(', ');
    console.error(`Error: Unknown prompt "${promptId}". Valid IDs: ${validIds}`);
    process.exit(1);
  }
}

let rawAudit;
try {
  rawAudit = execFileSync(process.execPath, [AUDIT_SCRIPT, targetDir, '--json'], {
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024
  });
} catch (err) {
  console.error(`Error: Static auditor failed: ${err.message}`);
  process.exit(1);
}

const audit = JSON.parse(rawAudit);

const errorRuleIds = new Set((audit.errors || []).map((e) => e.ruleId));
const matchedSignalIds = new Set(
  (audit.signals || []).filter((s) => s.matchedFiles > 0).map((s) => s.id)
);

let promptChecks = null;
if (selectedPrompt) {
  const triggeredForbidden = (selectedPrompt.forbiddenErrors || []).filter((r) =>
    errorRuleIds.has(r)
  );
  const matchedExpected = (selectedPrompt.expectedSignals || []).filter((s) =>
    matchedSignalIds.has(s)
  );
  promptChecks = {
    id: selectedPrompt.id,
    title: selectedPrompt.title,
    mode: selectedPrompt.mode,
    triggeredForbiddenErrors: triggeredForbidden,
    matchedExpectedSignals: matchedExpected,
    expectedSignalTotal: (selectedPrompt.expectedSignals || []).length
  };
}

const pass =
  audit.errorCount === 0 &&
  !(audit.slopStack && audit.slopStack.detected) &&
  (!promptChecks || promptChecks.triggeredForbiddenErrors.length === 0);

const scorecard = {
  target: targetArg,
  pass,
  score: audit.scorePercent,
  errors: audit.errorCount,
  advisories: audit.advisoryCount,
  slopStack: audit.slopStack || {
    detected: false,
    distinctTells: 0,
    rules: [],
    recommendation: null
  },
  signals: {
    detected: audit.detectedSignals,
    applicable: audit.applicableSignals,
    rawCoveragePercent: audit.rawCoveragePercent
  },
  filesScanned: audit.filesScanned,
  ...(promptChecks ? { promptChecks } : {})
};

if (jsonMode) {
  console.log(JSON.stringify(scorecard, null, 2));
  process.exit(0);
}

console.log('\nFEELCRAFT EVAL SCORECARD');
console.log(`Target:     ${scorecard.target}`);
if (promptChecks) {
  console.log(`Prompt:     ${promptChecks.id} (${promptChecks.mode}) — ${promptChecks.title}`);
}
console.log(`Status:     ${scorecard.pass ? 'PASS' : 'NEEDS FIX'}`);
console.log(`Score:      ${scorecard.score}%`);
console.log(`Signals:    ${scorecard.signals.detected}/${scorecard.signals.applicable} (${scorecard.signals.rawCoveragePercent}% raw coverage)`);
console.log(`Errors:     ${scorecard.errors} (hard engineering/a11y/perf)`);
console.log(`Advisories: ${scorecard.advisories} (0% penalty)`);
console.log(
  `Slop Stack: ${
    scorecard.slopStack.detected
      ? `DETECTED (${scorecard.slopStack.distinctTells} tells: ${scorecard.slopStack.rules.join(', ')})`
      : `Clean (${scorecard.slopStack.distinctTells} tells)`
  }`
);
if (promptChecks) {
  console.log(
    `Prompt Fit: ${promptChecks.matchedExpectedSignals.length}/${promptChecks.expectedSignalTotal} expected signals, ${promptChecks.triggeredForbiddenErrors.length} forbidden errors`
  );
}
console.log('');
