# ADR-0023: `npm run sbom` follows the `sbom` skill

**Status:** Accepted, supersedes [ADR-0020](./0020-sbom-generation.md)

## Context

The repository has an `sbom` skill for AI assistants. It and `npm run sbom` produced SBOMs with different generator versions, file names, and metadata. There should be one way to generate them.

## Decision

- `npm run sbom` generates CycloneDX 1.6 JSON with `@cyclonedx/cyclonedx-npm` 7.0.1, run through `npx` with the version pinned, and validates each file during generation.
- The whole monorepo goes to `sbom/sbom-prd.json` and `sbom/sbom-dev.json`. Each package goes to `sbom/packages/<folder>/` with the same two file names.
- The generator output is not post-processed.
- The projects in `sample-prj/` are test fixtures and get no SBOM.
- CI and the release workflow keep running `npm run sbom`. Release assets for packages are named `<folder>-sbom-<prd|dev>.json`.

## Consequences

- The skill and the script produce the same layout.
- In the package SBOMs, `metadata.component` names the monorepo root, and the package is listed under `components`. They are less self-contained than before.
- Dev dependencies declared only at the root appear in the root dev SBOM, not in the package ones.
- Release asset names change.
- Generation needs access to the npm registry unless the tool is already cached.
