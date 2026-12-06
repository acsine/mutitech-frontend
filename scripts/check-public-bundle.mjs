#!/usr/bin/env node
/**
 * Budget JS initial des routes publiques (First Load JS < 200 Ko gzip, Phase F7).
 * Exécuter après `pnpm build` : lit la sortie build ou relance un build si absent.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const BUDGET_KB = 200;

const PUBLIC_ROUTE_MARKERS = [
  "bienvenue",
  "accueil",
  "connexion",
  "inscription",
  "mot-de-passe-oublie",
  "declarer",
  "techniciens",
];

function runBuild() {
  const shell = process.platform === "win32";
  const res = spawnSync("pnpm", ["exec", "next", "build"], {
    cwd: root,
    encoding: "utf8",
    shell,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const combined = `${res.stdout ?? ""}\n${res.stderr ?? ""}`;
  if (res.status !== 0) {
    console.error(combined);
    process.exit(res.status ?? 1);
  }
  return combined;
}

function parseFirstLoadJs(buildLog) {
  const violations = [];
  const lines = buildLog.split("\n");
  for (const line of lines) {
    const marker = PUBLIC_ROUTE_MARKERS.find((m) => line.includes(m));
    if (!marker) continue;
    const parts = line.trim().split(/\s+/);
    const last = parts[parts.length - 1];
    if (!last?.endsWith("kB")) continue;
    const kb = Number.parseFloat(last.replace("kB", ""));
    if (Number.isFinite(kb) && kb > BUDGET_KB) {
      violations.push({ route: marker, kb });
    }
  }
  return violations;
}

const buildDir = path.join(root, ".next");
let log = "";
if (!existsSync(buildDir)) {
  console.log("Construction Next.js pour mesurer les budgets…");
  log = runBuild();
} else {
  log = runBuild();
}

const violations = parseFirstLoadJs(log);
if (violations.length === 0) {
  console.log(
    `OK — routes publiques ≤ ${BUDGET_KB} kB (First Load JS) ou non listées dans le résumé build.`,
  );
  process.exit(0);
}

console.error("Dépassements de budget First Load JS :");
for (const v of violations) {
  console.error(`  - ${v.route} : ${v.kb} kB (max ${BUDGET_KB} kB)`);
}
process.exit(1);
