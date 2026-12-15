#!/usr/bin/env node
/**
 * Feelcraft Opt-In Update Checker (zero dependencies, Node 18+)
 * Compares local SKILL.md version against the latest GitHub Release.
 *
 * Usage:
 *   node feelcraft/scripts/check-update.mjs [--json] [--help]
 */

import fs from "node:fs";

const REPO = "BMQ-1/feelcraft";
const RELEASE_API = `https://api.github.com/repos/${REPO}/releases/latest`;

function printHelp() {
  console.log(`Feelcraft Update Checker

Usage:
  node feelcraft/scripts/check-update.mjs [--json] [--help]

Options:
  --json   Output machine-readable JSON
  --help   Show this help message
`);
}

function readLocalVersion() {
  const skillUrl = new URL("../SKILL.md", import.meta.url);
  const text = fs.readFileSync(skillUrl, "utf8");
  const match = text.match(/^\s*version:\s*v?([^\s]+)/m);
  return match ? match[1].trim() : "0.0.0";
}

function parseSemver(ver) {
  const clean = String(ver || "").replace(/^v/i, "").split("-")[0];
  const parts = clean.split(".").map((n) => Number.parseInt(n, 10) || 0);
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

function isNewer(latest, current) {
  const a = parseSemver(latest);
  const b = parseSemver(current);
  for (let i = 0; i < 3; i++) {
    if (a[i] > b[i]) return true;
    if (a[i] < b[i]) return false;
  }
  return false;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    process.exit(0);
  }
  const asJson = args.includes("--json");
  const current = readLocalVersion();

  try {
    const res = await fetch(RELEASE_API, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "feelcraft-update-check",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      throw new Error(`GitHub API returned HTTP ${res.status}`);
    }

    const data = await res.json();
    const latest = String(data.tag_name || "").replace(/^v/i, "") || current;
    const releaseUrl = data.html_url || `https://github.com/${REPO}/releases`;
    const updateAvailable = isNewer(latest, current);

    if (asJson) {
      console.log(
        JSON.stringify(
          { current, latest, updateAvailable, releaseUrl },
          null,
          2
        )
      );
      return;
    }

    if (updateAvailable) {
      console.log(`Update available: Feelcraft v${current} -> v${latest}`);
      console.log(`Release notes: ${releaseUrl}`);
      console.log("");
      console.log("Update with one command (no cloning needed):");
      console.log("  Universal CLI:  npx skills update");
      console.log(
        `  macOS / Linux:  curl -fsSL https://raw.githubusercontent.com/${REPO}/main/install.sh | bash`
      );
      console.log(
        `  Windows PS:     irm https://raw.githubusercontent.com/${REPO}/main/install.ps1 | iex`
      );
    } else {
      console.log(`Feelcraft v${current} is up to date (latest: v${latest}).`);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (asJson) {
      console.log(
        JSON.stringify(
          { current, latest: null, updateAvailable: false, error: msg },
          null,
          2
        )
      );
    } else {
      console.log(
        `Feelcraft v${current} — could not reach GitHub Releases (${msg}).`
      );
    }
  }
}

main();
