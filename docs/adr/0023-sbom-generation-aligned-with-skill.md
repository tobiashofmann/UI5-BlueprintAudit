# ADR-0023: `npm run sbom` follows the `sbom` skill

**Status:** Accepted, supersedes [ADR-0020](./0020-sbom-generation.md)

## Context

The repository has an `sbom` skill for AI assistants. It and `npm run sbom` produced SBOMs with different generator versions, file names, and metadata. There should be one way to generate them.

## Decision

- `npm run sbom` generates CycloneDX 1.6 JSON with `@cyclonedx/cyclonedx-npm` 7.0.1, an exact `devDependency` run from `node_modules`, and validates each file during generation.
- The whole monorepo goes to `sbom/sbom-prd.json` and `sbom/sbom-dev.json`. Each package goes to `sbom/packages/<folder>/` with the same two file names.
- The script does not use `npx`, unlike the skill: the release job can publish packages, so only code pinned by the lock file may run there.
- The generator output is not post-processed.
- The projects in `sample-prj/` are test fixtures and get no SBOM.
- In the release workflow, a separate `sbom` job with `contents: read` only generates the SBOMs and hands them to `publish-and-release` as a workflow artifact. This extends the job split of [ADR-0019](./0019-automated-release-with-trusted-publishing.md). Publishing waits for this job.
- CI and the release workflow keep running `npm run sbom`. Release assets for packages are named `<folder>-sbom-<prd|dev>.json`.

## Consequences

- The skill and the script produce the same layout.
- In the package SBOMs, `metadata.component` names the monorepo root, and the package is listed under `components`. They are less self-contained than before.
- Dev dependencies declared only at the root appear in the root dev SBOM, not in the package ones.
- Release asset names change.
- A failing SBOM run now stops the release before anything is published.
- Generation needs installed dependencies (`npm ci`). A generator update has to be made both here and in the skill.
