# npm, yarn, pnpm, bun

Pick the tool by lock file.

## npm (`package-lock.json` or `npm-shrinkwrap.json`)

Prerequisites:

- Node.js and npm.
- A lock file. Without one, ask before running `npm install`.
- Installed `node_modules` (`npm ci`, ask first). Otherwise add `--package-lock-only`, which gives less detail per component; mention this in the report.

Run in the project root:

```sh
npx -y @cyclonedx/cyclonedx-npm@7.0.1 --omit dev --sv 1.6 -o sbom/sbom-prd.json
env -u NODE_ENV npx -y @cyclonedx/cyclonedx-npm@7.0.1 --sv 1.6 -o sbom/sbom-dev.json
```

`NODE_ENV=production` makes the tool omit dev dependencies by default, hence `env -u NODE_ENV`.

Workspaces are included by default.

If `npm ls` errors stop the run (for example after `--legacy-peer-deps`), fix the install first. Use `--ignore-npm-errors` only if the user agrees, and report it.

To validate during generation, the validator packages must be added; `--validate` fails without them:

```sh
npx -y -p @cyclonedx/cyclonedx-npm@7.0.1 -p ajv@8 -p ajv-formats@3 -p ajv-formats-draft2019@1 \
  -- cyclonedx-npm --sv 1.6 --validate -o sbom/sbom-dev.json
```

### Per-package SBOMs (workspaces)

If the root `package.json` declares `workspaces`, also generate one pair per workspace package, after the two root files:

```sh
npx -y @cyclonedx/cyclonedx-npm@7.0.1 --omit dev --sv 1.6 -w <package-path> -o sbom/packages/<folder>/sbom-prd.json
env -u NODE_ENV npx -y @cyclonedx/cyclonedx-npm@7.0.1 --sv 1.6 -w <package-path> -o sbom/packages/<folder>/sbom-dev.json
```

`<folder>` is the package's directory name. Validate and check these files like the root ones (step 5 of [SKILL.md](../SKILL.md)).

Report this limit: `metadata.component` in a `-w` file still names the workspace root, not the package, and the package is listed under `components`. Do not rewrite the file to change that. Also report that dev dependencies declared only at the root may be missing from a package's dev SBOM.

## yarn (`yarn.lock`)

Yarn Berry only (not yarn 1; use cdxgen for that, see [other.md](other.md)). Not tested; check `--help` first.

```sh
yarn dlx -q @cyclonedx/yarn-plugin-cyclonedx@3.4.0 --prod --spec-version 1.6 --output-file sbom/sbom-prd.json
yarn dlx -q @cyclonedx/yarn-plugin-cyclonedx@3.4.0 --spec-version 1.6 --output-file sbom/sbom-dev.json
```

## pnpm (`pnpm-lock.yaml`), bun (`bun.lock`)

Use cdxgen with `-t js`, see [other.md](other.md).

## Warning: bundled frontends

If the project uses a bundler or framework build (webpack, Vite, Rollup, esbuild, Parcel, Angular CLI, Next.js and similar), libraries that end up in the shipped bundle may be listed under `devDependencies`. They are then missing from the prd SBOM. Check `package.json` for this and name the suspect packages in the report. Do not move them yourself.
