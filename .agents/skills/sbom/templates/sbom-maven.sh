#!/bin/sh
# Generates sbom/sbom-prd.json and sbom/sbom-dev.json (CycloneDX 1.6).
# Place in <project>/scripts/. Optional first argument: output directory.
set -eu
cd "$(dirname "$0")/.."
out="${1:-sbom}"
case "$out" in /*) ;; *) out="$PWD/$out" ;; esac

mvn_cmd=mvn
if [ -x ./mvnw ]; then mvn_cmd=./mvnw; fi

# Add the production profiles here, for example: -Pprod
run() {
  "$mvn_cmd" -B org.cyclonedx:cyclonedx-maven-plugin:2.9.3:makeAggregateBom \
    -DschemaVersion=1.6 -DoutputFormat=json \
    -DoutputDirectory="$out" -DoutputName="sbom-$1" -DincludeTestScope="$2"
}

run prd false
run dev true
