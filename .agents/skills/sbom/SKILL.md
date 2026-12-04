---
name: sbom
description: Generate CycloneDX 1.6 JSON SBOMs (sbom/sbom-prd.json and sbom/sbom-dev.json) for npm, Maven, Gradle and other projects. Use when the user asks for an SBOM, a software bill of materials, a CycloneDX file, or a dependency inventory of a project.
---

# CycloneDX SBOM generation

## Output

Both files are CycloneDX **1.6** JSON, in `sbom/` at the project root.

| File | Content | Required |
| --- | --- | --- |
| `sbom/sbom-prd.json` | Dependencies needed in production | Mandatory |
| `sbom/sbom-dev.json` | Full stack: production, development and test dependencies | Generate unless the user declines |

A run without a valid `sbom-prd.json` has failed. Say so.

These two files cover the whole repository. npm workspaces also get one pair per package, see [references/npm.md](references/npm.md#per-package-sboms-workspaces).

## Rules

- Do not edit `package.json`, `pom.xml`, Gradle files or lock files. The only exception is adding scripts to `package.json` on request.
- Do not install tools globally.
- Ask before running anything that changes the project (such as `npm install`) and before downloading a tool the user does not have.
- Keep the tool versions pinned as written in the reference files, and pass spec version 1.6 explicitly: tool defaults differ.
- Never write or edit SBOM content by hand.

## Scripts (only on request)

If the user wants a repeatable command such as `npm run sbom`, or CI integration, follow [references/scripts.md](references/scripts.md).

## Workflow

### 1. Detect

Search for manifests, skipping `node_modules`, `target`, `build`, `dist`, `vendor` and `.git`. Also skip sample, example and test fixture projects (such as `sample-prj/`) unless the user asks for them, and name what you skipped. A repository can contain several projects and ecosystems. Tell the user what you found.

| Found | Read |
| --- | --- |
| `package.json` (npm, yarn, pnpm, bun) | [references/npm.md](references/npm.md) |
| `pom.xml` | [references/maven.md](references/maven.md) |
| `build.gradle`, `build.gradle.kts`, `settings.gradle`, `settings.gradle.kts` | [references/gradle.md](references/gradle.md) |
| Anything else | [references/other.md](references/other.md) |

Submodules and workspaces belong to their root project: run the tool once at the root.

### 2. Check prerequisites

Check them as listed in each reference file before generating. If one is missing, say what is missing and how to fix it. Do not silently skip an ecosystem.

### 3. Generate

Create `sbom/`. Generate prd first, then dev.

### 4. Merge (only with more than one project or ecosystem)

**Status of steps 4 and 5:** the `cyclonedx` flags were checked against its README but not run.

There must still be exactly one repository-wide file per variant (per-package files are extra and are not merge inputs). Write each project's output to a temporary directory outside `sbom/`, then merge each variant with [cyclonedx-cli](https://github.com/CycloneDX/cyclonedx-cli):

```sh
cyclonedx merge --input-files <a.json> <b.json> --hierarchical \
  --name <project> --version <version> \
  --output-file sbom/sbom-prd.json --output-format json --output-version v1_6
```

If `cyclonedx` is not available, ask the user to install it. Do not merge by hand. If they decline, keep the per-project files as `sbom/sbom-prd-<project>.json` and report that the single-file requirement is not met.

### 5. Validate

For each file:

```sh
cyclonedx validate --input-file sbom/sbom-prd.json --input-version v1_6 --fail-on-errors
```

If `cyclonedx` is not available, report that schema validation was skipped (npm output can be validated during generation, see [references/npm.md](references/npm.md)).

Then check:

- `specVersion` is `1.6`.
- Every component in prd is also in dev. Compare by `purl`, walking nested `components` recursively (npm output and merged files nest them).
- No file has an empty `components` list unless the project really has no dependencies.
- Do not use the component `scope` field to tell dev from prd: Maven marks test dependencies as `required`.

### 6. Report

State: files written, component count per file, tools and versions used, whether validation ran, anything skipped or unverified, and the limits that apply:

- The dev SBOM covers declared dependencies only. It does not list IDEs, globally installed tools, the JDK or Node.js, or CI images.
- The prd SBOM does not cover the runtime, operating system or container image.
- The ecosystem-specific warnings from the reference files.
