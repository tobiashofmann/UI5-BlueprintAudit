#!/usr/bin/env node
// Generates CycloneDX 1.6 SBOMs the same way the `sbom` skill does (ADR-0023):
//   sbom/sbom-{prd,dev}.json                     whole monorepo
//   sbom/packages/<folder>/sbom-{prd,dev}.json   each workspace package
// The generator output is written unchanged. In the package files,
// metadata.component therefore names the monorepo root, not the package.

import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// NODE_ENV=production would silently omit dev dependencies from the dev SBOM.
const env = { ...process.env };
delete env.NODE_ENV;

// The locally installed binary, so the lock file pins everything that runs. The
// release job has publishing rights, so nothing may be downloaded here.
const cyclonedxBin = join(rootDir, "node_modules/.bin/cyclonedx-npm");

const packages = readdirSync(join(rootDir, "packages"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const targets = [
  { outDir: "sbom", args: [] },
  ...packages.map((name) => ({ outDir: `sbom/packages/${name}`, args: ["-w", `packages/${name}`] })),
];

const variants = [
  { id: "prd", args: ["--omit", "dev"] },
  { id: "dev", args: [] },
];

for (const target of targets) {
  for (const variant of variants) {
    const outputFile = `${target.outDir}/sbom-${variant.id}.json`;
    console.log(`Generating ${outputFile} ...`);
    execFileSync(cyclonedxBin, [...variant.args, ...target.args, "--sv", "1.6", "--validate", "-o", outputFile], {
      cwd: rootDir,
      env,
      stdio: "inherit",
    });
  }
}
