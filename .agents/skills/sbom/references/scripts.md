# Optional: add SBOM scripts to the project

Only when the user asks for scripts, for CI integration or for a repeatable command. A normal SBOM run does not change the project.

## Rules

- List the files you will create or change, and get confirmation first.
- Do not overwrite an existing script or `sbom` entry. Show the difference and ask.
- Do not edit `pom.xml` or Gradle build files.
- Run the new command once and apply the checks in steps 5 and 6 of [SKILL.md](../SKILL.md).

## npm

Add to `scripts` in `package.json`, keeping the existing entries and formatting:

```json
"sbom": "npm run sbom:prd && npm run sbom:dev",
"sbom:prd": "npx -y @cyclonedx/cyclonedx-npm@7.0.1 --omit dev --sv 1.6 -o sbom/sbom-prd.json",
"sbom:dev": "node -e \"if(process.env.NODE_ENV==='production'){console.error('Unset NODE_ENV to build the dev SBOM');process.exit(1)}\" && npx -y @cyclonedx/cyclonedx-npm@7.0.1 --sv 1.6 -o sbom/sbom-dev.json"
```

Usage: `npm run sbom`. For `package-lock.json` projects only. If the SBOM run needs `--package-lock-only`, add it to both entries.

## Maven

Copy [sbom-maven.sh](../templates/sbom-maven.sh) to `scripts/sbom.sh`. Add the production profiles if there are any.

Usage: `sh scripts/sbom.sh`

## Gradle

**Not tested.** Copy [sbom-gradle.sh](../templates/sbom-gradle.sh) to `scripts/sbom.sh` and [sbom.init.gradle](sbom.init.gradle) to `scripts/sbom.init.gradle`.

Usage: `sh scripts/sbom.sh`

## Several projects or ecosystems

**Not tested.** Create one top-level script that runs each generator with its own temporary output directory, then merges and validates each variant with the commands in steps 4 and 5 of [SKILL.md](../SKILL.md). It must stop on the first error. Do not let two `scripts/sbom.sh` files overwrite each other.

## Notes for the user

- The shell scripts need `sh`. On Windows use Git Bash or WSL.
- The commands download the tools on first use, so CI needs access to the npm registry, Maven repositories or the Gradle Plugin Portal.
- Pinned versions do not update themselves.
