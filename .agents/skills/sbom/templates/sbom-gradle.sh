#!/bin/sh
# Generates sbom/sbom-prd.json and sbom/sbom-dev.json (CycloneDX 1.6).
# Place in <project>/scripts/ next to sbom.init.gradle.
# Optional first argument: output directory.
set -eu
cd "$(dirname "$0")/.."
out="${1:-sbom}"

gradle_cmd=gradle
if [ -x ./gradlew ]; then gradle_cmd=./gradlew; fi

for variant in prd dev; do
  "$gradle_cmd" --init-script scripts/sbom.init.gradle \
    -PsbomVariant="$variant" -PsbomOutDir="$out" cyclonedxBom
done
