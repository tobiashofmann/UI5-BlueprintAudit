# Maven

## Prerequisites

- A JDK (`java -version`).
- `./mvnw` (preferred) or `mvn`.
- Access to the artifact repositories, including any private ones configured in `settings.xml`.

## Commands

Run once in the directory of the root `pom.xml`. The plugin is called by its full coordinates, so the POM stays unchanged.

```sh
mvn -B org.cyclonedx:cyclonedx-maven-plugin:2.9.3:makeAggregateBom \
  -DschemaVersion=1.6 -DoutputFormat=json \
  -DoutputDirectory="$PWD/sbom" -DoutputName=sbom-prd \
  -DincludeTestScope=false

mvn -B org.cyclonedx:cyclonedx-maven-plugin:2.9.3:makeAggregateBom \
  -DschemaVersion=1.6 -DoutputFormat=json \
  -DoutputDirectory="$PWD/sbom" -DoutputName=sbom-dev \
  -DincludeTestScope=true
```

Multi-module projects produce one aggregate file per variant, with the modules listed as components.

If the POM already configures `cyclonedx-maven-plugin`, its settings may override these properties. Check the output file names, location and content.

If dependencies between modules cannot be resolved, ask before running a build (`mvn package`).

Profiles change the dependency set. Ask which profiles the production build uses and pass them with `-P` to both runs.

## Warnings for the report

- `provided` and `system` scope dependencies are included in prd, because they are needed at runtime even if not packaged.
- Build plugins and their dependencies are not listed. The dev SBOM differs from prd mainly by test dependencies.
