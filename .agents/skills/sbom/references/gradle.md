# Gradle

**Status: not tested.** The commands and [sbom.init.gradle](sbom.init.gradle) are based on the plugin README. Check the results carefully.

## Prerequisites

- A JDK.
- `./gradlew` (preferred) or `gradle`, Gradle 8.4 or newer.
- Access to the Gradle Plugin Portal and the project's repositories.

## Commands

Run in the root project. `<skill>` is the directory of this skill.

```sh
./gradlew --init-script <skill>/references/sbom.init.gradle -PsbomVariant=prd cyclonedxBom
./gradlew --init-script <skill>/references/sbom.init.gradle -PsbomVariant=dev cyclonedxBom
```

Output goes to `sbom/`. When merging, add `-PsbomOutDir=<temporary directory>`.

- prd: only `runtimeClasspath` (and Android release runtime classpaths).
- dev: all resolvable configurations.

## Check the result

- `sbom/sbom-prd.json` must not contain test-only libraries (for example JUnit). If it does, the configuration filter did not apply: report the run as failed.
- If the project already applies `org.cyclonedx.bom`, do not use the init script. Use the project's task and configuration, and check which configurations it includes.

## Warnings for the report

- `compileOnly` dependencies (similar to Maven `provided`) are not in prd.
- Build script plugins are not listed.
